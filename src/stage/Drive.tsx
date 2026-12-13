import { useEffect, useRef } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { F1Car } from '../scene/F1Car'
import { FERRARI } from '../scene/liveries'

/** Original low-poly SF-25 shape, red with a yellow wing. Not a scanned car. */
const SF25 = {
  ...FERRARI,
  body: '#d40000',
  nose: '#d40000',
  accent: '#f5d000',
  wing: '#f5d000',
  cover: '#f6e27a',
  number: '16',
}

function Runner() {
  const ref = useRef<THREE.Group>(null)
  const reduce = useRef(false)
  const x = useRef(-2.6)
  useEffect(() => {
    reduce.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }, [])
  useFrame((_, dt) => {
    const goal = 1.15
    x.current = reduce.current ? goal : x.current + (goal - x.current) * (1 - Math.exp(-1.7 * dt))
    if (ref.current) ref.current.position.x = x.current
  })
  return (
    <group ref={ref} position={[-2.6, -0.2, 0]} rotation={[0, 0.35, 0]}>
      <F1Car livery={SF25} scale={1.05} />
    </group>
  )
}

export function Drive({ anchor }: { anchor: HTMLElement | null }) {
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const place = () => {
      const node = box.current
      const stage = node?.parentElement
      if (!node || !stage || !anchor) return
      const word = anchor.getBoundingClientRect()
      const host = stage.getBoundingClientRect()
      const width = Math.min(host.width * 0.38, 520)
      const height = Math.max(180, width * 0.48)
      node.style.width = `${width}px`
      node.style.height = `${height}px`
      node.style.left = `${word.right - host.left - width * 0.92}px`
      node.style.top = `${word.top - host.top + word.height * 0.35 - height * 0.42}px`
    }
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [anchor])

  return (
    <div className="drive" ref={box} aria-hidden="true">
      <Canvas
        style={{ background: 'transparent' }}
        camera={{ position: [0.4, 0.45, 4.6], fov: 30 }}
        gl={{ alpha: true, antialias: true, premultipliedAlpha: false }}
        onCreated={({ gl, scene }) => {
          gl.setClearColor(0x000000, 0)
          scene.background = null
        }}
      >
        <hemisphereLight args={['#fff4ea', '#282c20', 0.9]} />
        <directionalLight position={[4, 6, 4]} intensity={2.2} />
        <directionalLight position={[-2, 2, 2]} intensity={0.6} />
        <Runner />
      </Canvas>
    </div>
  )
}
