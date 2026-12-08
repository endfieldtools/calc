const RefugeeCamp = {
    name: '유랑자 임시 거주지',
    status: [
        {
            level: 1,
            baseProduction: 100,
            productionBonus: 20
        },
        {
            level: 2,
            baseProduction: 125,
            productionBonus: 25
        },
        {
            level: 3,
            baseProduction: 150,
            productionBonus: 30
        }

    ],

    traits: {
            prosperity: '로도스 아일랜드',
            stock: '전황 분석',
            earning: '창의'
    },

    defense: [
        {
            level: 0,
            bonus: 0
        },
        {
            level: 1,
            bonus: 5
        },
        {
            level: 2,
            bonus: 10
        },
        {
            level: 3,
            bonus: 15
        },
        {
            level: 4,
            bonus: 20
        }
    ]

}

const InfraStation = {
    name: '기초 건설 주둔지',
    status: [
        {
            level: 1,
            baseProduction: 200,
            productionBonus: 30
        },
        {
            level: 2,
            baseProduction: 225,
            productionBonus: 35
        },
        {
            level: 3,
            baseProduction: 250,
            productionBonus: 40
        }
    ],

    traits: {
            prosperity: '엔드필드 공업',
            stock: '과학기술',
            earning: '창의적인 생각'
    },

    defense: [
        {
            level: 0,
            bonus: 0
        },
        {
            level: 1,
            bonus: 5
        },
        {
            level: 2,
            bonus: 10
        },
        {
            level: 3,
            bonus: 15
        },
        {
            level: 4,
            bonus: 20
        }
    ]
}

const ReconstructionHQ = {
    name: '재건 지휘부',
    status: [
        {
            level: 1,
            baseProduction: 300,
            productionBonus: 40
        },
        {
            level: 2,
            baseProduction: 325,
            productionBonus: 45
        },
        {
            level: 3,
            baseProduction: 350,
            productionBonus: 50
        }
    ],

    traits: {
            prosperity: '로도스 아일랜드',
            stock: '문화',
            earning: '오리지늄 아츠'
    },

    defense: [
        {
            level: 0,
            bonus: 0
        },
        {
            level: 1,
            bonus: 5
        },
        {
            level: 2,
            bonus: 10
        },
        {
            level: 3,
            bonus: 15
        },
        {
            level: 4,
            bonus: 20
        }
    ]   
}


export const ValleyIV = {
    regionId: 1,
    name: '4번 협곡',
    outposts: [
        RefugeeCamp,
        InfraStation,
        ReconstructionHQ
    ]
}