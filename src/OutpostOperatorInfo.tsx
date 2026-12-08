import { operatorList } from "./data/operator"
import { getOperatorPhoto } from "./data/operatorPhoto"
import { useId, useState } from "react"
import OperatorSelectDialog from "./OperatorSelectDialog"

type Props = {
    onOperatorChange: (value: number) => void
    operatorIndex: number
    outpostName: string
    outpostTraits: readonly string[]
}

function OutpostOperatorInfo({onOperatorChange, operatorIndex, outpostName, outpostTraits}: Props) {
    const labelId = useId()
    const [isOpen, setIsOpen] = useState(false)
    const selected = operatorList.operators[operatorIndex]
    return (
        <div>
            <h4 id={labelId} className="detail-heading">오퍼레이터 배치 정보</h4>
            <button type="button" className="operator-picker" aria-haspopup="dialog" aria-describedby={labelId}
                aria-label={`${outpostName}: ${selected.name} 오퍼레이터 변경`}
                onClick={() => setIsOpen(true)}>
                <img className="operator-preview" src={getOperatorPhoto(selected.id)} alt="" />
                <span>{selected.name}</span>
            </button>
            {isOpen && <OperatorSelectDialog selectedId={selected.id} outpostName={outpostName} outpostTraits={outpostTraits}
                onClose={() => setIsOpen(false)} onSelect={operatorId => {
                    const index = operatorList.operators.findIndex(operator => operator.id === operatorId)
                    if (index !== -1) onOperatorChange(index)
                    setIsOpen(false)
                }} />}
        </div>
    )
}

export default OutpostOperatorInfo
