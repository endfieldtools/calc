import test from 'node:test'
import assert from 'node:assert/strict'
import { calculateBatteryConsumption } from '../src/integration/batteryConsumption.ts'
import { createProductionPlan } from '../src/integration/productionPlan.ts'
import { createRegionSettings } from '../src/integration/calculatorSettings.ts'
import { Product } from '../src/integration/BindingData.ts'
import { regionGoodsData } from '../src/data/RegionGoodsData.ts'

const close = (actual, expected) => assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} != ${expected}`)
const batteryId = Product.LC_Valley_Battery
const goods = regionGoodsData[0]
const item = multiplierInput => ({ productId: batteryId, multiplierInput })

test('two facilities consume three batteries per minute and reduce value without reducing manufacturing inputs', () => {
    const gross = createProductionPlan([item('1')], goods)
    const net = createProductionPlan([item('1')], goods, {}, false, { [batteryId]: 2 })
    close(net.rows[0].perSecond * 60, 6)
    close(net.rows[0].batteryConsumedPerSecond * 60, 3)
    close(net.rows[0].remainingPerSecond * 60, 3)
    close(net.batteryValueDeductionPerSecond * 60, 48)
    close(net.totalPricePerSecond * 60, 48)
    assert.deepEqual(net.result, gross.result)
})

test('excess demand is a shortage, never a negative remaining output or value', () => {
    const plan = createProductionPlan([item('0.5')], goods, {}, false, { [batteryId]: 3 })
    const balance = plan.batteryConsumption.find(row => row.goods.productId === batteryId)
    close(balance.producedPerSecond * 60, 3)
    close(balance.requiredPerSecond * 60, 4.5)
    close(balance.shortagePerSecond * 60, 1.5)
    close(balance.remainingPerSecond, 0)
    close(plan.batteryValueDeductionPerSecond * 60, 48)
    close(plan.totalPricePerSecond, 0)
})

test('duplicate battery rows share one consumption demand, allocated without double deduction', () => {
    const plan = createProductionPlan([item('1'), item('1')], goods, {}, false, { [batteryId]: 6 })
    close(plan.rows[0].batteryConsumedPerSecond * 60, 6)
    close(plan.rows[1].batteryConsumedPerSecond * 60, 3)
    close(plan.rows[0].remainingPerSecond * 60, 0)
    close(plan.rows[1].remainingPerSecond * 60, 3)
    close(plan.totalPricePerSecond * 60, 48)
    assert.deepEqual(plan, createProductionPlan([item('1'), item('1')], [...goods].reverse(), {}, false, { [batteryId]: 6 }))
})

test('unproduced batteries do not deduct the value of other products', () => {
    const items = [{ productId: Product.SC_Valley_Battery, multiplierInput: '1' }]
    const gross = createProductionPlan(items, goods)
    const net = createProductionPlan(items, goods, {}, false, { [batteryId]: 4 })
    const balance = net.batteryConsumption.find(row => row.goods.productId === batteryId)
    close(balance.shortagePerSecond * 60, 6)
    close(net.totalPricePerSecond, gross.totalPricePerSecond)
    close(net.batteryValueDeductionPerSecond, 0)
})

test('invalid counts are rejected and different battery types never substitute for each other', () => {
    for (const count of [-1, 0.5, Infinity, Number.MAX_SAFE_INTEGER + 1]) {
        const result = calculateBatteryConsumption(goods, [], { [batteryId]: count })
        assert.equal(result.inputIssues.length, 1)
    }
    const otherRegion = calculateBatteryConsumption(regionGoodsData[1], [], { [batteryId]: 4 })
    assert.ok(otherRegion.rows.every(row => row.facilityCount === 0))
})

test('battery settings are separate per region and fresh visits start with no consumption', () => {
    const valley = createRegionSettings(0)
    const wuling = createRegionSettings(1)
    valley.batteryGenerators[batteryId] = 3
    assert.deepEqual(wuling.batteryGenerators, {})
    assert.deepEqual(createRegionSettings(0).batteryGenerators, {})
})
