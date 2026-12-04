import { useState } from 'react'
import { MotionConfig } from 'framer-motion'
import DemoStack from './DemoStack'
import StackV1 from './StackV1'
import StackV2 from './StackV2'
import StackV3 from './StackV3'
import { DialProvider } from './DialControls'
import './App.css'

const VERSIONS = {
  1: StackV1,
  2: StackV2,
  3: StackV3,
}

const DESCRIPTIONS = {
  1: 'Center cards fan first, edges trail like a hand spreading a deck.',
  2: 'Rightmost card sits on top, sweeps up from below.',
  3: 'Cards are arranged as a 3D perspective carousel.',
}

function App({ autoplay = false }) {
  const [activeTab, setActiveTab] = useState(1)
  const ActiveStack = VERSIONS[activeTab]

  if (autoplay) return <DemoStack />

  return (
    <div className="table">
      <MotionConfig reducedMotion="user">
        <DialProvider key={activeTab} activeVersion={activeTab}>
          <ActiveStack />
        </DialProvider>
      </MotionConfig>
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
