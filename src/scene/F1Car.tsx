import { useMemo } from 'react'
import * as THREE from 'three'
import { CAR_LINES } from '../copy'
import type { Livery } from './liveries'
import { LabelPlane } from './LabelPlane'
import { carbonTex, rubberTex } from './textures'

type Station = { x: number; yb: number; yt: number; w: number }

function stationsFor(shape: Livery['shape']): Station[] {
  const nose = shape === 'merc' ? 0.08 : 0
  const pod = shape === 'ferrari' ? 0.06 : shape === 'bull' || shape === 'aston' ? -0.06 : 0.02
  return [
    { x: -1.42, yb: 0.3, yt: 0.4, w: 0.1 },
    { x: -1.05, yb: 0.2, yt: 0.62, w: 0.24 },
    { x: -0.62, yb: 0.16, yt: 0.7, w: 0.34 + pod },
    { x: -0.15, yb: 0.14, yt: 0.56, w: 0.5 + pod },
    { x: 0.28, yb: 0.15, yt: 0.5, w: shape === 'bull' ? 0.36 : 0.48 },
    { x: 0.62, yb: 0.17, yt: 0.4, w: 0.22 },
    { x: 0.98, yb: 0.2 + nose, yt: 0.36 + nose, w: shape === 'bull' || shape === 'aston' ? 0.14 : 0.1 },
    { x: 1.38, yb: 0.24 + nose * 0.4, yt: 0.32 + nose, w: 0.05 },
  ]
}

function loftGeometry(stations: Station[]) {
  const seg = 16
  const rings = stations.map((s) => {
    const ring: THREE.Vector3[] = []
    const cy = (s.yt + s.yb) / 2
    const hy = (s.yt - s.yb) / 2
    for (let i = 0; i < seg; i++) {
      const a = (i / seg) * Math.PI * 2 - Math.PI / 2
      const c = Math.cos(a)
      const sn = Math.sin(a)
      const yk = sn < 0 ? 0.48 : 1
      ring.push(new THREE.Vector3(s.x, cy + sn * hy * yk, c * s.w))
    }
    return ring
  })
  const pos: number[] = []
  const idx: number[] = []
  rings.forEach((ring, ri) => {
    ring.forEach((p) => pos.push(p.x, p.y, p.z))
    if (ri === 0) return
    const prev = (ri - 1) * seg
    const cur = ri * seg
    for (let i = 0; i < seg; i++) {
      const n = (i + 1) % seg
      idx.push(prev + i, cur + i, cur + n, prev + i, cur + n, prev + n)
    }
  })
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  return geo
}

function Paint({ color, rough = 0.16, metal = 0.45 }: { color: string; rough?: number; metal?: number }) {
  return (
    <meshPhysicalMaterial
      color={color}
      roughness={rough}
      metalness={metal}
      clearcoat={1}
      clearcoatRoughness={0.12}
    />
  )
}

function Rod({ a, b }: { a: [number, number, number]; b: [number, number, number] }) {
  const start = new THREE.Vector3(...a)
  const end = new THREE.Vector3(...b)
  const mid = start.clone().add(end).multiplyScalar(0.5)
  const len = Math.max(0.05, start.distanceTo(end))
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), end.clone().sub(start).normalize())
  return (
    <mesh position={mid} quaternion={q}>
      <cylinderGeometry args={[0.012, 0.012, len, 6]} />
      <meshStandardMaterial color="#3a3a3a" metalness={0.75} roughness={0.28} />
    </mesh>
  )
}

function Wheel({ x, z, radius }: { x: number; z: number; radius: number }) {
  const rubber = rubberTex()
  const face = z > 0 ? 0.08 : -0.08
  return (
    <group position={[x, radius, z]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[radius, radius, 0.24, 28]} />
        <meshStandardMaterial color="#141414" roughness={0.82} map={rubber} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.58, radius * 0.58, 0.26, 20]} />
        <meshStandardMaterial color="#d0d4da" metalness={0.88} roughness={0.18} />
      </mesh>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[0, 0, face]} rotation={[0, 0, (i / 5) * Math.PI]}>
          <boxGeometry args={[radius * 0.95, 0.028, 0.03]} />
          <meshStandardMaterial color="#1a1a1a" metalness={0.7} roughness={0.3} />
        </mesh>
      ))}
      <mesh position={[0, 0, face * 1.15]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.12, radius * 0.12, 0.06, 12]} />
        <meshStandardMaterial color="#e6c200" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius * 0.97, 0.018, 8, 28]} />
        <meshStandardMaterial color="#e10600" emissive="#ff2436" emissiveIntensity={0.35} roughness={0.4} />
      </mesh>
    </group>
  )
}

