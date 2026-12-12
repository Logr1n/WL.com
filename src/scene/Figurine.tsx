import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { LabelPlane } from './LabelPlane'

export type Pose = 'idle' | 'board' | 'look' | 'point' | 'point-left' | 'shrug' | 'glance'

type Arm = { x: number; z: number; fore: number }

function arms(pose: Pose): { l: Arm; r: Arm; hy: number; hx: number } {
  switch (pose) {
    case 'board':
      return { l: { x: 0.15, z: 0.4, fore: 0.2 }, r: { x: -1.2, z: -0.25, fore: -0.4 }, hy: -0.2, hx: -0.04 }
    case 'look':
      return { l: { x: 0.1, z: 0.2, fore: 0.08 }, r: { x: 0.08, z: -0.18, fore: 0.08 }, hy: 0.7, hx: 0.04 }
    case 'point':
      return { l: { x: 0.1, z: 0.3, fore: 0.1 }, r: { x: -1.35, z: -0.15, fore: -0.15 }, hy: 0.15, hx: 0.45 }
    case 'point-left':
      return { l: { x: -1.35, z: 0.15, fore: -0.15 }, r: { x: 0.1, z: -0.3, fore: 0.1 }, hy: -0.15, hx: 0.45 }
    case 'shrug':
      return { l: { x: -0.7, z: 1.25, fore: -1.2 }, r: { x: -0.7, z: -1.25, fore: -1.2 }, hy: 0.05, hx: -0.28 }
    case 'glance':
      return { l: { x: 0.12, z: 0.32, fore: 0.12 }, r: { x: 0.1, z: -0.28, fore: 0.1 }, hy: 0.55, hx: 0 }
    default:
      return { l: { x: 0.16, z: 0.34, fore: 0.2 }, r: { x: 0.12, z: -0.3, fore: 0.16 }, hy: 0, hx: 0 }
  }
}

function Plastic({
  color,
  rough = 0.42,
  metal = 0.08,
}: {
  color: string
  rough?: number
  metal?: number
}) {
  return (
    <meshPhysicalMaterial color={color} roughness={rough} metalness={metal} clearcoat={0.4} clearcoatRoughness={0.35} />
  )
}

function Head({ url, skin, fit = 0.62 }: { url: string; skin: string; fit?: number }) {
  const tex = useTexture(url)
  const mat = useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 8
    const material = new THREE.MeshPhysicalMaterial({
      color: skin,
      map: tex,
      roughness: 0.48,
      metalness: 0.02,
      clearcoat: 0.28,
      clearcoatRoughness: 0.4,
    })
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uFit = { value: fit }
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vLocalN;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvLocalN = normalize(normal);')
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vLocalN;\nuniform float uFit;')
        .replace(
          '#include <map_fragment>',
          `
          #ifdef USE_MAP
            vec2 fuv = vec2(vLocalN.x * 0.92, vLocalN.y * 1.02) * uFit + vec2(0.5, 0.48);
            vec4 sampledDiffuseColor = texture2D(map, fuv);
            float inTex = step(0.0, fuv.x) * step(fuv.x, 1.0) * step(0.0, fuv.y) * step(fuv.y, 1.0);
            float a = smoothstep(0.25, 0.7, sampledDiffuseColor.a) * smoothstep(0.0, 0.42, vLocalN.z) * inTex;
            diffuseColor.rgb = mix(diffuseColor.rgb, sampledDiffuseColor.rgb, a);
          #endif
          `,
        )
    }
    material.customProgramCacheKey = () => `face-${fit}`
    return material
  }, [tex, skin, fit])

  useLayoutEffect(() => () => mat.dispose(), [mat])

  return (
    <mesh material={mat} castShadow scale={[0.92, 1.05, 0.86]}>
      <sphereGeometry args={[0.25, 36, 28]} />
    </mesh>
  )
}

