import { materialNames } from './data/materialNames'
import type { ResourceInputItem } from './data/resourceInputConfig'
import { productName } from './integration/labels'
import { productImage } from './integration/productImages'
import { formatRate } from './integration/rates'

/** Shared single-row image/name/value layout for regional totals and resource inputs. */
export default function ResourceAmounts({ items, getAmount, getComparison }: {
    items: readonly ResourceInputItem[]
    getAmount: (item: ResourceInputItem) => number
    getComparison?: (item: ResourceInputItem) => 'over' | 'equal' | 'under'
}) {
    return <div className="resource-input-grid">
        {items.map(item => <div key={item.key} className="resource-input-card" data-comparison={getComparison?.(item)}>
            <img src={productImage(item.productId)} alt="" width={64} height={64} />
            <span>{materialNames[item.key] ?? productName(item.productId)}</span>
            <strong>{formatRate(getAmount(item))}</strong>
        </div>)}
    </div>
}
