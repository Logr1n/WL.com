import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { EffectComposer, Bloom, Vignette, Noise, ChromaticAberration, Glitch } from '@react-three/postprocessing'
import { Text } from '@react-three/drei'
import oswald from '@fontsource/oswald/files/oswald-cyrillic-700-normal.woff?url'
import { GlitchMode } from 'postprocessing'
import { useNavigate } from 'react-router-dom'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { RectAreaLightUniformsLib } from 'three/examples/jsm/lights/RectAreaLightUniformsLib.js'
import { Garage } from './Garage'
import { F1Car } from './F1Car'
import { Figurine, type Pose } from './Figurine'
import { ASTON, FERRARI, MERCEDES, RED_BULL } from './liveries'
import { BOARD_LINES, GAS } from '../copy'
import { PitRays } from './PitShaders'

function LocalEnv() {
  const { gl, scene } = useThree()
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    RectAreaLightUniformsLib.init()
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
    scene.environment = env
    return () => {
      env.dispose()
      pmrem.dispose()
    }
  }, [gl, scene])
  return null
}

function Rig({ beat, mobile }: { beat: number; mobile: boolean }) {
  const look = useRef(new THREE.Vector3(0, 1.12, -0.4))
  const fly = useRef(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      fly.current = THREE.MathUtils.clamp(fly.current + event.deltaY * 0.0016, -0.25, 0.9)
    }
    window.addEventListener('wheel', onWheel, { passive: false })
    return () => window.removeEventListener('wheel', onWheel)
  }, [])
  useFrame((state, dt) => {
    const cam = state.camera as THREE.PerspectiveCamera
    const dest = new THREE.Vector3(mobile ? 0 : 0.05, mobile ? 1.85 : 1.28, mobile ? 8.2 : 6.15)
    if (beat === 1) dest.set(mobile ? -0.2 : -0.15, mobile ? 1.75 : 1.28, mobile ? 7.4 : 6.35)
    if (beat === 2) dest.set(0, mobile ? 1.65 : 1.16, mobile ? 6.6 : 4.7)
    if (beat >= 3 && beat < 5) dest.set(mobile ? 0.15 : 0.08, mobile ? 1.6 : 1.22, mobile ? 6.2 : 4.85)
    if (beat === 5) dest.set(0, mobile ? 1.85 : 1.48, mobile ? 7.2 : 5.55)
    dest.z -= fly.current * (mobile ? 1.6 : 2.1)
    dest.y -= fly.current * 0.18
    const k = 1 - Math.exp(-1.8 * dt)
    cam.position.lerp(dest, k)
    const lookAt = new THREE.Vector3(
      beat === 1 ? 0.2 : beat === 2 || beat === 5 ? 0 : beat >= 3 ? 0.45 : dest.x * 0.2,
      beat === 2 ? 0.5 : beat === 5 ? 0.55 : beat === 1 ? 0.82 : beat >= 3 ? 0.7 : 0.75,
      beat === 2 ? -0.1 : beat === 5 ? 2.15 : beat === 1 ? -0.15 : beat >= 3 ? 0.85 : -0.15,
    )
    look.current.lerp(lookAt, k)
    cam.lookAt(look.current)
    const fov = mobile ? (beat === 5 ? 52 : 48) : beat === 5 ? 44 : beat === 2 ? 34 : 38
    if (Math.abs(cam.fov - fov) > 0.05) {
      cam.fov += (fov - cam.fov) * k
      cam.updateProjectionMatrix()
    }
  })
  return null
}

function Mood({ beat, lit }: { beat: number; lit: number }) {
  const { scene } = useThree()
  useFrame(() => {
    const fog = scene.fog as THREE.Fog | null
    if (!fog) return
    const deep = beat >= 3 && beat < 5
    fog.color.set(deep ? '#0b1422' : '#07080d')
    fog.near = deep ? 5.5 : 8
    fog.far = deep ? 15 : 24
  })
  const deep = beat >= 3 && beat < 5
  return (
    <>
      <rectAreaLight
        position={[-3.55, 1.4, 0.1]}
        rotation={[0, Math.PI / 2, 0]}
        width={6}
        height={0.2}
        intensity={(lit / 8) * (deep ? 8 : 24)}
        color="#ff2436"
      />
      <rectAreaLight
        position={[3.55, 1.45, -0.6]}
        rotation={[0, -Math.PI / 2, 0]}
        width={6}
        height={0.2}
        intensity={(lit / 8) * 18}
        color="#ff2436"
      />
      <spotLight
        position={[-0.6, 3.55, -1.6]}
        angle={0.4}
        penumbra={0.75}
        intensity={lit > 4 ? (deep ? 46 : 6) : 0}
        color="#c5dcff"
      />
    </>
  )
}