export function F1Car({ livery, scale = 1, panel = false }: { livery: Livery; scale?: number; panel?: boolean }) {
  const body = useMemo(() => loftGeometry(stationsFor(livery.shape)), [livery.shape])
  const carbon = carbonTex()
  const wing = (args: [number, number, number], position: [number, number, number], key?: string) => (
    <mesh key={key} position={position} castShadow>
      <boxGeometry args={args} />
      <meshPhysicalMaterial color={livery.wing} map={carbon} roughness={0.35} metalness={0.55} clearcoat={0.4} />
    </mesh>
  )
  return (
    <group scale={scale}>
      <mesh geometry={body} castShadow>
        <Paint color={livery.body} />
      </mesh>
      <mesh position={[0.15, 0.12, 0]}>
        <boxGeometry args={[2.5, 0.035, 0.42]} />
        <meshStandardMaterial color="#07080a" metalness={0.35} roughness={0.45} />
      </mesh>
      <mesh position={[1.28, 0.3 + (livery.shape === 'merc' ? 0.06 : 0), 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
        <coneGeometry args={[livery.shape === 'bull' || livery.shape === 'aston' ? 0.11 : 0.08, 0.72, 14]} />
        <Paint color={livery.nose} rough={0.12} />
      </mesh>
      <mesh position={[-0.55, 0.58, 0]} scale={[0.85, 0.32, 0.38]} castShadow>
        <sphereGeometry args={[0.48, 22, 16]} />
        <Paint color={livery.cover} rough={0.14} />
      </mesh>
      <mesh position={[0.22, 0.48, 0]} scale={[0.42, 0.16, 0.22]}>
        <sphereGeometry args={[0.28, 16, 12]} />
        <meshStandardMaterial color="#05060a" roughness={0.9} />
      </mesh>
      <mesh position={[-0.15, 0.78, 0]}>
        <boxGeometry args={[0.07, 0.1, 0.07]} />
        <meshStandardMaterial color={livery.tcam} emissive={livery.tcam} emissiveIntensity={0.85} />
      </mesh>
      <Halo />
      {wing([0.06, 0.035, 1.85], [1.78, 0.18, 0], 'fw1')}
      {wing([0.16, 0.025, 1.35], [1.66, 0.25, 0], 'fw2')}
      {wing([0.14, 0.022, 1.0], [1.55, 0.31, 0], 'fw3')}
      {wing([0.32, 0.28, 0.035], [1.68, 0.28, -0.9], 'feL')}
      {wing([0.32, 0.28, 0.035], [1.68, 0.28, 0.9], 'feR')}
      {wing([0.1, 0.045, 1.25], [-1.58, 1.12, 0], 'rw1')}
      {wing([0.08, 0.03, 0.8], [-1.58, 0.72, 0], 'rw2')}
      {wing([0.5, 0.86, 0.045], [-1.58, 0.95, -0.78], 'reL')}
      {wing([0.5, 0.86, 0.045], [-1.58, 0.95, 0.78], 'reR')}
      <mesh position={[-1.58, 0.95, 0.8]}>
        <boxGeometry args={[0.08, 0.86, 0.012]} />
        <meshStandardMaterial color={livery.accent} emissive={livery.accent} emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[-1.15, 0.55, 0]}>
        <boxGeometry args={[0.04, 0.35, 0.04]} />
        <meshStandardMaterial color="#222" metalness={0.6} />
      </mesh>
      <mesh position={[0.05, 0.22, 0.5]}>
        <boxGeometry args={[1.15, 0.025, 0.02]} />
        <meshStandardMaterial color={livery.accent} emissive={livery.accent} emissiveIntensity={0.35} />
      </mesh>
      {livery.mark === 'silver' &&
        [-0.05, 0.08, 0.21].map((x) => (
          <mesh key={x} position={[x, 0.42, 0.36]}>
            <boxGeometry args={[0.045, 0.22, 0.015]} />
            <meshStandardMaterial color="#f3f3f3" metalness={0.7} roughness={0.22} />
          </mesh>
        ))}
      {livery.mark === 'red' && (
        <mesh position={[0.2, 0.4, 0.38]}>
          <boxGeometry args={[0.7, 0.04, 0.015]} />
          <meshStandardMaterial color="#e10600" />
        </mesh>
      )}
      {livery.mark === 'white' && (
        <mesh position={[-0.15, 0.46, 0.36]}>
          <boxGeometry args={[0.28, 0.12, 0.015]} />
          <meshStandardMaterial color="#f7f7f7" roughness={0.25} />
        </mesh>
      )}
      <group position={[1.05, 0.4, 0.22]}>
        <LabelPlane
          lines={[livery.number]}
          world={[0.22, 0.18]}
          canvas={[256, 200]}
          width={256}
          height={200}
          style={{ fg: '#ffffff', bg: 'transparent' }}
        />
      </group>
      <Wheel x={1.12} z={0.55} radius={0.27} />
      <Wheel x={1.12} z={-0.55} radius={0.27} />
      <Wheel x={-0.82} z={0.58} radius={0.33} />
      <Wheel x={-0.82} z={-0.58} radius={0.33} />
      <Rod a={[0.95, 0.36, 0.16]} b={[1.12, 0.3, 0.4]} />
      <Rod a={[0.7, 0.28, 0.16]} b={[1.12, 0.26, 0.4]} />
      <Rod a={[-0.55, 0.4, 0.18]} b={[-0.82, 0.36, 0.42]} />
      <Rod a={[-1.05, 0.32, 0.16]} b={[-0.82, 0.3, 0.42]} />
      {panel && (
        <group position={[0.05, 0.98, 0.62]}>
          <mesh position={[0, 0, -0.05]}>
            <boxGeometry args={[1.7, 0.7, 0.04]} />
            <meshStandardMaterial color="#2a2112" emissive="#ffb703" emissiveIntensity={0.55} toneMapped={false} />
          </mesh>
          <group position={[0, 0, 0.02]}>
            <LabelPlane
              lines={CAR_LINES}
              world={[1.58, 0.62]}
              canvas={[1600, 600]}
              width={1600}
              height={600}
              style={{ fg: '#1a1206', bg: '#ffe7a8', glow: '#ffb703', radius: 26 }}
            />
          </group>
        </group>
      )}
    </group>
  )
}

function Halo() {
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.55, 0.4, 0.18),
      new THREE.Vector3(0.32, 0.72, 0.14),
      new THREE.Vector3(0.12, 0.8, 0),
      new THREE.Vector3(0.32, 0.72, -0.14),
      new THREE.Vector3(0.55, 0.4, -0.18),
    ])
    return new THREE.TubeGeometry(curve, 28, 0.016, 8, false)
  }, [])
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial color="#1c1c1c" metalness={0.85} roughness={0.2} />
    </mesh>
  )
}
