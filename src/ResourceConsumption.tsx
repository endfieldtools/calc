import { useId, useState } from 'react'
import ResourceTable from './ResourceTable'
import type { ProductionPlan } from './integration/productionPlan'
import { displayRate, formatRate, unitLabels, type RateUnit } from './integration/rates'
import { productName } from './integration/labels'
import { environmentResourceDefinitions } from './integration/environmentResources'

type Props = {
    calculation: ProductionPlan['rows'][number]
    unit: RateUnit
}

export default function ResourceConsumption({ calculation, unit }: Props) {
    const [showEnvironment, setShowEnvironment] = useState(false)
    const [showDescription, setShowDescription] = useState(false)
    const descriptionId = useId()
    const { goods } = calculation
    if (!goods) return null
    const title = showEnvironment ? '환경 조성 자원' : '설정 자원 소모량'
    const regularRates = calculation.result?.requiredInputs ?? (calculation.baseResult?.requiredInputs ?? [])
        .map(input => ({ ...input, perSecond: 0 }))
    const environments = environmentResourceDefinitions.filter(environment => calculation.baseResult?.environmentIds.includes(environment.id))
    const environmentRates = environments.flatMap(environment => environment.minimumInputs)
    const description = environments.map(environment =>
        `${environment.id}: ${environment.minimumInputs.map(input =>
            `${productName(input.product)} 소모량 (${formatRate(displayRate(input.perSecond, unit))}/${unitLabels[unit]})`
        ).join(' + ')}`
    ).join(', ')

    return <div className="production-consumption">
        <div aria-live="polite">
            <div className="production-configured-resources">
                <ResourceTable title={title} unit={unit} emptyAmount={0} layout="columns"
                    rates={showEnvironment ? environmentRates : regularRates}
                    captionContent={<>
                        <div className="resource-consumption-heading">
                            <div className="resource-consumption-title">
                                <span>{title}</span>
                                <button type="button" className="environment-description-toggle"
                                    aria-expanded={showDescription} aria-controls={descriptionId}
                                    onClick={() => setShowDescription(previous => !previous)}>환경 조성</button>
                            </div>
                            <button type="button" aria-pressed={showEnvironment}
                                onClick={() => setShowEnvironment(previous => !previous)}>
                                {showEnvironment ? '자원 소모량' : '환경 조성 자원'}
                            </button>
                        </div>
                        <p id={descriptionId} className="environment-description" hidden={!showDescription}>[{description || '적용된 환경 없음'}]</p>
                    </>} />
                {(showEnvironment || showDescription) && <p className="calculation-note">
                    {environments.length ? '현재 경로에 적용한 환경의 최소 투입 기준입니다. 환경 설비 수는 미반영이며 전체 생산 소모량과 별도입니다.' : '현재 경로에 적용된 환경이 없습니다.'}
                </p>}
                {calculation.environmentResult && !calculation.environmentResult.complete && <p className="calculation-note">
                    환경 조성 가스의 공급 경로가 미완료입니다. 상품 정보의 경로 버튼에서 확인해 주세요.
                </p>}
                {!showEnvironment && calculation.result && !calculation.result.complete && <p className="calculation-note">부분 결과입니다. 상품 정보의 경로 버튼에서 생산 경로를 확인해 주세요.</p>}
            </div>
        </div>
    </div>
}
