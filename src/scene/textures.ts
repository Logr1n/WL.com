import * as THREE from 'three'

const cache = new Map<string, THREE.CanvasTexture>()

function canvasTex(key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, repeat?: [number, number]) {
  const hit = cache.get(key)
  if (hit) return hit
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const g = canvas.getContext('2d')
  if (!g) throw new Error('canvas')
  draw(g)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  if (repeat) tex.repeat.set(repeat[0], repeat[1])
  cache.set(key, tex)
  return tex
}

export function checkerTex() {
  return canvasTex('checker', 512, 512, (g) => {
    const n = 8
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const dark = (x + y) % 2 === 0
        g.fillStyle = dark ? '#12141a' : '#c5cad2'
        const s = 512 / n
        g.fillRect(x * s, y * s, s, s)
        g.strokeStyle = 'rgba(0,0,0,0.45)'
        g.lineWidth = 3
        g.strokeRect(x * s + 1.5, y * s + 1.5, s - 3, s - 3)
        g.fillStyle = dark ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.05)'
        for (let i = 0; i < 18; i++) {
          g.fillRect(x * s + Math.random() * s, y * s + Math.random() * s, 2, 2)
        }
      }
    }
  }, [2, 2.4])
}

export function carbonTex() {
  return canvasTex('carbon', 128, 128, (g) => {
    g.fillStyle = '#1a1c20'
    g.fillRect(0, 0, 128, 128)
    g.strokeStyle = '#3a3e46'
    g.lineWidth = 2
    for (let i = -8; i < 16; i++) {
      g.beginPath()
      g.moveTo(i * 12, 0)
      g.lineTo(i * 12 + 64, 128)
      g.stroke()
      g.beginPath()
      g.moveTo(i * 12, 128)
      g.lineTo(i * 12 + 64, 0)
      g.stroke()
    }
  }, [3, 1])
}

export function panelTex() {
  return canvasTex('panel', 256, 256, (g) => {
    g.fillStyle = '#14161c'
    g.fillRect(0, 0, 256, 256)
    g.strokeStyle = '#2a2e38'
    g.lineWidth = 2
    for (let y = 0; y < 256; y += 32) {
      g.beginPath()
      g.moveTo(0, y)
      g.lineTo(256, y)
      g.stroke()
    }
    g.strokeStyle = '#0c0d11'
    for (let x = 40; x < 256; x += 86) {
      g.beginPath()
      g.moveTo(x, 0)
      g.lineTo(x, 256)
      g.stroke()
    }
  }, [2, 2])
}

export function telemetryTex() {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 256
  const g = canvas.getContext('2d')
  if (!g) throw new Error('canvas')
  const colors = ['#3ec6ff', '#f4f7fb', '#ff3355', '#e6c200', '#8dffc1']
  const paint = (shift: number) => {
    g.fillStyle = '#071018'
    g.fillRect(0, 0, 512, 256)
    for (let row = 0; row < 10; row++) {
      for (let col = 0; col < 16; col++) {
        g.globalAlpha = 0.4 + ((col + shift + row) % 4) * 0.14
        g.fillStyle = colors[(row + col + shift) % colors.length]
        const w = 10 + ((col * 13 + row * 7 + shift * 3) % 14)
        g.fillRect(10 + col * 31, 10 + row * 24, w, 12)
      }
    }
    g.globalAlpha = 1
  }
  paint(0)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return { tex, paint }
}

export function asphaltTex() {
  return canvasTex('asphalt', 256, 256, (g) => {
    g.fillStyle = '#2c2e33'
    g.fillRect(0, 0, 256, 256)
    for (let i = 0; i < 500; i++) {
      g.fillStyle = Math.random() > 0.5 ? '#24262b' : '#3a3d44'
      g.fillRect(Math.random() * 256, Math.random() * 256, 2, 2)
    }
  }, [3, 6])
}

export function rubberTex() {
  return canvasTex('rubber', 128, 64, (g) => {
    g.fillStyle = '#161616'
    g.fillRect(0, 0, 128, 64)
    g.fillStyle = '#0c0c0c'
    for (let x = 0; x < 128; x += 8) g.fillRect(x, 8, 3, 48)
  }, [6, 1])
}
