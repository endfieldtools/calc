import { formatNumber } from "./Utility/formatNumber"
import { compareResourceRates, toPerMinute } from "./integration/rates"

export type CreditUnit = 'per-minute' | 'per-hour'

type Props = {
    totalPerHour: number
    pricePerSecond: number
    creditUnit: CreditUnit
    batteryValueDeductionPerSecond?: number
}

function Result({ totalPerHour, pricePerSecond, creditUnit, batteryValueDeductionPerSecond = 0 }: Props) {
    const totalPerMinute = totalPerHour / 60
    const pricePerMinute = toPerMinute(pricePerSecond)
    const comparison = compareResourceRates(pricePerMinute, totalPerMinute)
    const perHour = creditUnit === 'per-hour'
    const displayedTotal = perHour ? totalPerHour : totalPerMinute
    const displayedPrice = perHour ? pricePerSecond * 3600 : pricePerMinute
    const unitLabel = perHour ? '시간' : '분'
    return (
        <div className="result-summary" role="status" aria-atomic="true">
            <dl>
                <div className="summary-metric">
                    <dt>거점 평균 생산량 합계</dt>
                    <dd>{formatNumber(displayedTotal)} <span>관리권 / {unitLabel}</span></dd>
                </div>
                <div className="summary-metric">
                    <dt>상품 가치 합계</dt>
                    <dd data-comparison={comparison}>{formatNumber(displayedPrice)} <span>관리권 / {unitLabel}</span></dd>
                    <p>상품 단가 × {batteryValueDeductionPerSecond > 0 ? '잔여 생산량' : '생산량'} 기준</p>
                    {batteryValueDeductionPerSecond > 0 && <p>전력용 배터리 가치 차감: {formatNumber(
                        batteryValueDeductionPerSecond * (perHour ? 3600 : 60))} 관리권 / {unitLabel}</p>}
                </div>
            </dl>
        </div>
    )
}

export default Result
