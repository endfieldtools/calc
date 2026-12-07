import type { ProductRate } from './Utility/calculateRecipeResources'
import { aggregateRates, displayRate, type RateUnit } from './integration/rates'
import MaterialTable from './MaterialTable'
import type { ReactNode } from 'react'

type Props = {
    title: string
    captionContent?: ReactNode
    rates: ProductRate[]
    unit: RateUnit
    quantityLabel?: string
    emptyAmount?: number
    layout?: 'rows' | 'columns'
}

export default function ResourceTable({ title, rates, unit, quantityLabel, emptyAmount, layout, captionContent }: Props) {
    return <MaterialTable title={title} captionContent={captionContent} unit={unit} quantityLabel={quantityLabel} emptyAmount={emptyAmount} layout={layout}
        materials={Object.fromEntries(aggregateRates(rates).map(rate => [rate.product, displayRate(rate.perSecond, unit)]))} />
}
