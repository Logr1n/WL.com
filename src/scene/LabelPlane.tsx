import { useEffect, useState } from 'react'
import * as THREE from 'three'
import { makeLabel, type LabelStyle } from './labels'

type Props = {
  lines: string[]
  width: number
  height: number
  world: [number, number]
  style: Omit<LabelStyle, 'lines'>
  canvas?: [number, number]
  overlay?: boolean
}

export function LabelPlane({ lines, width, height, world, style, canvas, overlay }: Props) {
  const [map, setMap] = useState<THREE.CanvasTexture | null>(null)
  const key = lines.join('\n')

  useEffect(() => {
    let live = true
    const draw = () => {
      if (!live) return
      const [w, h] = canvas ?? [1400, 700]
      setMap(makeLabel(w, h, { ...style, lines }))
    }
    document.fonts.load('700 80px Oswald').then(draw).catch(draw)
    return () => {
      live = false
    }
  }, [key, width, height, style.fg, style.bg, style.glow])

  useEffect(() => () => map?.dispose(), [map])

  if (!map) return null
  return (
    <mesh renderOrder={overlay ? 3 : 0}>
      <planeGeometry args={world} />
      <meshBasicMaterial
        map={map}
        transparent
        toneMapped={false}
        side={THREE.DoubleSide}
        depthTest={!overlay}
      />
    </mesh>
  )
}
