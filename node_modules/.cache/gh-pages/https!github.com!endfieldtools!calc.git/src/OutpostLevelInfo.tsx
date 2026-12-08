type Props = {
  outpostName: string
  level: number
  onLevelChange: (value: number) => void
}

function OutpostLevelInfo({ outpostName, level, onLevelChange }: Props) {
  return (
    <div role="group" aria-label={`${outpostName} 거점 레벨`} className="level-choice">
      <span className="choice-label">거점 레벨</span>
      <div className="choice-buttons">
        {["1","2","3","4"].map((label, index) => (
          <button
            key={label}
            type="button"
            aria-pressed={level === index}
            onClick={() => onLevelChange(index)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default OutpostLevelInfo
