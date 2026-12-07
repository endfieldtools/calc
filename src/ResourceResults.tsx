import YieldData from './YieldData'
import ResourceTable from './ResourceTable'
import type { ProductionPlan } from './integration/productionPlan'
import { isExternalSupplyProduct } from './data/externalSupplyProducts'
import { aggregateRates, type RateUnit } from './integration/rates'
import { productName } from './integration/labels'

type Props = {
    plan: ProductionPlan
    unit: RateUnit
    onEditRecipe?: (rowIndex: number) => void
}

export default function ResourceResults({ plan, unit, onEditRecipe }: Props) {
    const result = plan.result
    const totals = aggregateRates(result?.requiredInputs ?? [])
    const unregistered = totals.filter(item => !isExternalSupplyProduct(item.product))
    const cycles = result?.cyclicDependencies ?? []

    return <>
        {plan.inputIssues.length > 0 && <div className="calculation-notice">
            {plan.inputIssues.map(issue => <p key={issue}>{issue}</p>)}
            {result && <p>유효한 항목만 계산에 포함했습니다.</p>}
        </div>}
        {result && !result.complete && <div className="calculation-notice">
            <p>부분 계산 결과입니다. 계산을 마친 경로의 자원만 합계에 포함했습니다.</p>
        </div>}
        {cycles.length > 0 && <div className="calculation-notice">
            <h3>순환 경로</h3>
            {cycles.map(cycle => <p key={JSON.stringify(cycle)}>{cycle.map(productName).join(' → ')}</p>)}
            <p>같은 재료를 다시 요구하는 지점에서 계산을 멈췄습니다.</p>
        </div>}
        {plan.rows.some(row => row.result && !row.result.complete) && <div className="recipe-choices">
            <h3>생산 항목별 경로 확인</h3>
            {plan.rows.map((row, index) => row.result && !row.result.complete && <button type="button" key={index}
                onClick={() => onEditRecipe?.(index)}>생산 항목 {index + 1} · {row.goods?.name} 경로 변경</button>)}
        </div>}
        <YieldData ratesPerSecond={Object.fromEntries(totals.map(item => [item.product, item.perSecond]))} unit={unit} />
        <div className="byproduct-summary">
            <details>
                <summary>부산물 합계</summary>
                <ResourceTable title="부산물 합계" rates={result?.byproducts ?? []} unit={unit} quantityLabel="산출량" />
                <p className="calculation-note">부산물은 필요한 자원에서 자동 차감하지 않습니다.</p>
            </details>
        </div>
        {unregistered.length > 0 && <div className="calculation-notice">
            <p>다음 품목은 생산 레시피가 등록되지 않아 외부 투입량으로 표시합니다.</p>
            <ul>{unregistered.map(item => <li key={item.product}>{productName(item.product)}</li>)}</ul>
        </div>}
        {result?.recipeSteps.some(step => step.facility === 'baseSummary') && <div className="calculation-notice">
            <p>중식양은 기본 프로젝트에 등록된 자원 소모량을 기준으로 계산합니다.</p>
        </div>}
        {result && result.dataIssues.length > 0 && <div className="calculation-notice">
            {result.dataIssues.map(issue => <p key={issue}>{issue}</p>)}
        </div>}
    </>
}
