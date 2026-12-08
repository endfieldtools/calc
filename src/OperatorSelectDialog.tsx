import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { operatorList } from './data/operator'
import { getOperatorPhoto } from './data/operatorPhoto'
import operatorGroupIcon from './Utility/operatorstar.png'

type Props = {
    selectedId: string
    outpostName: string
    outpostTraits: readonly string[]
    onSelect: (operatorId: string) => void
    onClose: () => void
}

const sortedOperators = [...operatorList.operators].sort((left, right) =>
    Number(right.id[0]) - Number(left.id[0]) || Number(left.id) - Number(right.id))

const operatorGroups = [...new Set(sortedOperators.map(operator => operator.id[0]))].map(prefix => ({
    prefix,
    operators: sortedOperators.filter(operator => operator.id[0] === prefix),
}))

const previewCount = 6

export default function OperatorSelectDialog({ selectedId, outpostName, outpostTraits, onSelect, onClose }: Props) {
    const rankedGroups = operatorGroups.map(group => ({
        ...group,
        operators: group.operators.map(operator => ({
            ...operator,
            matchCount: outpostTraits.filter(trait => operator.traits.includes(trait)).length,
        })).sort((left, right) => right.matchCount - left.matchCount || Number(left.id) - Number(right.id)),
    }))
    const [expandedGroups, setExpandedGroups] = useState<string[]>([])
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
            <button type="button" onClick={onClose} aria-label="오퍼레이터 선택 팝업 닫기" autoFocus>닫기</button>
        </header>
        <div className="route-dialog-body">
            <div className="operator-groups">
                {rankedGroups.map(group => {
                    const expanded = expandedGroups.includes(group.prefix)
                    const visibleOperators = expanded ? group.operators : group.operators.slice(0, previewCount)
                    const groupId = `${headingId}-group-${group.prefix}`
                    return <div className="operator-group" key={group.prefix}
                        role="group" aria-label={`ID가 ${group.prefix}로 시작하는 오퍼레이터`}>
                        <div className="operator-group-heading">
                            <span className="operator-group-icons" role="img" aria-label={`${group.prefix} 그룹`}>
                                {Array.from({ length: Number(group.prefix) }, (_, index) =>
                                    <img src={operatorGroupIcon} alt="" key={index} />)}
                            </span>
                            <div className="operator-group-actions">
                                <span>{visibleOperators.length} / {group.operators.length}명</span>
                                {group.operators.length > previewCount && <button type="button" aria-expanded={expanded}
                                    aria-controls={groupId} aria-label={`${group.prefix} 그룹 ${expanded ? '접기' : '전체 보기'}`}
                                    onClick={() => setExpandedGroups(previous => previous.includes(group.prefix)
                                        ? previous.filter(prefix => prefix !== group.prefix) : [...previous, group.prefix])}>
                                    {expanded ? '접기' : '전체 보기'}
                                </button>}
                            </div>
                        </div>
                        <div className="operator-options" id={groupId}>
                            {visibleOperators.map(operator => <button type="button" key={operator.id} className="operator-option"
                                aria-pressed={operator.id === selectedId}
                                onClick={() => onSelect(operator.id)}>
                                <img src={getOperatorPhoto(operator.id)} alt="" width={96} height={120} />
                                <span>{operator.name}</span>
                                <span className="operator-match-count" data-matches={operator.matchCount}>
                                    일치 {operator.matchCount} / {outpostTraits.length}
                                </span>
                            </button>)}
                        </div>
                    </div>
                })}
            </div>
        </div>
    </dialog>, document.body)
}
