type Phase = 'solid' | 'liquid' | 'gas'

export type PhaseDirection = `${Phase}-to-${Phase}`

export interface EnvironmentRequirement {
    id: string
    state: 'present' | 'absent'
}

/** Active environment per product's manufacturing step; missing means no environment. */
export type EnvironmentSettings = Record<string, string>

interface OperatingInput {
    product: string
    /** Units consumed per second while this recipe operates at its base rate. */
    perSecond: number
}

export interface Recipe {
    name?: string
    direction?: PhaseDirection
    require: string[]
    requireCost: number[]
    /** Operating resources are separate from the per-cycle feedstock quantities. */
    operatingInputs?: OperatingInput[]
    environmentRequirements?: readonly EnvironmentRequirement[]
    yield: string[]
    yieldQuantity: number[]
    /** Seconds for one recipe cycle. */
    duration: number
}