function EnvLevel({ lit }: { lit: number }) {
  const { scene } = useThree()
  scene.environmentIntensity = 0.03 + (lit / 8) * 1.05
  return null
}

function Hero({ beat }: { beat: number }) {
  const ref = useRef<THREE.Group>(null)
  const pos = useRef(new THREE.Vector3(-0.15, 0, -1.45))
  const target = useRef(new THREE.Vector3())
  useFrame((_, dt) => {
    const x = beat < 2 ? 0.65 : beat === 2 ? 0.15 : -2.7
    const z = beat < 2 ? -1.15 : beat === 2 ? 0.05 : -4.2
    target.current.set(x, 0, z)
    pos.current.lerp(target.current, 1 - Math.exp(-(beat === 2 ? 1.05 : 2.4) * dt))
    if (ref.current) {
      ref.current.position.copy(pos.current)
      const yaw = beat < 2 ? 0.7 : beat === 2 ? 0.2 : -0.35
      ref.current.rotation.y += (yaw - ref.current.rotation.y) * (1 - Math.exp(-2.4 * dt))
    }
  })
  return (
    <group ref={ref}>
      <F1Car livery={RED_BULL} scale={beat === 2 ? 1.62 : 1.5} panel={beat === 2} />
    </group>
  )
}

function Gas({ beat }: { beat: number }) {
  const navigate = useNavigate()
  const ref = useRef<THREE.Group>(null)
  const shown = beat >= 5
  useFrame(({ clock }) => {
    if (!ref.current) return
    const s = shown ? 1 + Math.sin(clock.elapsedTime * 3) * 0.03 : 0.001
    ref.current.scale.setScalar(s)
    ref.current.visible = shown
  })
  return (
    <group
      ref={ref}
      position={[0, 0, 3.2]}
      onClick={(e) => {
        e.stopPropagation()
        if (beat >= 5) navigate('/test')
      }}
    >
      <mesh position={[0, 0.14, 0]} castShadow>
        <cylinderGeometry args={[1.12, 1.2, 0.28, 48]} />
        <meshStandardMaterial color="#24282e" metalness={0.82} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.34, 0]} castShadow>
        <cylinderGeometry args={[0.92, 0.92, 0.18, 56]} />
        <meshStandardMaterial color="#d10e16" emissive="#ff1828" emissiveIntensity={0.18} roughness={0.55} metalness={0.04} />
      </mesh>
      <mesh position={[0, 0.44, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.86, 0.94, 56]} />
        <meshBasicMaterial color="#ff3044" toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <Text
        position={[0, 0.46, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
        font={oswald}
        fontSize={0.3}
        color="#fff6ea"
        anchorX="center"
        anchorY="middle"
      >
        {GAS}
      </Text>
    </group>
  )
}

function Board({ beat }: { beat: number }) {
  const ref = useRef<THREE.Group>(null)
  const y = useRef(0.4)
  useFrame((_, dt) => {
    const goal = beat >= 1 ? 1.02 : 0.2
    y.current += (goal - y.current) * (1 - Math.exp(-5 * dt))
    if (ref.current) ref.current.position.y = y.current
  })
  return (
    <group ref={ref} position={[-1.05, 0.35, 1.72]} rotation={[-0.08, 0.35, 0]} visible={beat === 1}>
      <mesh>
        <boxGeometry args={[1.32, 0.76, 0.04]} />
        <meshStandardMaterial color="#12141a" roughness={0.55} metalness={0.2} />
      </mesh>
      <Text position={[0, 0.12, 0.04]} font={oswald} fontSize={0.15} color="#f7f4ee" anchorX="center" anchorY="middle" maxWidth={1.15}>
        {BOARD_LINES[0]}
      </Text>
      <Text position={[0, -0.12, 0.04]} font={oswald} fontSize={0.15} color="#f7f4ee" anchorX="center" anchorY="middle" maxWidth={1.15}>
        {BOARD_LINES[1]}
      </Text>
    </group>
  )
}

function Effects({ beat }: { beat: number }) {
  const [hot, setHot] = useState(false)
  useEffect(() => {
    setHot(true)
    const id = window.setTimeout(() => setHot(false), 360)
    return () => window.clearTimeout(id)
  }, [beat])
  const offset = hot ? new THREE.Vector2(0.0035, 0.0035) : new THREE.Vector2(0.0004, 0.0004)
  return (
    <EffectComposer multisampling={0}>
      <Bloom intensity={0.32} luminanceThreshold={1.45} mipmapBlur />
      <ChromaticAberration offset={offset} />
      <Glitch
        active={hot}
        mode={GlitchMode.CONSTANT_MILD}
        strength={new THREE.Vector2(0.08, 0.18)}
        duration={new THREE.Vector2(0.12, 0.2)}
        delay={new THREE.Vector2(0, 0)}
        ratio={0.8}
      />
      <Noise opacity={0.035} />
      <Vignette eskil={false} offset={0.18} darkness={0.78} />
    </EffectComposer>
  )
}

