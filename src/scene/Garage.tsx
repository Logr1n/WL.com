import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { ContactShadows, MeshReflectorMaterial, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { asphaltTex, checkerTex, panelTex, telemetryTex } from './textures'

const REDS: [number, number, number][] = [
  [-3.7, 2.3, 1.4],
  [-3.7, 2.3, -1.2],
  [3.7, 2.3, 1.2],
  [3.7, 2.3, -1.6],
  [-3.7, 2.3, -3.6],
]
const WHITES: [number, number, number][] = [
  [-1.4, 3.55, 0.4],
  [1.3, 3.55, -0.8],
  [0, 3.55, -3.2],
]

function useChecker() {
  return useMemo(() => checkerTex(), [])
}

function useFlag() {
  return useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 256
    canvas.height = 160
    const g = canvas.getContext('2d')
    if (!g) throw new Error('canvas')
    const n = 8
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < 10; x++) {
        g.fillStyle = (x + y) % 2 === 0 ? '#f2f2f2' : '#111'
        g.fillRect(x * 25.6, y * 20, 25.6, 20)
      }
    }
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }, [])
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
        [0.2, 3.35, -0.4],
        [0.35, 2.5, -0.1],
        [0.05, 1.7, 0.25],
        [0.2, 1.15, 0.05],
      ]),
      cable([
        [-0.8, 3.35, -1.2],
        [-0.55, 2.4, -0.7],
        [-0.9, 1.6, -0.3],
        [-0.6, 1.05, -0.55],
      ]),
      cable([
        [1.1, 3.35, -1.8],
        [0.85, 2.35, -1.3],
        [1.15, 1.55, -0.9],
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
    <group position={[-3.9, 1.7, -0.4]} rotation={[0, -Math.PI / 2, 0]}>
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

function Crew({ position, rotation }: { position: [number, number, number]; rotation: number }) {
  return (
    <group position={position} rotation={[0, rotation, 0]}>
      <mesh position={[0, 0.92, 0]} castShadow>
        <capsuleGeometry args={[0.16, 0.5, 4, 8]} />
        <meshStandardMaterial color="#1c1e24" roughness={0.72} />
      </mesh>
      <mesh position={[0, 1.42, 0]}>
        <sphereGeometry args={[0.11, 14, 12]} />
        <meshStandardMaterial color="#2c261f" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.55, 0.08]}>
        <boxGeometry args={[0.22, 0.16, 0.12]} />
        <meshStandardMaterial color="#8d1a22" roughness={0.5} />
      </mesh>
    </group>
  )
}

