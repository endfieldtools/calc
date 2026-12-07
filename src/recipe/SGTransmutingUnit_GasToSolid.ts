import { SGTransmutingUnitSolidToGas } from './SGTransmutingUnit_SolidToGas'
import { reverseTransmutingRecipes } from './reverseTransmutingRecipes'

export const SGTransmutingUnitGasToSolid = {
    direction: { from: 'gas', to: 'solid' },
    recipes: reverseTransmutingRecipes(SGTransmutingUnitSolidToGas.recipes, 'gas-to-solid')
}
    