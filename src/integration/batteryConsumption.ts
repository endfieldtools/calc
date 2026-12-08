import { Product as ProductIds } from './BindingData'
import type { Product, SelectableProductId } from '../data/ProductCatalog'
import type { ProductRate } from '../Utility/calculateRecipeResources'
import { aggregateRates, compareResourceRates } from './rates'

/** One operating facility consumes this many batteries every 60 seconds. */
export const batteryConsumptionPerMinute = 1.5
export type BatteryGeneratorCounts = Partial<Record<SelectableProductId, number>>

const batteryOrder: readonly string[] = [
    ProductIds.HC_Valley_Battery, ProductIds.SC_Valley_Battery, ProductIds.LC_Valley_Battery,
    ProductIds.LC_Wuling_Battery, ProductIds.SC_Wuling_Battery, ProductIds.HC_Wuling_Battery,
]
const batteryIds = new Set(batteryOrder)

export const isBatteryProduct = (productId: string) => batteryIds.has(productId)
export const isValidBatteryFacilityCount = (count: number) => Number.isSafeInteger(count) && count >= 0

/** Deduct only actual production. Uncovered demand is a shortage, never a negative sale. */
export function calculateBatteryConsumption(
    goodsList: readonly Product[], production: ProductRate[], counts: BatteryGeneratorCounts,
) {
    const produced = new Map(aggregateRates(production).map(rate => [rate.product, rate.perSecond]))
    const inputIssues: string[] = []
    const rows = goodsList.filter(goods => isBatteryProduct(goods.productId))
        .sort((a, b) => batteryOrder.indexOf(a.productId) - batteryOrder.indexOf(b.productId)).map(goods => {
        const count = counts[goods.productId] ?? 0
        const valid = isValidBatteryFacilityCount(count)
        if (!valid) inputIssues.push(`${goods.name}: 가동 설비 수는 0 이상의 계산 가능한 정수여야 합니다.`)
        const facilityCount = valid ? count : 0
        const producedPerSecond = produced.get(goods.productId) ?? 0
        const requiredPerSecond = facilityCount * batteryConsumptionPerMinute / 60
        const comparison = compareResourceRates(requiredPerSecond, producedPerSecond)
        const consumedPerSecond = Math.min(requiredPerSecond, producedPerSecond)
        return {
            goods, facilityCount, producedPerSecond, requiredPerSecond, consumedPerSecond,
            remainingPerSecond: comparison === 'under' ? producedPerSecond - requiredPerSecond : 0,
            shortagePerSecond: comparison === 'over' ? requiredPerSecond - producedPerSecond : 0,
            priceDeductionPerSecond: goods.price * consumedPerSecond,
        }
    })
    return { rows, inputIssues, priceDeductionPerSecond: rows.reduce((sum, row) => sum + row.priceDeductionPerSecond, 0) }
}
