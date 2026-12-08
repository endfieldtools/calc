import type { TransmutingRecipe } from './reverseTransmutingRecipes'

export const LGTransmutingUnitLiquidToGas = {
    direction: { from: 'liquid', to: 'gas' },
    recipes: [
        {
            name: 'aquagen',
            direction: 'liquid-to-gas',
            require: ['clean water'],
            requireCost: [1],
            operatingInputs: [
                { product: 'liquid xiranite', perSecond: 0.1 }
            ],
            yield: ['aquagen'],
            yieldQuantity: [1],
            duration: 2
        },
        {
            name: 'acridgen',
            direction: 'liquid-to-gas',
            require: ['precipitation acid'],
            requireCost: [1],
            operatingInputs: [
                { product: 'liquid xiranite', perSecond: 0.1 }
            ],
            yield: ['acridgen'],
            yieldQuantity: [1],
            duration: 2
        },
        {
            name: 'xiragen',
            direction: 'liquid-to-gas',
            require: ['liquid xiranite'],
            requireCost: [1],
            operatingInputs: [
                { product: 'liquid xiranite', perSecond: 0.1 }
            ],
            yield: ['xiragen'],
            yieldQuantity: [1],
            duration: 2
        },
        {
            name: 'heavyXiragen',
            direction: 'liquid-to-gas',
            require: ['liquid heavy xiranite'],
            requireCost: [2],
            operatingInputs: [
                { product: 'liquid xiranite', perSecond: 0.1 }
            ],
            yield: ['heavy xiragen'],
            yieldQuantity: [5],
            duration: 10
        },
        {
            name: 'cupriumGas',
            direction: 'liquid-to-gas',
            require: ['cuprium solution'],
            requireCost: [2],
            operatingInputs: [
                { product: 'liquid xiranite', perSecond: 0.1 }
            ],
            yield: ['cuprium gas'],
            yieldQuantity: [1],
            duration: 2
        },
        {
            name: 'hetoniteGas',
            direction: 'liquid-to-gas',
            require: ['hetonite solution'],
            requireCost: [1],
            operatingInputs: [
                { product: 'liquid xiranite', perSecond: 0.1 }
            ],
            yield: ['hetonite gas'],
            yieldQuantity: [1],
            duration: 2
        },
    ] satisfies TransmutingRecipe[]
}
