import { useEffect, useRef, useState, type MouseEvent, type PointerEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { GAS, LINES } from '../copy'
import { Drive } from '../stage/Drive'
import { Trail } from '../stage/Trail'

const STEPS = [LINES[1], LINES[2], LINES[3], LINES[4], LINES[5]] as const

type Box = { left: number; top: number; width: number; height: number }

function useBox(node: HTMLElement | null, step: number) {
  const [box, setBox] = useState<Box | null>(null)
  useEffect(() => {
    const place = () => {
      const stage = document.querySelector('.stage')
      if (!node || !stage) {
        setBox(null)
        return
      }
      const word = node.getBoundingClientRect()
      const host = stage.getBoundingClientRect()
      setBox({
        left: word.left - host.left,
        top: word.top - host.top,
        width: word.width,
        height: word.height,
      })
    }
    place()
    window.addEventListener('resize', place)
    return () => window.removeEventListener('resize', place)
  }, [node, step])
  return box
}

export function HomePage() {
  const navigate = useNavigate()
  const [step, setStep] = useState(0)
  const [hole, setHole] = useState<{ x: number; y: number } | null>(null)
  const [trail, setTrail] = useState<{ x: number; y: number }[]>([])
  const portrait = useRef<HTMLDivElement>(null)
  const head = useRef<HTMLElement>(null)
  const start = useRef<HTMLElement>(null)
  const task = useRef<HTMLElement>(null)
  const plaque = useRef<HTMLHeadingElement>(null)
  const arrive = useRef<HTMLElement>(null)
  const gas = useRef<HTMLButtonElement>(null)
  const [nodes, setNodes] = useState(0)

  useEffect(() => {
    setNodes((n) => n + 1)
  }, [step])

  const headBox = useBox(head.current, nodes)
  const startBox = useBox(start.current, nodes)
  const plaqueBox = useBox(plaque.current, nodes)
  const arriveBox = useBox(arrive.current, nodes)
  const gasBox = useBox(gas.current, nodes)

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.target as HTMLElement).closest('button')) return
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        setStep((value) => Math.max(0, value - 1))
      }
      if (event.key === 'ArrowRight' || event.key === ' ') {
        event.preventDefault()
        setStep((value) => Math.min(STEPS.length - 1, value + 1))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  useEffect(() => {
    const id = window.setInterval(() => {
      setTrail((points) => points.slice(-18))
    }, 700)
    return () => window.clearInterval(id)
  }, [])

  const forward = () => setStep((value) => Math.min(STEPS.length - 1, value + 1))

  const onStage = (event: MouseEvent) => {
    if ((event.target as HTMLElement).closest('button')) return
    forward()
  }

  const track = (event: PointerEvent) => {
    const stage = event.currentTarget.getBoundingClientRect()
    const point = { x: event.clientX - stage.left, y: event.clientY - stage.top }
    setTrail((points) => [...points.slice(-22), point])
    const frame = portrait.current?.getBoundingClientRect()
    if (!frame) return
    const inside =
      event.clientX >= frame.left &&
      event.clientX <= frame.right &&
      event.clientY >= frame.top &&
      event.clientY <= frame.bottom
    if (!inside) {
      if (event.type === 'pointerleave') setHole(null)
      return
    }
    setHole({ x: event.clientX - frame.left, y: event.clientY - frame.top })
  }

  const phrase = STEPS[step]
  const closeMask =
    trail.length === 0
      ? 'linear-gradient(transparent, transparent)'
      : trail
          .map((point) => `radial-gradient(circle 110px at ${point.x}px ${point.y}px, var(--ink) 0%, transparent 72%)`)
          .join(', ')

  return (
    <main
      className={`stage step-${step}`}
      data-line={phrase}
      onClick={onStage}
      onPointerMove={track}
      onPointerLeave={() => {
        setHole(null)
        setTrail([])
      }}
      onPointerUp={() => setHole(null)}
    >
      <Contours />
      <Trail />
      {step === 1 && <Drive anchor={task.current} />}

      <p className="script" aria-hidden="true">
        {step === 0 ? 'дршечка' : ''}
      </p>

      <h1 className="ribbon" ref={plaque} aria-live="polite">
        {step === 0 && (
          <>
            ну шо <span ref={head}>голова</span>, с твоей дршечкой
          </>
        )}
        {step === 1 && (
          <>
            <span ref={start}>подготовил</span> спешал фор ю сайтик с <span ref={task}>заданием</span>
          </>
        )}
        {step === 2 && phrase}
        {step === 3 && (
          <>
            если нет, то узнаешь уже когда <span ref={arrive}>приедет</span>
          </>
        )}
        {step === 4 && phrase}
      </h1>

      <div className="portrait" ref={portrait}>
        <img
          className="layer close"
          src="/cut/diana-close.png"
          alt=""
          style={{ maskImage: closeMask, WebkitMaskImage: closeMask }}
        />
        <img className="layer bare" src="/cut/diana-portrait.png" alt="Диана" />
        <img
          className="layer suit"
          src="/cut/diana-suit.png"
          alt=""
          style={
            hole
              ? {
                  maskImage: `radial-gradient(circle 128px at ${hole.x}px ${hole.y}px, transparent 0 42%, var(--ink) 70%)`,
                  WebkitMaskImage: `radial-gradient(circle 128px at ${hole.x}px ${hole.y}px, transparent 0 42%, var(--ink) 70%)`,
                }
              : undefined
          }
        />
        <span className="eyeline" />
      </div>

      {step === 0 && headBox && (
        <img
          className="float max"
          src="/cut/max.png"
          alt="Max Verstappen"
          style={{ left: headBox.left + headBox.width * 0.62, top: headBox.top - headBox.height * 0.15, height: headBox.height * 1.35 }}
        />
      )}
      {step === 0 && <img className="aside hat" src="/cut/diana-hat.png" alt="" />}

      {step === 1 && startBox && (
        <img
          className="float leclerc"
          src="/cut/leclerc.png"
          alt="Charles Leclerc"
          style={{ left: startBox.left - startBox.height * 0.9, top: startBox.top - startBox.height * 0.7, height: startBox.height * 2.4 }}
        />
      )}

      {step === 2 && plaqueBox && (
        <>
          <img
            className="float alonso"
            src="/cut/alonso.png"
            alt="Fernando Alonso"
            style={{ left: plaqueBox.left + plaqueBox.width - plaqueBox.height * 0.35, top: plaqueBox.top - plaqueBox.height * 0.15, height: plaqueBox.height * 1.35 }}
          />
          <img
            className="float ferrari"
            src="/cut/ferrari-16.png"
            alt="Ferrari SF-25, номер 16"
            style={{ left: plaqueBox.left + plaqueBox.width * 0.38, top: plaqueBox.top + plaqueBox.height * 0.72, width: plaqueBox.width * 0.55 }}
          />
        </>
      )}
      {step === 2 && <img className="aside dress" src="/cut/diana-dress.png" alt="" />}

      {step === 3 && arriveBox && (
        <>
          <img
            className="float merc"
            src="/cut/mercedes.png"
            alt="Mercedes"
            style={{ left: arriveBox.left - arriveBox.width * 0.15, top: arriveBox.top + arriveBox.height * 0.55, width: arriveBox.width * 1.5 }}
          />
          <img
            className="float kimi"
            src="/cut/antonelli.png"
            alt="Kimi Antonelli"
            style={{ left: arriveBox.left + arriveBox.width * 0.72, top: arriveBox.top - arriveBox.height * 1.1, height: arriveBox.height * 2.5 }}
          />
        </>
      )}
      {step === 3 && <img className="aside night" src="/cut/diana-night.png" alt="" />}

      {step === 4 && (
        <button
          ref={gas}
          className="gas"
          type="button"
          onClick={(event) => {
            event.stopPropagation()
            navigate('/test')
          }}
        >
          {GAS}
        </button>
      )}
      {step === 4 && gasBox && (
        <>
          <img
            className="float bull"
            src="/cut/redbull.png"
            alt="Red Bull"
            style={{ left: gasBox.left + gasBox.width * 0.7, top: gasBox.top + gasBox.height * 0.38, width: gasBox.width * 1.15 }}
          />
          <img className="float edge max-edge" src="/cut/max.png" alt="" style={{ left: gasBox.left - gasBox.width * 0.42, top: gasBox.top - gasBox.height * 0.15, height: gasBox.height * 0.9 }} />
          <img className="float edge kimi-edge" src="/cut/antonelli.png" alt="" style={{ left: gasBox.left + gasBox.width * 0.92, top: gasBox.top - gasBox.height * 0.35, height: gasBox.height * 0.85 }} />
          <img className="float edge lec-edge" src="/cut/leclerc.png" alt="" style={{ left: gasBox.left + gasBox.width * 0.05, top: gasBox.top + gasBox.height * 0.72, height: gasBox.height * 0.7 }} />
          <img className="float edge alo-edge" src="/cut/alonso.png" alt="" style={{ left: gasBox.left + gasBox.width * 0.48, top: gasBox.top + gasBox.height * 0.78, height: gasBox.height * 0.62 }} />
        </>
      )}

      <p className="hint">клик, пробел или стрелка</p>
      <div className="meter" aria-hidden="true">
        <span style={{ transform: `scaleX(${(step + 1) / STEPS.length})` }} />
      </div>
    </main>
  )
}

function Contours() {
  return (
    <svg className="contours" viewBox="0 0 1440 900" aria-hidden="true">
      <path d="M-20 120 C 180 40, 320 220, 520 140 S 860 20, 1100 160 1460 80 1500 140" />
      <path d="M-40 280 C 160 200, 380 420, 640 300 S 980 180, 1200 340 1500 260 1520 300" />
      <path d="M80 520 C 260 440, 420 640, 700 540 S 1040 420, 1280 600 1500 500 1520 560" />
      <path d="M-20 760 C 200 680, 460 860, 720 740 S 1080 640, 1320 800 1500 720 1520 760" />
    </svg>
  )
}
