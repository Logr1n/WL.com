import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { ContactShadows, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { asphaltTex, checkerTex, panelTex, telemetryTex } from './textures'

function useChecker() {
  return useMemo(() => checkerTex(), [])
}

function cable(points: [number, number, number][]) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
  return new THREE.TubeGeometry(curve, 24, 0.028, 6, false)
}

function Cables() {
  const group = useRef<THREE.Group>(null)
  const geos = useMemo(
    () => [
      cable([
        [-3.2, 3.3, 1.2],
        [-3.4, 2.6, 0.4],
        [-3.55, 1.9, -0.4],
      ]),
      cable([
        [3.2, 3.3, -0.2],
        [3.45, 2.5, -1.1],
        [3.6, 1.8, -2.0],
      ]),
    ],
    [],
  )
  useFrame(({ clock }) => {
    if (group.current) group.current.rotation.z = Math.sin(clock.elapsedTime * 0.65) * 0.035
  })
  return (
    <group ref={group}>
      {geos.map((geometry, i) => (
        <mesh key={i} geometry={geometry} castShadow>
          <meshStandardMaterial color="#1a1c22" roughness={0.62} metalness={0.25} />
        </mesh>
      ))}
    </group>
  )
}

function Monitors({ lit }: { lit: number }) {
  const screen = useMemo(() => telemetryTex(), [])
  const tick = useRef(0)
  useFrame(() => {
    tick.current += 1
    if (tick.current % 4 !== 0) return
    screen.paint(Math.floor(tick.current / 4))
    screen.tex.needsUpdate = true
  })
  const cells: [number, number][] = [
    [-0.55, 0.45],
    [0.55, 0.45],
    [-0.55, -0.35],
    [0.55, -0.35],
    [-0.55, -1.15],
    [0.55, -1.15],
  ]
  return (
    <group position={[3.82, 2.15, -3.1]} rotation={[0, Math.PI / 2, 0]}>
      <mesh position={[0, -0.35, -0.04]}>
        <boxGeometry args={[2.5, 2.5, 0.06]} />
        <meshStandardMaterial color="#16181e" metalness={0.4} roughness={0.45} />
      </mesh>
      {cells.map(([x, y]) => (
        <mesh key={`${x}${y}`} position={[x, y, 0.02]}>
          <planeGeometry args={[0.95, 0.62]} />
          <meshStandardMaterial
            map={screen.tex}
            emissive="#9fdfff"
            emissiveMap={screen.tex}
            emissiveIntensity={(lit / 8) * 1.8}
            roughness={0.35}
            metalness={0.15}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  )
}

function Neon({ lit }: { lit: number }) {
  const glow = (lit / 8) * 3.2
  const strips: [number, number, number][] = []
  for (const y of [0.72, 1.55, 2.35]) {
    for (const z of [-3.4, -1.5, 0.4, 2.1]) strips.push([y, z, 1.55])
  }
  return (
    <group>
      {[-3.98, 3.98].map((x) =>
        strips.map(([y, z, len]) => (
          <mesh key={`${x}${y}${z}`} position={[x, y, z]}>
            <boxGeometry args={[0.05, 0.07, len]} />
            <meshStandardMaterial color="#3a0010" emissive="#ff1a2e" emissiveIntensity={glow} toneMapped={false} />
          </mesh>
        )),
      )}
      {[-3.92, 3.92].map((x) => (
        <mesh key={`v${x}`} position={[x, 1.45, 2.35]}>
          <boxGeometry args={[0.06, 2.3, 0.06]} />
          <meshStandardMaterial color="#3a0010" emissive="#ff2440" emissiveIntensity={glow} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

function LinearLamps({ lit }: { lit: number }) {
  const glow = (lit / 8) * 2.4
  const row = [-3.6, -2.2, -0.8, 0.6, 1.9]
  return (
    <group>
      {row.map((z) =>
        [-1.35, 1.35].map((x) => (
          <mesh key={`${x}${z}`} position={[x, 3.22, z]}>
            <boxGeometry args={[1.7, 0.045, 0.1]} />
            <meshStandardMaterial color="#f7f4ee" emissive="#fff6ea" emissiveIntensity={glow} toneMapped={false} />
          </mesh>
        )),
      )}
    </group>
  )
}

function ToolChests() {
  return (
    <group>
      {[1.35, -0.15, -1.7].map((z, i) => (
        <group key={z} position={[3.68, 0.62 + i * 0.02, z]}>
          <RoundedBox args={[0.48, 1.15, 0.82]} radius={0.03} smoothness={2}>
            <meshStandardMaterial color="#2c313a" metalness={0.55} roughness={0.38} />
          </RoundedBox>
          {[0.32, 0.08, -0.16, -0.4].map((y) => (
            <mesh key={y} position={[-0.25, y, 0]}>
              <boxGeometry args={[0.02, 0.04, 0.62]} />
              <meshStandardMaterial color="#9aa3b2" metalness={0.8} roughness={0.25} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  )
}

function Stands({ lit }: { lit: number }) {
  const on = lit > 5 ? 2.2 : 0
  const lights: [number, number][] = []
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 9; col++) lights.push([-3.2 + col * 0.8, 0.7 + row * 0.55])
  }
  return (
    <group position={[0, 0, -8.4]}>
      <mesh>
        <planeGeometry args={[14, 4.2]} />
        <meshStandardMaterial color="#070910" roughness={1} />
      </mesh>
      {lights.map(([x, y]) => (
        <mesh key={`${x}${y}`} position={[x, y - 0.4, 0.05]}>
          <boxGeometry args={[0.18, 0.08, 0.02]} />
          <meshStandardMaterial color="#fff1dc" emissive="#fff6ea" emissiveIntensity={on} toneMapped={false} />
        </mesh>
      ))}
    </group>
  )
}

function Drape({ beat }: { beat: number }) {
  const ref = useRef<THREE.Group>(null)
  const pos = useRef(new THREE.Vector3(2.15, 0, 0.25))
  useFrame((_, dt) => {
    const gift = beat >= 3 && beat < 5
    const target = gift ? new THREE.Vector3(0.2, 0, 1.05) : new THREE.Vector3(2.7, 0, -1.15)
    pos.current.lerp(target, 1 - Math.exp(-2.2 * dt))
    if (ref.current) ref.current.position.copy(pos.current)
  })
  return (
    <group ref={ref}>
      <mesh position={[0, 0, 0]} castShadow>
        <latheGeometry args={[[
          new THREE.Vector2(0.7, 0.02),
          new THREE.Vector2(0.55, 0.2),
          new THREE.Vector2(0.34, 0.4),
          new THREE.Vector2(0.16, 0.55),
          new THREE.Vector2(0.06, 0.64),
        ], 40]} />
        <meshBasicMaterial color="#b4bdc6" side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

export function Garage({ lit, beat }: { lit: number; beat: number }) {
  const checker = useChecker()
  const asphalt = useMemo(() => asphaltTex(), [])
  const panels = useMemo(() => panelTex(), [])

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1]} receiveShadow>
        <planeGeometry args={[16, 18]} />
        <meshPhysicalMaterial map={checker} roughness={0.38} metalness={0.04} clearcoat={0.12} clearcoatRoughness={0.45} envMapIntensity={0.35} />
      </mesh>
      <mesh position={[0.2, 0.03, -1.6]} rotation={[-Math.PI / 2, 0, 0.04]}>
        <planeGeometry args={[0.07, 9]} />
        <meshStandardMaterial color="#ff2440" emissive="#ff1a2e" emissiveIntensity={(lit / 8) * 2.4} toneMapped={false} />
      </mesh>
      <mesh position={[0, 1.6, -7.2]}>
        <planeGeometry args={[16, 4]} />
        <meshStandardMaterial color="#101218" roughness={0.9} />
      </mesh>
      {[-4.15, 4.15].map((x) => (
        <mesh key={x} position={[x, 1.7, -1]}>
          <boxGeometry args={[0.18, 3.4, 12]} />
          <meshStandardMaterial color="#1a1d24" map={panels} roughness={0.48} metalness={0.42} />
        </mesh>
      ))}
      <mesh position={[0, 3.45, -1]}>
        <boxGeometry args={[8.5, 0.12, 12]} />
        <meshStandardMaterial color="#0e1014" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.01, -6.4]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[10, 3.2]} />
        <meshStandardMaterial map={asphalt} roughness={0.92} metalness={0.04} />
      </mesh>
      {[-1.15, 1.15].map((x) => (
        <mesh key={`lane${x}`} position={[x, 0.025, -6.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[0.08, 2.8]} />
          <meshStandardMaterial color="#d5d5d5" roughness={0.5} />
        </mesh>
      ))}

      <Neon lit={lit} />
      <LinearLamps lit={lit} />

      <ToolChests />
      <Drape beat={beat} />
      <Stands lit={lit} />
      <Cables />
      <Monitors lit={lit} />
      <ContactShadows position={[0, 0.012, -0.4]} opacity={0.55} scale={18} blur={2.2} far={5} color="#000000" />
    </group>
  )
}
