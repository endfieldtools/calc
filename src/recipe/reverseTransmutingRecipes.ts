import type { Recipe } from './types'

export interface TransmutingRecipe extends Recipe {
    require: [string]
    requireCost: [number]
    yield: [string]
    yieldQuantity: [number]
}

/** Reverse material IDs together with their quantities; keep operating rates and duration. */
export function reverseTransmutingRecipes(
    recipes: readonly TransmutingRecipe[],
    direction: 'gas-to-liquid' | 'gas-to-solid',
): Recipe[] {
    return recipes.map(recipe => ({
        ...recipe,
        name: recipe.require[0],
        direction,
        require: [...recipe.yield],
        requireCost: [...recipe.yieldQuantity],
        yield: [...recipe.require],
        yieldQuantity: [...recipe.requireCost]
    }))
}
