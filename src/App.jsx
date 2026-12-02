import { useState } from 'react'
import StackV1 from './StackV1'
import StackV2 from './StackV2'
import StackV3 from './StackV3'
import StackV4 from './StackV4'
import { DialProvider } from './DialControls'
import './App.css'

const VERSIONS = {
  1: StackV1,
  2: StackV2,
  3: StackV3,
  4: StackV4,
}

const DESCRIPTIONS = {
  3: 'Rightmost card sits on top, sweeps up from below.',
  1: 'Center card sits on top, stack is mirrored outward.',
  2: 'Center cards fan first, edges trail like a hand spreading a deck.',
  4: 'Same plain cards, arranged as a 3D perspective carousel.',
}

function App() {
  const [activeTab, setActiveTab] = useState(1)

  const ActiveStack = VERSIONS[activeTab]

  return (
    <div className="table">
      <DialProvider activeVersion={activeTab}>
        <ActiveStack key={activeTab} />
      </DialProvider>
      <div className="controls-group">
        <div className="tabs" role="tablist">
          {Object.keys(VERSIONS).map((version) => {
            const versionNumber = Number(version)

            return (
              <button
                key={version}
                type="button"
                role="tab"
                aria-selected={activeTab === versionNumber}
                className={`tab${activeTab === versionNumber ? ' active' : ''}`}
                onClick={() => setActiveTab(versionNumber)}
              >
                V{version}
              </button>
            )
          })}
        </div>
        <p className="version-description">{DESCRIPTIONS[activeTab]}</p>
      </div>
    </div>
  )
}

export default App
