import { useCallback, useState } from 'react'
import './App.css'
import Overall from './Overall'
import RegionProvider from './RegionProvider'
import { regionGoodsData } from './data/RegionGoodsData'
import { createRegionSettings, type RegionSettings, type UpdateRegionSettings } from './integration/calculatorSettings'

function App() {

  const [regionId, setRegionId] = useState(0)
  const [settingsByRegion, setSettingsByRegion] = useState<Record<number, RegionSettings>>(() =>
    Object.fromEntries(regionGoodsData.map((_, id) => [id, createRegionSettings(id)])))
  const updateRegionSettings = useCallback<UpdateRegionSettings>(update => {
    setSettingsByRegion(previous => {
      const current = previous[regionId]
      const updated = update(current)
      return updated === current ? previous : { ...previous, [regionId]: updated }
    })
  }, [regionId])

  return (
    <RegionProvider regionId = {regionId}>
      <div className="app-shell">
        <a className="skip-link" href="#main-content">계산기 본문으로 이동</a>
        <header className="app-header">
          <div className="app-brand">
            <p className="app-eyebrow">OUTPOST PLANNER</p>
            <h1>거점 계산기</h1>
          </div>
          <nav className="region-switch" aria-label="지역 선택">
            <button
              type="button"
              className="region-switch__button"
              aria-pressed={regionId === 0}
              onClick={() => setRegionId(0)}
            >
              협곡
            </button>
            <button
              type="button"
              className="region-switch__button"
              aria-pressed={regionId === 1}
              onClick={() => setRegionId(1)}
            >
              무릉
            </button>
          </nav>
        </header>
        <main id="main-content" className="app-main" tabIndex={-1}>
          <Overall key={regionId} settings={settingsByRegion[regionId]} onSettingsChange={updateRegionSettings} />
        </main>
      </div>
    </RegionProvider>
    
  ) 
}

export default App
