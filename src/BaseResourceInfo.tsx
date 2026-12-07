import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { CalculationResult } from './Utility/calculateRecipeResources'
import { aggregateRates, displayRate, formatRate, unitLabels, type RateUnit } from './integration/rates'
import { productName } from './integration/labels'

type Props = { result: CalculationResult | null; unit: RateUnit; productName: string }

export default function BaseResourceInfo({ result, unit, productName: goodsName }: Props) {
    const tooltipId = useId()
    const buttonRef = useRef<HTMLButtonElement>(null)
    const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
    const [position, setPosition] = useState<{ left: number; top: number; width: number; maxHeight: number } | null>(null)
    const open = position !== null
    const rates = aggregateRates(result?.requiredInputs ?? [])

    const cancelClose = () => {
        if (closeTimer.current !== null) clearTimeout(closeTimer.current)
        closeTimer.current = null
    }
    const updatePosition = () => {
        const bounds = buttonRef.current?.getBoundingClientRect()
        if (!bounds) return
        const width = Math.min(300, window.innerWidth - 24)
        const maxHeight = Math.min(280, window.innerHeight - 24)
        setPosition({
            left: Math.max(12, Math.min(bounds.left, window.innerWidth - width - 12)),
            top: Math.max(12, Math.min(bounds.bottom + 8, window.innerHeight - maxHeight - 12)),
            width,
            maxHeight,
        })
    }
    const show = () => { cancelClose(); updatePosition() }
    const close = () => { cancelClose(); setPosition(null) }
    const scheduleClose = () => {
        cancelClose()
        closeTimer.current = setTimeout(() => setPosition(null), 150)
    }

    useEffect(() => () => {
        if (closeTimer.current !== null) clearTimeout(closeTimer.current)
    }, [])

    useEffect(() => {
        if (!open) return
        const reposition = () => {
            const bounds = buttonRef.current?.getBoundingClientRect()
            if (!bounds) return
            const width = Math.min(300, window.innerWidth - 24)
            const maxHeight = Math.min(280, window.innerHeight - 24)
            setPosition({
                left: Math.max(12, Math.min(bounds.left, window.innerWidth - width - 12)),
                top: Math.max(12, Math.min(bounds.bottom + 8, window.innerHeight - maxHeight - 12)),
                width, maxHeight,
            })
        }
        const dismiss = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                if (closeTimer.current !== null) clearTimeout(closeTimer.current)
                setPosition(null)
            }
        }
        window.addEventListener('resize', reposition)
        window.addEventListener('scroll', reposition, true)
        document.addEventListener('keydown', dismiss)
        return () => {
            window.removeEventListener('resize', reposition)
            window.removeEventListener('scroll', reposition, true)
            document.removeEventListener('keydown', dismiss)
        }
    }, [open])

    return <>
        <button ref={buttonRef} type="button" className="base-resource-info" aria-label={`${goodsName} 기본 자원 소모량`}
            aria-describedby={open ? tooltipId : undefined} aria-expanded={open}
            onMouseEnter={show} onMouseLeave={scheduleClose} onFocus={show} onBlur={close}
            onClick={show}>
            <span aria-hidden="true">i</span>
        </button>
        {position && createPortal(<div id={tooltipId} role="tooltip" className="base-resource-tooltip" style={position}
            onMouseEnter={cancelClose} onMouseLeave={scheduleClose}>
            <strong>기본 자원 소모량</strong>
            <p>생산량 1배수 · {unitLabels[unit]}당</p>
            {rates.length ? <dl>{rates.map(rate => <div key={rate.product}>
                <dt>{productName(rate.product)}</dt><dd>{formatRate(displayRate(rate.perSecond, unit))}</dd>
            </div>)}</dl> : <p>확인 가능한 소모 자원이 없습니다.</p>}
            {result && !result.complete && <p className="calculation-note">생산 경로 확인이 필요한 부분 결과입니다.</p>}
        </div>, document.body)}
    </>
}
