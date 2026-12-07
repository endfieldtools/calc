const numberFormat = new Intl.NumberFormat("ko-KR", {
    maximumFractionDigits: 3,
})

export function formatNumber(value: number) {
    return numberFormat.format(value)
}
