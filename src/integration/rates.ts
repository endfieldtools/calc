import type { ProductRate } from '../Utility/calculateRecipeResources'

export function toPerMinute(perSecond: number) {
    return perSecond * 60
}

/** Compare unrounded rates, allowing only floating-point arithmetic noise. */
export function compareResourceRates(consumption: number, supplied: number): 'over' | 'equal' | 'under' {
    const tolerance = Number.EPSILON * 8 * Math.max(1, Math.abs(consumption), Math.abs(supplied))
    if (Math.abs(consumption - supplied) <= tolerance) return 'equal'
    return consumption > supplied ? 'over' : 'under'
}

export function multiplierFromPerMinute(input: string, basePerSecond: number) {
    return input.trim() === '' ? '' : String(Number(input) / 60 / basePerSecond)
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
