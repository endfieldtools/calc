import test from 'node:test'
import assert from 'node:assert/strict'
import { solveMaterialBalance } from '../src/Utility/solveMaterialBalance.ts'
import { calculateResources, calculateSelectedRoutes, getRecipeCandidates } from '../src/Utility/calculateRecipeResources.ts'
import { calculationOptions, createProductionPlan } from '../src/integration/productionPlan.ts'
import { Product } from '../src/integration/BindingData.ts'
import { regionGoodsData } from '../src/data/RegionGoodsData.ts'

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-8, `${actual} != ${expected}`)
const rate = (rates, product) => rates.filter(item => item.product === product).reduce((sum, item) => sum + item.perSecond, 0)
const external = (product, row = 0) => ({ row, product, demand: 0, inputs: [], byproducts: [] })

test('primary-material cycles produce a net crop without consuming startup inventory', () => {
    for (const recycleByproducts of [false, true]) {
        const result = calculateResources('sandleaf', 0.5, calculationOptions({}, {}, recycleByproducts))
        assert.equal(result.complete, true)
        assert.deepEqual(result.requiredInputs, [])
        assert.deepEqual(result.byproducts, [])
        assert.deepEqual(result.cyclicDependencies, [])
        assert.deepEqual(result.recycledInputs, [])
        const planting = result.recipeSteps.find(step => step.facility === 'plantingUnit')
        const extraction = result.recipeSteps.find(step => step.facility === 'seedPickingUnit')
        close(rate(planting.outputs, 'sandleaf'), 1)
        close(rate(planting.inputs, 'sandleaf seed'), 1)
        close(rate(extraction.outputs, 'sandleaf seed'), 1)
        close(rate(extraction.inputs, 'sandleaf'), 0.5)
    }
})

test('a loop that returns the same quantity cannot meet positive net demand', () => {
    const nodes = [
        { ...external('solid'), demand: 1, inputs: [{ node: 1, quantity: 2 }] },
        { ...external('gas'), inputs: [{ node: 0, quantity: 0.5 }] },
    ]
    assert.equal(solveMaterialBalance(nodes, false).status, 'infeasible')
    assert.equal(solveMaterialBalance(nodes, true).status, 'infeasible')
    assert.equal(solveMaterialBalance([{ ...external('crop'), demand: 1, inputs: [{ node: 0, quantity: 1.1 }] }], false).status, 'infeasible')
})

test('one crop seed per crop has no surplus, but an external seed supply breaks the loop', () => {
    const equalYield = [
        { ...external('crop'), demand: 1, inputs: [{ node: 1, quantity: 1 }] },
        { ...external('seed'), inputs: [{ node: 0, quantity: 1 }] },
    ]
    assert.equal(solveMaterialBalance(equalYield, false).status, 'infeasible')
    equalYield[1].inputs = []
    const supplied = solveMaterialBalance(equalYield, false)
    assert.equal(supplied.status, 'solved')
    supplied.production.forEach(value => close(value, 1))
})

test('real phase reversal cannot generate extra heavy xiranite', () => {
    const forward = getRecipeCandidates('heavy xiragen').find(recipe => recipe.direction === 'solid-to-gas')
    const reverse = getRecipeCandidates('heavy xiranite').find(recipe => recipe.direction === 'gas-to-solid')
    const result = calculateResources('heavy xiranite', 1, calculationOptions({
        'heavy xiranite': reverse.key, 'heavy xiragen': forward.key,
    }))
    assert.equal(result.complete, false)
    assert.equal(result.status, 'cyclic-dependency')
    assert.ok(result.dataIssues.some(issue => issue.includes('목표 생산량')))
})

test('acid coproduct reuse is optional and changes net inputs without changing recipe data', () => {
    const options = { externalProducts: ['cuprium powder', 'precipitation acid'], recipeChoices: {} }
    const off = calculateResources('hetonite solution', 1, options)
    const on = calculateResources('hetonite solution', 1, { ...options, recycleByproducts: true })
    assert.equal(off.complete, true)
    assert.equal(on.complete, true)
    close(rate(off.requiredInputs, 'precipitation acid'), 4)
    close(rate(off.byproducts, 'precipitation acid'), 1)
    close(rate(on.requiredInputs, 'precipitation acid'), 3)
    close(rate(on.requiredInputs, 'cuprium powder'), 4)
    close(rate(on.recycledInputs, 'precipitation acid'), 1)
    close(rate(on.recycledOutputs, 'precipitation acid'), 1)
    close(rate(on.byproducts, 'precipitation acid'), 0)
})

