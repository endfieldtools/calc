import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readdirSync } from 'node:fs'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { regionGoodsData } from '../src/data/RegionGoodsData.ts'
import { ValleyIVGoods } from '../src/data/ValleyIV_goods.ts'
import { WulingGoods } from '../src/data/Wuling_goods.ts'
import { createProductionPlan, calculationOptions, baseRate } from '../src/integration/productionPlan.ts'
import { aggregateRates, displayRate, multiplierFromRate } from '../src/integration/rates.ts'
import { calculateResources } from '../src/Utility/calculateRecipeResources.ts'
import App from '../src/App.tsx'
import ResourceResults from '../src/ResourceResults.tsx'
import { RecipeRouteContent } from '../src/RecipeRouteDialog.tsx'
import Production from '../src/production.tsx'
import ResourceConsumption from '../src/ResourceConsumption.tsx'
import ResourceTable from '../src/ResourceTable.tsx'
import GoodsInfo from '../src/GoodsInfo.tsx'
import { productImage } from '../src/integration/productImages.ts'
import { Product } from '../src/integration/BindingData.ts'
import { externalSupplyProducts } from '../src/data/externalSupplyProducts.ts'
import { Facility } from '../src/recipe/FacilityList.ts'

const options = calculationOptions({})
const valley = regionGoodsData[0]
const wuling = regionGoodsData[1]
const lcBattery = Product.LC_Valley_Battery
const item = (productId, multiplierInput) => ({ productId, multiplierInput })
const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`)
const rate = (result, product) => aggregateRates(result.requiredInputs).find(input => input.product === product)?.perSecond ?? 0
const candidatesFor = product => calculateResources(product, 1, options).recipeOptions.find(choice => choice.product === product).candidates
const facilityKey = (product, facility) => candidatesFor(product).find(route => route.facility === facility).key

test('the common image registry covers all 41 supplied item assets with existing, case-correct file paths', () => {
    const products = [...new Set(Object.values(Product))]
    const paths = products.map(productImage).filter(path => path !== undefined)
    const files = ['Product_photo'].flatMap(folder => {
        const directory = new URL(`../src/${folder}/`, import.meta.url)
        return readdirSync(directory).filter(name => name.endsWith('.png')).map(name => new URL(name, directory).href)
    })
    assert.equal(paths.length, 41)
    assert.equal(new Set(paths).size, 41)
    assert.deepEqual([...paths].sort(), [...files].sort())
    for (const path of paths) assert.ok(existsSync(new URL(path)), path)
    assert.equal(externalSupplyProducts.filter(id => productImage(id) !== undefined).length, 14)
    assert.equal(productImage(Product.Sandleaf), new URL('../src/Product_photo/Sandleaf.png', import.meta.url).href)
})

test('all 20 goods select and display their previews using the calculation product ID', () => {
    for (const goodsList of regionGoodsData) {
        for (const goods of goodsList) {
            const path = productImage(goods.productId)
            assert.ok(path, goods.productId)
            const html = renderToStaticMarkup(createElement(GoodsInfo, { goods, goodsList, focusOnMount: false, onGoodsChange() {} }))
            assert.ok(html.includes(`value="${goods.productId}" selected=""`), goods.productId)
            assert.ok(html.includes(`src="${path}"`), goods.productId)
            assert.equal((html.match(/<img\b/g) ?? []).length, 1)
        }
    }
})

test('unregistered IDs, names and resources without supplied assets have no invented image path', () => {
    for (const id of ['unregistered product', 'toString', '0001', valley[0].name, Product.Cuprium, Product.Wood]) {
        assert.equal(productImage(id), undefined, id)
    }
})

test('all 20 selectable products are linked to a production recipe', () => {
    const goods = regionGoodsData.flat()
    assert.equal(goods.length, 20)
    assert.equal(new Set(goods.map(entry => entry.productId)).size, 20)
    for (const entry of goods) {
        assert.ok(entry.productId, entry.name)
        const result = calculateResources(entry.productId, baseRate(entry), options)
        assert.ok(!result.requiredInputs.some(input => input.product === entry.productId), entry.productId)
        assert.ok(result.recipeSteps.length || result.recipeOptions.length, entry.productId)
    }
})

test('regional lists select products by ID regardless of order and reject products from the other region', () => {
    assert.deepEqual(valley.map(goods => goods.productId), ValleyIVGoods)
    assert.deepEqual(wuling.map(goods => goods.productId), WulingGoods)
    const request = [item(lcBattery, '1')]
    assert.deepEqual(createProductionPlan(request, [...valley].reverse()), createProductionPlan(request, valley))
    const wrongRegion = createProductionPlan(request, wuling)
    assert.equal(wrongRegion.result, null)
    assert.equal(wrongRegion.inputIssues.length, 1)
})

test('Heavy Xiranite keeps its original resource totals when the base summary route is selected', () => {
    const heavyId = Product.Heavy_Xiranite
    const routes = candidatesFor(Product.Heavy_Xiranite)
    assert.deepEqual(routes.map(route => route.facility), ['SGTransmutingUnit', 'baseSummary', 'forgeOfEquilibrium', 'forgeOfTheSky'])
    const base = routes.find(route => route.facility === 'baseSummary')
    const heavy = createProductionPlan([item(heavyId, '1')], wuling, { [Product.Heavy_Xiranite]: base.key })
    assert.equal(heavy.result.complete, true)
    close(heavy.rows[0].perSecond * 60, 12)
    close(rate(heavy.result, 'cuprium ore') * 60, 30)
    close(rate(heavy.result, 'xiragen') * 60, 60)
    close(rate(heavy.result, 'inergen') * 60, 18)
})

test('duplicate goods keep different routes and sum their actual inputs independently', () => {
    const id = Product.Heavy_Xiranite
    const choices = facility => ({ [id]: facilityKey(id, facility) })
    const rows = [
        { ...item(id, '1'), recipeChoices: choices('baseSummary') },
        { ...item(id, '2'), recipeChoices: choices('forgeOfEquilibrium') },
    ]
    const before = structuredClone(rows)
    const plan = createProductionPlan(rows, wuling)
    assert.equal(plan.result.complete, true)
    close(rate(plan.result, 'cuprium ore') * 60, 30)
    close(rate(plan.result, 'luminarite') * 60, 60)
    close(rate(plan.result, 'turbidarite') * 60, 60)
    assert.equal(plan.rows[0].result.recipeOptions[0].selectedKey, rows[0].recipeChoices[id])
    assert.equal(plan.rows[1].result.recipeOptions[0].selectedKey, rows[1].recipeChoices[id])
    assert.deepEqual(rows, before)
    const pending = createProductionPlan([{ ...item(id, '1'), recipeChoices: {} }, rows[1]], wuling)
    assert.equal(pending.result.status, 'needs-recipe-choice')
    assert.ok(pending.result.recipeChoicesRequired.some(choice => choice.product === id))
    close(rate(pending.result, 'luminarite') * 60, 60)
})

test('route popup previews real inputs, coproducts, operating quantities and missing-image placeholders', () => {
    const goods = wuling.find(goods => goods.productId === Product.Cuprium_Part)
    assert.ok(goods)
    const html = renderToStaticMarkup(createElement(RecipeRouteContent, {
        goods, rowIndex: 1, perSecond: baseRate(goods), unit: 'per-hour', recipeChoices: {}, onApply() {}, onClose() {},
    }))
    assert.match(html, /생산 항목 2/)
    assert.match(html, /투입물/)
    assert.match(html, /산출물/)
    assert.match(html, /오염수/)
    assert.match(html, /기체 → 고체/)
    assert.match(html, /가동 자원 \/ 회/)
    assert.match(html, /미등록/)
    assert.ok(html.includes(productImage(Product.Cuprium_Ore)))
    assert.doesNotMatch(html, /src="undefined"/)
})

test('both forges provide usable routes through the same calculator and on-screen recipe choices', () => {
    const equilibriumCases = [
        { product: Product.Heavy_Xiranite, inputs: [['luminarite', 2.5], ['turbidarite', 2.5]] },
        { product: Product.Hetonite, inputs: [['L-cuprium', 2], ['T-cuprium', 2]] },
        { product: 'lucidolite', inputs: [['equiranite', 2], ['equprium', 2]] },
    ]
    for (const { product, inputs } of equilibriumCases) {
        const selected = product === 'lucidolite' ? {} : {
            [product]: candidatesFor(product).find(route => route.facility === 'forgeOfEquilibrium').key,
        }
        const result = calculateResources(product, 1, calculationOptions(selected))
        assert.equal(result.complete, true)
        assert.ok(result.recipeSteps.some(step => step.facility === 'forgeOfEquilibrium'))
        for (const [input, quantity] of inputs) close(rate(result, input), quantity)
    }

    const skyRoutes = candidatesFor(Product.Xiranite).filter(route => route.facility === 'forgeOfTheSky')
    assert.equal(skyRoutes.length, 2)
    const carbonRoute = skyRoutes.find(route => route.name === 'carbon + clean water')
    const stabilizedRoute = skyRoutes.find(route => route.name === 'stabilized carbon + clean water')
    const fromBuckflower = candidatesFor('carbon').find(route => route.name === 'buckflower')
    const fromSandleaf = candidatesFor('carbon powder').find(route => route.facility === 'refiningUnit')
    const skyChoices = { [Product.Xiranite]: carbonRoute.key, carbon: fromBuckflower.key }
    const xiranite = calculateResources(Product.Xiranite, 1, calculationOptions(skyChoices))
    assert.equal(xiranite.complete, true)
    close(rate(xiranite, 'buckflower'), 1)
    close(rate(xiranite, 'clean water'), 1)
    const stabilized = calculateResources(Product.Xiranite, 1, calculationOptions({
        [Product.Xiranite]: stabilizedRoute.key, 'carbon powder': fromSandleaf.key,
    }))
    assert.equal(stabilized.complete, true)
    assert.ok(rate(stabilized, 'sandleaf') > 0)
    close(rate(stabilized, 'clean water'), 1)

    const heavySky = candidatesFor(Product.Heavy_Xiranite).find(route => route.facility === 'forgeOfTheSky')
    const effluent = candidatesFor('xircon effluent').find(route => route.facility === 'crucibleReactor')
    const sewage = candidatesFor('sewage').find(route => route.facility === 'refiningUnit')
    const heavy = calculateResources(Product.Heavy_Xiranite, 1, calculationOptions({
        ...skyChoices, [Product.Heavy_Xiranite]: heavySky.key, 'xircon effluent': effluent.key, sewage: sewage.key,
        [Product.Liquid_Xiranite]: facilityKey(Product.Liquid_Xiranite, 'crucibleReactor'),
        [Product.Cuprium]: facilityKey(Product.Cuprium, 'refiningUnit'),
    }))
    assert.equal(heavy.complete, true)
    const heavyStep = heavy.recipeSteps.find(step => step.key === heavySky.key)
    assert.deepEqual(heavyStep.inputs.map(input => [input.product, input.perSecond]), [['xiranite', 10], ['xircon effluent', 5]])

    const plan = createProductionPlan([item(Product.Xiranite, '1')], wuling)
    const html = renderToStaticMarkup(createElement(RecipeRouteContent, {
        goods: plan.rows[0].goods, rowIndex: 0, perSecond: plan.rows[0].perSecond,
        unit: 'per-minute', recipeChoices: {}, onApply() {}, onClose() {},
    }))
    assert.equal((html.match(/<strong>천화로<\/strong>/g) ?? []).length, 2)
    assert.match(html, /카본 조각/)
    assert.match(html, /stabilized carbon/)
    assert.match(html, /청정수/)
    assert.ok(html.includes(productImage(Product.Clean_Water)))
})

test('one LC Valley battery line: 6/min needs 60 originium ore and 30 amethyst ore per minute', () => {
    const plan = createProductionPlan([item(lcBattery, '1')], valley)
    assert.deepEqual(plan.inputIssues, [])
    assert.equal(plan.result.complete, true)
    close(plan.rows[0].perSecond, 0.1)
    close(rate(plan.result, 'originium ore') * 60, 60)
    close(rate(plan.result, 'amethyst ore') * 60, 30)
})

test('duplicate products and inactive rows: global totals equal the sum of individual results', () => {
    const plan = createProductionPlan([item(lcBattery, '0.5'), item(lcBattery, '1.5'), item(lcBattery, '0')], valley)
    assert.equal(plan.result.complete, true)
    close(plan.result.targets[0].perSecond, 0.2)
    close(rate(plan.result, 'originium ore') * 60, 120)
    assert.deepEqual(aggregateRates(plan.result.requiredInputs), aggregateRates(plan.rows.flatMap(row => row.result?.requiredInputs ?? [])))
    assert.equal(plan.rows[2].result, null)
})

test('minute/hour display and direct quantity input retain the same production rate', () => {
    const base = baseRate(valley.find(goods => goods.productId === lcBattery))
    close(Number(multiplierFromRate('360', base, 'per-hour')), 1)
    close(Number(multiplierFromRate('6', base, 'per-minute')), 1)
    close(displayRate(base, 'per-minute'), 6)
    close(displayRate(base, 'per-hour'), 360)
    const doubleYield = wuling.find(goods => goods.productId === Product.Cuprium_Part)
    close(displayRate(baseRate(doubleYield), 'per-minute'), 12)
    close(Number(multiplierFromRate('720', baseRate(doubleYield), 'per-hour')), 1)
})

test('blank and zero are inactive; negative, nonfinite and overflowing amounts are reported', () => {
    for (const value of ['', '0']) {
        const empty = createProductionPlan([item(lcBattery, value)], valley)
        assert.equal(empty.result, null)
        assert.deepEqual(empty.inputIssues, [])
        assert.equal(empty.rows[0].perSecond, 0)
    }
    for (const value of ['-1', 'Infinity', 'NaN', '1e308']) {
        const plan = createProductionPlan([item(lcBattery, value), item(lcBattery, '1')], valley)
        assert.ok(plan.inputIssues.length > 0, value)
        close(rate(plan.result, 'originium ore') * 60, 60)
    }
})

test('Wuling jincao tea follows the corrected bottle ID through to raw materials', () => {
    const plan = createProductionPlan([item(Product.Jincao_Tea, '1')], wuling, {
        [Product.Cuprium]: facilityKey(Product.Cuprium, 'refiningUnit'),
    })
    assert.equal(plan.result.complete, true)
    close(rate(plan.result, 'cuprium ore') * 60, 120)
    close(rate(plan.result, 'clean water') * 60, 150)
    close(rate(plan.result, 'jincao') * 60, 15)
    assert.ok(!plan.result.requiredInputs.some(input => input.product.includes('bottle_')))
})

test('natural xiragen is counted as an external raw resource', () => {
    const result = calculateResources('xiragen', 0.5, options)
    assert.equal(result.complete, true)
    close(rate(result, 'xiragen'), 0.5)
})

test('operating inputs are scaled as units/second without dividing by recipe duration again', () => {
    const result = calculateResources('aquagen', 1, { externalProducts: ['clean water', 'liquid xiranite'] })
    assert.equal(result.complete, true)
    close(rate(result, 'clean water'), 1)
    close(rate(result, 'liquid xiranite'), 0.2)
    assert.equal(result.requiredInputs.find(input => input.product === 'liquid xiranite').role, 'operating')
})

test('all transmuting recipes are registered in both directions with the same operating values', () => {
    const directions = [
        { recipes: Facility.LGTransmutingUnit, forward: 'liquid-to-gas', reverse: 'gas-to-liquid', count: 6 },
        { recipes: Facility.SGTransmutingUnit, forward: 'solid-to-gas', reverse: 'gas-to-solid', count: 5 },
    ]
    for (const { recipes, forward, reverse, count } of directions) {
        const from = recipes.filter(recipe => recipe.direction === forward)
        const to = recipes.filter(recipe => recipe.direction === reverse)
        assert.equal(from.length, count)
        assert.equal(to.length, count)
        for (const original of from) {
            const matching = to.filter(recipe => recipe.require[0] === original.yield[0] && recipe.yield[0] === original.require[0])
            assert.equal(matching.length, 1, original.name)
            const [reverseRecipe] = matching
            assert.deepEqual(reverseRecipe.requireCost, original.requireCost)
            assert.deepEqual(reverseRecipe.yieldQuantity, original.yieldQuantity)
            assert.deepEqual(reverseRecipe.operatingInputs, original.operatingInputs)
            assert.equal(reverseRecipe.duration, original.duration)
        }
    }

    const heavy = calculateResources(Product.Heavy_Xiranite, 5, {
        externalProducts: [Product.Heavy_Xiragen, Product.Xiragen],
        recipeChoices: { [Product.Heavy_Xiranite]: facilityKey(Product.Heavy_Xiranite, 'SGTransmutingUnit') },
    })
    assert.equal(heavy.complete, true)
    close(rate(heavy, Product.Heavy_Xiragen), 2)
    close(rate(heavy, Product.Xiragen), 1)

    const liquidChoice = facilityKey(Product.Liquid_Xiranite, 'LGTransmutingUnit')
    const loop = calculateResources(Product.Liquid_Xiranite, 1, calculationOptions({
        [Product.Liquid_Xiranite]: liquidChoice,
    }))
    assert.deepEqual(loop.cyclicDependencies, [[Product.Liquid_Xiranite, Product.Liquid_Xiranite]])
})

test('recipe choice is required, applied, and can be changed; cycles are reported', () => {
    const pending = calculateResources('origocrust powder', 1, options)
    assert.equal(pending.status, 'needs-recipe-choice')
    for (const candidate of pending.recipeOptions[0].candidates) {
        const result = calculateResources('origocrust powder', 1, calculationOptions({ 'origocrust powder': candidate.key }))
        assert.equal(result.complete, true)
        close(rate(result, 'originium ore'), 1)
    }
    const gas = calculateResources('xiragen', 1)
    const solid = gas.recipeOptions[0].candidates.find(candidate => candidate.direction === 'solid-to-gas')
    const cycle = calculateResources('xiragen', 1, { recipeChoices: { xiragen: solid.key } })
    assert.equal(cycle.status, 'cyclic-dependency')
    assert.ok(cycle.cyclicDependencies.some(path => path.at(-1) === 'xiragen'))
})

test('a production cycle identifies the affected choices and clears after switching to another supplier', () => {
    const choices = {
        xiranite: candidatesFor('xiranite').find(route => route.name === 'carbon + clean water').key,
        carbon: candidatesFor('carbon').find(route => route.name === 'buckflower').key,
        'xircon effluent': candidatesFor('xircon effluent').find(route => route.facility === 'crucibleReactor').key,
        sewage: candidatesFor('sewage').find(route => route.name === 'xircon + sewage').key,
        [Product.Liquid_Xiranite]: facilityKey(Product.Liquid_Xiranite, 'crucibleReactor'),
        [Product.Cuprium]: facilityKey(Product.Cuprium, 'refiningUnit'),
    }
    const request = [item(Product.SC_Wuling_Battery, '1')]
    const renderResults = recipeChoices => {
        const plan = createProductionPlan(request, wuling, recipeChoices)
        const html = renderToStaticMarkup(createElement(ResourceResults, { plan, unit: 'per-minute', recipeChoices, onRecipeChange() {} }))
        const popup = renderToStaticMarkup(createElement(RecipeRouteContent, {
            goods: plan.rows[0].goods, rowIndex: 0, perSecond: plan.rows[0].perSecond,
            unit: 'per-minute', recipeChoices, onApply() {}, onClose() {},
        }))
        return { result: plan.result, html, popup }
    }
    const blocked = renderResults(choices)
    assert.equal(blocked.result.status, 'cyclic-dependency')
    assert.match(blocked.html, /양정 폐액 → 오염수 → 양정 폐액/)
    assert.match(blocked.html, /부분 계산 결과/)
    assert.match(blocked.html, /생산 항목 1 · 중용량 무릉 배터리 경로 변경/)
    assert.match(blocked.popup, /오염수 공급 경로/)
    assert.match(blocked.popup, /연마기/)
    assert.equal((blocked.popup.match(/현재 선택이 순환 경로에 포함됩니다/g) ?? []).length, 2)
    assert.equal(rate(blocked.result, 'cuprium ore'), 0)

    const alternate = candidatesFor('sewage').find(route => route.facility === 'refiningUnit')
    const resolved = renderResults({ ...choices, sewage: alternate.key })
    assert.equal(resolved.result.complete, true)
    assert.ok(rate(resolved.result, 'cuprium ore') > 0)
    assert.doesNotMatch(resolved.html, /순환 경로|부분 계산 결과/)
})

test('Pyrrolite parts expand through gas-to-solid with reactor gas, and reject the circular gas supplier', () => {
    const target = [item(Product.Pyrrolite_Part, '1')]
    const pending = createProductionPlan(target, wuling)
    assert.equal(pending.result.status, 'needs-recipe-choice')
    const gas = pending.result.recipeOptions.find(choice => choice.product === Product.Pyrrolite_Gas)
    const solidToGas = gas.candidates.find(route => route.direction === 'solid-to-gas')
    const globe = gas.candidates.find(route => route.facility === 'gasReactorGlobe')
    const loop = createProductionPlan(target, wuling, { [gas.product]: solidToGas.key })
    assert.equal(loop.result.status, 'cyclic-dependency')
    assert.deepEqual(loop.result.cyclicDependencies, [[Product.Pyrrolite, Product.Pyrrolite_Gas, Product.Pyrrolite]])

    const hetoniteGas = candidatesFor(Product.Hetonite_Gas).find(route => route.direction === 'solid-to-gas')
    const hetonite = candidatesFor(Product.Hetonite).find(route => route.facility === 'crucibleReactor')
    const resolved = createProductionPlan(target, wuling, {
        [gas.product]: globe.key,
        [Product.Hetonite_Gas]: hetoniteGas.key,
        [Product.Hetonite]: hetonite.key,
        [Product.Hetonite_Solution]: facilityKey(Product.Hetonite_Solution, 'purification'),
        [Product.Cuprium_Solution]: facilityKey(Product.Cuprium_Solution, 'crucibleReactor'),
        [Product.Cuprium]: facilityKey(Product.Cuprium, 'refiningUnit'),
    })
    assert.equal(resolved.result.complete, true)
    const conversion = resolved.result.recipeSteps.find(step => step.direction === 'gas-to-solid')
    assert.equal(conversion.facility, 'SGTransmutingUnit')
    assert.equal(conversion.durationSeconds, 2)
    assert.equal(conversion.inputs.find(input => input.role === 'operating').product, Product.Xiragen)
    close(conversion.outputs.find(output => output.product === Product.Pyrrolite).perSecond * 60, 3)
    close(conversion.inputs.find(input => input.product === Product.Pyrrolite_Gas).perSecond * 60, 3)
    close(conversion.inputs.find(input => input.role === 'operating').perSecond * 60, 0.6)
    close(rate(resolved.result, Product.Xiragen) * 60, 4.2)
    assert.ok(!resolved.result.requiredInputs.some(input => input.product === Product.Pyrrolite))
})

test('rendered app preserves the three original sections and exposes the connected quantity controls', () => {
    const html = renderToStaticMarkup(createElement(App))
    for (const text of ['거점 정보', '생산 설정', '계산 결과', '목표 생산량', '분당', '시간당', '자원 입력값', '부산물 합계']) {
        assert.ok(html.includes(text), text)
    }
    const plan = createProductionPlan([item(lcBattery, '1')], valley)
    const results = renderToStaticMarkup(createElement(ResourceResults, { plan, unit: 'per-hour', recipeChoices: {}, onRecipeChange() {} }))
    assert.ok(results.includes('3,600'))
    assert.ok(results.includes('1,800'))
    assert.ok(!results.includes('계산 완료'))
    assert.ok(!results.includes('calculation-status'))
    assert.ok(!html.includes('production-quantities'))
    assert.ok(!html.includes('단위를 바꿔도 설정한 생산 속도는 유지됩니다.'))
})

test('blank and zero production render zero quantities in the target view in either display unit', () => {
    for (const multiplierInput of ['', '0']) {
        const plan = createProductionPlan([item(lcBattery, multiplierInput)], valley)
        for (const unit of ['per-minute', 'per-hour']) {
            const html = renderToStaticMarkup(createElement(Production, {
                rowIndex: 0, goodsList: valley, multiplierInput,
                calculation: plan.rows[0], unit, onGoodsChange() {}, onMultiplierChange() {},
            }))
            const tables = html.match(/<table\b[^>]*>[\s\S]*?<\/table>/g)
            const configured = tables.find(table => table.includes('<caption>설정 자원 소모량</caption>'))
            assert.ok(configured.includes('오리지늄 광석'))
            assert.ok(configured.includes('자수정 광석'))
            assert.deepEqual([...configured.matchAll(/<td>(.*?)<\/td>/g)].map(match => match[1]), ['0', '0'])
            assert.ok(!html.includes('input-error'))
            assert.ok(!html.includes('<dt>기본 생산량</dt>'))
            assert.ok(!html.includes('<dt>설정 생산량</dt>'))
            assert.ok(!html.includes('<caption>기본 자원 소모량</caption>'))
        }
    }
})

test('the resource switch renders only the selected base or target quantities', () => {
    const plan = createProductionPlan([item(lcBattery, '2')], valley)
    for (const unit of ['per-minute', 'per-hour']) {
        const factor = unit === 'per-hour' ? 60 : 1
        for (const view of ['base', 'target']) {
            const html = renderToStaticMarkup(createElement(ResourceConsumption, {
                calculation: plan.rows[0], unit, view, onViewChange() {},
            }))
            const amountFactor = view === 'target' ? 2 : 1
            const values = [...html.matchAll(/<td>(.*?)<\/td>/g)].map(match => Number(match[1].replaceAll(',', ''))).sort((a, b) => a - b)
            assert.deepEqual(values, [30, 60].map(value => value * amountFactor * factor))
            assert.equal((html.match(/<table\b/g) ?? []).length, 1)
            assert.ok(html.includes(`<caption>${view === 'base' ? '기본' : '설정'} 자원 소모량</caption>`))
            assert.ok(html.includes(`aria-pressed="true">${view === 'base' ? '기본' : '목표'}</button>`))
            assert.ok(!html.includes('기본 관리권 생산량'))
        }
    }
})

test('production resource columns show four or more resources in one quantity row without axis text', () => {
    const products = ['originium ore', 'amethyst ore', 'ferrium ore', 'cuprium ore', 'clean water']
    for (const count of [4, 5]) {
        for (const unit of ['per-minute', 'per-hour']) {
            const seconds = unit === 'per-minute' ? 60 : 3600
            const rates = products.slice(0, count).map((product, index) => ({ product, perSecond: index + 1 }))
            const html = renderToStaticMarkup(createElement(ResourceTable, {
                title: '설정 자원 소모량', rates, unit, layout: 'columns',
            }))
            const header = html.match(/<thead>([\s\S]*?)<\/thead>/)[1]
            const body = html.match(/<tbody>([\s\S]*?)<\/tbody>/)[1]
            assert.equal((header.match(/<th scope="col">/g) ?? []).length, count)
            assert.equal((body.match(/<tr>/g) ?? []).length, 1)
            assert.deepEqual([...body.matchAll(/<td>(.*?)<\/td>/g)].map(match => Number(match[1].replaceAll(',', ''))).sort((a, b) => a - b),
                rates.map(rate => rate.perSecond * seconds))
            assert.ok(!html.includes('<th scope="col">자원</th>'))
            assert.ok(!html.includes('소모량 / 분'))
            assert.ok(!html.includes('소모량 / 시간'))
        }
    }
})

test('the selected image-and-text layout pairs all four resource images with visible names in both views', () => {
    const reactor = candidatesFor(Product.Hetonite).find(route => route.facility === 'crucibleReactor')
    const plan = createProductionPlan([item(Product.Hetonite_Part, '2')], wuling, {
        [Product.Hetonite]: reactor.key,
        [Product.Hetonite_Solution]: facilityKey(Product.Hetonite_Solution, 'purification'),
        [Product.Cuprium_Solution]: facilityKey(Product.Cuprium_Solution, 'crucibleReactor'),
        [Product.Cuprium]: facilityKey(Product.Cuprium, 'refiningUnit'),
    })
    for (const view of ['base', 'target']) {
        const result = view === 'base' ? plan.rows[0].baseResult : plan.rows[0].result
        const resources = aggregateRates(result.requiredInputs)
        assert.equal(resources.length, 4)
        const html = renderToStaticMarkup(createElement(ResourceConsumption, {
            calculation: plan.rows[0], unit: 'per-minute', view, onViewChange() {},
        }))
        const header = html.match(/<thead>([\s\S]*?)<\/thead>/)[1]
        const cells = [...header.matchAll(/<th scope="col">([\s\S]*?)<\/th>/g)].map(match => match[1])
        assert.equal(cells.length, 4)
        for (const [index, resource] of resources.entries()) {
            assert.ok(cells[index].includes(`src="${productImage(resource.product)}"`), resource.product)
            assert.match(cells[index], /<span>[^<]+<\/span>/)
            assert.ok(cells[index].indexOf('<img') < cells[index].indexOf('<span>'))
        }
    }
})

test('resources without registered images retain their names and quantities without broken image elements', () => {
    const rates = [
        { product: 'ferrium ore', perSecond: 1 },
        { product: Product.Sandleaf, perSecond: 2 },
        { product: Product.Wood, perSecond: 3 },
    ]
    const html = renderToStaticMarkup(createElement(ResourceTable, { title: '설정 자원 소모량', rates, unit: 'per-minute', layout: 'columns' }))
    const header = html.match(/<thead>([\s\S]*?)<\/thead>/)[1]
    assert.equal((header.match(/<img\b/g) ?? []).length, 2)
    assert.equal((header.match(/<span>/g) ?? []).length, 3)
    assert.ok(header.includes('샌드리프'))
    assert.ok(header.includes('<span>목재</span>'))
    assert.ok(!header.includes('(레시피 미등록)'))
    assert.ok(!header.includes('src=""'))
    assert.ok(!header.includes('undefined'))
    const body = html.match(/<tbody>([\s\S]*?)<\/tbody>/)[1]
    assert.deepEqual([...body.matchAll(/<td>(.*?)<\/td>/g)].map(match => Number(match[1])).sort((a, b) => a - b), [60, 120, 180])
    const rows = renderToStaticMarkup(createElement(ResourceTable, { title: '전체 자원 소모량', rates, unit: 'per-minute' }))
    assert.equal((rows.match(/<img\b/g) ?? []).length, 0)
})
