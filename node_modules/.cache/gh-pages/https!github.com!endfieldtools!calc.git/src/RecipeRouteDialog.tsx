import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Product } from './data/ProductCatalog'
import { baseRate, calculationOptions, type RecipeChoiceHistory } from './integration/productionPlan'
import { facilityName, productName } from './integration/labels'
import { productImage } from './integration/productImages'
import { displayRate, formatRate, unitLabels, type RateUnit } from './integration/rates'
import { calculateResources, environmentContextKey, getRecipeCandidates, isRecipeAvailable, type CalculationResult, type RecipeCandidate } from './Utility/calculateRecipeResources'
import type { EnvironmentSettings } from './recipe/types'
import { calculateEnvironmentSupply } from './integration/environmentSupply'
import { environmentResourceDefinitions } from './integration/environmentResources'

type Props = {
    goods: Product
    rowIndex: number
    perSecond: number | null
    unit: RateUnit
    recipeChoices: Record<string, string>
    environments?: EnvironmentSettings
    recipeChoiceHistory?: RecipeChoiceHistory
    environmentSupplyChoices?: Record<string, string>
    onApply: (choices: Record<string, string>, complete: boolean, environments: EnvironmentSettings,
        history: RecipeChoiceHistory, environmentSupplyChoices: Record<string, string>) => void
    onClose: () => void
}

function Materials({ products, quantities }: { products: string[]; quantities: number[] }) {
    return <div className="route-materials">{products.length ? products.map((product, index) => {
        const image = productImage(product)
        return <span className="route-material" key={`${product}:${index}`}>
            {image ? <img src={image} alt="" /> : <span className="route-image-missing">미등록</span>}
            <span>{productName(product)}</span><strong>{formatRate(quantities[index])}</strong>
        </span>
    }) : <span>없음</span>}</div>
}

function RecipeCard({ candidate, selected, single, available, name, onSelect }: {
    candidate: RecipeCandidate; selected: boolean; single: boolean; available: boolean; name: string; onSelect: () => void
}) {
    const phases: Record<string, string> = { solid: '고체', liquid: '액체', gas: '기체' }
    const direction = candidate.direction?.split('-to-').map(phase => phases[phase]).join(' → ')
    return <label className="route-card" data-selected={available && (selected || single)} data-available={available}>
        <span className="route-card-heading">
            {!single && <input type="radio" name={name} checked={selected} disabled={!available} onChange={onSelect} />}
            <strong>{facilityName(candidate.facility)}</strong>
            {single && <small>단일 경로</small>}
        </span>
        {direction && <span className="route-direction">{direction}</span>}
        {!!candidate.environmentRequirements?.length && <span className="route-environment-condition">
            {candidate.environmentRequirements.map(condition => `${condition.id} ${condition.state === 'present' ? '조성 필요' : '미조성 필요'}`).join(' · ')}
            {!available && ' · 현재 환경에서 사용 불가'}
        </span>}
        <div className="route-process">
            <div><span className="route-caption">투입물</span><Materials products={candidate.require} quantities={candidate.requireCost} /></div>
            <span className="route-arrow" aria-label="변환">→</span>
            <div><span className="route-caption">산출물</span><Materials products={candidate.yield} quantities={candidate.yieldQuantity} /></div>
        </div>
        <p className="route-cycle">1회 가동 · {formatRate(candidate.duration)}초 · 수량은 1회 기준</p>
        {!!candidate.operatingInputs?.length && <div className="route-operating">
            <span className="route-caption">가동 자원 / 회</span>
            <Materials products={candidate.operatingInputs.map(input => input.product)}
                quantities={candidate.operatingInputs.map(input => input.perSecond * candidate.duration)} />
        </div>}
    </label>
}

