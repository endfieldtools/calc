const amethystComponent = {
    require: ['origocrust', 'amethyst fiber'],
    requireCost: [5, 5],
    yield: ['amethyst component'],
    yieldQuantity: [1],
    duration: 10
}

const ferriumComponent = {
    require: ['origocrust', 'ferrium'],
    requireCost: [10, 10],
    yield: ['ferrium component'],
    yieldQuantity: [1],
    duration: 10
}

const crystonComponent = {
    require: ['packed origocrust', 'cryston fiber'],
    requireCost: [10, 10],
    yield: ['cryston component'],
    yieldQuantity: [1],
    duration: 10
}

const xiraniteComponent = {
    require: ['packed origocrust', 'xiranite'],
    requireCost: [10, 10],
    yield: ['xiranite component'],
    yieldQuantity: [1],
    duration: 10
}

const cupriumComponent = {
    require: ['cuprium part', 'xiranite'],
    requireCost: [10, 10],
    yield: ['cuprium component'],
    yieldQuantity: [1],
    duration: 10
}

const hetoniteComponent = {
    require: ['hetonite part', 'heavy xiranite'],
    requireCost: [2, 2],
    yield: ['hetonite component'],
    yieldQuantity: [1],
    duration: 10
}

const pyrroliteComponent = {
    require: ['pyrrolite part', 'heavy xiranite'],
    requireCost: [1, 2],
    yield: ['pyrrolite component'],
    yieldQuantity: [1],
    duration: 10
}

export const gearingUnit = [
    amethystComponent,
    ferriumComponent,
    crystonComponent,
    xiraniteComponent,
    cupriumComponent,
    hetoniteComponent,
    pyrroliteComponent
]