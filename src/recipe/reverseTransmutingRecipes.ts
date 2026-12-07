import type { Recipe } from './types'

export interface TransmutingRecipe extends Recipe {
    require: [string]
    requireCost: [number]
    yield: [string]
    yieldQuantity: [number]
}

export function reverseTransmutingRecipes(
    recipes: readonly TransmutingRecipe[],
    direction: 'gas-to-liquid' | 'gas-to-solid',
): Recipe[] {
    return recipes.map(recipe => ({
        ...recipe,
        name: recipe.require[0],
        direction,
        require: recipe.yield,
        yield: recipe.require
    }))
}
