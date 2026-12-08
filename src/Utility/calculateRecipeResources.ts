import { Facility } from '../recipe/FacilityList'
import type { EnvironmentRequirement, EnvironmentSettings, PhaseDirection, Recipe } from '../recipe/types'
import { environmentResourceDefinitions } from '../integration/environmentResources'
import { solveMaterialBalance, type BalanceNode } from './solveMaterialBalance'

export type InputRole = 'feedstock' | 'operating'

interface RegisteredRecipe extends Recipe {
    key: string
    facility: string
}

/** All quantities returned by the calculator are units per second. */
export interface ProductRate {
    product: string
    perSecond: number
}

export interface InputRate extends ProductRate {
    role: InputRole
}

export interface RecipeChoice {
    product: string
    requiredPerSecond: number
    selectedKey?: string
    candidates: Array<{
        key: string
        facility: string
        name: string
        direction?: PhaseDirection
        environmentRequirements?: readonly EnvironmentRequirement[]
    }>
}

export interface RecipeCandidate extends Recipe {
    key: string
    facility: string
    name: string
}

export interface CalculationOptions {
    recipeChoices?: Record<string, string>
    /** Raw resources supplied from outside the production chain. */
    externalProducts?: readonly string[]
    environments?: EnvironmentSettings
    recycleByproducts?: boolean
}

export interface CalculationResult {
    target: ProductRate
    complete: boolean
    status: 'calculated' | 'needs-recipe-choice' | 'cyclic-dependency' | 'data-issues'
    requiredInputs: InputRate[]
    byproducts: ProductRate[]
    recycledInputs: ProductRate[]
    recycledOutputs: ProductRate[]
    recipeSteps: Array<{
        key: string
        facility: string
        name: string
        direction?: PhaseDirection
        durationSeconds: number
        environmentId?: string
        inputs: InputRate[]
        outputs: ProductRate[]
    }>
    environmentIds: string[]
    recipeOptions: RecipeChoice[]
    recipeChoicesRequired: RecipeChoice[]
    cyclicDependencies: string[][]
    dataIssues: string[]
}

export interface MultiCalculationResult extends Omit<CalculationResult, 'target'> {
    targets: ProductRate[]
}

const registeredRecipes: RegisteredRecipe[] = Object.entries<Recipe[]>(Facility).flatMap(([facility, recipes]) =>
    recipes.map((recipe, recipeIndex) => ({
        ...recipe,
        key: `${facility}:${recipe.name ?? `recipe-${recipeIndex}`}:${recipeIndex}`,
        facility
    }))
)

const producers = new Map<string, RegisteredRecipe[]>()
for (const recipe of registeredRecipes) {
    for (const product of new Set(recipe.yield)) {
        const candidates = producers.get(product) ?? []
        candidates.push(recipe)
        producers.set(product, candidates)
    }
}

function addAmount(map: Map<string, number>, key: string, quantity: number) {
    map.set(key, (map.get(key) ?? 0) + quantity)
}

function describeRecipeChoices(candidates: RegisteredRecipe[]): RecipeChoice['candidates'] {
    const names = candidates.map(recipe => recipe.name ?? recipe.yield.join(' + '))
    return candidates.map((recipe, index) => {
        const ambiguous = !recipe.name && candidates.some((other, otherIndex) =>
            otherIndex !== index && other.facility === recipe.facility &&
            other.direction === recipe.direction && names[otherIndex] === names[index]
        )
        return {
            key: recipe.key,
            facility: recipe.facility,
            name: ambiguous ? recipe.require.join(' + ') : names[index],
            direction: recipe.direction,
            environmentRequirements: recipe.environmentRequirements,
        }
    })
}

/** The same registered recipes and keys used by the calculator, including single routes. */
export function getRecipeCandidates(product: string): RecipeCandidate[] {
    const recipes = producers.get(product) ?? []
    const descriptions = describeRecipeChoices(recipes)
    return recipes.map((recipe, index) => ({ ...recipe, ...descriptions[index] }))
}

