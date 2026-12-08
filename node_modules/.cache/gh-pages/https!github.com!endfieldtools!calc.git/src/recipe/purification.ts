import type { Recipe } from './types'

const heavyXiragen = {
    require: ['xiragen', 'separator core'],
    requireCost: [2, 1],
    yield: ['heavy xiragen'],
    yieldQuantity: [1],
    duration: 2,
    environmentRequirements: [
        { id: 'stableENV', state: 'absent' }
    ]
} satisfies Recipe

const heavyXiragen_stableENV = {
    require: ['xiragen', 'separator core'],
    requireCost: [2, 1],
    yield: ['heavy xiragen'],
    yieldQuantity: [1],
    duration: 2,
    environmentRequirements: [
        { id: 'stableENV', state: 'present' }
    ]
} satisfies Recipe

const hetoniteGas = {
    require: ['cuprium gas', 'separator core'],
    requireCost: [2, 1],
    yield: ['hetonite gas'],
    yieldQuantity: [1],
    duration: 2,
    environmentRequirements: [
        { id: 'stableENV', state: 'absent' }
    ]
} satisfies Recipe

const hetoniteGas_stableENV = {
    require: ['cuprium gas', 'separator core'],
    requireCost: [2, 1],
    yield: ['hetonite gas'],
    yieldQuantity: [1],
    duration: 2,
    environmentRequirements: [
        { id: 'stableENV', state: 'present' }
    ]
} satisfies Recipe

const xirconEffluent = {
    require: ['inert xircon effluent'],
    requireCost: [4],
    yield: ['xircon effluent', 'clean water'],
    yieldQuantity: [1, 1],
    duration: 2
}

const hetoniteSolution = {
    require: ['cuprium solution'],
    requireCost: [4],
    yield: ['hetonite solution', 'precipitation acid'],
    yieldQuantity: [1, 1],
    duration: 2
}

const cleanLucidoliteGas = {
    require: ['turbid lucidolite gas', 'separator core'],
    requireCost: [2, 2],
    yield: ['clean lucidolite gas'],
    yieldQuantity: [2],
    duration: 2
}

export const purification  = [
    heavyXiragen,
    heavyXiragen_stableENV,
    hetoniteGas,
    hetoniteGas_stableENV,
    xirconEffluent,
    hetoniteSolution,
    cleanLucidoliteGas
]
