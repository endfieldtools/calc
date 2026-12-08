const akekuri = {
    id: '4001',
    src: new URL("../operator_photo/Akekuri.png", import.meta.url).href
}

const antal = {
    id: '4002',
    src: new URL("../operator_photo/Antal.png", import.meta.url).href
}

const catcher = {
    id: '4003',
    src: new URL("../operator_photo/Catcher.png", import.meta.url).href
}

const estella = {
    id: '4004',
    src: new URL("../operator_photo/Estella.png", import.meta.url).href
}

const fluorite = {
    id: '4005',
    src: new URL("../operator_photo/Fluorite.png", import.meta.url).href
}

const alesh = {
    id: '5001',
    src: new URL("../operator_photo/Alesh.png", import.meta.url).href
}

const arclight = {
    id: '5002',
    src: new URL("../operator_photo/Arclight.png", import.meta.url).href
}

const avywenna = {
    id: '5003',
    src: new URL("../operator_photo/Avywenna.png", import.meta.url).href
}

const chenQianyu = {
    id: '5004',
    src: new URL("../operator_photo/Chen_Qianyu.png", import.meta.url).href
}

const daPan = {
    id: '5005',
    src: new URL("../operator_photo/Da_Pan.png", import.meta.url).href
}

const perlica = {
    id: '5006',
    src: new URL("../operator_photo/Perlica.png", import.meta.url).href
}

const snowshine = {
    id: '5007',
    src: new URL("../operator_photo/Snowshine.png", import.meta.url).href
}

const wulfgard = {
    id: '5008',
    src: new URL("../operator_photo/Wulfgard.png", import.meta.url).href
}

const xaihi = {
    id: '5009',
    src: new URL("../operator_photo/Xaihi.png", import.meta.url).href
}

const purrchena = {
    id: '5010',
    src: new URL("../operator_photo/Purrchena.png", import.meta.url).href
}

const mimino = {
    id: '5011',
    src: new URL("../operator_photo/Mimino.png", import.meta.url).href
}

const ardelia = {
    id: '6001',
    src: new URL("../operator_photo/Ardelia.png", import.meta.url).href
}

const pogranichnik = {
    id: '6002',
    src: new URL("../operator_photo/Pogranichnik.png", import.meta.url).href
}

const lastRite = {
    id: '6003',
    src: new URL("../operator_photo/LastRite.png", import.meta.url).href
}

const ember = {
    id: '6004',
    src: new URL("../operator_photo/Ember.png", import.meta.url).href
}

const lifeng = {
    id: '6005',
    src: new URL("../operator_photo/Lifeng.png", import.meta.url).href
}

const laevatain = {
    id: '6006',
    src: new URL("../operator_photo/Laevatain.png", import.meta.url).href
}

const yvonne = {
    id: '6007',
    src: new URL("../operator_photo/Yvonne.png", import.meta.url).href
}

const gilberta = {
    id: '6008',
    src: new URL("../operator_photo/Gilberta.png", import.meta.url).href
}

const tangtang = {
    id: '6009',
    src: new URL("../operator_photo/Tangtang.png", import.meta.url).href
}

const rossi = {
    id: '6010',
    src: new URL("../operator_photo/Rossi.png", import.meta.url).href
}

const zhangfangyi = {
    id: '6011',
    src: new URL("../operator_photo/Zhangfangyi.png", import.meta.url).href
}

const mifu = {
    id: '6012',
    src: new URL("../operator_photo/Mifu.png", import.meta.url).href
}

const camille = {
    id: '6013',
    src: new URL("../operator_photo/Camille.png", import.meta.url).href
}

const arcane = {
    id: '6014',
    src: new URL("../operator_photo/Arcane.png", import.meta.url).href
}

const liino = {
    id: '6015',
    src: new URL("../operator_photo/Liino.png", import.meta.url).href
}

const typhoeus = {
    id: '6016',
    src: new URL("../operator_photo/Typhoeus.png", import.meta.url).href
}

const si = {
    id: '6017',
    src: new URL("../operator_photo/Si.png", import.meta.url).href
}

const argentFlow = {
    id: '6018',
    src: new URL("../operator_photo/Argentflow.png", import.meta.url).href
}

const kay = {
    id: '6019',
    src: new URL("../operator_photo/Kay.png", import.meta.url).href
}

// IDs and ordering match operator.ts; images are resolved by operator ID.
export const operatorPhoto = [
    akekuri,
    antal,
    catcher,
    estella,
    fluorite,
    alesh,
    arclight,
    avywenna,
    chenQianyu,
    daPan,
    perlica,
    snowshine,
    wulfgard,
    xaihi,
    purrchena,
    mimino,
    ardelia,
    pogranichnik,
    lastRite,
    ember,
    lifeng,
    laevatain,
    yvonne,
    gilberta,
    tangtang,
    rossi,
    zhangfangyi,
    mifu,
    camille,
    arcane,
    liino,
    typhoeus,
    si,
    argentFlow,
    kay
]

/** Resolve images by ID independently of operator list ordering. */
export function getOperatorPhoto(operatorId: string): string | undefined {
    return operatorPhoto.find(photo => photo.id === operatorId)?.src
}
