/** A selected producer, or an external supply, for one product and input role. */
export interface BalanceNode {
    row: number
    product: string
    demand: number
    /** Input node indices and quantities per unit of this node's primary output. */
    inputs: Array<{ node: number; quantity: number }>
    /** Other outputs, per unit of the primary output. */
    byproducts: Array<{ product: string; quantity: number }>
}

type Solution = { status: 'solved'; production: number[]; reused: number[] } |
    { status: 'infeasible' | 'numerical-error' }

/** Maximise c*x, subject to A*x <= b and x >= 0, using a two-phase tableau.
 * Bland's pivot rule makes degenerate balances terminate without cycling.
 * Quantities remain continuous; no integer machine or cycle rounding is applied.
 */
function linearProgram(a: number[][], b: number[], c: number[]): number[] | 'infeasible' | 'numerical-error' {
    const m = b.length
    const n = c.length
    const epsilon = 1e-10
    const basic = Array.from({ length: m }, (_, i) => n + i)
    const nonbasic = Array.from({ length: n + 1 }, (_, j) => j === n ? -1 : j)
    const table = Array.from({ length: m + 2 }, () => Array<number>(n + 2).fill(0))
    for (let i = 0; i < m; i++) {
        for (let j = 0; j < n; j++) table[i][j] = a[i][j]
        table[i][n] = -1
        table[i][n + 1] = b[i]
    }
    for (let j = 0; j < n; j++) table[m][j] = -c[j]
    table[m + 1][n] = 1
    let iterations = 0

    function pivot(row: number, column: number) {
        const inverse = 1 / table[row][column]
        for (let i = 0; i < m + 2; i++) {
            if (i === row) continue
            for (let j = 0; j < n + 2; j++) {
                if (j !== column) table[i][j] -= table[row][j] * table[i][column] * inverse
            }
        }
        for (let j = 0; j < n + 2; j++) if (j !== column) table[row][j] *= inverse
        for (let i = 0; i < m + 2; i++) if (i !== row) table[i][column] *= -inverse
        table[row][column] = inverse
        const leaving = basic[row]
        basic[row] = nonbasic[column]
        nonbasic[column] = leaving
    }

    function simplex(objective: number): boolean {
        while (++iterations <= 50000) {
            let column = -1
            for (let j = 0; j <= n; j++) {
                if (nonbasic[j] === -1 || table[objective][j] >= -epsilon) continue
                if (column === -1 || nonbasic[j] < nonbasic[column]) column = j
            }
            if (column === -1) return true
            let row = -1
            for (let i = 0; i < m; i++) {
                if (table[i][column] <= epsilon) continue
                const ratio = table[i][n + 1] / table[i][column]
                const previous = row === -1 ? Infinity : table[row][n + 1] / table[row][column]
                if (ratio < previous - epsilon || (Math.abs(ratio - previous) <= epsilon && basic[i] < basic[row])) row = i
            }
            if (row === -1) return false
            pivot(row, column)
        }
        return false
    }

    let first = 0
    for (let i = 1; i < m; i++) if (table[i][n + 1] < table[first][n + 1]) first = i
    if (m && table[first][n + 1] < -epsilon) {
        pivot(first, n)
        if (!simplex(m + 1)) return 'numerical-error'
        if (table[m + 1][n + 1] < -epsilon) return 'infeasible'
        if (Math.abs(table[m + 1][n + 1]) > epsilon) return 'numerical-error'
        const artificial = basic.indexOf(-1)
        if (artificial !== -1) {
            let column = -1
            for (let j = 0; j <= n; j++) {
                if (nonbasic[j] === -1 || Math.abs(table[artificial][j]) <= epsilon) continue
                if (column === -1 || nonbasic[j] < nonbasic[column]) column = j
            }
            if (column !== -1) pivot(artificial, column)
        }
    }
    if (!simplex(m)) return 'numerical-error'
    const values = Array<number>(n).fill(0)
    for (let i = 0; i < m; i++) if (basic[i] >= 0 && basic[i] < n) values[basic[i]] = table[i][n + 1]
    return values
}

/**
 * Primary outputs only fulfil their own demand. Coproducts enter a shared supply
 * pool only when the user enables recycling. Final targets are never donated.
 * The objective reduces gross production/imports within the selected routes;
 * it never selects or replaces recipes. Initial inventory is not a recurring input.
 */
