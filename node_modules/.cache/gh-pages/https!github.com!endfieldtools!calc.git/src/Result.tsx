import { formatNumber } from "./Utility/formatNumber"

type Props = {
    total: number
    price: number
}

function Result({ total, price }: Props) {
    return (
        <div className="result-summary" role="status" aria-atomic="true">
            <dl>
                <div className="summary-metric">
                    <dt>거점 평균 생산량 합계</dt>
                    <dd>{formatNumber(total)} <span>관리권</span></dd>
                </div>
                <div className="summary-metric">
                    <dt>상품 가치 합계</dt>
                    <dd>{formatNumber(price)} <span>관리권</span></dd>
                    <p>상품 단가 × 배수 기준</p>
                </div>
            </dl>
        </div>
    )
}

export default Result