export function isRecipeAvailable(recipe: Pick<Recipe, 'environmentRequirements'>, activeEnvironment = ''): boolean {
    return (recipe.environmentRequirements ?? []).every(condition => condition.state === 'present'
        ? condition.id === activeEnvironment : condition.state === 'absent' && condition.id !== activeEnvironment)
}

export function environmentContextKey(environments: EnvironmentSettings): string {
    return JSON.stringify(Object.entries(environments).filter(([, id]) => id).sort(([a], [b]) => a.localeCompare(b)))
}

function selectRecipe(candidates: RegisteredRecipe[], all: RegisteredRecipe[], selectedKey?: string): RegisteredRecipe | undefined {
    if (candidates.length === 1) return candidates[0]
    const selected = candidates.find(recipe => recipe.key === selectedKey)
    if (selected) return selected
    const previous = all.find(recipe => recipe.key === selectedKey)
    if (!previous?.environmentRequirements?.length) return undefined
    const previousConditions = previous.environmentRequirements
    const counterparts = candidates.filter(recipe => {
        const conditions = recipe.environmentRequirements
        return recipe.facility === previous.facility && recipe.direction === previous.direction &&
            JSON.stringify([...recipe.yield].sort()) === JSON.stringify([...previous.yield].sort()) &&
            conditions !== undefined && conditions.length === previousConditions.length &&
            conditions.every(condition => previousConditions.some(other => other.id === condition.id && other.state !== condition.state))
    })
    return counterparts.length === 1 ? counterparts[0] : undefined
}

