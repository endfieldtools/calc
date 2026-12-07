import { Facility } from '../recipe/FacilityList'
import type { EnvironmentRequirement, EnvironmentSettings, PhaseDirection, Recipe } from '../recipe/types'
import { environmentResourceDefinitions } from '../integration/environmentResources'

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
}

export interface CalculationResult {
    target: ProductRate
    complete: boolean
    status: 'calculated' | 'needs-recipe-choice' | 'cyclic-dependency' | 'data-issues'
    requiredInputs: InputRate[]
    byproducts: ProductRate[]
    recipeSteps: Array<{
        key: string
        facility: string
        name: string
        direction?: PhaseDirection
        durationSeconds: number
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

/**
 * Expands a target production rate through user-selected recipes.
 * Uses continuous rates: no inventory, integer cycle rounding, capacity limit,
 * automatic route optimization, or reuse of coproducts.
 */
export function calculateResources(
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

        const existing = steps.get(recipe.key)
        if (existing) {
            inputRates.forEach((input, index) => { existing.inputs[index].perSecond += input.perSecond })
            outputRates.forEach((output, index) => { existing.outputs[index].perSecond += output.perSecond })
        } else {
            steps.set(recipe.key, {
                key: recipe.key,
                facility: recipe.facility,
                name: recipe.name ?? recipe.yield.join(' + '),
                direction: recipe.direction,
                durationSeconds: recipe.duration,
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
        recipeSteps: [...steps.values()],
        recipeOptions: allChoices,
        environmentIds: [...environmentIds],
        recipeChoicesRequired,
        cyclicDependencies,
        dataIssues
    }
}

/** Calculate each requested product independently, then sum inputs and coproducts. */
export function calculateResourcesForTargets(
    targets: ProductRate[],
    options: CalculationOptions = {}
): MultiCalculationResult {
    return combineCalculationResults(targets.map(target => calculateResources(target.product, target.perSecond, options)))
}

/** Sum independently selected production routes without recalculating them using shared choices. */
export function combineCalculationResults(results: CalculationResult[]): MultiCalculationResult {
    const targetTotals = new Map<string, number>()
    const inputTotals = new Map<string, number>()
    const coproductTotals = new Map<string, number>()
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
        for (const choice of result.recipeOptions) {
            const choiceKey = JSON.stringify([choice.product, choice.selectedKey ?? null])
            const existing = choices.get(choiceKey)
            choices.set(choiceKey, {
                ...choice,
                requiredPerSecond: (existing?.requiredPerSecond ?? 0) + choice.requiredPerSecond
            })
        }
        for (const step of result.recipeSteps) {
            const existing = steps.get(step.key)
            if (existing) {
                step.inputs.forEach((input, index) => { existing.inputs[index].perSecond += input.perSecond })
                step.outputs.forEach((output, index) => { existing.outputs[index].perSecond += output.perSecond })
            } else {
                steps.set(step.key, {
                    ...step,
                    inputs: step.inputs.map(input => ({ ...input })),
                    outputs: step.outputs.map(output => ({ ...output }))
                })
            }
        }
        for (const cycle of result.cyclicDependencies) cycles.set(JSON.stringify(cycle), cycle)
        for (const issue of result.dataIssues) issues.add(issue)
    }

    for (const totals of [targetTotals, inputTotals, coproductTotals]) {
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
        recipeSteps: [...steps.values()],
        recipeOptions,
        environmentIds: [...environmentIds],
        recipeChoicesRequired,
        cyclicDependencies: [...cycles.values()],
        dataIssues: [...issues]
    }
}
