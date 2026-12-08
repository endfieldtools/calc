import { productCatalog, type SelectableProductId } from '../data/ProductCatalog'

function calculateProduction(productIds: readonly SelectableProductId[], multipliers: readonly number[]) {
    let totalPrice = 0
    const resourceTotals: Record<string, number> = {}

    productIds.forEach((productId, index) => {
        const goods = productCatalog[productId]
        const multiplier = multipliers[index]
        totalPrice += goods.price * multiplier
        Object.entries(goods.recipeInfo).forEach(([resource, amount]) => {
            resourceTotals[resource] = (resourceTotals[resource] ?? 0) + amount * multiplier
        })
    })

    return { totalPrice, resourceTotals }
}

export default calculateProduction
