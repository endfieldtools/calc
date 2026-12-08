import { useContext, useEffect, useId, useState } from "react"
import { operatorList } from "./data/operator"
import { regionData } from "./data/RegionData"
import { RegionContext } from "./RegionContext"
import OutpostLevelInfo from "./OutpostLevelInfo"
import OutpostDefenseInfo from "./OutpostDefenseInfo"
import OutpostOperatorInfo from "./OutpostOperatorInfo"

type Props = {
    outpostId: number
    onChange: (index: number, value: number) => void
}

function Outpost({ outpostId, onChange }: Props) {
    const headingId = useId()
    const [level, setLevel] = useState(0)
    const [defense, setDefense] = useState(0)
    const [operatorIndex, setOperatorIndex] = useState(0)
    const regionId = useContext(RegionContext)
    const outpost = regionData[regionId].outposts[outpostId]
    const traits = operatorList.operators[operatorIndex].traits
    const baseProduction = outpost.status[level].baseProduction
    const stockBonus = traits.includes(outpost.traits.stock) ? 20 : 0
    const earningBonus = traits.includes(outpost.traits.earning) ? 20 : 0
    const defenseBonus = outpost.defense[defense].bonus
    const averageCredit = Math.round(
        baseProduction * (1 + stockBonus / 100) * (1 + earningBonus / 100) * (1 + defenseBonus / 100),
    )

    useEffect(() => {
        onChange(outpostId, averageCredit)
    }, [averageCredit, onChange, outpostId])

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
                <OutpostLevelInfo outpostName={outpost.name} level={level} onLevelChange={setLevel} />
                <OutpostDefenseInfo outpostName={outpost.name} defense={defense} onDefenseChange={setDefense} />
                <OutpostOperatorInfo onOperatorChange={setOperatorIndex} operatorIndex={operatorIndex} outpostName={outpost.name} />
                <div>
                    <p>기본 생산량: {baseProduction}</p>
                    <p>추가 생산량: {stockBonus}%</p>
                    <p>추가 산출량: {earningBonus}%</p>
                    <p>평균 생산량: {averageCredit}</p>
                </div>
            </div>
        </div>
    )
}

export default Outpost
