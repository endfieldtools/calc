import { ValleyIVGoods } from "./ValleyIV_goods"
import { WulingGoods } from "./Wuling_goods"
import { getProduct } from "./ProductCatalog"

export const regionGoodsData = [
    ValleyIVGoods.map(getProduct),
    WulingGoods.map(getProduct),
]
