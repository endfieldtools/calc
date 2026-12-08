import { Product as ProductIds } from '../integration/BindingData'
import { productImage } from '../integration/productImages'

interface ProductDetails {
    name: string
    yieldQuantity: number
    duration: number
    price: number
    recipeInfo: Readonly<Record<string, number>>
}

export const productCatalog = {
    // 협곡
    [ProductIds.Buck_Capsule_A]: {
        name: '메밀꽃 치유 캡슐(대)',
        yieldQuantity: 1,
        duration: 10,
        price: 70,
        recipeInfo: { ferrium: 240 },
    },
    [ProductIds.Buck_Capsule_B]: {
        name: '메밀꽃 치유 캡슐(중)',
        yieldQuantity: 1,
        duration: 10,
        price: 27,
        recipeInfo: { ferrium: 120 },
    },
    [ProductIds.Buck_Capsule_C]: {
        name: '메밀꽃 치유 캡슐',
        yieldQuantity: 1,
        duration: 10,
        price: 10,
        recipeInfo: { amethyst: 60 },
    },
    [ProductIds.Canned_Citrome_A]: {
        name: '시트론 통조림(대)',
        yieldQuantity: 1,
        duration: 10,
        price: 70,
        recipeInfo: { ferrium: 120 },
    },
    [ProductIds.Canned_Citrome_B]: {
        name: '시트론 통조림(중)',
        yieldQuantity: 1,
        duration: 10,
        price: 27,
        recipeInfo: { ferrium: 120 },
    },
    [ProductIds.Canned_Citrome_C]: {
        name: '시트론 통조림',
        yieldQuantity: 1,
        duration: 10,
        price: 10,
        recipeInfo: { amethyst: 60 },
    },
    [ProductIds.HC_Valley_Battery]: {
        name: '대용량 협곡 배터리',
        yieldQuantity: 1,
        duration: 10,
        price: 70,
        recipeInfo: { originium: 180, ferrium: 120 },
    },
    [ProductIds.SC_Valley_Battery]: {
        name: '중용량 협곡 배터리',
        yieldQuantity: 1,
        duration: 10,
        price: 30,
        recipeInfo: { originium: 90, ferrium: 60 },
    },
    [ProductIds.LC_Valley_Battery]: {
        name: '소용량 협곡 배터리',
        yieldQuantity: 1,
        duration: 10,
        price: 16,
        recipeInfo: { originium: 60, amethyst: 30 },
    },

    // 무릉
    [ProductIds.LC_Wuling_Battery]: {
        name: '소용량 무릉 배터리',
        yieldQuantity: 1,
        duration: 10,
        price: 25,
        recipeInfo: { originium: 180 },
    },
    [ProductIds.SC_Wuling_Battery]: {
        name: '중용량 무릉 배터리',
        yieldQuantity: 1,
        duration: 10,
        price: 54,
        recipeInfo: { originium: 240, ferrium: 30, cuprium: 30 },
    },
    [ProductIds.Jincao_Tea]: {
        name: '고급 금초 청량음료',
        yieldQuantity: 1,
        duration: 10,
        price: 22,
        recipeInfo: { cuprium: 120 },
    },
    [ProductIds.Jincao_Drink]: {
        name: '금초 청량음료',
        yieldQuantity: 1,
        duration: 10,
        price: 16,
        recipeInfo: { ferrium: 120 },
    },
    [ProductIds.Yazhen_Syringe_A]: {
        name: '고급 야침 주사약',
        yieldQuantity: 1,
        duration: 10,
        price: 22,
        recipeInfo: { cuprium: 120 },
    },
    [ProductIds.Yazhen_Syringe_C]: {
        name: '야침 주사약',
        yieldQuantity: 1,
        duration: 10,
        price: 16,
        recipeInfo: { ferrium: 120 },
    },
    [ProductIds.Pyrrolite_Part]: {
        name: '작동 부품',
        yieldQuantity: 1,
        duration: 10,
        price: 70,
        recipeInfo: { cuprium: 150, xiragen: 48, inergen: 15 },
    },
    [ProductIds.Hetonite_Part]: {
        name: '혁동 부품',
        yieldQuantity: 1,
        duration: 10,
        price: 48,
        recipeInfo: { cuprium: 240, ferrium: 30 },
    },
    [ProductIds.Cuprium_Part]: {
        name: '적동 부품',
        yieldQuantity: 2,
        duration: 10,
        price: 1,
        recipeInfo: { cuprium: 30 },
    },
    [ProductIds.Heavy_Xiranite]: {
        name: '중식양',
        yieldQuantity: 2,
        duration: 10,
        price: 27,
        recipeInfo: { cuprium: 30, xiragen: 60, inergen: 18 },
    },
    [ProductIds.Xiranite]: {
        name: '식양',
        yieldQuantity: 2,
        duration: 10,
        price: 1,
        recipeInfo: {},
    },
} satisfies Record<string, ProductDetails>

export type SelectableProductId = keyof typeof productCatalog

export interface Product extends ProductDetails {
    productId: SelectableProductId
    image: string | undefined
}

export function getProduct(productId: SelectableProductId): Product {
    return { ...productCatalog[productId], productId, image: productImage(productId) }
}
