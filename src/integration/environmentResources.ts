import { gasDispersingUnit } from '../recipe/gasDispersingUnit'
import type { ProductRate } from '../Utility/calculateRecipeResources'

export interface EnvironmentResources {
    id: string
    minimumInputs: ProductRate[]
}

/** Minimum rates defined by the environment rules; no facility-count multiplier. */
export const environmentResourceDefinitions: EnvironmentResources[] = gasDispersingUnit.flatMap(recipe =>
    recipe.yield.flatMap((id, index) => recipe.yieldQuantity[index] === true ? [{
        id,
        minimumInputs: recipe.require.map((product, inputIndex) => ({
            product,
            perSecond: recipe.requireCost[inputIndex] / recipe.duration,
        })),
    }] : [])
)
