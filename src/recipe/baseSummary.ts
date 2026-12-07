import { productCatalog } from '../data/ProductCatalog'
import { Product } from '../integration/BindingData'
import type { Recipe } from './types'

const rawIds: Record<string, string> = {
    originium: 'originium ore', amethyst: 'amethyst ore',
    ferrium: 'ferrium ore', cuprium: 'cuprium ore',
    xiragen: 'xiragen', inergen: 'inergen',
}

// Retain the base app's per-minute totals as a separate Heavy Xiranite route.
const heavyXiranite = productCatalog[Product.Heavy_Xiranite]
export const baseSummary: Recipe[] = [{
    name: '기본 프로젝트의 중식양 소모량',
    require: Object.keys(heavyXiranite.recipeInfo).map(key => rawIds[key] ?? key),
    requireCost: Object.values(heavyXiranite.recipeInfo).map(amount => amount * heavyXiranite.duration / 60),
    yield: [Product.Heavy_Xiranite],
    yieldQuantity: [heavyXiranite.yieldQuantity],
    duration: heavyXiranite.duration,
}]
