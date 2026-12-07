import { calculateResourcesForTargets } from '../Utility/calculateRecipeResources'
import { externalSupplyProducts } from '../data/externalSupplyProducts'
import { environmentResourceDefinitions } from './environmentResources'

/** Supply routes for minimum reference rates only. Never added to production totals. */
export function calculateEnvironmentSupply(ids: readonly string[], recipeChoices: Record<string, string> = {}) {
    const selected = new Set(ids)
    const targets = environmentResourceDefinitions.filter(environment => selected.has(environment.id))
        .flatMap(environment => environment.minimumInputs)
    return targets.length ? calculateResourcesForTargets(targets, { recipeChoices, externalProducts: externalSupplyProducts }) : null
}
