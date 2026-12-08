import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { operatorList } from './data/operator'
import { getOperatorPhoto } from './data/operatorPhoto'

type Props = {
    selectedId: string
    outpostName: string
    onSelect: (operatorId: string) => void
    onClose: () => void
}

export default function OperatorSelectDialog({ selectedId, outpostName, onSelect, onClose }: Props) {
    const dialogRef = useRef<HTMLDialogElement>(null)
    const headingId = useId()
    const contextId = useId()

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

    return createPortal(<dialog ref={dialogRef} className="route-dialog operator-select-dialog"
        aria-labelledby={headingId} aria-describedby={contextId}
        onCancel={event => { event.preventDefault(); onClose() }}
        onClick={event => {
            if (event.target !== event.currentTarget) return
            const bounds = event.currentTarget.getBoundingClientRect()
            if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose()
        }}>
        <header className="route-dialog-header">
            <div><h2 id={headingId}>오퍼레이터 선택</h2><p id={contextId}>{outpostName}</p></div>
            <button type="button" onClick={onClose} aria-label="오퍼레이터 선택 팝업 닫기">닫기</button>
        </header>
        <div className="route-dialog-body">
            <div className="operator-options" role="group" aria-label="배치할 오퍼레이터">
                {operatorList.operators.map(operator => <button type="button" key={operator.id} className="operator-option"
                    aria-pressed={operator.id === selectedId} autoFocus={operator.id === selectedId}
                    onClick={() => onSelect(operator.id)}>
                    <img src={getOperatorPhoto(operator.id)} alt="" width={96} height={120} />
                    <span>{operator.name}</span>
                </button>)}
            </div>
        </div>
        <footer className="route-dialog-footer">
            <p>오퍼레이터를 누르면 이 거점에 배치됩니다.</p>
            <div><button type="button" onClick={onClose}>취소</button></div>
        </footer>
    </dialog>, document.body)
}
