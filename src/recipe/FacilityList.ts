import { crucibleReactor } from "./crucibleReactor";
import { fillingUnitGas } from "./filling_unit_gas";
import { fillingUnitSTD } from "./filling_unit_std";
import { fittingUnit } from "./fitting_unit";
import { gasReactirGlobe } from "./gasReactorGlobe";
import { grindingUnit } from "./grinding_unit";
import { LGTransmutingUnitLiquidToGas } from "./LGTransmutingUnit_LiquidToGas";
import { LGTransmutingUnitGasToLiquid } from "./LGTransmutingUnit_GasToLiquid";
import { mouldingUnit } from "./moulding_unit";
import { packagingUnit } from "./packaging_unit";
import { purification } from "./purification";
import { refiningUnit } from "./refining_unit";
import { SGTransmutingUnitSolidToGas } from "./SGTransmutingUnit_SolidToGas";
import { SGTransmutingUnitGasToSolid } from "./SGTransmutingUnit_GasToSolid";
import { shreddingUnit } from "./shredding_unit";
import { baseSummary } from "./baseSummary";
import { forgeOfEquilibrium } from "./ForgeOfEquilibrium";
import { forgeOfTheSky } from "./ForgeOfTheSky";
import { gearingUnit } from "./gearingUnit";
import { waterTreatmentUnit } from "./waterTreatmentUnit";
import type { Recipe } from "./types";
import { seedPickingUnit } from "./seedPickingUnit";
import { plantingUnit } from "./plantingUnit";

export const Facility = {
    crucibleReactor,
    fillingUnitGas,
    fillingUnitSTD,
    fittingUnit,
    gasReactorGlobe: gasReactirGlobe,
    grindingUnit,
    LGTransmutingUnit: [
        ...LGTransmutingUnitLiquidToGas.recipes,
        ...LGTransmutingUnitGasToLiquid.recipes
    ],
    mouldingUnit,
    packagingUnit,
    purification,
    refiningUnit,
    SGTransmutingUnit: [
        ...SGTransmutingUnitSolidToGas.recipes,
        ...SGTransmutingUnitGasToSolid.recipes
    ],
    shreddingUnit,
    baseSummary,
    forgeOfEquilibrium,
    forgeOfTheSky,
    gearingUnit,
    waterTreatmentUnit,
    seedPickingUnit,
    plantingUnit
    
} satisfies Record<string, Recipe[]>
