const LCValleyBattery = {
    require: ['amethyst part', 'originium powder'],
    requireCost: [5, 10],
    yield: ['LC Valley battery'],
    yieldQuantity: [1],
    duration: 10
}

const SCValleyBattery = {
    require: ['ferrium part', 'originium powder'],
    requireCost: [10, 15],
    yield: ['SC Valley battery'],
    yieldQuantity: [1],
    duration: 10
}

const HCValleyBattery = {
    require: ['steel part', 'dense originium powder'],
    requireCost: [10, 15],
    yield: ['HC Valley battery'],
    yieldQuantity: [1],
    duration: 10
}

const LCWulingBattery = {
    require: ['xiranite', 'dense originium powder'],
    requireCost: [5, 15],
    yield: ['LC Wuling battery'],
    yieldQuantity: [1],
    duration: 10
}

const SCWulingBattery = {
    require: ['xircon', 'dense originium powder'],
    requireCost: [5, 20],
    yield: ['SC Wuling battery'],
    yieldQuantity: [1],
    duration: 10
}

const YazhenSyringeC = {
    require: ['ferrium part', 'ferrium bottle_yazhen'],
    requireCost: [10, 5],
    yield: ['yazhen syringe [C]'],
    yieldQuantity: [1],
    duration: 10
}

const YazhenSyringeA = {
    require: ['cuprium part', 'cuprium bottle_yazhen'],
    requireCost: [10, 5],
    yield: ['yazhen syringe [A]'],
    yieldQuantity: [1],
    duration: 10
}

const jincaoDrink= {
    require: ['ferrium part', 'ferrium bottle_jincao'],
    requireCost: [10, 5],
    yield: ['jincao drink'],
    yieldQuantity: [1],
    duration: 10
}

const jincaoTea = {
    require: ['cuprium part', 'cuprium bottle_jincao'],
    requireCost: [10, 5],
    yield: ['jincao tea'],
    yieldQuantity: [1],
    duration: 10
}

const separatorCore = {
    require: ['cuprium canister', 'xiranite'],
    requireCost: [1, 1],
    yield: ['separator core'],
    yieldQuantity: [2],
    duration: 2
}

const CuPKGLuminariteComponent = {
    require: ['L-cuprium part', 'luminarite'],
    requireCost: [10, 5],
    yield: ['CuPKG Luminarite Component'],
    yieldQuantity: [5],
    duration: 10
}

const CuPKGHeavyIC = {
    require: ['T-cuprium part', 'heavy xiranite'],
    requireCost: [15, 2],
    yield: ['CuPKGHeavyIC'],
    yieldQuantity: [5],
    duration: 10
}

const lucidoliteEnergyBrick = {
    require: ['lucidolite part', 'dense originium powder'],
    requireCost: [5, 5],
    yield: ['Lucidolite Energy Brick'],
    yieldQuantity: [5],
    duration: 10
}

const HCWulingBattery = {
    require: ['equiranite', 'dense originium powder'],
    requireCost: [5, 20],
    yield: ['HC Wuling Battery'],
    yieldQuantity: [1],
    duration: 10
}


export const packagingUnit = [

    LCValleyBattery,
    SCValleyBattery,
    HCValleyBattery,
    LCWulingBattery,
    SCWulingBattery,
    jincaoDrink,
    jincaoTea,
    YazhenSyringeC,
    YazhenSyringeA,
    separatorCore,
    CuPKGLuminariteComponent,
    CuPKGHeavyIC,
    lucidoliteEnergyBrick,
    HCWulingBattery
]
