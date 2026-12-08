import {
    calculateResources,
    calculateSelectedRoutes,
    combineCalculationResults,
    type CalculationOptions,
} from '../Utility/calculateRecipeResources'
import { externalSupplyProducts } from '../data/externalSupplyProducts'
import type { Product, SelectableProductId } from '../data/ProductCatalog'
import type { EnvironmentSettings } from '../recipe/types'
import { calculateEnvironmentSupply } from './environmentSupply'
import { calculateBatteryConsumption, type BatteryGeneratorCounts } from './batteryConsumption'

export type RecipeChoiceHistory = Record<string, Record<string, string>>

export interface ProductionItem {
    productId: SelectableProductId
    multiplierInput: string
    recipeChoices?: Record<string, string>
    environments?: EnvironmentSettings
    recipeChoiceHistory?: RecipeChoiceHistory
    environmentSupplyChoices?: Record<string, string>
}

export function calculationOptions(recipeChoices: Record<string, string>, environments: EnvironmentSettings = {}, recycleByproducts = false): CalculationOptions {
    return { recipeChoices, externalProducts: externalSupplyProducts, environments, recycleByproducts }
}

export function baseRate(goods: Pick<Product, 'yieldQuantity' | 'duration'>) {
    return goods.yieldQuantity / goods.duration
}

export function isValidMultiplier(input: string) {
    return input.trim() !== '' && Number.isFinite(Number(input)) && Number(input) >= 0
}

export function createProductionPlan(
    items: readonly ProductionItem[],
    goodsList: readonly Product[],
    recipeChoices: Record<string, string> = {},
    recycleByproducts = false,
    batteryGenerators: BatteryGeneratorCounts = {},
) {
    const inputIssues: string[] = []
    const goodsById = new Map(goodsList.map(goods => [goods.productId, goods]))
    let totalPricePerSecond = 0
    const rows = items.map((item, index) => {
        const options = calculationOptions(item.recipeChoices ?? recipeChoices, item.environments, recycleByproducts)
        const goods = goodsById.get(item.productId)
        const valid = !!goods && (item.multiplierInput.trim() === '' || isValidMultiplier(item.multiplierInput))
        if (!valid) inputIssues.push(`생산 항목 ${index + 1}: 품목과 0 이상의 생산량을 입력해 주세요.`)
        const perSecond = valid ? baseRate(goods) * Number(item.multiplierInput) : 0
        const finiteRate = Number.isFinite(perSecond) && Number.isFinite(perSecond * 60)
        if (valid && !finiteRate) inputIssues.push(`생산 항목 ${index + 1}: 생산량이 계산 범위를 벗어났습니다.`)
        const active = valid && finiteRate && perSecond > 0
        if (active) {
            totalPricePerSecond += goods.price * perSecond
        }
        const baseResult = goods ? calculateResources(goods.productId, baseRate(goods), options) : null
        return {
            goods,
            perSecond: valid && finiteRate ? perSecond : null,
            batteryConsumedPerSecond: 0,
            remainingPerSecond: valid && finiteRate ? perSecond : null,
            baseResult,
            environmentResult: calculateEnvironmentSupply(baseResult?.environmentIds ?? [], item.environmentSupplyChoices),
            result: active && !recycleByproducts ? calculateResources(goods.productId, perSecond, options) : null,
        }
    })
    if (recycleByproducts) {
        const activeRows = rows.flatMap((row, index) => row.goods && row.perSecond !== null && row.perSecond > 0 ? [index] : [])
        const results = calculateSelectedRoutes(activeRows.map(index => ({
            product: rows[index].goods!.productId,
            perSecond: rows[index].perSecond!,
            options: calculationOptions(items[index].recipeChoices ?? recipeChoices, items[index].environments, true),
        })), true)
        activeRows.forEach((index, i) => { rows[index].result = results[i] })
    }
    const batteryConsumption = calculateBatteryConsumption(goodsList, rows.flatMap(row =>
        row.goods && row.perSecond !== null ? [{ product: row.goods.productId, perSecond: row.perSecond }] : []), batteryGenerators)
    inputIssues.push(...batteryConsumption.inputIssues)
    for (const battery of batteryConsumption.rows) {
        let remainingToDeduct = battery.consumedPerSecond
        for (const row of rows) {
            if (row.goods?.productId !== battery.goods.productId || row.perSecond === null) continue
            row.batteryConsumedPerSecond = Math.min(remainingToDeduct, row.perSecond)
            row.remainingPerSecond = Math.max(0, row.perSecond - row.batteryConsumedPerSecond)
            remainingToDeduct = Math.max(0, remainingToDeduct - row.batteryConsumedPerSecond)
        }
    }
    totalPricePerSecond = Math.max(0, totalPricePerSecond - batteryConsumption.priceDeductionPerSecond)
    const finitePrice = Number.isFinite(totalPricePerSecond) && Number.isFinite(totalPricePerSecond * 3600)
    if (!finitePrice) inputIssues.push('상품 가치 합계가 계산 범위를 벗어났습니다.')
    return {
        rows,
        recycleByproducts,
        batteryConsumption: batteryConsumption.rows,
        batteryValueDeductionPerSecond: batteryConsumption.priceDeductionPerSecond,
        inputIssues,
        totalPricePerSecond: finitePrice ? totalPricePerSecond : 0,
        result: rows.some(row => row.result) ? combineCalculationResults(rows.flatMap(row => row.result ? [row.result] : [])) : null,
    }
}

export type ProductionPlan = ReturnType<typeof createProductionPlan>
