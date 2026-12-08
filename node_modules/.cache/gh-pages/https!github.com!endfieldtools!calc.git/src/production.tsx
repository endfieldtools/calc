import GoodsInfo from "./GoodsInfo"
import Multiplier from "./Multiplier"
import ResourceConsumption from "./ResourceConsumption"
import BaseResourceInfo from "./BaseResourceInfo"
import type { Product, SelectableProductId } from "./data/ProductCatalog"
import type { ProductionPlan } from "./integration/productionPlan"
import type { RateUnit } from "./integration/rates"

type Props = {
    rowIndex: number
    goodsList: readonly Product[]
    multiplierInput: string
    calculation: ProductionPlan['rows'][number]
    unit: RateUnit
    onGoodsChange: (index: number, productId: SelectableProductId) => void
    onMultiplierChange: (index: number, value: string) => void
    onEditRecipe?: () => void
    onRemove?: () => void
    canRemove?: boolean
    routeConfigured?: boolean
}

function Production({ rowIndex, goodsList, multiplierInput, calculation, unit, onGoodsChange, onMultiplierChange, onEditRecipe, onRemove, canRemove, routeConfigured = false }: Props) {
    const { goods } = calculation
    if (!goods) return null
    const needsRoute = !routeConfigured && (!calculation.baseResult?.complete || calculation.environmentResult?.complete === false)
    const routeButtonLabel = needsRoute ? '경로 설정 필요' : '경로 수정'

    return (
        <div className="production-content" role="group" aria-label={`생산 항목 ${rowIndex + 1}`}>
            <GoodsInfo onGoodsChange={value => onGoodsChange(rowIndex, value)}
                goods={goods} goodsList={goodsList} focusOnMount={rowIndex > 0}
                onRemove={onRemove} canRemove={canRemove} rowIndex={rowIndex}
                imageInfo={<BaseResourceInfo result={calculation.baseResult} unit={unit} productName={goods.name} />}
                productionControls={<Multiplier number={multiplierInput}
                    onNumberChange={value => onMultiplierChange(rowIndex, value)} goods={goods} unit={unit} />}>
                <div className="goods-route-summary">
                    <button type="button" onClick={onEditRecipe} aria-haspopup="dialog" data-needs-route={needsRoute}
                        aria-label={`생산 항목 ${rowIndex + 1} ${routeButtonLabel}`}>{routeButtonLabel}</button>
                </div>
            </GoodsInfo>
            <ResourceConsumption calculation={calculation} unit={unit} />
        </div>
    )
}

export default Production
