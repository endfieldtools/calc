import { useId } from "react"
import type { Product } from "./data/ProductCatalog"
import { displayRate, multiplierFromRate, unitLabels, type RateUnit } from "./integration/rates"
import { baseRate, isValidMultiplier } from "./integration/productionPlan"

type Props = { number: string; onNumberChange: (value: string) => void; goods: Product; unit: RateUnit }

function Multiplier({ number, onNumberChange, goods, unit }: Props) {
    const errorId = useId()
    const basePerSecond = baseRate(goods)
    const baseQuantity = displayRate(basePerSecond, unit)
    const empty = number.trim() === ''
    const valid = empty || (isValidMultiplier(number) && Number.isFinite(basePerSecond * Number(number) * 3600))
    const quantity = valid && !empty ? baseQuantity * Number(number) : null

    return (
        <div className="production-inputs">
            <label>
                <span>생산량 배수</span>
                <input
                    type="number"
                    aria-label="생산량 배수"
                    min="0"
                    step="any"
                    value={number}
                    onChange={e => onNumberChange(e.target.value)}
                    placeholder="0"
                    aria-invalid={!valid}
                    aria-describedby={!valid ? errorId : undefined}
                />
            </label>
            <label>
                <span>목표 생산량 (개 / {unitLabels[unit]})</span>
                <input type="number" min="0" step="any"
                    value={quantity === null ? '' : String(quantity)}
                    onChange={event => onNumberChange(multiplierFromRate(event.target.value, basePerSecond, unit))}
                    aria-invalid={!valid}
                    aria-describedby={!valid ? errorId : undefined} />
            </label>
            {!valid && <p id={errorId} className="input-error">0 이상의 계산 가능한 생산량을 입력해 주세요.</p>}
        </div>
    )
}

export default Multiplier
