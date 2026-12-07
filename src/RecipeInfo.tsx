import type { Product } from "./data/ProductCatalog"
import ResourceTable from "./ResourceTable"
import type { CalculationResult } from "./Utility/calculateRecipeResources"
import { displayRate, formatRate, unitLabels, type RateUnit } from "./integration/rates"

type Props = { goods: Product; result: CalculationResult | null; unit: RateUnit }

// 임시 숨김: 기본 관리권 생산 정보를 다시 표시하려면 true로 변경합니다.
const showBaseCreditProduction = false

function RecipeInfo({ goods, result, unit }: Props) {
    const creditRate = displayRate(goods.price * goods.yieldQuantity / goods.duration, unit)

    return (
        <div className="production-base-resources">
            <ResourceTable title="기본 자원 소모량" rates={result?.requiredInputs ?? []} unit={unit} layout="columns" />
            {result && !result.complete && <p className="calculation-note">생산 경로 확인이 필요한 부분 결과입니다.</p>}
            {showBaseCreditProduction && <p className="production-rate">
                기본 관리권 생산량
                <strong>{formatRate(creditRate)} <span>관리권 / {unitLabels[unit]}</span></strong>
            </p>}
        </div>
    )
}

export default RecipeInfo
