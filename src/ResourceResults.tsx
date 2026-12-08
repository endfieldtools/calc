import YieldData from './YieldData'
import ResourceTable from './ResourceTable'
import type { ProductionPlan } from './integration/productionPlan'
import { isExternalSupplyProduct } from './data/externalSupplyProducts'
import { aggregateRates } from './integration/rates'
import { productName } from './integration/labels'
import type { ResourceInputValues } from './data/resourceInputConfig'

type Props = {
    plan: ProductionPlan
    onEditRecipe?: (rowIndex: number) => void
    resourceInputs?: ResourceInputValues
    onResourceInputsChange?: (values: ResourceInputValues) => void
}

export default function ResourceResults({ plan, onEditRecipe, resourceInputs, onResourceInputsChange }: Props) {
    const result = plan.result
    const totals = aggregateRates(result?.requiredInputs ?? [])
    const unregistered = totals.filter(item => !isExternalSupplyProduct(item.product))

    return <>
        {plan.inputIssues.length > 0 && <div className="calculation-notice">
            {plan.inputIssues.map(issue => <p key={issue}>{issue}</p>)}
            {result && <p>유효한 항목만 계산에 포함했습니다.</p>}
        </div>}
        {plan.rows.some(row => row.result && !row.result.complete) && <div className="recipe-choices">
            <h3>생산 항목별 경로 확인</h3>
            {plan.rows.map((row, index) => row.result && !row.result.complete && <button type="button" key={index}
                onClick={() => onEditRecipe?.(index)}>생산 항목 {index + 1} · {row.goods?.name} 경로 변경</button>)}
        </div>}
        <YieldData ratesPerSecond={Object.fromEntries(totals.map(item => [item.product, item.perSecond]))}
            resourceInputs={resourceInputs} onResourceInputsChange={onResourceInputsChange} />
        <div className="byproduct-summary">
            <details>
                <summary>부산물 합계</summary>
                <ResourceTable title="부산물 합계" rates={result?.byproducts ?? []} quantityLabel="산출량" />
                {plan.recycleByproducts && <ResourceTable title="재투입한 부산물" rates={result?.recycledInputs ?? []} quantityLabel="재투입량" />}
                <p className="calculation-note">{plan.recycleByproducts
                    ? '계산 가능한 생산 경로 사이에서 부산물을 재투입한 뒤 남은 양입니다. 환경 조성 가스 공급은 별도 계산합니다.'
                    : '부산물을 재투입하지 않습니다.'}</p>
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
