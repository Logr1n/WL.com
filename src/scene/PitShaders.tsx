import { useEffect, useState } from 'react'
import { CarbonFiber, FilmGrain, Glass, Godrays, Shader, SolidColor } from 'shaders/react'

const PANEL = { type: 'roundedRectSDF', radius: 0.46, height: 0.32, rounding: 0.05 } as const

export function PitRays({ lit }: { lit: number }) {
  const [gpu, setGpu] = useState(true)
  const [ready, setReady] = useState(false)
  const [reduce, setReduce] = useState(false)
  useEffect(() => {
    setReduce(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])
  if (!gpu) return null
  const speed = reduce ? 0 : 0.16
  const shown = ready ? (Math.min(lit, 8) / 8) * 0.2 : 0
  return (
    <div className="pit-rays" style={{ opacity: shown }}>
      <Shader className="pit-rays-shader" onReady={() => setReady(true)} onUnavailable={() => setGpu(false)}>
        <Godrays
          center={{ x: 0.5, y: 0.0 }}
          density={0.28}
          intensity={0.35}
          spotty={0.15}
          speed={speed}
          rayColor="#fff1dc"
          backgroundColor="transparent"
          opacity={0.45}
          blendMode="screen"
        />
        <Godrays
          center={{ x: 0.04, y: 0.34 }}
          density={0.16}
          intensity={0.28}
          spotty={0.1}
          speed={speed}
          rayColor="#ff2440"
          backgroundColor="transparent"
          opacity={0.35}
          blendMode="screen"
        />
        <Godrays
          center={{ x: 0.96, y: 0.36 }}
          density={0.16}
          intensity={0.28}
          spotty={0.1}
          speed={speed}
          rayColor="#ff2440"
          backgroundColor="transparent"
          opacity={0.3}
          blendMode="screen"
        />
      </Shader>
    </div>
  )
}

export function PlaqueGlass() {
  const [gpu, setGpu] = useState(true)
  if (!gpu) return null
  return (
    <Shader className="plaque-shader" onUnavailable={() => setGpu(false)}>
      <SolidColor color="#12141a" />
      <CarbonFiber
        shape={PANEL}
        lightColor="#c5c8d0"
        darkColor="#101216"
        weaveStyle="twill"
        weaveScale={24}
        relief={0.4}
        fiberSheen={0.85}
        roughness={0.5}
        clearcoat={1}
        lightAngle={215}
      />
      <Glass
        shape={PANEL}
        refraction={1.2}
        thickness={0.4}
        aberration={0.3}
        fresnel={0.35}
        fresnelColor="#fff6ea"
        highlight={0.22}
        highlightColor="#fff6ea"
        blur={5}
        tintColor="#0a0c10"
        tintIntensity={0.2}
      />
      <FilmGrain strength={0.22} bias={1.5} animated opacity={0.4} />
    </Shader>
  )
}
