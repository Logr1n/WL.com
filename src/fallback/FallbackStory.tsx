import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { GAS, LINES } from '../copy'

export function FallbackStory() {
  const [beat, setBeat] = useState(0)
  const [lamps, setLamps] = useState(0)

  useEffect(() => {
    if (beat > 0) {
      setLamps(6)
      return
    }
    setLamps(0)
    const ids: number[] = []
    for (let i = 0; i < 6; i++) ids.push(window.setTimeout(() => setLamps(i + 1), 900 + i * 380))
    return () => ids.forEach((id) => window.clearTimeout(id))
  }, [beat])

  return (
    <div
      className="fallback"
      data-beat={beat}
      onClick={() => {
        if (beat < 5) setBeat(beat + 1)
      }}
      style={{ boxShadow: `inset 0 0 ${40 + lamps * 30}px rgba(255, 30, 48, ${0.05 + lamps * 0.06})` }}
    >
      <div>
        <p className="fallback-line">{LINES[beat]}</p>
        {beat === 5 && (
          <Link className="gas" to="/test" onClick={(event) => event.stopPropagation()}>
            {GAS}
          </Link>
        )}
      </div>
    </div>
  )
}
