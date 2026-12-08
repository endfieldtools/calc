import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Product } from './data/ProductCatalog'
import type { ProductRate } from './Utility/calculateRecipeResources'
import { batteryConsumptionPerMinute, calculateBatteryConsumption, isBatteryProduct,
    isValidBatteryFacilityCount, type BatteryGeneratorCounts } from './integration/batteryConsumption'
import { formatRate, toPerMinute } from './integration/rates'

type Props = {
    goodsList: readonly Product[]
    production: ProductRate[]
    counts: BatteryGeneratorCounts
    onApply: (counts: BatteryGeneratorCounts) => void
    onClose: () => void
}

export default function BatteryConsumptionDialog({ goodsList, production, counts, onApply, onClose }: Props) {
    const batteryGoods = goodsList.filter(goods => isBatteryProduct(goods.productId))
    const [draft, setDraft] = useState<Record<string, string>>(() => Object.fromEntries(
        batteryGoods.map(goods => [goods.productId, String(counts[goods.productId] ?? 0)])))
    const invalid = (productId: string) => draft[productId].trim() === '' || !isValidBatteryFacilityCount(Number(draft[productId]))
    const valid = batteryGoods.length > 0 && batteryGoods.every(goods => !invalid(goods.productId))
    const draftCounts = Object.fromEntries(batteryGoods.map(goods => [goods.productId, Number(draft[goods.productId])]))
    const preview = calculateBatteryConsumption(goodsList, production, draftCounts)
    const shortages = preview.rows.filter(row => row.shortagePerSecond > 0)
    const dialogRef = useRef<HTMLDialogElement>(null)
    const headingId = useId()
    const descriptionId = useId()
    const errorId = useId()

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

    return createPortal(<dialog ref={dialogRef} className="route-dialog battery-consumption-dialog"
        aria-labelledby={headingId} aria-describedby={descriptionId}
        onCancel={event => { event.preventDefault(); onClose() }}
        onClick={event => {
            if (event.target !== event.currentTarget) return
            const bounds = event.currentTarget.getBoundingClientRect()
            if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose()
        }}>
        <header className="route-dialog-header">
            <div><h2 id={headingId}>전력용 배터리 소모량</h2>
                <p id={descriptionId}>설비 1대당 60초에 배터리 {batteryConsumptionPerMinute}개 소모</p></div>
            <button type="button" onClick={onClose} aria-label="배터리 소모량 팝업 닫기" autoFocus>닫기</button>
        </header>
        <form className="battery-consumption-form" onSubmit={event => {
            event.preventDefault()
            if (valid) onApply({ ...counts, ...draftCounts })
        }}>
            <div className="route-dialog-body">
                <div className="battery-consumption-list">
                    {preview.rows.map(row => <div className="battery-consumption-item" key={row.goods.productId}>
                        <div className="battery-consumption-name">
                            {row.goods.image && <img src={row.goods.image} alt="" width={56} height={56} />}
                            <strong>{row.goods.name}</strong>
                        </div>
                        <label className="battery-count-input">가동 설비 수
                            <input type="number" min="0" step="1" required value={draft[row.goods.productId]}
                                aria-label={`${row.goods.name} 가동 설비 수`}
                                aria-invalid={invalid(row.goods.productId)}
                                aria-describedby={invalid(row.goods.productId) ? errorId : undefined}
                                onChange={event => setDraft(previous => ({ ...previous, [row.goods.productId]: event.target.value }))} />
                        </label>
                        <dl className="battery-consumption-values">
                            <div><dt>총생산량</dt><dd>{formatRate(toPerMinute(row.producedPerSecond))}개/분</dd></div>
                            <div><dt>전력용 소모량</dt><dd>{invalid(row.goods.productId) ? '—' : `${formatRate(toPerMinute(row.requiredPerSecond))}개/분`}</dd></div>
                            <div><dt>잔여 생산량</dt><dd>{invalid(row.goods.productId) ? '—' : `${formatRate(toPerMinute(row.remainingPerSecond))}개/분`}</dd></div>
                        </dl>
                        {!invalid(row.goods.productId) && row.shortagePerSecond > 0 && <p className="battery-shortage-text">
                            생산 부족: {formatRate(toPerMinute(row.shortagePerSecond))}개/분
                        </p>}
                    </div>)}
                </div>
                {!valid && <p id={errorId} className="input-error" role="alert">가동 설비 수를 0 이상의 계산 가능한 정수로 입력해 주세요.</p>}
                {valid && shortages.length > 0 && <p className="battery-shortage-notice" role="status">
                    배터리 생산량이 전력용 소모량보다 부족합니다. 잔여 생산량은 0으로 표시하고, 관리권은 생산한 배터리의 가치까지만 차감합니다.
                </p>}
                <p className="calculation-note">잔여 생산량과 상품 가치 합계에서 전력용 배터리를 차감합니다. 자원 소모량은 총생산량 기준입니다.</p>
                {valid && preview.priceDeductionPerSecond > 0 && <p className="calculation-note">
                    배터리 가치 차감: {formatRate(toPerMinute(preview.priceDeductionPerSecond))} 관리권/분
                </p>}
            </div>
            <footer className="route-dialog-footer">
                <p>가동 설비 수를 0으로 설정하면 해당 배터리는 차감하지 않습니다.</p>
                <div><button type="button" onClick={onClose}>취소</button>
                    <button type="submit" className="route-apply" disabled={!valid}>적용</button></div>
            </footer>
        </form>
    </dialog>, document.body)
}
