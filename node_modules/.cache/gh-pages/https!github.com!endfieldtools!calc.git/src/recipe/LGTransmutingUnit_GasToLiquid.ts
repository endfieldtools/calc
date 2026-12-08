import { LGTransmutingUnitLiquidToGas } from './LGTransmutingUnit_LiquidToGas'
import { reverseTransmutingRecipes } from './reverseTransmutingRecipes'

export const LGTransmutingUnitGasToLiquid = {
    direction: { from: 'gas', to: 'liquid' },
    recipes: reverseTransmutingRecipes(LGTransmutingUnitLiquidToGas.recipes, 'gas-to-liquid')
}