test('shared coproducts reduce a different item demand and the producing workload', () => {
    // Product A requires Q and returns X. Product B requires X, whose normal
    // producer requires ore. Recycling leaves both final targets untouched.
    const nodes = [
        { ...external('A'), demand: 1, inputs: [{ node: 1, quantity: 1 }], byproducts: [{ product: 'X', quantity: 1 }] },
        external('Q'),
        { ...external('B', 1), demand: 1, inputs: [{ node: 3, quantity: 1 }] },
        { ...external('X', 1), inputs: [{ node: 4, quantity: 2 }] },
        external('ore', 1),
    ]
    const off = solveMaterialBalance(nodes, false)
    const on = solveMaterialBalance(nodes, true)
    assert.equal(off.status, 'solved')
    assert.equal(on.status, 'solved')
    close(off.production[4], 2)
    close(on.production[3], 0)
    close(on.production[4], 0)
    close(on.reused[3], 1)
    close(on.production[0], 1)
    close(on.production[2], 1)
})

test('pooled real routes conserve coproduct imports, exports and final targets', () => {
    const options = { externalProducts: ['cuprium powder', 'precipitation acid'] }
    const requests = [
        { product: 'hetonite solution', perSecond: 1, options },
        { product: 'cuprium solution', perSecond: 2, options },
    ]
    const on = calculateSelectedRoutes(requests, true)
    assert.ok(on.every(result => result.complete))
    close(on.reduce((sum, result) => sum + rate(result.requiredInputs, 'precipitation acid'), 0), 5)
    close(on.reduce((sum, result) => sum + rate(result.recycledInputs, 'precipitation acid'), 0), 1)
    close(on.reduce((sum, result) => sum + rate(result.recycledOutputs, 'precipitation acid'), 0), 1)
    assert.deepEqual(on.map(result => result.target.perSecond), [1, 2])
    const reversed = calculateSelectedRoutes([...requests].reverse(), true)
    close(reversed.reduce((sum, result) => sum + rate(result.requiredInputs, 'precipitation acid'), 0), 5)
})

test('unresolved routes do not donate guessed coproducts to other items', () => {
    const results = calculateSelectedRoutes([
        { product: 'hetonite solution', perSecond: 1, options: {} },
        { product: 'precipitation acid', perSecond: 2, options: { externalProducts: ['precipitation acid'] } },
    ], true)
    assert.equal(results[0].complete, false)
    assert.equal(results[1].complete, true)
    close(rate(results[1].requiredInputs, 'precipitation acid'), 2)
    assert.deepEqual(results[1].recycledInputs, [])
})

test('battery routes include the seed cycle without external crop consumption and zero rows stay inactive', () => {
    const reverse = getRecipeCandidates('xiranite').find(recipe => recipe.direction === 'gas-to-solid')
    const items = [{ productId: Product.LC_Wuling_Battery, multiplierInput: '1', recipeChoices: { xiranite: reverse.key } }]
    const plan = createProductionPlan(items, regionGoodsData[1])
    assert.equal(plan.recycleByproducts, false)
    assert.equal(plan.rows[0].result.complete, true)
    close(rate(plan.result.requiredInputs, 'sandleaf'), 0)
    close(rate(plan.result.requiredInputs, 'sandleaf seed'), 0)
    assert.ok(plan.result.recipeSteps.some(step => step.facility === 'plantingUnit'))
    assert.ok(plan.result.recipeSteps.some(step => step.facility === 'seedPickingUnit'))
    const inactive = createProductionPlan([{ ...items[0], multiplierInput: '0' }], regionGoodsData[1], {}, true)
    assert.equal(inactive.result, null)
})

test('small positive demand is preserved and unsupported numerical ranges never become a success', () => {
    const tiny = solveMaterialBalance([{ ...external('ore'), demand: 1e-20 }], false)
    assert.equal(tiny.status, 'solved')
    assert.equal(tiny.production[0], 1e-20)
    assert.equal(solveMaterialBalance([{ ...external('ore'), demand: Infinity }], false).status, 'numerical-error')
    const mixed = solveMaterialBalance([
        { ...external('ore'), demand: 1e20 },
        { ...external('gas', 1), demand: 1e-20 },
    ], true)
    if (mixed.status === 'solved') assert.ok(mixed.production[1] > 0)
})
