type Props = {
  outpostName: string
  defense: number
  onDefenseChange: (value: number) => void
}

function OutpostDefenseInfo({ outpostName, defense, onDefenseChange }: Props) {
  return (
    <div role="group" aria-label={`${outpostName} 거점 방어 레벨`} className="level-choice">
      <span className="choice-label">거점 방어 레벨</span>
      <div className="choice-buttons">
        {["0","1","2","3","4"].map((label, index) => (
          <button
            key={label}
            type="button"
            aria-pressed={defense === index}
            onClick={() => onDefenseChange(index)}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default OutpostDefenseInfo
