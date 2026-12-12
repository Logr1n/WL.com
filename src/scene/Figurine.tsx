import { useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { LabelPlane } from './LabelPlane'

export type Pose = 'idle' | 'board' | 'look' | 'point' | 'point-left' | 'shrug' | 'glance'

type Arm = { x: number; z: number; fore: number }

function arms(pose: Pose): { l: Arm; r: Arm; hy: number; hx: number } {
  switch (pose) {
    case 'board':
      return { l: { x: 0.2, z: 0.35, fore: 0.15 }, r: { x: -1.15, z: -0.2, fore: -0.35 }, hy: -0.15, hx: -0.02 }
    case 'look':
      return { l: { x: 0.1, z: 0.2, fore: 0.08 }, r: { x: 0.08, z: -0.18, fore: 0.08 }, hy: 0.7, hx: 0.04 }
    case 'point':
      return { l: { x: 0.1, z: 0.25, fore: 0.1 }, r: { x: -1.25, z: -0.15, fore: -0.1 }, hy: 0.15, hx: 0.35 }
    case 'point-left':
      return { l: { x: -1.25, z: 0.15, fore: -0.1 }, r: { x: 0.1, z: -0.25, fore: 0.1 }, hy: -0.15, hx: 0.35 }
    case 'shrug':
      return { l: { x: -0.55, z: 1.15, fore: -1.15 }, r: { x: -0.55, z: -1.15, fore: -1.15 }, hy: 0.05, hx: -0.22 }
    case 'glance':
      return { l: { x: 0.1, z: 0.28, fore: 0.1 }, r: { x: 0.08, z: -0.22, fore: 0.08 }, hy: 0.45, hx: 0 }
    default:
      return { l: { x: 0.14, z: 0.28, fore: 0.16 }, r: { x: 0.1, z: -0.24, fore: 0.12 }, hy: 0, hx: 0 }
  }
}

function Skin({ color }: { color: string }) {
  return <meshPhysicalMaterial color={color} roughness={0.48} metalness={0.02} clearcoat={0.2} clearcoatRoughness={0.4} />
}

function Cloth({ color, rough = 0.55, metal = 0.06 }: { color: string; rough?: number; metal?: number }) {
  return <meshPhysicalMaterial color={color} roughness={rough} metalness={metal} clearcoat={0.12} clearcoatRoughness={0.4} />
}

function Head({ url, rim, fit = 0.55 }: { url: string; rim: string; fit?: number }) {
  const tex = useTexture(url)
  const mat = useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 8
    const material = new THREE.MeshPhysicalMaterial({
      color: rim,
      map: tex,
      roughness: 0.46,
      metalness: 0.02,
      clearcoat: 0.25,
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
            vec2 fuv = vec2(vLocalN.x * 0.9, vLocalN.y * 1.0) * uFit + vec2(0.5, 0.5);
            vec4 sampledDiffuseColor = texture2D(map, fuv);
            float inTex = step(0.0, fuv.x) * step(fuv.x, 1.0) * step(0.0, fuv.y) * step(fuv.y, 1.0);
            float a = smoothstep(0.2, 0.65, sampledDiffuseColor.a) * smoothstep(-0.05, 0.45, vLocalN.z) * inTex;
            diffuseColor.rgb = mix(diffuseColor.rgb, sampledDiffuseColor.rgb, a);
          #endif
          `,
        )
    }
    material.customProgramCacheKey = () => `face-${fit}`
    return material
  }, [tex, rim, fit])

  useLayoutEffect(() => () => mat.dispose(), [mat])

  return (
    <mesh material={mat} castShadow scale={[0.86, 1.08, 0.9]}>
      <sphereGeometry args={[0.132, 32, 24]} />
    </mesh>
  )
}

function HairBack({ color, longHair }: { color: string; longHair?: boolean }) {
  const tubes = useMemo(() => {
    if (!longHair) return []
    const specs: [THREE.Vector3, THREE.Vector3, THREE.Vector3][] = [
      [new THREE.Vector3(-0.1, 0.04, -0.02), new THREE.Vector3(-0.16, -0.16, 0.04), new THREE.Vector3(-0.08, -0.42, 0.06)],
      [new THREE.Vector3(-0.02, 0.06, 0.02), new THREE.Vector3(-0.04, -0.2, 0.08), new THREE.Vector3(0.02, -0.48, 0.04)],
      [new THREE.Vector3(0.08, 0.05, 0), new THREE.Vector3(0.16, -0.18, 0.05), new THREE.Vector3(0.08, -0.44, 0.07)],
    ]
    return specs.map(
      ([a, b, c]) => new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(a, b, c), 12, 0.028, 6, false),
    )
  }, [longHair])
  return (
    <group>
      <mesh position={[0, 0.02, -0.04]} scale={[1.05, 0.85, 0.72]}>
        <sphereGeometry args={[0.15, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.65]} />
        <Cloth color={color} rough={0.62} metal={0.02} />
      </mesh>
      {tubes.map((geo, i) => (
        <mesh key={i} geometry={geo}>
          <Cloth color={color} rough={0.6} metal={0.02} />
        </mesh>
      ))}
    </group>
  )
}

function Helmet({ shell, band }: { shell: string; band: string }) {
  return (
    <group scale={0.11}>
      <mesh castShadow>
        <sphereGeometry args={[1, 20, 16]} />
        <meshPhysicalMaterial color={shell} roughness={0.18} metalness={0.2} clearcoat={0.9} />
      </mesh>
      <mesh position={[0, 0.05, 0.35]} scale={[0.9, 0.42, 0.45]}>
        <sphereGeometry args={[0.7, 14, 10]} />
        <meshPhysicalMaterial color={band} roughness={0.25} clearcoat={0.6} />
      </mesh>
      <mesh position={[0, -0.02, 0.72]}>
        <boxGeometry args={[0.85, 0.28, 0.08]} />
        <meshStandardMaterial color="#14161c" metalness={0.75} roughness={0.15} />
      </mesh>
    </group>
  )
}

function Hand({ color }: { color: string }) {
  return (
    <group position={[0, -0.22, 0.02]}>
      <RoundedBox args={[0.07, 0.08, 0.038]} radius={0.012} smoothness={2} castShadow>
        <Skin color={color} />
      </RoundedBox>
      {[-0.02, 0, 0.02].map((x) => (
        <mesh key={x} position={[x, -0.06, 0]}>
          <boxGeometry args={[0.016, 0.045, 0.02]} />
          <Skin color={color} />
        </mesh>
      ))}
      <mesh position={[0.042, -0.015, 0]} rotation={[0, 0, 0.7]}>
        <boxGeometry args={[0.015, 0.038, 0.018]} />
        <Skin color={color} />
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
}: {
  armRef: RefObject<THREE.Group | null>
  foreRef: RefObject<THREE.Group | null>
  side: number
  color: string
  hand: string
}) {
  return (
    <group ref={armRef} position={[side * 0.22, 1.28, 0]}>
      <mesh position={[side * 0.02, -0.02, 0]}>
        <sphereGeometry args={[0.045, 12, 10]} />
        <Cloth color={color} />
      </mesh>
      <mesh position={[0, -0.14, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.048, 0.2, 12]} />
        <Cloth color={color} />
      </mesh>
      <group ref={foreRef} position={[0, -0.26, 0]}>
        <mesh position={[0, -0.11, 0]} castShadow>
          <cylinderGeometry args={[0.032, 0.04, 0.18, 12]} />
          <Cloth color={color} />
        </mesh>
        <Hand color={hand} />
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
  const cloth = outfit === 'mechanic' ? '#1c1e24' : outfit === 'diana' ? '#4a2c22' : (suit ?? '#222')
  const armColor = outfit === 'diana' ? skin : cloth
  const hand = outfit === 'suit' ? '#1c1c1c' : skin
  const boot = '#141414'

  useFrame((state, dt) => {
    const k = 1 - Math.exp(-7 * dt)
    const t = state.clock.elapsedTime
    if (bob.current) bob.current.position.y = Math.sin(t * 1.35 + phase) * 0.01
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
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.08, 0, 0]}>
          <mesh position={[0, 0.72, 0]} castShadow>
            <cylinderGeometry args={[0.065, 0.085, 0.36, 12]} />
            <Cloth color={outfit === 'diana' ? boot : cloth} rough={outfit === 'diana' ? 0.35 : 0.55} metal={outfit === 'diana' ? 0.2 : 0.06} />
          </mesh>
          <mesh position={[0, 0.42, 0.01]} castShadow>
            <cylinderGeometry args={[0.05, 0.065, 0.3, 12]} />
            <Cloth color={outfit === 'diana' ? skin : cloth} />
          </mesh>
          <group position={[0, 0.18, 0.03]}>
            <RoundedBox args={[0.1, 0.16, 0.2]} radius={0.02} smoothness={2} castShadow>
              <Cloth color={boot} rough={0.4} metal={0.15} />
            </RoundedBox>
            <mesh position={[0, -0.02, 0.08]}>
              <boxGeometry args={[0.1, 0.04, 0.06]} />
              <Cloth color={boot} rough={0.45} />
            </mesh>
          </group>
        </group>
      ))}
      {outfit === 'diana' && (
        <mesh position={[0, 0.78, 0]} castShadow>
          <cylinderGeometry args={[0.2, 0.13, 0.38, 18]} />
          <meshPhysicalMaterial color="#141414" roughness={0.28} metalness={0.48} clearcoat={0.45} />
        </mesh>
      )}
      <RoundedBox args={[0.28, 0.16, 0.16]} radius={0.04} position={[0, 0.96, 0]} smoothness={2} castShadow>
        <Cloth color={outfit === 'diana' ? '#161616' : cloth} rough={outfit === 'diana' ? 0.32 : 0.5} metal={outfit === 'diana' ? 0.35 : 0.08} />
      </RoundedBox>
      <RoundedBox args={[0.32, 0.34, 0.18]} radius={0.06} position={[0, 1.18, 0]} smoothness={3} castShadow>
        <Cloth color={cloth} rough={outfit === 'diana' ? 0.42 : 0.5} />
      </RoundedBox>
      <mesh position={[0, 1.3, 0]} scale={[1.15, 0.28, 0.8]}>
        <sphereGeometry args={[0.16, 16, 10]} />
        <Cloth color={cloth} />
      </mesh>
      {outfit === 'mechanic' && (
        <>
          <mesh position={[-0.16, 1.05, 0.02]}>
            <boxGeometry args={[0.035, 0.7, 0.03]} />
            <meshStandardMaterial color={accent} roughness={0.4} />
          </mesh>
          <mesh position={[0, 1.22, 0.09]}>
            <boxGeometry args={[0.012, 0.22, 0.008]} />
            <meshStandardMaterial color="#8d9098" metalness={0.6} roughness={0.3} />
          </mesh>
        </>
      )}
      {outfit === 'suit' && (
        <mesh position={[0.12, 1.16, 0.09]}>
          <boxGeometry args={[0.028, 0.28, 0.012]} />
          <meshStandardMaterial color={accent} />
        </mesh>
      )}
      <mesh position={[0, 1.02, 0.09]}>
        <boxGeometry args={[0.22, 0.02, 0.01]} />
        <meshStandardMaterial color="#2a2c32" />
      </mesh>
      <mesh position={[0, 1.4, 0]}>
        <cylinderGeometry args={[0.045, 0.055, 0.08, 12]} />
        <Skin color={skin} />
      </mesh>
      {outfit === 'diana' && (
        <group position={[0, 1.22, 0.1]}>
          <mesh>
            <torusGeometry args={[0.055, 0.004, 6, 16]} />
            <meshStandardMaterial color="#d4b46a" metalness={0.9} roughness={0.22} />
          </mesh>
          <mesh position={[0, -0.08, 0]}>
            <boxGeometry args={[0.008, 0.05, 0.006]} />
            <meshStandardMaterial color="#d4b46a" metalness={0.9} roughness={0.22} />
          </mesh>
          <mesh position={[0, -0.1, 0]}>
            <boxGeometry args={[0.028, 0.008, 0.006]} />
            <meshStandardMaterial color="#d4b46a" metalness={0.9} roughness={0.22} />
          </mesh>
        </group>
      )}
      <Limb armRef={left} foreRef={leftFore} side={-1} color={armColor} hand={hand} />
      <Limb armRef={right} foreRef={rightFore} side={1} color={armColor} hand={hand} />
      {helmet && (
        <group position={[-0.26, 0.95, 0.08]} rotation={[0.3, 0.5, 0.4]}>
          <Helmet shell={helmet.shell} band={helmet.band} />
        </group>
      )}
      <group ref={head} position={[0, 1.56, 0]}>
        <Head url={face} rim={hair} fit={fit ?? 0.5} />
        <mesh position={[-0.12, 0, 0]}>
          <sphereGeometry args={[0.03, 10, 8]} />
          <Skin color={skin} />
        </mesh>
        <mesh position={[0.12, 0, 0]}>
          <sphereGeometry args={[0.03, 10, 8]} />
          <Skin color={skin} />
        </mesh>
        <HairBack color={hair} longHair={longHair} />
      </group>
      {showTag && tag && (
        <group position={[0, 1.86, 0.02]}>
          <LabelPlane
            lines={tag}
            world={[0.95, 0.28]}
            canvas={[900, 280]}
            width={900}
            height={280}
            style={{ fg: '#f4f1ea', bg: '#14161c', radius: 16 }}
          />
        </group>
      )}
    </group>
  )
}