export function Garage({ lit }: { lit: number }) {
  const checker = useChecker()
  const flagTex = useFlag()
  const asphalt = useMemo(() => asphaltTex(), [])
  const flag = useRef<THREE.Mesh>(null)
  const reds = REDS.length
  const panels = useMemo(() => panelTex(), [])
  useFrame(({ clock }) => {
    if (flag.current) flag.current.rotation.z = Math.sin(clock.elapsedTime * 0.8) * 0.06
  })

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1]} receiveShadow>
        <planeGeometry args={[16, 18]} />
        <MeshReflectorMaterial
          resolution={384}
          blur={[180, 60]}
          mixBlur={1.2}
          mixStrength={0.85}
          mirror={0.42}
          roughness={0.62}
          metalness={0.45}
          color="#0a0c10"
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -1]} receiveShadow>
        <planeGeometry args={[14, 16]} />
        <meshStandardMaterial map={checker} roughness={0.42} metalness={0.22} transparent opacity={0.58} />
      </mesh>
      <mesh position={[0, 1.6, -7.2]}>
        <planeGeometry args={[16, 4]} />
        <meshStandardMaterial color="#101218" roughness={0.9} />
      </mesh>
      {[-4.15, 4.15].map((x) => (
        <mesh key={x} position={[x, 1.7, -1]}>
          <boxGeometry args={[0.18, 3.4, 12]} />
          <meshStandardMaterial color="#12141a" map={panels} roughness={0.62} metalness={0.35} />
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

      {REDS.map(([x, y, z], i) => {
        const on = lit > i ? 1 : 0
        return (
          <group key={`r${i}`} position={[x, y, z]}>
            <mesh>
              <boxGeometry args={[0.12, 1.35, 0.12]} />
              <meshStandardMaterial
                color="#3a0010"
                emissive="#ff1a2e"
                emissiveIntensity={on * 8}
                toneMapped={false}
              />
            </mesh>
            <mesh position={[0, -0.2, 0]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.55, 2.1, 12, 1, true]} />
              <meshBasicMaterial color="#ff2440" transparent opacity={0.07 * on} depthWrite={false} side={THREE.DoubleSide} />
            </mesh>
          </group>
        )
      })}
      {WHITES.map(([x, y, z], i) => {
        const on = lit > reds + i ? 1 : 0
        return (
          <mesh key={`w${i}`} position={[x, y, z]}>
            <boxGeometry args={[1.4, 0.08, 0.55]} />
            <meshStandardMaterial color="#222" emissive="#f4f0e6" emissiveIntensity={on * 6} toneMapped={false} />
          </mesh>
        )
      })}

      <mesh ref={flag} position={[-2.4, 2.7, -0.4]} rotation={[0.1, 0.4, 0]}>
        <planeGeometry args={[1.15, 0.7]} />
        <meshStandardMaterial map={flagTex} roughness={0.55} side={THREE.DoubleSide} />
      </mesh>

      {[
        [0, 3.22, -0.3, 2.4, 0.12, 1.05],
        [-1.9, 3.22, -1.6, 1.5, 0.1, 0.75],
        [1.8, 3.22, -2.1, 1.5, 0.1, 0.75],
      ].map(([x, y, z, w, h, d], i) => (
        <group key={`box${i}`} position={[x, y, z]}>
          <mesh>
            <boxGeometry args={[w + 0.08, 0.08, d + 0.08]} />
            <meshStandardMaterial color="#1a1c22" metalness={0.5} roughness={0.4} />
          </mesh>
          <mesh position={[0, -0.06, 0]}>
            <boxGeometry args={[w, 0.04, d]} />
            <meshStandardMaterial
              color="#fff6ea"
              emissive="#fff1dc"
              emissiveIntensity={(lit / 8) * (i === 0 ? 6 : 4)}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      <group position={[-3.55, 0.7, 0.4]}>
        <RoundedBox args={[0.55, 1.15, 1.3]} radius={0.04} smoothness={2}>
          <meshStandardMaterial color="#8d1a22" metalness={0.35} roughness={0.45} />
        </RoundedBox>
        {[0.28, 0.05, -0.18, -0.4].map((y) => (
          <mesh key={y} position={[0.28, y, 0]}>
            <boxGeometry args={[0.02, 0.16, 1.15]} />
            <meshStandardMaterial color="#c5c8ce" metalness={0.7} roughness={0.25} />
          </mesh>
        ))}
      </group>

      <group position={[3.35, 0.36, -2.2]}>
        {[0, 1, 2, 3].map((i) => (
          <mesh key={i} position={[0, i * 0.18, (i % 2) * 0.04]} rotation={[Math.PI / 2, 0, 0.4]}>
            <torusGeometry args={[0.28, 0.09, 10, 20]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.8} />
          </mesh>
        ))}
      </group>

      <mesh position={[0, 1.5, -6.85]}>
        <planeGeometry args={[6.5, 2.6]} />
        <meshBasicMaterial color="#05070c" />
      </mesh>
      <mesh position={[2.4, 0.55, -6.6]}>
        <boxGeometry args={[0.08, 0.08, 0.08]} />
        <meshStandardMaterial color="#ffb703" emissive="#ffb703" emissiveIntensity={lit > 4 ? 3 : 0} />
      </mesh>

      <Cables />
      <Monitors lit={lit} />
      <Crew position={[-3.15, 0, -2.15]} rotation={-1.15} />
      <Crew position={[3.35, 0, -4.15]} rotation={0.2} />
      <mesh position={[-1.55, 3.38, -1.2]}>
        <boxGeometry args={[0.05, 0.05, 7.2]} />
        <meshStandardMaterial color="#3c4048" metalness={0.65} roughness={0.32} />
      </mesh>
      <mesh position={[1.55, 3.38, -1.2]}>
        <boxGeometry args={[0.05, 0.05, 7.2]} />
        <meshStandardMaterial color="#3c4048" metalness={0.65} roughness={0.32} />
      </mesh>
      <group position={[0, 2.95, -6.35]}>
        {[-2.4, -0.8, 0.8, 2.4].map((x) => (
          <mesh key={`canopy${x}`} position={[x, 0, 0]} rotation={[0.35, 0, 0]}>
            <boxGeometry args={[1.45, 0.05, 1.15]} />
            <meshStandardMaterial color="#e6e2d8" roughness={0.62} />
          </mesh>
        ))}
      </group>
      <group position={[3.5, 0.7, -3.5]}>
        <RoundedBox args={[0.5, 1.1, 1.05]} radius={0.04} smoothness={2}>
          <meshStandardMaterial color="#8d1a22" metalness={0.35} roughness={0.45} />
        </RoundedBox>
      </group>
      <group position={[3.15, 0.22, -4.35]}>
        <mesh position={[0, 0.08, 0]}>
          <boxGeometry args={[0.7, 0.08, 0.45]} />
          <meshStandardMaterial color="#2a2c32" metalness={0.4} roughness={0.5} />
        </mesh>
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[0, 0.22 + i * 0.16, 0]} rotation={[Math.PI / 2, 0, 0.2]}>
            <torusGeometry args={[0.22, 0.07, 8, 16]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.8} />
          </mesh>
        ))}
      </group>
      <mesh position={[-3.72, 1.25, 1.7]} rotation={[0.4, 0, 1.2]}>
        <torusGeometry args={[0.22, 0.045, 8, 16]} />
        <meshStandardMaterial color="#111" roughness={0.7} />
      </mesh>
      <ContactShadows position={[0, 0.015, -0.6]} opacity={0.4} scale={16} blur={2.4} far={4.5} color="#000000" />
      <group position={[2.15, 0, 0.35]}>
        <mesh position={[0, 0.28, 0]} castShadow>
          <boxGeometry args={[0.62, 0.48, 0.42]} />
          <meshPhysicalMaterial color="#c5ccd4" metalness={0.92} roughness={0.22} clearcoat={0.5} />
        </mesh>
        <mesh position={[0, 0.58, 0]} scale={[1, 0.42, 1]}>
          <sphereGeometry args={[0.34, 24, 16]} />
          <meshPhysicalMaterial color="#d7dee6" metalness={0.9} roughness={0.18} clearcoat={0.4} />
        </mesh>
      </group>

      <mesh position={[3.45, 0.85, -1.1]} rotation={[0.08, -0.3, 0.18]}>
        <boxGeometry args={[0.38, 1.55, 0.07]} />
        <meshPhysicalMaterial color="#f0a3c4" roughness={0.32} clearcoat={0.45} />
      </mesh>

      <group position={[-3.15, 0, 1.7]} rotation={[0, 0.5, 0]}>
        <mesh position={[0, 0.12, 0]} rotation={[0, 0, Math.PI / 2]}>
          <capsuleGeometry args={[0.1, 0.32, 4, 8]} />
          <meshPhysicalMaterial color="#c4894a" roughness={0.62} />
        </mesh>
        <mesh position={[0.24, 0.16, 0.02]}>
          <sphereGeometry args={[0.1, 14, 12]} />
          <meshPhysicalMaterial color="#d7a36a" roughness={0.6} />
        </mesh>
        <mesh position={[0.3, 0.24, 0.02]} rotation={[0, 0, 0.4]}>
          <coneGeometry args={[0.04, 0.1, 6]} />
          <meshPhysicalMaterial color="#a56b32" />
        </mesh>
      </group>

      <group position={[-3.35, 1.15, -2.4]}>
        <mesh>
          <boxGeometry args={[0.5, 0.08, 0.7]} />
          <meshStandardMaterial color="#2a2c32" />
        </mesh>
        <mesh position={[0, 0.16, 0]}>
          <sphereGeometry args={[0.16, 16, 12]} />
          <meshPhysicalMaterial color="#f2f2f2" roughness={0.3} clearcoat={0.6} />
        </mesh>
        <mesh position={[0, 0.16, 0.1]}>
          <boxGeometry args={[0.16, 0.06, 0.04]} />
          <meshStandardMaterial color="#c1121f" />
        </mesh>
      </group>
    </group>
  )
}