/** Preserve the known branches for incomplete/invalid selections; never donate their coproducts. */
function calculatePartialResources(
    targetProduct: string,
    targetPerSecond: number,
    options: CalculationOptions = {}
): CalculationResult {
    const inputNeeds = new Map<string, number>()
    const coproducts = new Map<string, number>()
    const recipeOptions = new Map<string, RecipeChoice>()
    const steps = new Map<string, CalculationResult['recipeSteps'][number]>()
    const cyclicDependencies: string[][] = []
    const dataIssues: string[] = []
    const environmentIds = new Set<string>()

    function expand(product: string, perSecond: number, role: InputRole, path: string[]): boolean {
        if (!Number.isFinite(perSecond) || perSecond < 0) {
            dataIssues.push(`${product}: 초당 필요량은 유한한 0 이상의 수치여야 합니다.`)
            return false
        }
        if (perSecond === 0) return true

        if (options.externalProducts?.includes(product)) {
            addAmount(inputNeeds, `${role}\u0000${product}`, perSecond)
            return true
        }

        const cycleStart = path.indexOf(product)
        if (cycleStart !== -1) {
            cyclicDependencies.push([...path.slice(cycleStart), product])
            return false
        }

        const allCandidates = producers.get(product) ?? []
        if (allCandidates.length === 0) {
            addAmount(inputNeeds, `${role}\u0000${product}`, perSecond)
            return true
        }

        const activeEnvironment = options.environments?.[product] ?? ''
        if (activeEnvironment && !environmentResourceDefinitions.some(environment => environment.id === activeEnvironment)) {
            dataIssues.push(`${product}: 알 수 없는 환경 ID ${activeEnvironment}`)
            return false
        }
        const validCandidates = allCandidates.filter(candidate => {
            const valid = (candidate.environmentRequirements ?? []).every(condition =>
                environmentResourceDefinitions.some(environment => environment.id === condition.id) &&
                (condition.state === 'present' || condition.state === 'absent'))
            if (!valid) dataIssues.push(`${candidate.key}: 환경 조건의 ID 또는 state를 확인해 주세요.`)
            return valid
        })
        const candidates = validCandidates.filter(candidate => isRecipeAvailable(candidate, activeEnvironment))
        const recipe = selectRecipe(candidates, allCandidates, options.recipeChoices?.[product])
        if (allCandidates.length > 1 || allCandidates.some(candidate => candidate.environmentRequirements?.length)) {
            const existing = recipeOptions.get(product)
            recipeOptions.set(product, {
                product,
                requiredPerSecond: (existing?.requiredPerSecond ?? 0) + perSecond,
                selectedKey: recipe?.key,
                candidates: describeRecipeChoices(allCandidates)
            })
        }
        if (!candidates.length) {
            dataIssues.push(`${product}: ${activeEnvironment || '환경 미조성'} 상태에서 유효한 생산 레시피가 없습니다.`)
            return false
        }
        if (!recipe) return false
        if (activeEnvironment) environmentIds.add(activeEnvironment)
        for (const condition of recipe.environmentRequirements ?? []) {
            if (condition.state === 'present') environmentIds.add(condition.id)
        }

        if (recipe.require.length !== recipe.requireCost.length || recipe.yield.length !== recipe.yieldQuantity.length) {
            dataIssues.push(`${recipe.key}: 투입·산출 배열의 길이가 일치하지 않습니다.`)
            return false
        }
        if (!Number.isFinite(recipe.duration) || recipe.duration <= 0 ||
            recipe.requireCost.some(value => !Number.isFinite(value) || value < 0) ||
            recipe.yieldQuantity.some(value => !Number.isFinite(value) || value <= 0) ||
            [...recipe.require, ...recipe.yield].some(value => typeof value !== 'string' || !value.trim()) ||
            recipe.operatingInputs?.some(input => typeof input.product !== 'string' || !input.product.trim() ||
                !Number.isFinite(input.perSecond) || input.perSecond < 0)) {
            dataIssues.push(`${recipe.key}: 시간·수량·품목 또는 운전 소모량이 올바르지 않습니다.`)
            return false
        }

        const outputPerCycle = recipe.yield.reduce((sum, output, index) =>
            sum + (output === product ? recipe.yieldQuantity[index] : 0), 0)
        const baseOutputPerSecond = outputPerCycle / recipe.duration
        const rateScale = perSecond / baseOutputPerSecond
        const inputRates: InputRate[] = [
            ...recipe.require.map((inputProduct, index): InputRate => ({
                product: inputProduct,
                role: 'feedstock',
                perSecond: (recipe.requireCost[index] / recipe.duration) * rateScale
            })),
            ...(recipe.operatingInputs ?? []).map((input): InputRate => ({
                product: input.product,
                role: 'operating',
                // Already units/s: do not divide by duration a second time.
                perSecond: input.perSecond * rateScale
            }))
        ]
        const outputRates: ProductRate[] = recipe.yield.map((output, index) => ({
            product: output,
            perSecond: (recipe.yieldQuantity[index] / recipe.duration) * rateScale
        }))
        if (![rateScale, ...inputRates.map(input => input.perSecond), ...outputRates.map(output => output.perSecond)]
            .every(value => Number.isFinite(value) && value >= 0)) {
            dataIssues.push(`${recipe.key}: 생산 비율이 계산 가능한 수치 범위를 벗어났습니다.`)
            return false
        }

        let resolved = true
        for (const input of inputRates) {
            // Preserve operating-resource provenance while expanding its production chain.
            const sourceRole = role === 'operating' ? 'operating' : input.role
            if (!expand(input.product, input.perSecond, sourceRole, [...path, product])) resolved = false
        }
        if (!resolved) return false

        // Coproducts only enter the separate results sink, never the input supply.
        for (const output of outputRates) {
            if (output.product !== product) addAmount(coproducts, output.product, output.perSecond)
        }

        const stepKey = JSON.stringify([recipe.key, activeEnvironment])
        const existing = steps.get(stepKey)
        if (existing) {
            inputRates.forEach((input, index) => { existing.inputs[index].perSecond += input.perSecond })
            outputRates.forEach((output, index) => { existing.outputs[index].perSecond += output.perSecond })
        } else {
            steps.set(stepKey, {
                key: recipe.key,
                facility: recipe.facility,
                name: recipe.name ?? recipe.yield.join(' + '),
                direction: recipe.direction,
                durationSeconds: recipe.duration,
                environmentId: activeEnvironment || undefined,
                inputs: inputRates,
                outputs: outputRates
            })
        }
        return true
    }

    if (!targetProduct.trim() || !Number.isFinite(targetPerSecond) || targetPerSecond <= 0) {
        dataIssues.push('목표 상품과 0보다 큰 유한한 초당 생산량을 입력해 주세요.')
    } else {
        expand(targetProduct, targetPerSecond, 'feedstock', [])
    }

    const allChoices = [...recipeOptions.values()]
    const recipeChoicesRequired = allChoices.filter(choice => !choice.selectedKey)
    let status: CalculationResult['status'] = 'calculated'
    if (dataIssues.length > 0) status = 'data-issues'
    else if (cyclicDependencies.length > 0) status = 'cyclic-dependency'
    else if (recipeChoicesRequired.length > 0) status = 'needs-recipe-choice'

    return {
        target: { product: targetProduct, perSecond: targetPerSecond },
        complete: status === 'calculated',
        status,
        requiredInputs: [...inputNeeds.entries()].map(([key, perSecond]) => {
            const [role, product] = key.split('\u0000')
            return { product, role: role as InputRole, perSecond }
        }).sort((a, b) => a.product.localeCompare(b.product) || a.role.localeCompare(b.role)),
        byproducts: [...coproducts.entries()].map(([product, perSecond]) => ({ product, perSecond }))
            .sort((a, b) => a.product.localeCompare(b.product)),
        recycledInputs: [],
        recycledOutputs: [],
        recipeSteps: [...steps.values()],
        recipeOptions: allChoices,
        environmentIds: [...environmentIds],
        recipeChoicesRequired,
        cyclicDependencies,
        dataIssues
    }
}

