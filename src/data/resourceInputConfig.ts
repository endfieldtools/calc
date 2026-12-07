import { Product } from '../integration/BindingData'

export const resourceInputItems = [
    { key: 'originium', productId: Product.Originium_Ore },
    { key: 'amethyst', productId: Product.Amethyst_Ore },
    { key: 'ferrium', productId: Product.Ferrium_Ore },
    { key: 'cuprium', productId: Product.Cuprium_Ore },
    { key: 'xiragen', productId: Product.Xiragen },
    { key: 'inergen', productId: Product.Inergen },
] as const

export type ResourceInputKey = typeof resourceInputItems[number]['key']
export type ResourceInputItem = typeof resourceInputItems[number]
/** Region IDs match RegionContext: 0 = 협곡, 1 = 무릉. */
export const regionResourceInputItems: Record<number, readonly ResourceInputItem[]> = {
    0: resourceInputItems.filter(item => ['originium', 'amethyst', 'ferrium'].includes(item.key)),
    1: resourceInputItems.filter(item => item.key !== 'amethyst'),
}
/** Applied input values are stored as units per second, independently of display units. */
export type ResourceInputValues = Record<ResourceInputKey, number>

/**
 * Edit each region's built-in version and maximum values here.
 * Region IDs: 0 = 협곡, 1 = 무릉. Omit resources hidden in that region.
 * All perMinute values below are units PER MINUTE (not per hour or per second).
 * The version maximum popup previews these values before the user applies them.
 */
export const regionVersionResourceMaximum: Partial<Record<number, {
    regionName: string
    version: string
    perMinute: Partial<ResourceInputValues>
}>> = {
    0: {
        regionName: '협곡',
        version: '1.1',
        perMinute: {
            originium: 560,
            amethyst: 240,
            ferrium: 1080,
        },
    },
    1: {
        regionName: '무릉',
        version: '1.7',
        perMinute: {
            originium: 600,
            ferrium: 120,
            cuprium: 600,
            xiragen: 340,
            inergen: 540,
        },
    },
}
