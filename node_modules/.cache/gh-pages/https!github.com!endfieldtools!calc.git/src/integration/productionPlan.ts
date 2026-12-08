import {
    calculateResources,
    combineCalculationResults,
    type CalculationOptions,
} from '../Utility/calculateRecipeResources'
import { externalSupplyProducts } from '../data/externalSupplyProducts'
import type { Product, SelectableProductId } from '../data/ProductCatalog'
import type { EnvironmentSettings } from '../recipe/types'
import { calculateEnvironmentSupply } from './environmentSupply'

export type RecipeChoiceHistory = Record<string, Record<string, string>>

export interface ProductionItem {
    productId: SelectableProductId
    multiplierInput: string
    recipeChoices?: Record<string, string>
    environments?: EnvironmentSettings
    recipeChoiceHistory?: RecipeChoiceHistory
    environmentSupplyChoices?: Record<string, string>
}

export function calculationOptions(recipeChoices: Record<string, string>, environments: EnvironmentSettings = {}): CalculationOptions {
    return { recipeChoices, externalProducts: externalSupplyProducts, environments }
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
) {
    const inputIssues: string[] = []
    const goodsById = new Map(goodsList.map(goods => [goods.productId, goods]))
    let totalPrice = 0
    const rows = items.map((item, index) => {
        const options = calculationOptions(item.recipeChoices ?? recipeChoices, item.environments)
        const goods = goodsById.get(item.productId)
        const valid = !!goods && (item.multiplierInput.trim() === '' || isValidMultiplier(item.multiplierInput))
        if (!valid) inputIssues.push(`생산 항목 ${index + 1}: 품목과 0 이상의 생산량을 입력해 주세요.`)
        const perSecond = valid ? baseRate(goods) * Number(item.multiplierInput) : 0
        const finiteRate = Number.isFinite(perSecond) && Number.isFinite(perSecond * 3600)
        if (valid && !finiteRate) inputIssues.push(`생산 항목 ${index + 1}: 생산량이 계산 범위를 벗어났습니다.`)
        const active = valid && finiteRate && perSecond > 0
        if (active) {
            totalPrice += goods.price * Number(item.multiplierInput)
        }
        const baseResult = goods ? calculateResources(goods.productId, baseRate(goods), options) : null
        return {
            goods,
            perSecond: valid && finiteRate ? perSecond : null,
            baseResult,
            environmentResult: calculateEnvironmentSupply(baseResult?.environmentIds ?? [], item.environmentSupplyChoices),
            result: active ? calculateResources(goods.productId, perSecond, options) : null,
        }
    })
    if (!Number.isFinite(totalPrice)) inputIssues.push('상품 가치 합계가 계산 범위를 벗어났습니다.')
    return {
        rows,
        inputIssues,
        totalPrice: Number.isFinite(totalPrice) ? totalPrice : 0,
        result: rows.some(row => row.result) ? combineCalculationResults(rows.flatMap(row => row.result ? [row.result] : [])) : null,
    }
}

export type ProductionPlan = ReturnType<typeof createProductionPlan>
