import { Product } from './BindingData'

// Image paths are keyed by the existing calculation product IDs.
// Paths are relative to this file so Vite can include and hash the assets.
const productImages: Partial<Record<string, string>> = {


    [Product.Buck_Capsule_A]: new URL('../Product_photo/buckCapsuleA.png', import.meta.url).href,
    [Product.Buck_Capsule_B]: new URL('../Product_photo/buckCapsuleB.png', import.meta.url).href,
    [Product.Buck_Capsule_C]: new URL('../Product_photo/buckCapsuleC.png', import.meta.url).href,
    [Product.Canned_Citrome_A]: new URL('../Product_photo/cannedCitromeA.png', import.meta.url).href,
    [Product.Canned_Citrome_B]: new URL('../Product_photo/cannedCitromeB.png', import.meta.url).href,
    [Product.Canned_Citrome_C]: new URL('../Product_photo/cannedCitromeC.png', import.meta.url).href,

    [Product.Jincao_Tea]: new URL('../Product_photo/JincaoTea.png', import.meta.url).href,
    [Product.Jincao_Drink]: new URL('../Product_photo/JincaoDrink.png', import.meta.url).href,
    [Product.Yazhen_Syringe_A]: new URL('../Product_photo/YazhenSyringeA.png', import.meta.url).href,
    [Product.Yazhen_Syringe_C]: new URL('../Product_photo/YazhenSyringeC.png', import.meta.url).href,

    [Product.HC_Valley_Battery]: new URL('../Product_photo/HCValleyIVBattery.png', import.meta.url).href,
    [Product.SC_Valley_Battery]: new URL('../Product_photo/SCValleyIVBattery.png', import.meta.url).href,
    [Product.LC_Valley_Battery]: new URL('../Product_photo/LCValleyIVBattery.png', import.meta.url).href,
    [Product.LC_Wuling_Battery]: new URL('../Product_photo/LCWulingBattery.png', import.meta.url).href,
    [Product.SC_Wuling_Battery]: new URL('../Product_photo/SCWulingBattery.png', import.meta.url).href,
    [Product.HC_Wuling_Battery]: new URL('../Product_photo/HCWulingBattery.png', import.meta.url).href,
    
    [Product.Xiranite]: new URL('../Product_photo/Xiranite.png', import.meta.url).href,
    [Product.Heavy_Xiranite]: new URL('../Product_photo/HeavyXiranite.png', import.meta.url).href,
    [Product.Xircon]: new URL('../Product_photo/Xircon.png', import.meta.url).href,

    // 기체
    [Product.Aquagen]: new URL('../Product_photo/Aquagen.png', import.meta.url).href,
    [Product.Acridgen]: new URL('../Product_photo/Acridgen.png', import.meta.url).href,
    [Product.Inergen]: new URL('../Product_photo/Inergen.png', import.meta.url).href,
    [Product.Xiragen]: new URL('../Product_photo/Xiragen.png', import.meta.url).href,
    [Product.Heavy_Xiragen]: new URL('../Product_photo/HeavyXiragen.png', import.meta.url).href,
    [Product.Cuprium_Gas]: new URL('../Product_photo/CupriumGas.png', import.meta.url).href,
    [Product.Hetonite_Gas]: new URL('../Product_photo/HetoniteGas.png', import.meta.url).href,
    [Product.Pyrrolite_Gas]: new URL('../Product_photo/PyrroliteGas.png', import.meta.url).href,
    [Product.Clean_Lucidolite_Gas]: new URL('../Product_photo/CleanLucidoliteGas.png', import.meta.url).href,
    [Product.Turbid_Lucidolite_Gas]: new URL('../Product_photo/TurbidLucidoliteGas.png', import.meta.url).href,
    [Product.Equiragen]: new URL('../Product_photo/Equiragen.png', import.meta.url).href,
    [Product.Equprium_Gas]: new URL('../Product_photo/EqupriumGas.png', import.meta.url).href,


    // 고체
    [Product.Origocrust]: new URL('../Product_photo/Origocrust.png', import.meta.url).href,
    [Product.Packed_Origocrust]: new URL('../Product_photo/PackedOrigocrust.png', import.meta.url).href,
    [Product.Steel]: new URL('../Product_photo/Steel.png', import.meta.url).href,
    [Product.Cuprium]: new URL('../Product_photo/Cuprium.png', import.meta.url).href,
    [Product.Hetonite]: new URL('../Product_photo/Hetonite.png', import.meta.url).href,
    [Product.Pyrrolite]: new URL('../Product_photo/Pyrrolite.png', import.meta.url).href,
    [Product.L_Cuprium]: new URL('../Product_photo/L-Cuprium.png', import.meta.url).href,
    [Product.T_Cuprium]: new URL('../Product_photo/T-Cuprium.png', import.meta.url).href,
    [Product.Equprium]: new URL('../Product_photo/Equprium.png', import.meta.url).href,
    [Product.Lucidolite]: new URL('../Product_photo/Lucidolite.png', import.meta.url).href,
    [Product.Luminarite]: new URL('../Product_photo/Equiranite.png', import.meta.url).href,
    [Product.Turbidarite]: new URL('../Product_photo/Equiranite.png', import.meta.url).href,
    [Product.Equiranite]: new URL('../Product_photo/Equiranite.png', import.meta.url).href,




    // 
    [Product.Separator_Core]: new URL('../Product_photo/SeparatorCore.png', import.meta.url).href,
    [Product.Carbon]: new URL('../Product_photo/Carbon.png', import.meta.url).href,
    [Product.Stabilized_Carbon]: new URL('../Product_photo/StabilizedCarbon.png', import.meta.url).href,

    //액체
    [Product.Clean_Water]: new URL('../Product_photo/CleanWater.png', import.meta.url).href,
    [Product.Precipitation_Acid]: new URL('../Product_photo/PrecipitationAcid.png', import.meta.url).href,
    [Product.Sewage]: new URL('../Product_photo/Sewage.png', import.meta.url).href,
    [Product.Jincao_Solution]: new URL('../Product_photo/JincaoSolution.png', import.meta.url).href,
    [Product.Yazhen_Solution]: new URL('../Product_photo/YazhenSolution.png', import.meta.url).href,
    [Product.Liquid_Xiranite]: new URL('../Product_photo/LiquidXiranite.png', import.meta.url).href,
    [Product.Liquid_Heavy_Xiranite]: new URL('../Product_photo/LiquidHeavyXiranite.png', import.meta.url).href,
    [Product.Xircon_Effluent]: new URL('../Product_photo/XirconEffluent.png', import.meta.url).href,
    [Product.Inert_Xircon_Effluent]: new URL('../Product_photo/InertXirconEffluent.png', import.meta.url).href,
    [Product.Cuprium_Solution]: new URL('../Product_photo/CupriumSolution.png', import.meta.url).href,
    [Product.Hetonite_Solution]: new URL('../Product_photo/HetoniteSolution.png', import.meta.url).href,

    // 식물 가루
    [Product.Buckflower_Powder]: new URL('../Product_photo/BuckflowerPowder.png', import.meta.url).href,
    [Product.Citrome_Powder]: new URL('../Product_photo/CitromePowder.png', import.meta.url).href,
    [Product.Ground_Buckflower_Powder]: new URL('../Product_photo/GroundBuckflowerPowder.png', import.meta.url).href,
    [Product.Ground_Citrome_Powder]: new URL('../Product_photo/GroundCitromePowder.png', import.meta.url).href,
    [Product.Aketine_Powder]: new URL('../Product_photo/AketinePowder.png', import.meta.url).href,
    [Product.Sandleaf_Powder]: new URL('../Product_photo/SandleafPowder.png', import.meta.url).href,

    // 광물 가루 & 탄소 가루
    [Product.Originium_Powder]: new URL('../Product_photo/OriginiumPowder.png', import.meta.url).href,
    [Product.Origocrust_Powder]: new URL('../Product_photo/OrigocrustPowder.png', import.meta.url).href,
    [Product.Dense_Originium_Powder]: new URL('../Product_photo/DenseOriginiumPowder.png', import.meta.url).href,
    [Product.Dense_Origocrust_Powder]: new URL('../Product_photo/DenseOrigocrustPowder.png', import.meta.url).href,
    [Product.Carbon_Powder]: new URL('../Product_photo/CarbonPowder.png', import.meta.url).href,
    [Product.Dense_Carbon_Powder]: new URL('../Product_photo/DenseCarbonPowder.png', import.meta.url).href,
    [Product.Amethyst_Powder]: new URL('../Product_photo/AmethystPowder.png', import.meta.url).href,
    [Product.Ferrium_Powder]: new URL('../Product_photo/FerriumPowder.png', import.meta.url).href,
    [Product.Dense_Ferrium_Powder]: new URL('../Product_photo/DenseFerriumPowder.png', import.meta.url).href,
    [Product.Cryston_Powder]: new URL('../Product_photo/CrystonPowder.png', import.meta.url).href,
    [Product.Cuprium_Powder]: new URL('../Product_photo/CupriumPowder.png', import.meta.url).href,


    // 자원 — 광석
    [Product.Originium_Ore]: new URL('../Product_photo/OriginiumOre.png', import.meta.url).href,
    [Product.Amethyst_Ore]: new URL('../Product_photo/AmethystOre.png', import.meta.url).href,
    [Product.Ferrium_Ore]: new URL('../Product_photo/FerriumOre.png', import.meta.url).href,
    [Product.Cuprium_Ore]: new URL('../Product_photo/CupriumOre.png', import.meta.url).href,

    // 자원 — 식물
    [Product.Buckflower]: new URL('../Product_photo/BuckFlower.png', import.meta.url).href,
    [Product.Citrome]: new URL('../Product_photo/Citrome.png', import.meta.url).href,
    [Product.Aketine]: new URL('../Product_photo/Aketine.png', import.meta.url).href,
    [Product.Sandleaf]: new URL('../Product_photo/Sandleaf.png', import.meta.url).href,
    [Product.Jincao]: new URL('../Product_photo/Jincao.png', import.meta.url).href,
    [Product.Yazhen]: new URL('../Product_photo/Yazhen.png', import.meta.url).href,



    // 자원 — 기체

    // 부품
    [Product.Amethyst_Part]: new URL('../Product_photo/AmethystPart.png', import.meta.url).href,
    [Product.Ferrium_Part]: new URL('../Product_photo/FerriumPart.png', import.meta.url).href,
    [Product.Cryston_Part]: new URL('../Product_photo/CrystonPart.png', import.meta.url).href,
    [Product.Steel_Part]: new URL('../Product_photo/SteelPart.png', import.meta.url).href,
    [Product.Cuprium_Part]: new URL('../Product_photo/CupriumPart.png', import.meta.url).href,
    [Product.Hetonite_Part]: new URL('../Product_photo/HetonitePart.png', import.meta.url).href,
    [Product.Pyrrolite_Part]: new URL('../Product_photo/PyrrolitePart.png', import.meta.url).href,
    [Product.L_Cuprium_Part]: new URL('../Product_photo/L-CupriumPart.png', import.meta.url).href,
    [Product.T_Cuprium_Part]: new URL('../Product_photo/T-CupriumPart.png', import.meta.url).href,
    [Product.Lucidolite_Part]: new URL('../Product_photo/LucidolitePart.png', import.meta.url).href,


    // 장비 부품
    [Product.Amethyst_Component]: new URL('../Product_photo/AmethystComponent.png', import.meta.url).href,
    [Product.Ferrium_Component]: new URL('../Product_photo/FerriumComponent.png', import.meta.url).href,
    [Product.Cryston_Component]: new URL('../Product_photo/CrystonComponent.png', import.meta.url).href,
    [Product.Xiranite_Component]: new URL('../Product_photo/XiraniteComponent.png', import.meta.url).href,
    [Product.Hetonite_Component]: new URL('../Product_photo/HetoniteComponent.png', import.meta.url).href,
    [Product.Pyrrolite_Component]: new URL('../Product_photo/PyrroliteComponent.png', import.meta.url).href,

    // 용기류
    [Product.Amethyst_Bottle]: new URL('../Product_photo/AmethystBottle.png', import.meta.url).href,
    [Product.Ferrium_Bottle]: new URL('../Product_photo/FerriumBottle.png', import.meta.url).href,
    [Product.Steel_Bottle]: new URL('../Product_photo/SteelBottle.png', import.meta.url).href,
    [Product.Cryston_Bottle]: new URL('../Product_photo/CrystonBottle.png', import.meta.url).href,
    [Product.Cuprium_Bottle]: new URL('../Product_photo/CupriumBottle.png', import.meta.url).href,
    [Product.Hetonite_Bottle]: new URL('../Product_photo/HetoniteBottle.png', import.meta.url).href,
    [Product.Cuprium_Canister]: new URL('../Product_photo/CupriumCanister.png', import.meta.url).href,
    
    // 특수 물품
    [Product.CuPKG_Luminarite_Component]: new URL('../Product_photo/CuPKGLuminariteComponent.png', import.meta.url).href,
    [Product.CuPKG_Heavy_IC]: new URL('../Product_photo/CuPKGHeavyIC.png', import.meta.url).href,
    [Product.Lucidolite_Energy_Brick]: new URL('../Product_photo/LucidoliteEnergyBrick.png', import.meta.url).href,



}

/** Unregistered products have no image path. */
export function productImage(productId: string): string | undefined {
    return Object.hasOwn(productImages, productId) ? productImages[productId] : undefined
}