function artemPose(beat: number): Pose {
  if (beat === 1) return 'board'
  if (beat === 5) return 'point'
  if (beat === 4) return 'glance'
  return 'idle'
}
function dianaPose(beat: number): Pose {
  if (beat === 1) return 'look'
  if (beat === 5) return 'point-left'
  if (beat === 4) return 'glance'
  return 'idle'
}

function Cast({ beat }: { beat: number }) {
  const diana = useRef<THREE.Group>(null)
  const dianaPos = useRef(new THREE.Vector3(2.25, 0, 1.35))
  const dianaTarget = useRef(new THREE.Vector3())
  useFrame((_, dt) => {
    const aside = beat === 2
    const gift = beat >= 3 && beat < 5
    dianaTarget.current.set(beat === 5 ? 1.05 : gift ? 1.45 : aside ? 2.15 : 1.35, 0, beat === 5 ? 2.05 : gift ? 1.72 : 1.55)
    dianaPos.current.lerp(dianaTarget.current, 1 - Math.exp(-2.2 * dt))
    diana.current?.position.copy(dianaPos.current)
    if (diana.current) {
      const face = beat === 1 ? 0.2 : beat === 5 ? -0.45 : beat >= 3 ? -0.7 : -0.15
      diana.current.rotation.y += (face - diana.current.rotation.y) * (1 - Math.exp(-3 * dt))
    }
  })
  const tags = beat >= 1
  return (
    <group>
      <group position={[beat === 4 ? -1.45 : -1.15, 0, beat === 5 ? 2.02 : beat === 4 ? 1.9 : beat === 2 ? 1.85 : 1.45]} rotation={[0, beat === 5 ? 0.42 : beat === 4 ? 0.7 : beat === 1 ? 0.35 : 0.2, 0]}>
        <Figurine
          face="/faces/artem.png"
          skin="#e0a888"
          hair="#3a2c24"
          outfit="mechanic"
          accent="#d0121f"
          pose={artemPose(beat)}
          phase={0.2}
          fit={0.4}
        />
      </group>
      <group ref={diana}>
        <Figurine
          face="/faces/diana.png"
          skin="#f3c7b0"
          hair="#6a4330"
          longHair
          outfit="diana"
          pose={dianaPose(beat)}
          phase={1.1}
          fit={0.4}
        />
      </group>
      <group position={[beat === 5 ? -0.15 : beat === 4 ? -0.85 : beat === 2 ? 2.2 : 0.15, 0, beat === 5 ? 0.85 : beat === 4 ? 1.15 : beat === 2 ? 1.9 : 1.2]} rotation={[0, beat === 4 ? 0.55 : beat === 5 ? 0.1 : -0.1, 0]}>
        <Figurine
          face="/faces/max.png"
          skin="#e7c2a4"
          hair="#b08968"
          outfit="suit"
          suit="#1e3a8a"
          accent="#e10600"
          pose={beat === 4 ? 'shrug' : beat === 5 ? 'glance' : 'idle'}
          phase={0.4}
          tag={['Макс Ферстаппен', '3']}
          showTag={tags}
          helmet={{ shell: '#c8102e', band: '#f4f4f4' }}
          fit={0.4}
        />
      </group>
      <group position={[-2.35, 0, -3.7]} rotation={[0, 0.5, 0]}>
        <Figurine
          face="/faces/alonso.png"
          skin="#d7a888"
          hair="#2c261f"
          outfit="suit"
          suit="#0c6e48"
          accent="#d6ef3a"
          pose={beat === 4 ? 'glance' : 'idle'}
          phase={2}
          tag={['Фернандо Алонсо', '14']}
          showTag={tags}
          helmet={{ shell: '#f0c014', band: '#1d4e89' }}
          fit={0.4}
        />
      </group>
      <group position={[0.15, 0, -4.15]} rotation={[0, 0.15, 0]}>
        <Figurine
          face="/faces/kimi.png"
          skin="#f0c8b0"
          hair="#6b4a30"
          outfit="suit"
          suit="#141414"
          accent="#2ec4b6"
          pose={beat === 4 ? 'glance' : 'idle'}
          phase={2.4}
          tag={['Кими Антонелли', '12']}
          showTag={tags}
          helmet={{ shell: '#f7f7f7', band: '#e10600' }}
          fit={0.4}
        />
      </group>
      <group position={[2.45, 0, -3.55]} rotation={[0, -0.45, 0]}>
        <Figurine
          face="/faces/leclerc.png"
          skin="#e8b896"
          hair="#4a3428"
          outfit="suit"
          suit="#d40000"
          accent="#f4f4f4"
          pose={beat === 4 ? 'glance' : 'idle'}
          phase={1.7}
          tag={['Шарль Леклер', '16']}
          showTag={tags}
          helmet={{ shell: '#e10600', band: '#f4f4f4' }}
          fit={0.4}
        />
      </group>
    </group>
  )
}

