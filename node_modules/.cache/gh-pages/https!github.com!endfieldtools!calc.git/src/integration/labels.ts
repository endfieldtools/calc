import { productCatalog } from '../data/ProductCatalog'

const productNames: Record<string, string> = {
    // 광석
    'originium ore': '오리지늄 광석',
    'amethyst ore': '자수정 광석',
    'ferrium ore': '페리움 광석',
    'cuprium ore': '적동 광석',

    // 기본 생산품

    'origocrust': '오리고 크러스트',
    'amethyst fiber': '자수정 섬유',
    'cryston fiber': '크리스톤 섬유',
    'ferrium': '페리움 조각',
    'carbon': '카본 조각',
    'steel': '강철 조각',
    'cuprium': '적동',
    'hetonite': '혁동',
    'pyrrolite': '작동',
    'L-cuprium': '명형 적동',
    'T-cuprium': '회형 적동',
    'equprium': '형동',
    'lucidolite': '휘동',
    'xiranite': '식양',
    'heavy xiranite': '중식양',
    'luminarite': '명형 식양',
    'turbidarite': '회형 식양',
    'equiranite': '형식양',
    'xircon': '양정',
    
    // 식물 가루
    'sandleaf powder': '샌드리프 가루',
    'buckflower powder': '메밀꽃 가루',
    'citrome powder': '시트론 가루',
    'ground buckflower powder': '고운 메밀꽃 가루',
    'ground citrome powder': '고운 시트론 가루',
    'jincao powder': '금초 가루',
    'yazhen powder': '야침 가루',

    // 식물
    'buckflower': '메밀꽃',
    'citrome': '시트론',
    'sandleaf': '샌드리프',
    'aketine': '아케톤',
    'jincao': '금초',
    'yazhen': '야침',

    // 광석 가루
    'originium powder': '오리지늄 가루',
    'amethyst powder': '자수정 가루',
    'ferrium powder': '페리움 가루',
    'carbon powder': '탄소 가루',
    'cuprium powder': '적동 가루',
    'dense ferrium powder': '고밀도 페리움 가루',
    'dense originium powder': '고밀도 오리지늄 가루',
    'cryston powder': '크리스톤 가루',

    // 병 (액체 미포함)
    'cuprium bottle': '적동 병',
    'ferrium bottle': '페리움 병',
    'steel bottle': '강철 병',
    'amethyst bottle': '자수정 병',
    'cryston bottle': '결정 병',
    'hetonite bottle': '혁동 병',
    'cuprium canister': '적동 내압 캔',

    // 병 (액체 포함)
    'cuprium bottle_jincao': '금초 용액을 담은 적동 병',
    'cuprium bottle_yazhen': '야침 용액을 담은 적동 병',
    'ferrium bottle_jincao': '금초 용액을 담은 페리움 병',
    'ferrium bottle_yazhen': '야침 용액을 담은 페리움 병',

    // 액체
    'clean water': '청정수',
    'precipitation acid': '산성 침적물',
    'jincao solution': '금초 용액',
    'yazhen solution': '야침 용액',
    'sewage': '오염수',
    'liquid xiranite': '액체 식양',
    'liquid heavy xiranite': '액체 중식양',
    'cuprium solution': '적동 용액',
    'hetonite solution': '혁동 용액',
    'xircon effluent': '양정 폐액',
    'inert xircon effluent': '불활성 양정 폐액',

    //기체
    'aquagen': '수증기',
    'inergen': '비활성 기체',
    'xiragen': '기체 식양',
    'acridgen': '기체 산성',
    'heavy xiragen': '기체 중식양',
    'cuprium gas': '기체 적동',
    'hetonite gas': '기체 혁동',
    'pyrrolite gas': '기체 작동',
    'equiprium gas': '기체 형동',
    'equiragen': '기체 형식양',
    'turbid lucidolite gas': '탁한 기체 휘동',
    'clean lucidolite gas': '맑은 기체 휘동',

    // 기타
    'wood': '목재',
    'separator core': '분리 필터',
    'stabilized carbon': '안정된 카본 조각',
    // 공통 상품 데이터에서 가져오는 항목
    ...Object.fromEntries(
        Object.entries(productCatalog).map(([productId, product]) => [productId, product.name])
    ),
}

export function productName(product: string) {
    return productNames[product] ?? product
}

const facilityNames: Record<string, string> = {
    crucibleReactor: '반응기',
    fillingUnitGas: '충진기',
    fillingUnitSTD: '충진기',
    fittingUnit: '부품 가공기',
    gasReactorGlobe: '기체 반응로',
    grindingUnit: '연마기',
    LGTransmutingUnit: '액체·기체 전환기',
    mouldingUnit: '성형기',
    packagingUnit: '포장기',
    purification: '정제기',
    refiningUnit: '정련로',
    SGTransmutingUnit: '고체·기체 전환기',
    shreddingUnit: '분쇄기',
    forgeOfEquilibrium: '균형로',
    forgeOfTheSky: '천화로'
}

export function facilityName(facility: string) {
    return facilityNames[facility] ?? facility
}
