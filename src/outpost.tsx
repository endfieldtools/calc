import { useContext, useId } from "react"
import { regionData } from "./data/RegionData"
import { RegionContext } from "./RegionContext"
import OutpostLevelInfo from "./OutpostLevelInfo"
import OutpostDefenseInfo from "./OutpostDefenseInfo"
import OutpostOperatorInfo from "./OutpostOperatorInfo"
import { formatNumber } from "./Utility/formatNumber"
import { getOutpostProduction, type OutpostSettings } from "./integration/calculatorSettings"

type Props = {
    outpostId: number
    settings: OutpostSettings
    onSettingsChange: (patch: Partial<OutpostSettings>) => void
}

function Outpost({ outpostId, settings, onSettingsChange }: Props) {
    const headingId = useId()
    const { level, defense, operatorIndex } = settings
    const regionId = useContext(RegionContext)
    const outpost = regionData[regionId].outposts[outpostId]
    // 거점 관리권 원본과 합계 전달값은 시간당 기준으로 보존합니다.
    const { baseProduction, stockBonus, earningBonus, averageCredit } = getOutpostProduction(regionId, outpostId, settings)

    return (
        <div className="outpost-content" role="group" aria-labelledby={headingId}>
            <h3 id={headingId} className="card-title">{outpost.name}</h3>
            <div>
                <div className="trait">
                    <h4 className="detail-heading">거점 특성 정보</h4>
                    <div>
                        <p>{outpost.traits.earning}</p>
                        <p>{outpost.traits.stock}</p>
                        <p>{outpost.traits.prosperity}</p>
                    </div>
                </div>
                <OutpostLevelInfo outpostName={outpost.name} level={level} onLevelChange={value => onSettingsChange({ level: value })} />
                <OutpostDefenseInfo outpostName={outpost.name} defense={defense} onDefenseChange={value => onSettingsChange({ defense: value })} />
                <OutpostOperatorInfo onOperatorChange={value => onSettingsChange({ operatorIndex: value })} operatorIndex={operatorIndex} outpostName={outpost.name}
                    outpostTraits={[outpost.traits.earning, outpost.traits.stock, outpost.traits.prosperity]} />
                <div>
                    <p>기본 생산량: {formatNumber(baseProduction)}</p>
                    <p>추가 생산량: {stockBonus}%</p>
                    <p>추가 산출량: {earningBonus}%</p>
                    <p>평균 생산량: {formatNumber(averageCredit)}</p>
                </div>
            </div>
        </div>
    )
}

export default Outpost
