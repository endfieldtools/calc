import { useContext, useState } from "react"
import ResourceAmounts from "./ResourceAmounts"
import { regionResourceInputItems, type ResourceInputValues } from "./data/resourceInputConfig"
import { compareResourceRates, toPerMinute } from "./integration/rates"
import ResourceInputDialog from "./ResourceInputDialog"
import { RegionContext } from "./RegionContext"

type Props = {
    ratesPerSecond: Record<string, number>
    resourceInputs?: ResourceInputValues
    onResourceInputsChange?: (values: ResourceInputValues) => void
}

function YieldData({ ratesPerSecond, resourceInputs, onResourceInputsChange }: Props) {
    const regionId = useContext(RegionContext)
    const resourceItems = regionResourceInputItems[regionId] ?? []
    const [localInputs, setLocalInputs] = useState<ResourceInputValues>({ originium: 0, amethyst: 0, ferrium: 0, cuprium: 0, xiragen: 0, inergen: 0 })
    const inputs = resourceInputs ?? localInputs
    const [inputMode, setInputMode] = useState<'manual' | 'maximum' | null>(null)

    return (
        <>
            <div className="resource-summary">
                <h3>전체 자원 소모량 (분 기준)</h3>
                <ResourceAmounts items={resourceItems} getAmount={item => toPerMinute(ratesPerSecond[item.productId] ?? 0)}
                    getComparison={item => compareResourceRates(ratesPerSecond[item.productId] ?? 0, inputs[item.key])} />
            </div>
            <div className="resource-inputs">
                <h3>자원 입력값 (분 기준)</h3>
                <ResourceAmounts items={resourceItems} getAmount={item => toPerMinute(inputs[item.key])} />
                <div className="resource-input-actions">
                    <button type="button" aria-haspopup="dialog" onClick={() => setInputMode('manual')}>직접 입력</button>
                    <button type="button" aria-haspopup="dialog" onClick={() => setInputMode('maximum')}>버전 최대</button>
                </div>
            </div>
            {inputMode && <ResourceInputDialog mode={inputMode} values={inputs} regionId={regionId}
                onClose={() => setInputMode(null)} onApply={values => {
                    if (onResourceInputsChange) onResourceInputsChange(values)
                    else setLocalInputs(values)
                    setInputMode(null)
                }} />}
        </>
    )
}

export default YieldData