interface RouteNode {
    product: string
    role: InputRole
    recipe?: RegisteredRecipe
    environmentId?: string
    primaryRate: number
    inputs: Array<{ product: string; role: InputRole; perSecond: number; node: number }>
    outputs: ProductRate[]
}

export interface RouteRequest {
    product: string
    perSecond: number
    options: CalculationOptions
}

function collectRoute(request: RouteRequest) {
    const nodes: RouteNode[] = []
    const visited = new Map<string, number>()
    const choices = new Map<string, RecipeChoice>()
    const issues: string[] = []
    const cycles: string[][] = []
    const { options } = request

    function visit(product: string, role: InputRole, path: string[]): number {
        const key = `${role}\u0000${product}`
        const previous = visited.get(key)
        if (previous !== undefined) {
            const start = path.indexOf(product)
            if (start !== -1) cycles.push([...path.slice(start), product])
            return previous
        }
        const index = nodes.length
        const node: RouteNode = { product, role, primaryRate: 1, inputs: [], outputs: [] }
        nodes.push(node)
        visited.set(key, index)
        if (options.externalProducts?.includes(product)) return index
        const all = producers.get(product) ?? []
        if (!all.length) return index
        const environment = options.environments?.[product] ?? ''
        if (environment && !environmentResourceDefinitions.some(definition => definition.id === environment)) {
            issues.push(`${product}: 알 수 없는 환경 ID ${environment}`)
            return index
        }
        const valid = all.filter(candidate => {
            const correct = (candidate.environmentRequirements ?? []).every(condition =>
                environmentResourceDefinitions.some(definition => definition.id === condition.id) &&
                (condition.state === 'present' || condition.state === 'absent'))
            if (!correct) issues.push(`${candidate.key}: 환경 조건의 ID 또는 state를 확인해 주세요.`)
            return correct && isRecipeAvailable(candidate, environment)
        })
        const recipe = selectRecipe(valid, all, options.recipeChoices?.[product])
        if (all.length > 1 || all.some(candidate => candidate.environmentRequirements?.length)) {
            choices.set(product, {
                product, requiredPerSecond: request.perSecond, selectedKey: recipe?.key,
                candidates: describeRecipeChoices(all),
            })
        }
        if (!valid.length) issues.push(`${product}: ${environment || '환경 미조성'} 상태에서 유효한 생산 레시피가 없습니다.`)
        if (!recipe) return index
        if (recipe.require.length !== recipe.requireCost.length || recipe.yield.length !== recipe.yieldQuantity.length ||
            !Number.isFinite(recipe.duration) || recipe.duration <= 0 ||
            recipe.requireCost.some(value => !Number.isFinite(value) || value < 0) ||
            recipe.yieldQuantity.some(value => !Number.isFinite(value) || value <= 0) ||
            [...recipe.require, ...recipe.yield].some(value => typeof value !== 'string' || !value.trim()) ||
            recipe.operatingInputs?.some(input => !input.product?.trim() || !Number.isFinite(input.perSecond) || input.perSecond < 0)) {
            issues.push(`${recipe.key}: 시간·수량·품목 또는 운전 소모량이 올바르지 않습니다.`)
            return index
        }
        node.recipe = recipe
        node.environmentId = environment || undefined
        node.outputs = recipe.yield.map((output, i) => ({ product: output, perSecond: recipe.yieldQuantity[i] / recipe.duration }))
        node.primaryRate = node.outputs.filter(output => output.product === product).reduce((sum, output) => sum + output.perSecond, 0)
        const inputs: InputRate[] = [
            ...recipe.require.map((input, i): InputRate => ({ product: input, role: 'feedstock', perSecond: recipe.requireCost[i] / recipe.duration })),
            ...(recipe.operatingInputs ?? []).map((input): InputRate => ({ ...input, role: 'operating' })),
        ]
        if (!(node.primaryRate > 0) || [...inputs, ...node.outputs].some(rate => !Number.isFinite(rate.perSecond))) {
            issues.push(`${recipe.key}: 생산 비율이 계산 가능한 수치 범위를 벗어났습니다.`)
            return index
        }
        node.inputs = inputs.filter(input => input.perSecond > 0).map(input => {
            const sourceRole = role === 'operating' ? 'operating' : input.role
            return { ...input, role: sourceRole, node: visit(input.product, sourceRole, [...path, product]) }
        })
        return index
    }
    if (!request.product.trim() || !Number.isFinite(request.perSecond) || request.perSecond <= 0) {
        issues.push('목표 상품과 0보다 큰 유한한 초당 생산량을 입력해 주세요.')
    } else visit(request.product, 'feedstock', [])
    return { request, nodes, choices, issues, cycles }
}

