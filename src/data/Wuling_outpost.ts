const SkyKingFlats = {
    name: '천왕 평지 건설 지원소',
    status: [
        {
            level: 1,
            baseProduction: 4680,
            productionBonus: 40
        },
        {
            level: 2,
            baseProduction: 12900,
            productionBonus: 45
        },
        {
            level: 3,
            baseProduction: 26880,
            productionBonus: 50
        },
        {
            level: 4,
            baseProduction: 30000,
            productionBonus: 30
        }
    ],

    traits: {
            prosperity: '민첩',
            stock: '자연',
            earning: '작전 기술'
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

const CardiacRemedation = {
    name: '심장 수복실',
    status: [
        {
            level: 1,
            baseProduction: 3300,
            productionBonus: 50
        },
        {
            level: 2,
            baseProduction: 8400,
            productionBonus: 55
        },
        {
            level: 3,
            baseProduction: 19500,
            productionBonus: 60
        },
        {
            level: 3,
            baseProduction: 22800,
            productionBonus: 30
        }
    ],

    traits: {
            prosperity: '홍산 과학원',
            stock: '공익',
            earning: '조직 관리'
    },

    defense: [
        {
            level: 0,
            bonus: 0
        },
        {
            level: 1,
            bonus: 0
        },
        {
            level: 2,
            bonus: 0
        },
        {
            level: 3,
            bonus: 0
        },
        {
            level: 4,
            bonus: 0
        }
    ]
}

const XiranflowCloudseeder = {
    name: '영천대 건설 기지',
    status: [
        {
            level: 1,
            baseProduction: 2700,
            productionBonus: 60
        },
        {
            level: 2,
            baseProduction: 6300,
            productionBonus: 65
        },
        {
            level: 3,
            baseProduction: 14400,
            productionBonus: 70
        },
        {
            level: 4,
            baseProduction: 24000,
            productionBonus: 30
        }
    ],

    traits: {
            prosperity: '홍산 과학원',
            stock: '자연',
            earning: '체력 단련'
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

export const Wuling = {
    regionId: 2,
    name: '무릉',
    outposts: [
        SkyKingFlats,
        CardiacRemedation,
        XiranflowCloudseeder
    ]
}