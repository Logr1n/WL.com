import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MeshReflectorMaterial } from '@react-three/drei'
import * as THREE from 'three'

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
  return useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 512
    const g = canvas.getContext('2d')
    if (!g) throw new Error('canvas')
    const n = 8
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        g.fillStyle = (x + y) % 2 === 0 ? '#0c0d11' : '#3c414c'
        g.fillRect((x * 512) / n, (y * 512) / n, 512 / n, 512 / n)
      }
    }
    const tex = new THREE.CanvasTexture(canvas)
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(7, 9)
    tex.colorSpace = THREE.SRGBColorSpace
    return tex
  }, [])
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

export function Garage({ lit }: { lit: number }) {
  const checker = useChecker()
  const flagTex = useFlag()
  const flag = useRef<THREE.Mesh>(null)
  const tiles = useRef<THREE.Mesh>(null)
  const reds = REDS.length
  useFrame(({ clock }) => {
    const glow = lit / 8
    if (flag.current) {
      flag.current.rotation.z = Math.sin(clock.elapsedTime * 0.8) * 0.06
      const flagMat = flag.current.material
      if (!Array.isArray(flagMat) && 'opacity' in flagMat) flagMat.opacity = glow
    }
    const mat = tiles.current?.material
    if (mat && !Array.isArray(mat) && 'opacity' in mat) mat.opacity = glow * 0.85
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
          color="#07080c"
        />
      </mesh>
      <mesh ref={tiles} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, -1]}>
        <planeGeometry args={[14, 16]} />
        <meshBasicMaterial map={checker} transparent opacity={0} />
      </mesh>
      <mesh position={[0, 1.6, -7.2]}>
        <planeGeometry args={[16, 4]} />
        <meshStandardMaterial color="#101218" roughness={0.9} />
      </mesh>
      {[-4.15, 4.15].map((x) => (
        <mesh key={x} position={[x, 1.7, -1]}>
          <boxGeometry args={[0.18, 3.4, 12]} />
          <meshStandardMaterial color="#12141a" roughness={0.8} metalness={0.2} />
        </mesh>
      ))}
      <mesh position={[0, 3.45, -1]}>
        <boxGeometry args={[8.5, 0.12, 12]} />
        <meshStandardMaterial color="#0e1014" roughness={0.7} />
      </mesh>
      <mesh position={[0, 0.01, -6.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10, 3.2]} />
        <meshStandardMaterial color="#1c1e24" roughness={0.85} />
      </mesh>
      <mesh position={[0, 0.02, -6.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.12, 3]} />
        <meshBasicMaterial color="#d8d8d8" />
      </mesh>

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
        <meshBasicMaterial map={flagTex} transparent opacity={0} side={THREE.DoubleSide} toneMapped={false} />
      </mesh>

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
