import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import type { Product, SelectableProductId } from './data/ProductCatalog'

type Props = {
    goodsList: readonly Product[]
    selectedId: SelectableProductId
    rowIndex: number
    onSelect: (productId: SelectableProductId) => void
    onClose: () => void
}

export default function GoodsSelectDialog({ goodsList, selectedId, rowIndex, onSelect, onClose }: Props) {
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

    return createPortal(<dialog ref={dialogRef} className="route-dialog goods-select-dialog"
        aria-labelledby={headingId} aria-describedby={contextId}
        onCancel={event => { event.preventDefault(); onClose() }}
        onClick={event => {
            if (event.target !== event.currentTarget) return
            const bounds = event.currentTarget.getBoundingClientRect()
            if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) onClose()
        }}>
        <header className="route-dialog-header">
            <div><h2 id={headingId}>품목 선택</h2><p id={contextId}>생산 항목 {rowIndex + 1} · 현재 지역 상품</p></div>
            <button type="button" onClick={onClose} aria-label="품목 선택 팝업 닫기">닫기</button>
        </header>
        <div className="route-dialog-body">
            <div className="goods-options" role="group" aria-label="생산할 품목">
                {goodsList.map(goods => <button type="button" key={goods.productId} className="goods-option"
                    aria-pressed={goods.productId === selectedId} autoFocus={goods.productId === selectedId}
                    onClick={() => onSelect(goods.productId)}>
                    {goods.image && <img src={goods.image} alt="" width={80} height={80} />}
                    <span>{goods.name}</span>
                </button>)}
            </div>
        </div>
        <footer className="route-dialog-footer">
            <p>품목을 누르면 이 생산 항목에 반영됩니다.</p>
            <div><button type="button" onClick={onClose}>취소</button></div>
        </footer>
    </dialog>, document.body)
}
