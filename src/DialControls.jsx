import { useDialKit } from 'dialkit'
import { DialContext } from './DialContext'

import { DIAL_PANELS } from './stackConfig'

function DialProvider({ activeVersion, children }) {
  const panel = DIAL_PANELS[activeVersion] ?? DIAL_PANELS[1]
  const values = useDialKit('Stack Controls', panel.config)

  return (
    <DialContext.Provider value={{ [panel.key]: values }}>
      {children}
    </DialContext.Provider>
  )
}

export { DialProvider }
