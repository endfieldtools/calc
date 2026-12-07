import { useContext, useState } from "react"
import ResourceAmounts from "./ResourceAmounts"
import { regionResourceInputItems, type ResourceInputValues } from "./data/resourceInputConfig"
import { compareResourceRates, displayRate, unitLabels, type RateUnit } from "./integration/rates"
import ResourceInputDialog from "./ResourceInputDialog"
import { RegionContext } from "./RegionContext"

function YieldData({ ratesPerSecond, unit = 'per-minute' }: { ratesPerSecond: Record<string, number>; unit?: RateUnit }) {
    const regionId = useContext(RegionContext)
    const resourceItems = regionResourceInputItems[regionId] ?? []
    const [inputs, setInputs] = useState<ResourceInputValues>({ originium: 0, amethyst: 0, ferrium: 0, cuprium: 0, xiragen: 0, inergen: 0 })
    const [inputMode, setInputMode] = useState<'manual' | 'maximum' | null>(null)

    return (
        <>
            <div className="resource-summary">
                <h3>전체 자원 소모량 ({unitLabels[unit]} 기준)</h3>
                <ResourceAmounts items={resourceItems} getAmount={item => displayRate(ratesPerSecond[item.productId] ?? 0, unit)}
                    getComparison={item => compareResourceRates(ratesPerSecond[item.productId] ?? 0, inputs[item.key])} />
            </div>
            <div className="resource-inputs">
                <h3>자원 입력값 ({unitLabels[unit]} 기준)</h3>
                <ResourceAmounts items={resourceItems} getAmount={item => displayRate(inputs[item.key], unit)} />
                <div className="resource-input-actions">
                    <button type="button" aria-haspopup="dialog" onClick={() => setInputMode('manual')}>직접 입력</button>
                    <button type="button" aria-haspopup="dialog" onClick={() => setInputMode('maximum')}>버전 최대</button>
                </div>
            </div>
            {inputMode && <ResourceInputDialog mode={inputMode} values={inputs} unit={unit} regionId={regionId}
                onClose={() => setInputMode(null)} onApply={values => { setInputs(values); setInputMode(null) }} />}
        </>
    )
}

export default YieldData
