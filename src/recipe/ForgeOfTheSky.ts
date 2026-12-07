import type { Recipe } from './types'

const xiranite_stableENV = {
    name: 'carbon + clean water',
    require: ['carbon', 'clean water'],
    requireCost: [1, 1],
    yield: ['xiranite'],
    yieldQuantity: [1],
    duration: 2,
    environmentRequirements: [
        { id: 'stableENV', state: 'present' }
    ]
} satisfies Recipe

const xiranite = {
    name: 'stabilized carbon + clean water',
    require: ['stabilized carbon', 'clean water'],
    requireCost: [2, 1],
    yield: ['xiranite'],
    yieldQuantity: [1],
    duration: 2
}

const heavyXiranite = {
    require: ['xiranite', 'xircon effluent'],
    requireCost: [10, 5],
    yield: ['heavy xiranite'],
    yieldQuantity: [1],
    duration: 10
}

export const forgeOfTheSky = [
    xiranite_stableENV,
    xiranite,
    heavyXiranite
]
