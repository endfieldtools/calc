import { useState, type ReactNode } from "react"
import type { Product, SelectableProductId } from "./data/ProductCatalog"
import GoodsSelectDialog from "./GoodsSelectDialog"

type Props = {
    onGoodsChange: (productId: SelectableProductId) => void
    goods: Product
    goodsList: readonly Product[]
    focusOnMount: boolean
    children?: ReactNode
    productionControls?: ReactNode
    imageInfo?: ReactNode
    onRemove?: () => void
    canRemove?: boolean
    rowIndex?: number
}

function GoodsInfo({ onGoodsChange, goods, goodsList, focusOnMount, children, productionControls, imageInfo, onRemove, canRemove, rowIndex = 0 }: Props) {
    const [isSelecting, setIsSelecting] = useState(false)

    return (
        <div className="goods-info">
            <div className="goods-info-body">
                <div className="goods-image-column">
                    <button type="button" className="goods-image-button" autoFocus={focusOnMount}
                        aria-haspopup="dialog" aria-label={`생산 항목 ${rowIndex + 1} ${goods.name} 품목 변경`}
                        onClick={() => setIsSelecting(true)}>
                        {goods.image ? <img className="goods-preview" src={goods.image} alt={goods.name} /> : <span>이미지 미등록</span>}
                    </button>
                </div>
                <div className="goods-settings">
                    <div className="goods-info-heading">
                        <h3>{goods.name}</h3>
                        {imageInfo}
                        {onRemove && <button type="button" className="production-remove" onClick={onRemove}
                            disabled={!canRemove} aria-label={`생산 항목 ${rowIndex + 1} ${goods.name} 삭제`}
                            title={canRemove ? '이 생산 항목 삭제' : '생산 항목은 최소 1개 유지합니다'}>삭제</button>}
                    </div>
                    {children}
                    {productionControls}
                </div>
            </div>
            {isSelecting && <GoodsSelectDialog goodsList={goodsList} selectedId={goods.productId} rowIndex={rowIndex}
                onClose={() => setIsSelecting(false)} onSelect={productId => {
                    if (productId !== goods.productId) onGoodsChange(productId)
                    setIsSelecting(false)
                }} />}
        </div>
    )
}

export default GoodsInfo 
