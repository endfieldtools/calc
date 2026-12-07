import type { ReactNode } from "react"
import { RegionContext } from "./RegionContext"

function RegionProvider({ children, regionId }: { children: ReactNode; regionId: number }) {
    return <RegionContext.Provider value={regionId}>{children}</RegionContext.Provider>
}

export default RegionProvider
