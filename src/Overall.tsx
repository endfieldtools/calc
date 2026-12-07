import { useCallback, useContext, useMemo, useRef, useState } from "react"
import "./App.css"
import Outpost from "./outpost"
import Production from "./production"
import ResourceResults from "./ResourceResults"
import RecipeRouteDialog from "./RecipeRouteDialog"
import Result from "./Result"
import { RegionContext } from "./RegionContext"
import { regionGoodsData } from "./data/RegionGoodsData"
import type { SelectableProductId } from "./data/ProductCatalog"
import { createProductionPlan, type ProductionItem } from "./integration/productionPlan"
import type { RateUnit } from "./integration/rates"

type ProductionRow = ProductionItem & { rowId: number; routeConfigured: boolean }

function Overall() {
    const addButtonRef = useRef<HTMLButtonElement>(null)
    const nextRowId = useRef(1)
    const regionId = useContext(RegionContext)
    const goodsList = regionGoodsData[regionId]
    const firstProductId = goodsList[0]?.productId
    const [outpostValues, setOutpostValues] = useState([0, 0, 0])
    const [unit, setUnit] = useState<RateUnit>('per-minute')
    const [editingRow, setEditingRow] = useState<number | null>(null)
    const [productionItems, setProductionItems] = useState<ProductionRow[]>(() =>
        firstProductId === undefined ? [] : [{ rowId: 0, productId: firstProductId, multiplierInput: "0", routeConfigured: false }]
    )

    const onOutpostChange = useCallback((index: number, value: number) => {
        setOutpostValues(previous => {
            if (previous[index] === value) return previous
            return previous.map((item, i) => i === index ? value : item)
        })
    }, [])

    const onGoodsChange = (index: number, productId: SelectableProductId) => {
        setProductionItems(previous => previous.map((item, i) =>
            i === index ? { ...item, productId, recipeChoices: {}, environments: {}, recipeChoiceHistory: {}, environmentSupplyChoices: {}, routeConfigured: false } : item))
    }

    const onMultiplierChange = (index: number, multiplierInput: string) => {
        setProductionItems(previous => previous.map((item, i) =>
            i === index ? { ...item, multiplierInput } : item))
    }

    const onRemoveItem = (index: number) => {
        if (productionItems.length <= 1) return
        addButtonRef.current?.focus()
        setProductionItems(previous => previous.filter((_, i) => i !== index))
        setEditingRow(previous => previous === null ? null : previous === index ? null : previous > index ? previous - 1 : previous)
    }

    const plan = useMemo(
        () => createProductionPlan(productionItems, goodsList),
        [productionItems, goodsList],
    )
    const total = outpostValues.reduce((sum, value) => sum + value, 0)

    return (
        <div className="overall">
            <section className="outpostOverall" data-region={regionId} aria-labelledby="outposts-heading">
                <h2 id="outposts-heading" className="section-heading">거점 정보</h2>
                <div id="region">
                    {outpostValues.map((_, index) => (
                        <div key={index}>
                            <Outpost outpostId={index} onChange={onOutpostChange} />
                        </div>
                    ))}
                </div>
            </section>
            <section className="productionOverall" aria-labelledby="production-heading">
                <div className="production-section-header">
                    <h2 id="production-heading" className="section-heading">생산 설정</h2>
                    <div className="segmented-switch rate-unit-toggle" role="group" aria-label="생산량·자원량 표시 단위"
                        data-active={unit === 'per-minute' ? 'left' : 'right'}>
                        <button type="button" aria-pressed={unit === 'per-minute'} onClick={() => setUnit('per-minute')}>분당</button>
                        <button type="button" aria-pressed={unit === 'per-hour'} onClick={() => setUnit('per-hour')}>시간당</button>
                    </div>
                </div>
                <div className="production-list">
                    {productionItems.map((item, index) => (
                        <Production
                            key={item.rowId}
                            rowIndex={index}
                            goodsList={goodsList}
                            multiplierInput={item.multiplierInput}
                            calculation={plan.rows[index]}
                            unit={unit}
                            onGoodsChange={onGoodsChange}
                            onMultiplierChange={onMultiplierChange}
                            onEditRecipe={() => setEditingRow(index)}
                            onRemove={() => onRemoveItem(index)}
                            canRemove={productionItems.length > 1}
                            routeConfigured={item.routeConfigured}
                        />
                    ))}
                </div>
                <div className="production-actions">
                    <button ref={addButtonRef} type="button" className="production-add-button" aria-label="생산 항목 추가"
                        disabled={firstProductId === undefined}
                        onClick={() => {
                            if (firstProductId !== undefined) {
                                const rowId = nextRowId.current++
                                setProductionItems(previous => [
                                    ...previous, { rowId, productId: firstProductId, multiplierInput: "0", routeConfigured: false },
                                ])
                            }
                        }}>+</button>
                </div>
            </section>
            <section className="resultOverall" aria-labelledby="results-heading">
                <h2 id="results-heading" className="section-heading">계산 결과</h2>
                <Result total={total} price={plan.totalPrice} />
                <ResourceResults plan={plan} unit={unit} onEditRecipe={setEditingRow} />
            </section>
            {editingRow !== null && plan.rows[editingRow]?.goods && <RecipeRouteDialog
                key={`${editingRow}:${productionItems[editingRow].productId}`}
                goods={plan.rows[editingRow].goods!} rowIndex={editingRow} perSecond={plan.rows[editingRow].perSecond}
                unit={unit} recipeChoices={productionItems[editingRow].recipeChoices ?? {}}
                environments={productionItems[editingRow].environments}
                recipeChoiceHistory={productionItems[editingRow].recipeChoiceHistory}
                environmentSupplyChoices={productionItems[editingRow].environmentSupplyChoices}
                onClose={() => setEditingRow(null)}
                onApply={(recipeChoices, complete, environments, recipeChoiceHistory, environmentSupplyChoices) => {
                    setProductionItems(previous => previous.map((item, index) => index === editingRow
                        ? { ...item, recipeChoices, environments, recipeChoiceHistory, environmentSupplyChoices,
                            routeConfigured: item.routeConfigured || complete } : item))
                    setEditingRow(null)
                }} />}
        </div>
    )
}

export default Overall