/** Solve selected production routes together; only coproducts may cross item boundaries. */
export function calculateSelectedRoutes(requests: readonly RouteRequest[], recycleByproducts = false): CalculationResult[] {
    const graphs = requests.map(collectRoute)
    const results: Array<CalculationResult | undefined> = Array(requests.length)
    const ready = graphs.flatMap((graph, row) => {
        if (!graph.issues.length && [...graph.choices.values()].every(choice => choice.selectedKey)) return [row]
        results[row] = calculatePartialResources(graph.request.product, graph.request.perSecond, graph.request.options)
        return []
    })

    function solveRows(rows: number[], recycle: boolean): boolean {
        if (!rows.length) return true
        const offsets = new Map<number, number>()
        const balance: BalanceNode[] = []
        rows.forEach(row => {
            offsets.set(row, balance.length)
            const graph = graphs[row]
            const offset = balance.length
            graph.nodes.forEach((node, i) => balance.push({
                row, product: node.product, demand: i === 0 ? graph.request.perSecond : 0,
                inputs: node.inputs.map(input => ({ node: offset + input.node, quantity: input.perSecond / node.primaryRate })),
                byproducts: node.outputs.filter(output => output.product !== node.product)
                    .map(output => ({ product: output.product, quantity: output.perSecond / node.primaryRate })),
            }))
        })
        const solution = solveMaterialBalance(balance, recycle)
        const invalidRates = solution.status === 'solved' && rows.some(row => graphs[row].nodes.some((node, i) => {
            const load = solution.production[offsets.get(row)! + i] / node.primaryRate
            return ![load, ...node.inputs.map(input => input.perSecond * load), ...node.outputs.map(output => output.perSecond * load)]
                .every(value => Number.isFinite(value) && value >= 0)
        }))
        if (solution.status !== 'solved' || invalidRates) {
            if (rows.length > 1) return false
            const row = rows[0]
            const graph = graphs[row]
            const partial = calculatePartialResources(graph.request.product, graph.request.perSecond, graph.request.options)
            results[row] = { ...partial, complete: false,
                status: solution.status === 'infeasible' ? 'cyclic-dependency' : 'data-issues',
                cyclicDependencies: graph.cycles,
                dataIssues: [...partial.dataIssues, solution.status === 'infeasible'
                    ? '선택한 경로는 순환 재료를 보충하면서 목표 생산량을 남길 수 없습니다. 다른 공급 경로를 선택해 주세요.'
                    : '투입·산출 균형을 계산 가능한 수치 범위에서 확정하지 못했습니다.'],
            }
            return false
        }
        const consumedCoproducts = new Map<string, number>()
        balance.forEach((node, i) => addAmount(consumedCoproducts, node.product, solution.reused[i]))
        for (const row of rows) {
            const graph = graphs[row]
            const offset = offsets.get(row)!
            const inputs = new Map<string, number>()
            const byproducts = new Map<string, number>()
            const recycledInputs = new Map<string, number>()
            const recycledOutputs = new Map<string, number>()
            const steps = new Map<string, CalculationResult['recipeSteps'][number]>()
            const environmentIds = new Set<string>()
            const choiceRates = new Map<string, number>()
            graph.nodes.forEach((node, i) => {
                const amount = solution.production[offset + i]
                const reused = solution.reused[offset + i]
                if (reused > 0) addAmount(recycledInputs, node.product, reused)
                addAmount(choiceRates, node.product, amount + reused)
                if (amount === 0) return
                if (!node.recipe) {
                    addAmount(inputs, `${node.role}\u0000${node.product}`, amount)
                    return
                }
                const recipe = node.recipe
                const load = amount / node.primaryRate
                const inputRates = node.inputs.map(input => ({ product: input.product, role: input.role, perSecond: input.perSecond * load }))
                const outputRates = node.outputs.map(output => ({ ...output, perSecond: output.perSecond * load }))
                const requiredEnvironments = (recipe.environmentRequirements ?? []).filter(condition => condition.state === 'present').map(condition => condition.id)
                if (node.environmentId) environmentIds.add(node.environmentId)
                requiredEnvironments.forEach(id => environmentIds.add(id))
                for (const output of outputRates) {
                    if (output.product === node.product) continue
                    const consumed = Math.min(output.perSecond, consumedCoproducts.get(output.product) ?? 0)
                    consumedCoproducts.set(output.product, Math.max(0, (consumedCoproducts.get(output.product) ?? 0) - consumed))
                    if (consumed > 0) addAmount(recycledOutputs, output.product, consumed)
                    if (output.perSecond > consumed) addAmount(byproducts, output.product, output.perSecond - consumed)
                }
                const key = JSON.stringify([recipe.key, node.environmentId ?? ''])
                const existing = steps.get(key)
                if (existing) {
                    // Feedstock and operating provenance can produce separate graph nodes.
                    for (const input of inputRates) {
                        const match = existing.inputs.find(other => other.product === input.product && other.role === input.role)
                        if (match) match.perSecond += input.perSecond
                        else existing.inputs.push({ ...input })
                    }
                    outputRates.forEach((output, j) => { existing.outputs[j].perSecond += output.perSecond })
                } else steps.set(key, {
                    key: recipe.key, facility: recipe.facility, name: recipe.name ?? recipe.yield.join(' + '), direction: recipe.direction,
                    durationSeconds: recipe.duration, environmentId: node.environmentId,
                    inputs: inputRates, outputs: outputRates,
                })
            })
            const rates = (totals: Map<string, number>): ProductRate[] => [...totals].map(([product, perSecond]) => ({ product, perSecond }))
                .sort((a, b) => a.product.localeCompare(b.product))
            const recipeOptions = [...graph.choices.values()].map(choice => ({ ...choice, requiredPerSecond: choiceRates.get(choice.product) ?? 0 }))
            results[row] = {
                target: { product: graph.request.product, perSecond: graph.request.perSecond }, complete: true, status: 'calculated',
                requiredInputs: [...inputs].map(([key, perSecond]) => {
                    const [role, product] = key.split('\u0000')
                    return { product, role: role as InputRole, perSecond }
                }).sort((a, b) => a.product.localeCompare(b.product) || a.role.localeCompare(b.role)),
                byproducts: rates(byproducts), recycledInputs: rates(recycledInputs), recycledOutputs: rates(recycledOutputs),
                recipeSteps: [...steps.values()], environmentIds: [...environmentIds], recipeOptions,
                recipeChoicesRequired: [], cyclicDependencies: [], dataIssues: [],
            }
        }
        return true
    }
    if (!recycleByproducts) ready.forEach(row => solveRows([row], false))
    else {
        // Partition independent item groups before building dense balance tables.
        const parent = new Map(ready.map(row => [row, row]))
        const root = (row: number): number => {
            const ancestor = parent.get(row)!
            if (ancestor === row) return row
            const result = root(ancestor)
            parent.set(row, result)
            return result
        }
        const consumers = new Map<string, number[]>()
        for (const row of ready) for (const node of graphs[row].nodes) {
            const rows = consumers.get(node.product) ?? []
            if (!rows.includes(row)) rows.push(row)
            consumers.set(node.product, rows)
        }
        for (const row of ready) for (const node of graphs[row].nodes) for (const output of node.outputs) {
            if (output.product === node.product) continue
            for (const consumer of consumers.get(output.product) ?? []) parent.set(root(consumer), root(row))
        }
        const groups = new Map<number, number[]>()
        for (const row of ready) {
            const id = root(row)
            groups.set(id, [...(groups.get(id) ?? []), row])
        }
        for (const group of groups.values()) {
            if (solveRows(group, true)) continue
            // An impossible item must not prevent unrelated items from being calculated.
            const feasible = group.filter(row => solveRows([row], true))
            if (!solveRows(feasible, true)) {
                for (const row of feasible) {
                    const result = results[row]!
                    results[row] = { ...result, complete: false, status: 'data-issues',
                        dataIssues: [...result.dataIssues, '항목 간 부산물 재활용의 투입·산출 균형을 확정하지 못했습니다.'],
                    }
                }
            }
        }
    }
    return results.map(result => result!)
}