/** Kept separate from the native dialog so route cards can also be inspected without a browser. */
export function RecipeRouteContent({ goods, rowIndex, perSecond, unit, recipeChoices, environments = {},
    recipeChoiceHistory = {}, environmentSupplyChoices = {}, onApply, onClose }: Props) {
    const [draft, setDraft] = useState(() => ({ choices: { ...recipeChoices }, environments: { ...environments }, history: { ...recipeChoiceHistory } }))
    const [gasChoices, setGasChoices] = useState(() => ({ ...environmentSupplyChoices }))
    const headingId = useId()
    const contextId = useId()
    const preview = calculateResources(goods.productId, baseRate(goods), calculationOptions(draft.choices, draft.environments))
    const environmentPreview = calculateEnvironmentSupply(preview.environmentIds, gasChoices)
    const cyclic = new Set(preview.cyclicDependencies.flat())
    const groups = [
        { product: goods.productId, candidates: getRecipeCandidates(goods.productId) },
        ...preview.recipeOptions.filter(choice => choice.product !== goods.productId)
            .map(choice => ({ product: choice.product, candidates: getRecipeCandidates(choice.product) })),
    ]
    const normalizeChoices = (result: Pick<CalculationResult, 'recipeOptions'>, choices: Record<string, string>) => ({
        ...choices,
        ...Object.fromEntries(result.recipeOptions.flatMap(choice => choice.selectedKey ? [[choice.product, choice.selectedKey]] : [])),
    })
    const changeEnvironment = (product: string, id: string) => {
        const nextEnvironments = { ...draft.environments }
        if (id) nextEnvironments[product] = id
        else delete nextEnvironments[product]
        const currentChoices = normalizeChoices(preview, draft.choices)
        const history = { ...draft.history, [environmentContextKey(draft.environments)]: currentChoices }
        setDraft({ environments: nextEnvironments, history,
            choices: { ...(history[environmentContextKey(nextEnvironments)] ?? currentChoices) } })
    }
    const apply = () => {
        const choices = normalizeChoices(preview, draft.choices)
        onApply(choices, preview.complete && (environmentPreview?.complete ?? true), draft.environments,
            { ...draft.history, [environmentContextKey(draft.environments)]: choices },
            environmentPreview ? normalizeChoices(environmentPreview, gasChoices) : gasChoices)
    }
    return <>
        <header className="route-dialog-header">
            <div><h2 id={headingId}>생산 경로 선택</h2><p id={contextId}>생산 항목 {rowIndex + 1} · {goods.name}</p></div>
            <button type="button" onClick={onClose} aria-label="생산 경로 팝업 닫기" autoFocus>닫기</button>
        </header>
        <div className="route-dialog-body" role="region" aria-labelledby={headingId} aria-describedby={contextId}>
            <div className="route-product-context">
                {goods.image && <img src={goods.image} alt="" />}
                <div><strong>{goods.name}</strong><p>목표 생산량 {perSecond === null ? '입력 확인 필요' : `${formatRate(displayRate(perSecond, unit))} / ${unitLabels[unit]}`}</p></div>
            </div>
            {groups.map(({ product, candidates }) => {
                const environmentIds = [...new Set(candidates.flatMap(candidate => candidate.environmentRequirements?.map(condition => condition.id) ?? []))]
                const activeEnvironment = draft.environments[product] ?? ''
                const selectedKey = preview.recipeOptions.find(choice => choice.product === product)?.selectedKey ??
                    (candidates.length === 1 && isRecipeAvailable(candidates[0], activeEnvironment) ? candidates[0].key : undefined)
                return <fieldset className="route-group" key={product}>
                <legend>{productName(product)} {product === goods.productId ? '제작 경로' : '공급 경로'}</legend>
                {environmentIds.length > 0 && <label className="route-environment-picker">
                    <span>이 공정의 환경</span>
                    <select value={activeEnvironment} onChange={event => changeEnvironment(product, event.target.value)}>
                        <option value="">환경 미조성</option>
                        {environmentIds.map(id => <option key={id} value={id}>{id}</option>)}
                    </select>
                </label>}
                {cyclic.has(product) && <p className="route-warning">현재 선택이 순환 경로에 포함됩니다. 다른 공급 경로를 선택해 주세요.</p>}
                {candidates.length ? <div className="route-candidates">{candidates.map(candidate => <RecipeCard key={candidate.key}
                    candidate={candidate} single={candidates.length === 1} selected={selectedKey === candidate.key}
                    available={isRecipeAvailable(candidate, activeEnvironment)}
                    name={`${headingId}:${product}`} onSelect={() => setDraft(previous => ({ ...previous, choices: { ...previous.choices, [product]: candidate.key } }))} />)}</div>
                    : <p>등록된 생산 레시피가 없습니다.</p>}
            </fieldset>})}
            {environmentPreview && <section className="route-environment-supply" aria-label="환경 조성 가스 공급 경로">
                <h3>환경 조성 가스 공급 경로</h3>
                <p className="calculation-note">사용 중인 환경의 최소 투입 기준입니다. 환경 설비 수를 곱하거나 전체 생산 소모량에 합산하지 않습니다.</p>
                {environmentResourceDefinitions.filter(environment => preview.environmentIds.includes(environment.id)).map(environment =>
                    <p className="route-environment-condition" key={environment.id}>{environment.id}: {environment.minimumInputs.map(input =>
                        `${productName(input.product)} ${formatRate(displayRate(input.perSecond, unit))}/${unitLabels[unit]}`).join(' + ')}</p>)}
                {environmentPreview.recipeOptions.map(choice => {
                    const candidates = getRecipeCandidates(choice.product)
                    return <fieldset className="route-group" key={choice.product}>
                        <legend>{productName(choice.product)} 환경용 공급 경로</legend>
                        <div className="route-candidates">{candidates.map(candidate => <RecipeCard key={candidate.key}
                            candidate={candidate} single={candidates.length === 1} selected={choice.selectedKey === candidate.key}
                            available={isRecipeAvailable(candidate)} name={`${headingId}:environment:${choice.product}`}
                            onSelect={() => setGasChoices(previous => ({ ...previous, [choice.product]: candidate.key }))} />)}</div>
                    </fieldset>
                })}
                {environmentPreview.dataIssues.map(issue => <p className="route-warning" key={issue}>{issue}</p>)}
                {environmentPreview.cyclicDependencies.map(cycle => <p className="route-warning" key={JSON.stringify(cycle)}>{cycle.map(productName).join(' → ')}</p>)}
            </section>}
            {preview.cyclicDependencies.map(cycle => <p className="route-warning" key={JSON.stringify(cycle)}>{cycle.map(productName).join(' → ')}</p>)}
            {preview.dataIssues.map(issue => <p className="route-warning" key={issue}>{issue}</p>)}
        </div>
        <footer className="route-dialog-footer">
            <p role="status">{preview.complete && (environmentPreview?.complete ?? true) ? '경로 선택 완료' : preview.cyclicDependencies.length ? '순환 경로를 확인해 주세요.' : '환경 조건과 추가 공급 경로를 확인해 주세요.'}</p>
            <div><button type="button" onClick={onClose}>취소</button><button type="button" className="route-apply" onClick={apply}>경로 적용</button></div>
        </footer>
    </>
}

export default function RecipeRouteDialog(props: Props) {
    const dialogRef = useRef<HTMLDialogElement>(null)
    useEffect(() => {
        const dialog = dialogRef.current!
        const previousFocus = document.activeElement
        const previousOverflow = document.body.style.overflow
        dialog.showModal()
        document.body.style.overflow = 'hidden'
        return () => {
            dialog.close()
            document.body.style.overflow = previousOverflow
            if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus()
        }
    }, [])
    return createPortal(<dialog ref={dialogRef} className="route-dialog" aria-label={`생산 항목 ${props.rowIndex + 1} · ${props.goods.name} 생산 경로 선택`}
        onCancel={event => { event.preventDefault(); props.onClose() }}
        onClick={event => {
            if (event.target !== event.currentTarget) return
            const bounds = event.currentTarget.getBoundingClientRect()
            if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) props.onClose()
        }}><RecipeRouteContent {...props} /></dialog>, document.body)
}
