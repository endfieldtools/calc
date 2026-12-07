import { materialNames } from "./data/materialNames"
import { productName } from "./integration/labels"
import { productImage } from "./integration/productImages"
import { formatRate, unitLabels, type RateUnit } from "./integration/rates"
import type { ReactNode } from "react"



type Props = {
    materials: Record<string, number>
    title: string
    captionContent?: ReactNode
    multiplier?: number
    unit?: RateUnit
    quantityLabel?: string
    emptyAmount?: number
    layout?: 'rows' | 'columns'
}

function MaterialTable({ materials, title, captionContent, multiplier = 1, unit = 'per-minute', quantityLabel = '소모량', emptyAmount, layout = 'rows' }: Props) {
    const entries = Object.entries(materials)

    if (layout === 'columns') {
        const columns: Array<[string, number]> = entries.length > 0
            ? entries
            : emptyAmount === undefined ? [] : [['합계', emptyAmount]]

        return (
            <div className="material-columns-scroll">
                <table className="material-table material-table--columns"
                    style={{ minWidth: `${Math.max(columns.length, 4) * 108}px` }}
                    aria-label={`${title} (${unitLabels[unit]}당)`}>
                    <caption>{captionContent ?? title}</caption>
                    {columns.length > 0 && <thead>
                        <tr>{columns.map(([name]) => {
                            const imageSrc = productImage(name)
                            return <th scope="col" key={name}>
                                <div className="material-resource-label">
                                    <span className="material-resource-image-slot" aria-hidden="true">
                                        {imageSrc && <img className="material-resource-image" src={imageSrc} alt="" width={64} height={64} />}
                                    </span>
                                    <span>{materialNames[name] ?? productName(name)}</span>
                                </div>
                            </th>
                        })}</tr>
                    </thead>}
                    <tbody>
                        <tr>{columns.length > 0 ? columns.map(([name, amount]) => (
                            <td key={name}>{formatRate(amount * multiplier)}</td>
                        )) : <td className="empty-materials">등록된 소모 자원이 없습니다.</td>}</tr>
                    </tbody>
                </table>
            </div>
        )
    }

    return (
        <table className="material-table">
            <caption>{captionContent ?? title}</caption>
            <thead>
                <tr>
                    <th scope="col">자원</th>
                    <th scope="col">{quantityLabel} / {unitLabels[unit]}</th>
                </tr>
            </thead>
            <tbody>
                {entries.map(([name, amount]) => (
                    <tr key={name}>
                        <th scope="row">{materialNames[name] ?? productName(name)}</th>
                        <td>{formatRate(amount * multiplier)}</td>
                    </tr>
                ))}
                {entries.length === 0 && (
                    emptyAmount === undefined
                        ? <tr><td colSpan={2} className="empty-materials">등록된 소모 자원이 없습니다.</td></tr>
                        : <tr><th scope="row">합계</th><td>{formatRate(emptyAmount)}</td></tr>
                )}
            </tbody>
        </table>
    )
}

export default MaterialTable
