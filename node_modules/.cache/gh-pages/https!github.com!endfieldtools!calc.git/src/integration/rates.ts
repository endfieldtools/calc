import type { ProductRate } from '../Utility/calculateRecipeResources'

export type RateUnit = 'per-minute' | 'per-hour'

export const secondsPerUnit: Record<RateUnit, number> = {
    'per-minute': 60,
    'per-hour': 3600,
}

export const unitLabels: Record<RateUnit, string> = {
    'per-minute': '분',
    'per-hour': '시간',
}

export function displayRate(perSecond: number, unit: RateUnit) {
    return perSecond * secondsPerUnit[unit]
}

/** Compare unrounded rates, allowing only floating-point arithmetic noise. */
export function compareResourceRates(consumption: number, supplied: number): 'over' | 'equal' | 'under' {
    const tolerance = Number.EPSILON * 8 * Math.max(1, Math.abs(consumption), Math.abs(supplied))
    if (Math.abs(consumption - supplied) <= tolerance) return 'equal'
    return consumption > supplied ? 'over' : 'under'
}

export function multiplierFromRate(input: string, basePerSecond: number, unit: RateUnit) {
    return input.trim() === '' ? '' : String(Number(input) / secondsPerUnit[unit] / basePerSecond)
}

export function aggregateRates(items: ProductRate[]): ProductRate[] {
    const totals = new Map<string, number>()
    for (const item of items) totals.set(item.product, (totals.get(item.product) ?? 0) + item.perSecond)
    return [...totals].map(([product, perSecond]) => ({ product, perSecond }))
        .sort((a, b) => a.product.localeCompare(b.product))
}

const rateFormat = new Intl.NumberFormat('ko-KR', { maximumSignificantDigits: 8 })

export function formatRate(value: number) {
    return Number.isFinite(value) ? rateFormat.format(value) : '—'
}