function HairBack({ color, longHair }: { color: string; longHair?: boolean }) {
  const tubes = useMemo(() => {
    if (!longHair) return []
    const specs: [THREE.Vector3, THREE.Vector3, THREE.Vector3][] = [
      [new THREE.Vector3(-0.16, 0.08, 0.02), new THREE.Vector3(-0.28, -0.2, 0.08), new THREE.Vector3(-0.14, -0.55, 0.12)],
      [new THREE.Vector3(-0.08, 0.12, 0.06), new THREE.Vector3(-0.12, -0.25, 0.16), new THREE.Vector3(-0.02, -0.62, 0.1)],
      [new THREE.Vector3(0.12, 0.1, 0.04), new THREE.Vector3(0.26, -0.22, 0.1), new THREE.Vector3(0.12, -0.58, 0.14)],
      [new THREE.Vector3(0.04, 0.14, -0.02), new THREE.Vector3(0.08, -0.2, 0.12), new THREE.Vector3(0.18, -0.5, 0.08)],
    ]
    return specs.map(
      ([a, b, c]) => new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, b, c), 14, 0.045, 6, false),
    )
  }, [longHair])

  return (
    <group>
      <mesh position={[0, 0.06, -0.06]} scale={[1.02, 0.72, 0.78]}>
        <sphereGeometry args={[0.25, 24, 16]} />
        <Plastic color={color} rough={0.55} metal={0.02} />
      </mesh>
      {tubes.map((geo, i) => (
        <mesh key={i} geometry={geo}>
          <Plastic color={color} rough={0.55} metal={0.02} />
        </mesh>
      ))}
    </group>
  )
}

function Helmet({ shell, band }: { shell: string; band: string }) {
  return (
    <group scale={0.16}>
      <mesh>
        <sphereGeometry args={[1, 20, 16]} />
        <meshPhysicalMaterial color={shell} roughness={0.22} metalness={0.15} clearcoat={0.85} />
      </mesh>
      <mesh rotation={[0.2, 0, 0]} scale={[1.02, 0.38, 0.72]}>
        <sphereGeometry args={[0.78, 16, 10]} />
        <meshPhysicalMaterial color={band} roughness={0.3} clearcoat={0.5} />
      </mesh>
      <mesh position={[0, 0.02, 0.62]}>
        <boxGeometry args={[0.7, 0.28, 0.12]} />
        <meshStandardMaterial color="#0c0d10" metalness={0.7} roughness={0.15} />
      </mesh>
    </group>
  )
}

function Limb({
  armRef,
  foreRef,
  side,
  color,
  hand,
  children,
}: {
  armRef: RefObject<THREE.Group | null>
  foreRef: RefObject<THREE.Group | null>
  side: number
  color: string
  hand: string
  children?: React.ReactNode
}) {
  return (
    <group ref={armRef} position={[side * 0.3, 1.2, 0]}>
      <mesh position={[0, -0.16, 0]} castShadow>
        <capsuleGeometry args={[0.055, 0.18, 4, 8]} />
        <Plastic color={color} />
      </mesh>
      <group ref={foreRef} position={[0, -0.36, 0]}>
        <mesh position={[0, -0.14, 0]}>
          <capsuleGeometry args={[0.048, 0.16, 4, 8]} />
          <Plastic color={color} />
        </mesh>
        <mesh position={[0, -0.3, 0]}>
          <sphereGeometry args={[0.055, 12, 10]} />
          <Plastic color={hand} rough={0.5} metal={0.02} />
        </mesh>
        {children}
      </group>
    </group>
  )
}

