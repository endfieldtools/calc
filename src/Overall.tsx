import { useCallback, useContext, useMemo, useRef, useState, type Dispatch, type SetStateAction } from "react"
import "./App.css"
import Outpost from "./outpost"
import Production from "./production"
import ResourceResults from "./ResourceResults"
import RecipeRouteDialog from "./RecipeRouteDialog"
import BatteryConsumptionDialog from "./BatteryConsumptionDialog"
import Result from "./Result"
import { RegionContext } from "./RegionContext"
import { regionGoodsData } from "./data/RegionGoodsData"
import type { SelectableProductId } from "./data/ProductCatalog"
import { createProductionPlan } from "./integration/productionPlan"
import { getOutpostProduction, type ProductionRow, type RegionSettings, type UpdateRegionSettings } from "./integration/calculatorSettings"
import { formatRate, toPerMinute } from "./integration/rates"

type Props = { settings: RegionSettings; onSettingsChange: UpdateRegionSettings }

function Overall({ settings, onSettingsChange }: Props) {
    const addButtonRef = useRef<HTMLButtonElement>(null)
    const nextRowId = useRef(Math.max(0, ...settings.productionItems.map(item => item.rowId)) + 1)
    const regionId = useContext(RegionContext)
    const goodsList = regionGoodsData[regionId]
    const firstProductId = goodsList[0]?.productId
    const { productionItems, creditUnit, batteryGenerators = {} } = settings
    const [restoredRowIds] = useState(() => new Set(productionItems.map(item => item.rowId)))
    const [editingRow, setEditingRow] = useState<number | null>(null)
    const [batteryOpen, setBatteryOpen] = useState(false)
    const setProductionItems = useCallback<Dispatch<SetStateAction<ProductionRow[]>>>(update => {
        onSettingsChange(previous => ({ ...previous, productionItems: typeof update === 'function'
            ? update(previous.productionItems) : update }))
    }, [onSettingsChange])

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
        () => createProductionPlan(productionItems, goodsList, {}, false, batteryGenerators),
        [productionItems, goodsList, batteryGenerators],
    )
    const batteryShortages = plan.batteryConsumption.filter(battery => battery.shortagePerSecond > 0)
    const totalPerHour = settings.outposts.reduce((sum, outpost, index) =>
        sum + getOutpostProduction(regionId, index, outpost).averageCredit, 0)

    return (
        <div className="overall">
            <section className="outpostOverall" data-region={regionId} aria-labelledby="outposts-heading">
                <h2 id="outposts-heading" className="section-heading">거점 정보</h2>
                <div id="region">
                    {settings.outposts.map((outpost, index) => (
                        <div key={index}>
                            <Outpost outpostId={index} settings={outpost} onSettingsChange={patch =>
                                onSettingsChange(previous => ({ ...previous, outposts: previous.outposts.map((item, i) =>
                                    i === index ? { ...item, ...patch } : item) }))} />
                        </div>
                    ))}
                </div>
            </section>
            <section className="productionOverall" aria-labelledby="production-heading">
                <div className="production-section-header">
                    <div className="production-heading-controls">
                        <h2 id="production-heading" className="section-heading">생산 설정</h2>
                        <button type="button" className="battery-open-button" aria-label="전력용 배터리 소모량 설정"
                            aria-haspopup="dialog" aria-expanded={batteryOpen} title="전력용 배터리 소모량"
                            data-warning={batteryShortages.length > 0} onClick={() => setBatteryOpen(true)}>
                            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor"
                                strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="m13 2-9 12h7l-1 8 10-12h-7l1-8Z" />
                            </svg>
                        </button>
                    </div>
                </div>
                {batteryShortages.length > 0 && <div className="battery-shortage-notice" role="status">
                    <strong>배터리 생산 부족</strong>
                    {batteryShortages.map(battery => <p key={battery.goods.productId}>
                        {battery.goods.name}: {formatRate(toPerMinute(battery.shortagePerSecond))}개/분 부족
                    </p>)}
                    <button type="button" onClick={() => setBatteryOpen(true)}>배터리 설정 확인</button>
                </div>}
                <div className="production-list">
                    {productionItems.map((item, index) => (
                        <Production
                            key={item.rowId}
                            rowIndex={index}
                            goodsList={goodsList}
                            multiplierInput={item.multiplierInput}
                            calculation={plan.rows[index]}
                           
                            onGoodsChange={onGoodsChange}
                            onMultiplierChange={onMultiplierChange}
                            onEditRecipe={() => setEditingRow(index)}
                            onRemove={() => onRemoveItem(index)}
                            canRemove={productionItems.length > 1}
                            routeConfigured={item.routeConfigured}
                            focusOnMount={!restoredRowIds.has(item.rowId)}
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
                <header className="results-section-header">
                    <h2 id="results-heading" className="section-heading">계산 결과</h2>
                    <div className="credit-unit-toggle" role="group" aria-label="관리권 결과 표시 단위"
                        data-active={creditUnit === 'per-hour' ? 'hour' : 'minute'}>
                        <button type="button" aria-pressed={creditUnit === 'per-minute'}
                            onClick={() => onSettingsChange(previous => ({ ...previous, creditUnit: 'per-minute' }))}>분당</button>
                        <button type="button" aria-pressed={creditUnit === 'per-hour'}
                            onClick={() => onSettingsChange(previous => ({ ...previous, creditUnit: 'per-hour' }))}>시간당</button>
                    </div>
                </header>
                <Result totalPerHour={totalPerHour} pricePerSecond={plan.totalPricePerSecond} creditUnit={creditUnit}
                    batteryValueDeductionPerSecond={plan.batteryValueDeductionPerSecond} />
                <ResourceResults plan={plan} onEditRecipe={setEditingRow} resourceInputs={settings.resourceInputs}
                    onResourceInputsChange={resourceInputs => onSettingsChange(previous => ({ ...previous, resourceInputs }))} />
            </section>
            {batteryOpen && <BatteryConsumptionDialog goodsList={goodsList} counts={batteryGenerators}
                production={plan.rows.flatMap(row => row.goods && row.perSecond !== null
                    ? [{ product: row.goods.productId, perSecond: row.perSecond }] : [])}
                onClose={() => setBatteryOpen(false)} onApply={counts => {
                    onSettingsChange(previous => ({ ...previous, batteryGenerators: counts }))
                    setBatteryOpen(false)
                }} />}
            {editingRow !== null && plan.rows[editingRow]?.goods && <RecipeRouteDialog
                key={`${editingRow}:${productionItems[editingRow].productId}`}
                goods={plan.rows[editingRow].goods!} rowIndex={editingRow} perSecond={plan.rows[editingRow].perSecond}
                recipeChoices={productionItems[editingRow].recipeChoices ?? {}}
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
