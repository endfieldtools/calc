import { useId, useState } from 'react'
import ResourceTable from './ResourceTable'
import type { ProductionPlan } from './integration/productionPlan'
import { toPerMinute, formatRate } from './integration/rates'
import { productName } from './integration/labels'
import { environmentResourceDefinitions } from './integration/environmentResources'

type Props = {
    calculation: ProductionPlan['rows'][number]
}

export default function ResourceConsumption({ calculation }: Props) {
    const [showEnvironment, setShowEnvironment] = useState(false)
    const [showDescription, setShowDescription] = useState(false)
    const descriptionId = useId()
    const { goods } = calculation
    if (!goods) return null
    const regularRates = calculation.result?.requiredInputs ?? (calculation.baseResult?.requiredInputs ?? [])
        .map(input => ({ ...input, perSecond: 0 }))
    const environments = environmentResourceDefinitions.filter(environment => calculation.baseResult?.environmentIds.includes(environment.id))
    const environmentRates = environments.flatMap(environment => environment.minimumInputs)
    const hasEnvironment = environments.length > 0
    const hasEnvironmentResources = environmentRates.length > 0
    const environmentVisible = hasEnvironmentResources && showEnvironment
    const descriptionVisible = hasEnvironment && showDescription
    const title = environmentVisible ? '환경 조성 자원' : '설정 자원 소모량'
    const description = environments.map(environment =>
        `${environment.id}: ${environment.minimumInputs.map(input =>
            `${productName(input.product)} 소모량 (${formatRate(toPerMinute(input.perSecond))}/분)`
        ).join(' + ')}`
    ).join(', ')

    return <div className="production-consumption">
        <div aria-live="polite">
            <div className="production-configured-resources">
                <ResourceTable title={title} emptyAmount={0} layout="columns"
                    rates={environmentVisible ? environmentRates : regularRates}
                    captionContent={<>
                        <div className="resource-consumption-heading">
                            <div className="resource-consumption-title">
                                <span>{title}</span>
                                {hasEnvironment && <button type="button" className="environment-description-toggle"
                                    aria-expanded={descriptionVisible} aria-controls={descriptionId}
                                    onClick={() => setShowDescription(previous => !previous)}>환경 조성</button>}
                            </div>
                            {hasEnvironmentResources && <button type="button" aria-pressed={environmentVisible}
                                onClick={() => setShowEnvironment(previous => !previous)}>
                                {environmentVisible ? '자원 소모량' : '환경 조성 자원'}
                            </button>}
                        </div>
                        {hasEnvironment && <p id={descriptionId} className="environment-description" hidden={!descriptionVisible}>[{description}]</p>}
                    </>} />
                {(environmentVisible || descriptionVisible) && <p className="calculation-note">
                    현재 경로에 적용한 환경의 최소 투입 기준입니다. 환경 설비 수는 미반영이며 전체 생산 소모량과 별도입니다.
                </p>}
                {(calculation.environmentResult?.recipeChoicesRequired.length ?? 0) > 0 && <p className="calculation-note">
                    환경 조성 가스의 공급 경로가 미완료입니다. 상품 정보의 경로 버튼에서 확인해 주세요.
                </p>}
                {!environmentVisible && calculation.result && !calculation.result.complete && <p className="calculation-note">부분 결과입니다. 상품 정보의 경로 버튼에서 생산 경로를 확인해 주세요.</p>}
            </div>
        </div>
    </div>
}
