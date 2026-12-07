import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { materialNames } from './data/materialNames'
import { regionResourceInputItems, regionVersionResourceMaximum, type ResourceInputKey, type ResourceInputValues } from './data/resourceInputConfig'
import { productImage } from './integration/productImages'
import { productName } from './integration/labels'
import { displayRate, formatRate, secondsPerUnit, unitLabels, type RateUnit } from './integration/rates'

type Props = {
    mode: 'manual' | 'maximum'
    values: ResourceInputValues
    unit: RateUnit
    regionId: number
    onApply: (values: ResourceInputValues) => void
    onClose: () => void
}

export default function ResourceInputDialog({ mode, values, unit, regionId, onApply, onClose }: Props) {
    const resourceItems = regionResourceInputItems[regionId] ?? []
    const maximum = regionVersionResourceMaximum[regionId]
    const dialogRef = useRef<HTMLDialogElement>(null)
    const headingId = useId()
    const descriptionId = useId()
    const errorId = useId()
    const maximumMode = mode === 'maximum'
    const [draft, setDraft] = useState<Record<ResourceInputKey, string>>(() => ({
        originium: String(displayRate(values.originium, unit)),
        amethyst: String(displayRate(values.amethyst, unit)),
        ferrium: String(displayRate(values.ferrium, unit)),
        cuprium: String(displayRate(values.cuprium, unit)),
        xiragen: String(displayRate(values.xiragen, unit)),
        inergen: String(displayRate(values.inergen, unit)),
    }))
    const maximumValues: ResourceInputValues = {
        originium: (maximum?.perMinute.originium ?? NaN) / 60,
        amethyst: (maximum?.perMinute.amethyst ?? NaN) / 60,
        ferrium: (maximum?.perMinute.ferrium ?? NaN) / 60,
        cuprium: (maximum?.perMinute.cuprium ?? NaN) / 60,
        xiragen: (maximum?.perMinute.xiragen ?? NaN) / 60,
        inergen: (maximum?.perMinute.inergen ?? NaN) / 60,
    }
    const validValue = (value: number) => Number.isFinite(value) && value >= 0 && Number.isFinite(value * 3600)
    const invalid = (key: ResourceInputKey) => maximumMode
        ? !validValue(maximumValues[key])
        : draft[key].trim() === '' || !validValue(Number(draft[key]) / secondsPerUnit[unit])
    const valid = resourceItems.length > 0 && resourceItems.every(item => !invalid(item.key))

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

    const apply = () => {
        if (!valid) return
        const updatedValues = { ...values }
        for (const { key } of resourceItems) {
            updatedValues[key] = maximumMode ? maximumValues[key] : Number(draft[key]) / secondsPerUnit[unit]
        }
        onApply(updatedValues)
    }

    return createPortal(<dialog ref={dialogRef} className="route-dialog resource-input-dialog"
        aria-labelledby={headingId} aria-describedby={descriptionId}
        onCancel={event => { event.preventDefault(); onClose() }}
        onClick={event => {
            if (event.target !== event.currentTarget) return
            const bounds = event.currentTarget.getBoundingClientRect()
            if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose()
        }}>
        <header className="route-dialog-header">
            <div><h2 id={headingId}>{maximumMode ? `${maximum?.regionName ?? ''} 버전 ${maximum?.version ?? '미설정'} 최대값 확인` : `${maximum?.regionName ?? ''} 자원 직접 입력`}</h2>
                <p id={descriptionId}>{maximumMode ? '각 값이 원하는 값인지 확인한 뒤 적용해 주세요.' : '각 자원의 값을 입력한 뒤 적용해 주세요.'} ({unitLabels[unit]}당)</p></div>
            <button type="button" onClick={onClose} autoFocus aria-label="자원 입력 팝업 닫기">닫기</button>
        </header>
        <form className="resource-input-form" onSubmit={event => { event.preventDefault(); apply() }}>
            <div className="route-dialog-body">
                <div className="resource-input-grid resource-input-grid--dialog">
                    {resourceItems.map(({ key, productId }) => <div className="resource-input-card" key={key}>
                        <img src={productImage(productId)} alt="" width={64} height={64} />
                        {maximumMode ? <><span>{materialNames[key] ?? productName(productId)}</span><strong>{formatRate(displayRate(maximumValues[key], unit))}</strong></>
                            : <label className="resource-input-field"><span>{materialNames[key] ?? productName(productId)}</span>
                                <input type="number" min="0" step="any" required value={draft[key]}
                                    aria-invalid={invalid(key)} aria-describedby={invalid(key) ? errorId : undefined}
                                    onChange={event => setDraft(previous => ({ ...previous, [key]: event.target.value }))} />
                            </label>}
                    </div>)}
                </div>
                {!valid && <p id={errorId} className="input-error" role="alert">{maximumMode ? '이 지역의 최대값 설정을 확인해 주세요.' : '모든 자원에 0 이상의 계산 가능한 값을 입력해 주세요.'}</p>}
            </div>
            <footer className="route-dialog-footer">
                <p>{maximumMode ? '적용하면 현재 자원 입력값을 대체합니다.' : '적용 전까지 기존 값이 유지됩니다.'}</p>
                <div><button type="button" onClick={onClose}>취소</button>
                    <button type="submit" className="route-apply" disabled={!valid}>{maximumMode ? '확인 후 적용' : '적용'}</button></div>
            </footer>
        </form>
    </dialog>, document.body)
}
