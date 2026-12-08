import type { CreditUnit } from '../Result'
import { regionData } from '../data/RegionData'
import { regionGoodsData } from '../data/RegionGoodsData'
import { operatorList } from '../data/operator'
import type { ResourceInputValues } from '../data/resourceInputConfig'
import type { ProductionItem } from './productionPlan'
import type { BatteryGeneratorCounts } from './batteryConsumption'

export type ProductionRow = ProductionItem & { rowId: number; routeConfigured: boolean }

export interface OutpostSettings {
    level: number
    defense: number
    operatorIndex: number
}

export interface RegionSettings {
    outposts: OutpostSettings[]
    productionItems: ProductionRow[]
    resourceInputs: ResourceInputValues
    creditUnit: CreditUnit
    batteryGenerators: BatteryGeneratorCounts
}

export type UpdateRegionSettings = (update: (previous: RegionSettings) => RegionSettings) => void

/** Fresh objects per region, held only by the current App instance. No browser storage. */
export function createRegionSettings(regionId: number): RegionSettings {
    const firstProductId = regionGoodsData[regionId]?.[0]?.productId
    return {
        outposts: regionData[regionId].outposts.map(() => ({ level: 0, defense: 0, operatorIndex: 0 })),
        productionItems: firstProductId === undefined ? [] : [{
            rowId: 0, productId: firstProductId, multiplierInput: '0', routeConfigured: false,
        }],
        resourceInputs: { originium: 0, amethyst: 0, ferrium: 0, cuprium: 0, xiragen: 0, inergen: 0 },
        creditUnit: 'per-minute',
        batteryGenerators: {},
    }
}

/** Preserve the existing hourly management-credit formula for both detail and totals. */
export function getOutpostProduction(regionId: number, outpostId: number, settings: OutpostSettings) {
    const outpost = regionData[regionId].outposts[outpostId]
    const traits = operatorList.operators[settings.operatorIndex].traits
    const baseProduction = outpost.status[settings.level].baseProduction
    const stockBonus = traits.includes(outpost.traits.stock) ? 20 : 0
    const earningBonus = traits.includes(outpost.traits.earning) ? 20 : 0
    const defenseBonus = outpost.defense[settings.defense].bonus
    const averageCredit = Math.round(baseProduction * (1 + stockBonus / 100 + defenseBonus / 100))
    return { baseProduction, stockBonus, earningBonus, averageCredit }
}