export function Figurine({
  face,
  skin,
  hair,
  longHair = false,
  outfit,
  suit,
  accent = '#c1121f',
  pose,
  phase = 0,
  tag,
  showTag = false,
  helmet,
  fit,
}: {
  face: string
  skin: string
  hair: string
  longHair?: boolean
  outfit: 'mechanic' | 'diana' | 'suit'
  suit?: string
  accent?: string
  pose: Pose
  phase?: number
  tag?: [string, string]
  showTag?: boolean
  helmet?: { shell: string; band: string }
  fit?: number
}) {
  const bob = useRef<THREE.Group>(null)
  const left = useRef<THREE.Group>(null)
  const right = useRef<THREE.Group>(null)
  const leftFore = useRef<THREE.Group>(null)
  const rightFore = useRef<THREE.Group>(null)
  const head = useRef<THREE.Group>(null)
  const target = arms(pose)
  const cloth = outfit === 'mechanic' ? '#17191f' : outfit === 'diana' ? '#4a2c22' : (suit ?? '#222')
  const armColor = outfit === 'diana' ? skin : cloth
  const hand = outfit === 'suit' ? '#1a1a1a' : skin

  useFrame((state, dt) => {
    const k = 1 - Math.exp(-7 * dt)
    const t = state.clock.elapsedTime
    if (bob.current) bob.current.position.y = Math.sin(t * 1.35 + phase) * 0.012
    const apply = (group: THREE.Group | null, arm: Arm) => {
      if (!group) return
      group.rotation.x += (arm.x - group.rotation.x) * k
      group.rotation.z += (arm.z - group.rotation.z) * k
    }
    apply(left.current, target.l)
    apply(right.current, target.r)
    if (leftFore.current) leftFore.current.rotation.x += (target.l.fore - leftFore.current.rotation.x) * k
    if (rightFore.current) rightFore.current.rotation.x += (target.r.fore - rightFore.current.rotation.x) * k
    if (head.current) {
      head.current.rotation.y += (target.hy - head.current.rotation.y) * k
      head.current.rotation.x += (target.hx - head.current.rotation.x) * k
    }
  })

  return (
    <group ref={bob}>
      <mesh position={[-0.11, 0.42, 0]} castShadow>
        <capsuleGeometry args={[0.09, 0.42, 4, 10]} />
        <Plastic color={outfit === 'diana' ? '#141414' : cloth} rough={outfit === 'diana' ? 0.32 : 0.45} metal={outfit === 'diana' ? 0.35 : 0.08} />
      </mesh>
      <mesh position={[0.11, 0.42, 0]} castShadow>
        <capsuleGeometry args={[0.09, 0.42, 4, 10]} />
        <Plastic color={outfit === 'diana' ? '#141414' : cloth} rough={outfit === 'diana' ? 0.32 : 0.45} metal={outfit === 'diana' ? 0.35 : 0.08} />
      </mesh>
      {outfit === 'diana' && (
        <mesh position={[0, 0.58, 0.02]}>
          <cylinderGeometry args={[0.2, 0.24, 0.62, 20]} />
          <Plastic color="#161616" rough={0.28} metal={0.42} />
        </mesh>
      )}
      <mesh position={[0, 0.16, 0.03]}>
        <boxGeometry args={[0.34, 0.16, 0.22]} />
        <Plastic color="#101114" rough={0.4} metal={0.2} />
      </mesh>
      <mesh position={[0, 1.02, 0]} castShadow>
        <capsuleGeometry args={[0.2, 0.38, 6, 16]} />
        <Plastic color={cloth} rough={outfit === 'diana' ? 0.38 : 0.4} />
      </mesh>
      {outfit === 'mechanic' && (
        <mesh position={[-0.2, 0.85, 0]}>
          <boxGeometry args={[0.045, 0.95, 0.05]} />
          <meshStandardMaterial color={accent} roughness={0.4} />
        </mesh>
      )}
      {outfit === 'suit' && (
        <mesh position={[0.18, 0.95, 0.12]}>
          <boxGeometry args={[0.04, 0.7, 0.04]} />
          <meshStandardMaterial color={accent} />
        </mesh>
      )}
      <mesh position={[0, 1.32, 0]}>
        <cylinderGeometry args={[0.07, 0.08, 0.12, 12]} />
        <Plastic color={skin} rough={0.5} metal={0.02} />
      </mesh>
      {outfit === 'diana' && (
        <group position={[0, 1.22, 0.16]}>
          <mesh>
            <torusGeometry args={[0.1, 0.006, 6, 18]} />
            <meshStandardMaterial color="#d4b46a" metalness={0.9} roughness={0.25} />
          </mesh>
          <mesh position={[0, -0.14, 0]}>
            <boxGeometry args={[0.012, 0.07, 0.008]} />
            <meshStandardMaterial color="#d4b46a" metalness={0.9} roughness={0.25} />
          </mesh>
          <mesh position={[0, -0.12, 0]}>
            <boxGeometry args={[0.042, 0.012, 0.008]} />
            <meshStandardMaterial color="#d4b46a" metalness={0.9} roughness={0.25} />
          </mesh>
        </group>
      )}
      <Limb armRef={left} foreRef={leftFore} side={-1} color={armColor} hand={hand} />
      {helmet && (
        <group position={[-0.38, 1.08, 0.14]} rotation={[0.2, 0.4, 0.5]}>
          <Helmet shell={helmet.shell} band={helmet.band} />
        </group>
      )}
      <Limb armRef={right} foreRef={rightFore} side={1} color={armColor} hand={hand} />
      <group ref={head} position={[0, 1.58, 0]}>
        <Head url={face} skin={skin} fit={fit} />
        <HairBack color={hair} longHair={longHair} />
      </group>
      {showTag && tag && (
        <group position={[0, 2.18, 0.05]}>
          <LabelPlane
            lines={tag}
            world={[1.05, 0.32]}
            canvas={[900, 280]}
            width={900}
            height={280}
            style={{ fg: '#f4f1ea', bg: '#14161c', radius: 18 }}
          />
        </group>
      )}
    </group>
  )
}
