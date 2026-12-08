import type { ProductRate } from './Utility/calculateRecipeResources'
import { aggregateRates, toPerMinute } from './integration/rates'
import MaterialTable from './MaterialTable'
import type { ReactNode } from 'react'

type Props = {
    title: string
    captionContent?: ReactNode
    rates: ProductRate[]
    quantityLabel?: string
    emptyAmount?: number
    layout?: 'rows' | 'columns'
}

export default function ResourceTable({ title, rates, quantityLabel, emptyAmount, layout, captionContent }: Props) {
    return <MaterialTable title={title} captionContent={captionContent} quantityLabel={quantityLabel} emptyAmount={emptyAmount} layout={layout}
        materials={Object.fromEntries(aggregateRates(rates).map(rate => [rate.product, toPerMinute(rate.perSecond)]))} />
}
