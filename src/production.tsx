import GoodsInfo from "./GoodsInfo"
import Multiplier from "./Multiplier"
import ResourceConsumption from "./ResourceConsumption"
import BaseResourceInfo from "./BaseResourceInfo"
import type { Product, SelectableProductId } from "./data/ProductCatalog"
import type { ProductionPlan } from "./integration/productionPlan"
import { formatRate, toPerMinute } from "./integration/rates"

type Props = {
    rowIndex: number
    goodsList: readonly Product[]
    multiplierInput: string
    calculation: ProductionPlan['rows'][number]
    onGoodsChange: (index: number, productId: SelectableProductId) => void
    onMultiplierChange: (index: number, value: string) => void
    onEditRecipe?: () => void
    onRemove?: () => void
    canRemove?: boolean
    routeConfigured?: boolean
    focusOnMount?: boolean
}

function Production({ rowIndex, goodsList, multiplierInput, calculation, onGoodsChange, onMultiplierChange, onEditRecipe, onRemove, canRemove, routeConfigured = false, focusOnMount = rowIndex > 0 }: Props) {
    const { goods } = calculation
    if (!goods) return null
    const needsRoute = !routeConfigured && ((calculation.baseResult?.recipeChoicesRequired.length ?? 0) > 0 ||
        (calculation.environmentResult?.recipeChoicesRequired.length ?? 0) > 0)
    const routeButtonLabel = needsRoute ? '경로 설정 필요' : '경로 수정'

    return (
        <div className="production-content" role="group" aria-label={`생산 항목 ${rowIndex + 1}`}>
            <GoodsInfo onGoodsChange={value => onGoodsChange(rowIndex, value)}
                goods={goods} goodsList={goodsList} focusOnMount={focusOnMount}
                onRemove={onRemove} canRemove={canRemove} rowIndex={rowIndex}
                imageInfo={<BaseResourceInfo result={calculation.baseResult} productName={goods.name} />}
                productionControls={<>
                    <Multiplier number={multiplierInput}
                        onNumberChange={value => onMultiplierChange(rowIndex, value)} goods={goods} />
                    {calculation.batteryConsumedPerSecond > 0 && <p className="production-battery-usage">
                        전력용 {formatRate(toPerMinute(calculation.batteryConsumedPerSecond))}개/분 차감
                        {' · '}잔여 {formatRate(toPerMinute(calculation.remainingPerSecond ?? 0))}개/분
                    </p>}
                </>}>
                <div className="goods-route-summary">
                    <button type="button" onClick={onEditRecipe} aria-haspopup="dialog" data-needs-route={needsRoute}
                        aria-label={`생산 항목 ${rowIndex + 1} ${routeButtonLabel}`}>{routeButtonLabel}</button>
                </div>
            </GoodsInfo>
            <ResourceConsumption calculation={calculation} />
        </div>
    )
}

export default Production