/** Continuous steady-state rates, including productive primary-material cycles. */
export function calculateResources(targetProduct: string, targetPerSecond: number, options: CalculationOptions = {}): CalculationResult {
    return calculateSelectedRoutes([{ product: targetProduct, perSecond: targetPerSecond, options }], options.recycleByproducts)[0]
}

/** Calculate targets with common choices; share coproducts only when explicitly enabled. */
export function calculateResourcesForTargets(
    targets: ProductRate[],
    options: CalculationOptions = {}
): MultiCalculationResult {
    return combineCalculationResults(calculateSelectedRoutes(targets.map(target => ({
        product: target.product, perSecond: target.perSecond, options,
    })), options.recycleByproducts))
}

/** Sum independently selected production routes without recalculating them using shared choices. */
export function combineCalculationResults(results: CalculationResult[]): MultiCalculationResult {
    const targetTotals = new Map<string, number>()
    const inputTotals = new Map<string, number>()
    const coproductTotals = new Map<string, number>()
    const recycledInputTotals = new Map<string, number>()
    const recycledOutputTotals = new Map<string, number>()
    const choices = new Map<string, RecipeChoice>()
    const steps = new Map<string, CalculationResult['recipeSteps'][number]>()
    const cycles = new Map<string, string[]>()
    const issues = new Set<string>()
    const environmentIds = new Set<string>()

    if (results.length === 0) issues.add('목표 품목을 1개 이상 추가해 주세요.')
    for (const result of results) {
        for (const id of result.environmentIds) environmentIds.add(id)
        addAmount(targetTotals, result.target.product, result.target.perSecond)
        for (const input of result.requiredInputs) {
            addAmount(inputTotals, `${input.role}\u0000${input.product}`, input.perSecond)
        }
        for (const output of result.byproducts) addAmount(coproductTotals, output.product, output.perSecond)
        for (const input of result.recycledInputs ?? []) addAmount(recycledInputTotals, input.product, input.perSecond)
        for (const output of result.recycledOutputs ?? []) addAmount(recycledOutputTotals, output.product, output.perSecond)
        for (const choice of result.recipeOptions) {
            const choiceKey = JSON.stringify([choice.product, choice.selectedKey ?? null])
            const existing = choices.get(choiceKey)
            choices.set(choiceKey, {
                ...choice,
                requiredPerSecond: (existing?.requiredPerSecond ?? 0) + choice.requiredPerSecond
            })
        }
        for (const step of result.recipeSteps) {
            const stepKey = JSON.stringify([step.key, step.environmentId ?? ''])
            const existing = steps.get(stepKey)
            if (existing) {
                for (const input of step.inputs) {
                    const match = existing.inputs.find(other => other.product === input.product && other.role === input.role)
                    if (match) match.perSecond += input.perSecond
                    else existing.inputs.push({ ...input })
                }
                step.outputs.forEach((output, index) => { existing.outputs[index].perSecond += output.perSecond })
            } else {
                steps.set(stepKey, {
                    ...step,
                    inputs: step.inputs.map(input => ({ ...input })),
                    outputs: step.outputs.map(output => ({ ...output }))
                })
            }
        }
        for (const cycle of result.cyclicDependencies) cycles.set(JSON.stringify(cycle), cycle)
        for (const issue of result.dataIssues) issues.add(issue)
    }

    for (const totals of [targetTotals, inputTotals, coproductTotals, recycledInputTotals, recycledOutputTotals]) {
        if ([...totals.values()].some(value => !Number.isFinite(value))) {
            issues.add('목표 생산량 또는 자원 합계가 계산 가능한 수치 범위를 벗어났습니다.')
        }
    }
    const recipeOptions = [...choices.values()]
    const recipeChoicesRequired = recipeOptions.filter(choice => !choice.selectedKey)
    let status: CalculationResult['status'] = 'calculated'
    if (issues.size > 0) status = 'data-issues'
    else if (cycles.size > 0) status = 'cyclic-dependency'
    else if (recipeChoicesRequired.length > 0) status = 'needs-recipe-choice'

    return {
        targets: [...targetTotals].map(([product, perSecond]) => ({ product, perSecond })),
        complete: status === 'calculated',
        status,
        requiredInputs: [...inputTotals].map(([key, perSecond]) => {
            const [role, product] = key.split('\u0000')
            return { product, role: role as InputRole, perSecond }
        }).sort((a, b) => a.product.localeCompare(b.product) || a.role.localeCompare(b.role)),
        byproducts: [...coproductTotals].map(([product, perSecond]) => ({ product, perSecond }))
            .sort((a, b) => a.product.localeCompare(b.product)),
        recycledInputs: [...recycledInputTotals].map(([product, perSecond]) => ({ product, perSecond })),
        recycledOutputs: [...recycledOutputTotals].map(([product, perSecond]) => ({ product, perSecond })),
        recipeSteps: [...steps.values()],
        recipeOptions,
        environmentIds: [...environmentIds],
        recipeChoicesRequired,
        cyclicDependencies: [...cycles.values()],
        dataIssues: [...issues]
    }
}
