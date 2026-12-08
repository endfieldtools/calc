import type { Recipe } from './types'

const pyrroliteGas_acridENV = {
    require: ['hetonite gas', 'xiragen'],
    requireCost: [2, 1],
    yield: ['pyrrolite gas'],
    yieldQuantity: [1],
    duration: 2,
    environmentRequirements: [
        { id: 'acridENV', state: 'present' }
    ]
} satisfies Recipe

const cleanLucidoliteGas ={
    require: ['equprium gas', 'equiragen'],
    requireCost: [1, 1],
    yield: ['pyrrolite gas'],
    yieldQuantity: [1],
    duration: 2
}

export const gasReactirGlobe = [
    pyrroliteGas_acridENV,
    cleanLucidoliteGas
]