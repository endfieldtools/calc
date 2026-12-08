import { Product } from '../integration/BindingData'
import type { TransmutingRecipe } from './reverseTransmutingRecipes'

const pyrroliteSolidToGas = {
    name: 'pyrroliteGas',
    direction: 'solid-to-gas',
    require: [Product.Pyrrolite],
    requireCost: [1],
    operatingInputs: [
        { product: Product.Xiragen, perSecond: 0.1 }
    ],
    yield: [Product.Pyrrolite_Gas],
    yieldQuantity: [1],
    duration: 2
} satisfies TransmutingRecipe

export const SGTransmutingUnitSolidToGas = {
    direction: { from: 'solid', to: 'gas' },
    recipes: [
        {
            name: 'xiragen',
            direction: 'solid-to-gas',
            require: ['xiranite'],
            requireCost: [1],
            operatingInputs: [
                { product: 'xiragen', perSecond: 0.1 }
            ],
            yield: ['xiragen'],
            yieldQuantity: [1],
            duration: 2
        },
        {
            name: 'heavyXiragen',
            direction: 'solid-to-gas',
            require: ['heavy xiranite'],
            requireCost: [2],
            operatingInputs: [
                { product: 'xiragen', perSecond: 0.1 }
            ],
            yield: ['heavy xiragen'],
            yieldQuantity: [5],
            duration: 10
        },
        {
            name: 'cuprium',
            direction: 'solid-to-gas',
            require: ['cuprium'],
            requireCost: [2],
            operatingInputs: [
                { product: 'xiragen', perSecond: 0.1 }
            ],
            yield: ['cuprium gas'],
            yieldQuantity: [1],
            duration: 2
        },
        {
            name: 'hetoniteGas',
            direction: 'solid-to-gas',
            require: ['hetonite'],
            requireCost: [1],
            operatingInputs: [
                { product: 'xiragen', perSecond: 0.1 }
            ],
            yield: ['hetonite gas'],
            yieldQuantity: [2],
            duration: 2
        },
        pyrroliteSolidToGas
    ] satisfies TransmutingRecipe[]
}
