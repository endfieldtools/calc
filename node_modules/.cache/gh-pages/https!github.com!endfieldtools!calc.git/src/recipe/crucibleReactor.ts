const jincaoSolution = {
    require: ['jincao powder', 'clean water'],
    requireCost: [1, 1],
    yield: ['jincao solution'],
    yieldQuantity: [1],
    duration: 2
}

const yazhenSolution = {
    require: ['yazhen powder', 'clean water'],
    requireCost: [1, 1],
    yield: ['yazhen solution'],
    yieldQuantity: [1],
    duration: 2
}

const liquidXiranite = {
    require: ['xiranite', 'clean water'],
    requireCost: [1, 1],
    yield: ['liquid xiranite'],
    yieldQuantity: [1],
    duration: 2
}

const liquidHeavyXiranite = {
    require: ['heavy xiranite', 'precipitation acid'],
    requireCost: [1, 1],
    yield: ['liquid heavy xiranite'],
    yieldQuantity: [1],
    duration: 2
}


const cupriumSolution = {
    require: ['cuprium powder', 'precipitation acid'],
    requireCost: [1, 1],
    yield: ['cuprium solution'],
    yieldQuantity: [1],
    duration: 2
}

const xirconEffluent = {
    require: ['liquid xiranite', 'sewage'],
    requireCost: [1, 1],
    yield: ['xircon effluent', 'inert xircon effluent'],
    yieldQuantity: [1, 1],
    duration: 2
}

const xircon = {
    require: ['xircon effluent', 'ferrium powder'],
    requireCost: [2, 1],
    yield: ['xircon', 'sewage'],
    yieldQuantity: [1, 1],
    duration: 2
}

const hetonite = {
    require: ['hetonite solution', 'ferrium powder'],
    requireCost: [2, 1],
    yield: ['hetonite', 'sewage'],
    yieldQuantity: [1, 1],
    duration: 2
}

export const crucibleReactor = [
    jincaoSolution,
    yazhenSolution,
    liquidXiranite,
    liquidHeavyXiranite,
    cupriumSolution,
    xirconEffluent,
    xircon,
    hetonite
]
