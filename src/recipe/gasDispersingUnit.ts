const stableENV = {
    require: ['inergen'],
    requireCost: [0.1],
    yield: ['stableENV'],
    yieldQuantity: [true],
    duration: 1
}

const humidENV = {
    require: ['aquagen'],
    requireCost: [0.1],
    yield: ['humidENV'],
    yieldQuantity: [true],
    duration: 1
}

const acridENV = {
    require: ['acridgen'],
    requireCost: [0.1],
    yield: ['acridENV'],
    yieldQuantity: [true],
    duration: 1
}

const xiraniteENV = {
    require: ['xiragen'],
    requireCost: [0.1],
    yield: ['xiraniteENV'],
    yieldQuantity: [true],
    duration: 1
}

export const gasDispersingUnit = [
    stableENV,
    humidENV,
    acridENV,
    xiraniteENV
]