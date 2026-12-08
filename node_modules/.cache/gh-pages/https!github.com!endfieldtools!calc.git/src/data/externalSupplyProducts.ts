import { Product, type ProductId } from '../integration/BindingData'

/**
 * Edit the external supply rule here, independently of item registration.
 * When the calculator encounters one of these IDs, it counts the required input
 * without expanding that item's production recipes. Existing rules are preserved.
 */
export const externalSupplyProducts: readonly ProductId[] = [
    Product.Originium_Ore,
    Product.Amethyst_Ore,
    Product.Ferrium_Ore,
    Product.Cuprium_Ore,
    Product.Clean_Water,
    Product.Precipitation_Acid,
    Product.Inergen,
    Product.Xiragen,
]

export function isExternalSupplyProduct(productId: string): boolean {
    return externalSupplyProducts.some(id => id === productId)
}
