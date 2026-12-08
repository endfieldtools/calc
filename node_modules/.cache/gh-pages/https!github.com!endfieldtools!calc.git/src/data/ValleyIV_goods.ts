import { Product } from '../integration/BindingData'
import type { SelectableProductId } from './ProductCatalog'

export const ValleyIVGoods = [
    Product.Buck_Capsule_A,
    Product.Buck_Capsule_B,
    Product.Buck_Capsule_C,
    Product.Canned_Citrome_A,
    Product.Canned_Citrome_B,
    Product.Canned_Citrome_C,
    Product.HC_Valley_Battery,
    Product.SC_Valley_Battery,
    Product.LC_Valley_Battery,
] as const satisfies readonly SelectableProductId[]
