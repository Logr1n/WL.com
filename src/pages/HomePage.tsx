import { useEffect, useState } from 'react'
import { PitScene } from '../scene/PitScene'
import { PlaqueGlass } from '../scene/PitShaders'
import { FallbackStory } from '../fallback/FallbackStory'
import { hasWebGL } from '../webgl'
import { LINES } from '../copy'

export function HomePage() {
  const [webgl] = useState(hasWebGL)
  const [beat, setBeat] = useState(0)
  const [mobile, setMobile] = useState(() => window.matchMedia('(max-width: 760px)').matches)
  const [flash, setFlash] = useState(false)

  useEffect(() => {
    const media = window.matchMedia('(max-width: 760px)')
    const onChange = () => setMobile(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    setFlash(true)
    const id = window.setTimeout(() => setFlash(false), 320)
    return () => window.clearTimeout(id)
  }, [beat])

  if (!webgl) return <FallbackStory />

  const plaque = beat >= 3 ? LINES[beat] : null

  return (
    <main className={flash ? 'stage glitch' : 'stage'} data-beat={beat} data-line={LINES[beat]}>
      <PitScene beat={beat} setBeat={setBeat} mobile={mobile} />
      {beat === 0 && <p className="radio">{LINES[0]}</p>}
      {plaque && (
        <div className={beat === 5 ? 'plaque side glass-container' : 'plaque glass-container'}>
          <PlaqueGlass />
          <p>{plaque}</p>
        </div>
      )}
      <div className="meter" aria-hidden="true">
        <span style={{ transform: `scaleX(${(beat + 1) / LINES.length})` }} />
      </div>
    </main>
  )
}
