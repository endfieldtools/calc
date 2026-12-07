import { Product } from '../integration/BindingData'
import type { SelectableProductId } from './ProductCatalog'

export const WulingGoods = [
    Product.LC_Wuling_Battery,
    Product.SC_Wuling_Battery,
    Product.Jincao_Tea,
    Product.Jincao_Drink,
    Product.Yazhen_Syringe_A,
    Product.Yazhen_Syringe_C,
    Product.Pyrrolite_Part,
    Product.Hetonite_Part,
    Product.Cuprium_Part,
    Product.Heavy_Xiranite,
    Product.Xiranite,
] as const satisfies readonly SelectableProductId[]
