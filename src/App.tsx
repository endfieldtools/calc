import { useState } from 'react'
import './App.css'
import Overall from './Overall'
import RegionProvider from './RegionProvider'

function App() {

  const [regionId, setRegionId] = useState(0)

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
          <Overall key={regionId} />
        </main>
      </div>
    </RegionProvider>
    
  ) 
}

export default App