export function solveMaterialBalance(nodes: readonly BalanceNode[], recycle: boolean): Solution {
    if (!nodes.length) return { status: 'solved', production: [], reused: [] }
    if (nodes.some(node => !Number.isFinite(node.demand) || node.demand < 0 ||
        node.inputs.some(input => !Number.isInteger(input.node) || input.node < 0 || input.node >= nodes.length ||
            !Number.isFinite(input.quantity) || input.quantity < 0) ||
        node.byproducts.some(output => !Number.isFinite(output.quantity) || output.quantity < 0))) {
        return { status: 'numerical-error' }
    }
    const scale = Math.max(...nodes.map(node => node.demand))
    if (!(scale > 0) || !Number.isFinite(scale)) return { status: 'numerical-error' }
    const coproducts = new Set(nodes.flatMap(node => node.byproducts.map(output => output.product)))
    const recycleNodes = recycle ? nodes.flatMap((node, i) => coproducts.has(node.product) ? [i] : []) : []
    const recycleColumns = new Map(recycleNodes.map((node, i) => [node, nodes.length + i]))
    const variables = nodes.length + recycleNodes.length
    const equations = nodes.map(() => Array<number>(variables).fill(0))
    const demands = nodes.map(node => node.demand / scale)
    if (nodes.some((node, i) => node.demand > 0 && demands[i] === 0)) return { status: 'numerical-error' }
    nodes.forEach((node, i) => {
        equations[i][i] = 1
        const reuse = recycleColumns.get(i)
        if (reuse !== undefined) equations[i][reuse] = 1
        for (const input of node.inputs) equations[input.node][i] -= input.quantity
    })
    const a: number[][] = []
    const b: number[] = []
    const addConstraint = (coefficients: number[], limit: number) => {
        const divisor = Math.max(1, ...coefficients.map(Math.abs))
        a.push(coefficients.map(value => value / divisor))
        b.push(limit / divisor)
    }
    equations.forEach((equation, i) => {
        addConstraint(equation, demands[i])
        addConstraint(equation.map(value => -value), -demands[i])
    })
    if (recycle) {
        for (const product of coproducts) {
            const budget = Array<number>(variables).fill(0)
            nodes.forEach((node, i) => {
                for (const output of node.byproducts) if (output.product === product) budget[i] -= output.quantity
                const column = recycleColumns.get(i)
                if (node.product === product && column !== undefined) budget[column] = 1
            })
            addConstraint(budget, 0)
        }
    }
    if ([...equations.flat(), ...demands, ...a.flat(), ...b].some(value => !Number.isFinite(value))) return { status: 'numerical-error' }
    const solution = linearProgram(a, b, Array.from({ length: variables }, (_, i) => i < nodes.length ? -1 : 0))
    if (typeof solution === 'string') return { status: solution }
    if (solution.some(value => !Number.isFinite(value) || value < -1e-8)) return { status: 'numerical-error' }
    const values = solution.map(value => Math.max(0, value))
    // Check the original balances after solving, independently of tableau tolerances.
    for (let i = 0; i < equations.length; i++) {
        const terms = equations[i].map((coefficient, j) => coefficient * values[j])
        const actual = terms.reduce((sum, value) => sum + value, 0)
        const tolerance = 1e-8 * Math.max(Number.MIN_VALUE, Math.abs(demands[i]), ...terms.map(Math.abs))
        if (Math.abs(actual - demands[i]) > tolerance) return { status: 'numerical-error' }
    }
    for (let i = 0; i < a.length; i++) {
        const terms = a[i].map((coefficient, j) => coefficient * values[j])
        const residual = terms.reduce((sum, value) => sum + value, 0) - b[i]
        if (residual > 1e-8 * Math.max(Number.MIN_VALUE, Math.abs(b[i]), ...terms.map(Math.abs))) return { status: 'numerical-error' }
    }
    const production = values.slice(0, nodes.length).map(value => value * scale)
    const reused = nodes.map((_, i) => {
        const column = recycleColumns.get(i)
        return column === undefined ? 0 : values[column] * scale
    })
    if ([...production, ...reused].some(value => !Number.isFinite(value))) return { status: 'numerical-error' }
    return { status: 'solved', production, reused }
}