function Scene({
  beat,
  mobile,
  lit,
  setBeat,
}: {
  beat: number
  mobile: boolean
  lit: number
  setBeat: (next: number) => void
}) {
  return (
    <>
      <color attach="background" args={['#07080d']} />
      <fog attach="fog" args={['#07080d', 9, 26]} />
      <Mood beat={beat} lit={lit} />
      <LocalEnv />
      <EnvLevel lit={lit} />
      <ambientLight intensity={0.01 + Math.min(lit, 8) * 0.035} />
      <hemisphereLight args={['#1a2030', '#0a0a0c', 0.04 + (lit / 8) * 0.25]} />
      <rectAreaLight
        position={[0, 3.05, -0.3]}
        rotation={[-Math.PI / 2, 0, 0]}
        width={2.2}
        height={0.95}
        intensity={(lit / 8) * 55}
        color="#fff6ea"
      />
      <rectAreaLight
        position={[-1.9, 3.05, -1.6]}
        rotation={[-Math.PI / 2, 0, 0]}
        width={1.4}
        height={0.7}
        intensity={(lit / 8) * 32}
        color="#fff6ea"
      />
      <spotLight
        position={[0.2, 3.3, 0.2]}
        angle={0.7}
        penumbra={0.85}
        intensity={lit > 4 ? 3 : 0}
        color="#fff4e4"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <spotLight position={[0, 2.4, -7.2]} angle={0.55} penumbra={1} intensity={lit > 5 ? 18 : 0} color="#9eb4d4" />
      <pointLight position={[-3.6, 1.8, 0.2]} color="#ff2440" intensity={lit > 0 ? 12 : 0} distance={8} />
      <pointLight position={[3.6, 1.8, -0.5]} color="#ff2440" intensity={lit > 2 ? 10 : 0} distance={8} />
      <Rig beat={beat} mobile={mobile} />
      <rectAreaLight
        position={[0.1, 2.85, 0.4]}
        rotation={[-Math.PI / 2, 0, 0]}
        width={5}
        height={4}
        intensity={(lit / 8) * 7}
        color="#f4f1ea"
      />
      <Garage lit={lit} beat={beat} />
      <Suspense fallback={null}>
        <Cast beat={beat} />
        <Hero beat={beat} />
        <Board beat={beat} />
        <Gas beat={beat} />
        <group position={[-1.5, 0, -5.6]} rotation={[0, 0.35, 0]} scale={0.7}>
          <F1Car livery={ASTON} />
        </group>
        <group position={[0.7, 0, -5.9]} rotation={[0, 0.1, 0]} scale={0.7}>
          <F1Car livery={MERCEDES} />
        </group>
        <group position={[2.85, 0, -5.5]} rotation={[0, -0.4, 0]} scale={0.7}>
          <F1Car livery={FERRARI} />
        </group>
      </Suspense>
      <mesh
        position={[0, 1.3, -4]}
        onClick={(event) => {
          event.stopPropagation()
          if (beat < 5) setBeat(beat + 1)
        }}
      >
        <planeGeometry args={[48, 24]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <Effects beat={beat} />
    </>
  )
}

export function PitScene({
  beat,
  setBeat,
  mobile,
}: {
  beat: number
  setBeat: (next: number) => void
  mobile: boolean
}) {
  const [lit, setLit] = useState(0)
  useEffect(() => {
    if (beat > 0) {
      setLit(8)
      return
    }
    setLit(0)
    const ids: number[] = []
    for (let i = 0; i < 8; i++) ids.push(window.setTimeout(() => setLit(i + 1), 1000 + i * 420))
    return () => ids.forEach((id) => window.clearTimeout(id))
  }, [beat])

  return (
    <>
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={{ position: [0.05, 1.18, 5.4], fov: mobile ? 48 : 36 }}
      gl={{ antialias: true, alpha: false, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping }}
      onPointerMissed={() => {
        if (beat < 5) setBeat(beat + 1)
      }}
      onCreated={({ gl }) => {
        gl.setClearColor('#07080d')
        gl.toneMappingExposure = 1.2
      }}
    >
      <Scene beat={beat} mobile={mobile} lit={lit} setBeat={setBeat} />
    </Canvas>
    <PitRays lit={lit} />
    </>
  )
}
