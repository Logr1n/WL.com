import { CAR_LINES } from '../copy'
import type { Livery } from './liveries'
import { LabelPlane } from './LabelPlane'

function Paint({ color, rough = 0.28, metal = 0.5 }: { color: string; rough?: number; metal?: number }) {
  return <meshPhysicalMaterial color={color} roughness={rough} metalness={metal} clearcoat={0.65} clearcoatRoughness={0.24} />
}

function Wheel({ x, z, radius }: { x: number; z: number; radius: number }) {
  return (
    <group position={[x, radius, z]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[radius, radius, 0.2, 24]} />
        <meshStandardMaterial color="#141414" roughness={0.8} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[radius * 0.5, radius * 0.5, 0.22, 16]} />
        <meshStandardMaterial color="#2a2a2a" metalness={0.75} roughness={0.28} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius * 0.96, 0.018, 8, 24]} />
        <meshStandardMaterial color="#e6c200" />
      </mesh>
    </group>
  )
}

/** Нос смотрит в +X, борт к камере (+Z). Длина ~2.9, чтобы весь силуэт влезал в кадр. */
export function F1Car({ livery, scale = 1, panel = false }: { livery: Livery; scale?: number; panel?: boolean }) {
  return (
    <group scale={scale}>
      <mesh position={[0.05, 0.36, 0]} castShadow>
        <boxGeometry args={[1.85, 0.16, 0.48]} />
        <Paint color={livery.body} />
      </mesh>
      <mesh position={[0.02, 0.5, 0.28]} castShadow>
        <boxGeometry args={[0.95, 0.32, 0.22]} />
        <Paint color={livery.body} />
      </mesh>
      <mesh position={[0.02, 0.5, -0.28]} castShadow>
        <boxGeometry args={[0.95, 0.32, 0.22]} />
        <Paint color={livery.body} />
      </mesh>
      <mesh position={[1.15, 0.38, 0]} rotation={[0, 0, -Math.PI / 2]} castShadow>
        <coneGeometry args={[0.11, 0.62, 10]} />
        <Paint color={livery.nose} rough={0.2} />
      </mesh>
      <mesh position={[1.48, 0.24, 0]}>
        <boxGeometry args={[0.06, 0.035, 1.35]} />
        <Paint color={livery.wing} />
      </mesh>
      <mesh position={[1.4, 0.3, 0]}>
        <boxGeometry args={[0.16, 0.025, 0.85]} />
        <Paint color={livery.wing} />
      </mesh>
      {[-0.64, 0.64].map((z) => (
        <mesh key={`fe${z}`} position={[1.46, 0.32, z]}>
          <boxGeometry args={[0.2, 0.2, 0.03]} />
          <Paint color={livery.wing} />
        </mesh>
      ))}
      <mesh position={[-0.28, 0.58, 0]} castShadow>
        <boxGeometry args={[0.55, 0.2, 0.3]} />
        <Paint color={livery.cover} rough={0.18} />
      </mesh>
      <mesh position={[0.05, 0.72, 0]}>
        <boxGeometry args={[0.07, 0.08, 0.07]} />
        <meshStandardMaterial color={livery.tcam} emissive={livery.tcam} emissiveIntensity={0.8} />
      </mesh>
      <mesh position={[0.28, 0.52, 0]}>
        <boxGeometry args={[0.32, 0.06, 0.24]} />
        <meshStandardMaterial color="#07080c" roughness={0.9} />
      </mesh>
      <mesh position={[0.22, 0.58, 0]}>
        <torusGeometry args={[0.2, 0.014, 8, 16, Math.PI]} />
        <meshStandardMaterial color="#222" metalness={0.8} roughness={0.25} />
      </mesh>
      <mesh position={[-1.28, 1.02, 0]}>
        <boxGeometry args={[0.08, 0.05, 1.05]} />
        <Paint color={livery.wing} />
      </mesh>
      <mesh position={[-1.28, 0.58, 0]}>
        <boxGeometry args={[0.05, 0.03, 0.55]} />
        <Paint color={livery.body} />
      </mesh>
      {[-0.46, 0.46].map((z) => (
        <mesh key={`re${z}`} position={[-1.28, 0.72, z]}>
          <boxGeometry args={[0.36, 0.72, 0.04]} />
          <Paint color={livery.wing} />
        </mesh>
      ))}
      <mesh position={[0.02, 0.36, 0.4]}>
        <boxGeometry args={[0.9, 0.03, 0.025]} />
        <meshStandardMaterial color={livery.accent} emissive={livery.accent} emissiveIntensity={0.4} />
      </mesh>
      {livery.mark === 'silver' &&
        [-0.12, 0.02, 0.16].map((x) => (
          <mesh key={x} position={[x, 0.52, 0.4]}>
            <boxGeometry args={[0.045, 0.18, 0.02]} />
            <meshStandardMaterial color="#f2f2f2" metalness={0.65} roughness={0.25} />
          </mesh>
        ))}
      {livery.mark === 'red' && (
        <mesh position={[0.15, 0.55, 0.4]}>
          <boxGeometry args={[0.55, 0.045, 0.02]} />
          <meshStandardMaterial color="#e10600" />
        </mesh>
      )}
      {livery.mark === 'white' && (
        <mesh position={[-0.2, 0.55, 0.4]}>
          <boxGeometry args={[0.22, 0.12, 0.02]} />
          <meshStandardMaterial color="#f4f4f4" />
        </mesh>
      )}
      <group position={[1.05, 0.48, 0.4]}>
        <LabelPlane
          lines={[livery.number]}
          world={[0.22, 0.18]}
          canvas={[256, 200]}
          width={256}
          height={200}
          style={{ fg: '#ffffff', bg: 'transparent' }}
        />
      </group>
      <Wheel x={0.98} z={0.42} radius={0.24} />
      <Wheel x={0.98} z={-0.42} radius={0.24} />
      <Wheel x={-0.72} z={0.46} radius={0.3} />
      <Wheel x={-0.72} z={-0.46} radius={0.3} />
      {panel && (
        <group position={[0.05, 0.98, 0.52]}>
          <mesh position={[0, 0, -0.05]}>
            <boxGeometry args={[1.72, 0.72, 0.04]} />
            <meshStandardMaterial color="#2a2112" emissive="#ffb703" emissiveIntensity={0.45} toneMapped={false} />
          </mesh>
          <group position={[0, 0, 0.02]}>
            <LabelPlane
              lines={CAR_LINES}
              world={[1.62, 0.64]}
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
