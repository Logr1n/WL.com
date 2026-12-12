import * as THREE from 'three'

export type LabelStyle = {
  lines: string[]
  fg: string
  bg: string
  glow?: string
  radius?: number
}

function roundRect(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2)
  g.beginPath()
  g.moveTo(x + radius, y)
  g.arcTo(x + w, y, x + w, y + h, radius)
  g.arcTo(x + w, y + h, x, y + h, radius)
  g.arcTo(x, y + h, x, y, radius)
  g.arcTo(x, y, x + w, y, radius)
  g.closePath()
}

export function makeLabel(width: number, height: number, style: LabelStyle) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const g = canvas.getContext('2d')
  if (!g) throw new Error('canvas')
  g.clearRect(0, 0, width, height)
  if (style.bg !== 'transparent') {
    roundRect(g, 8, 8, width - 16, height - 16, style.radius ?? 36)
    g.fillStyle = style.bg
    g.fill()
  }
  const n = Math.max(1, style.lines.length)
  let size = Math.floor((height * 0.78) / n)
  const maxWidth = width * 0.9
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  for (let guard = 0; guard < 12; guard++) {
    g.font = `700 ${size}px Oswald, sans-serif`
    const widest = Math.max(...style.lines.map((line) => g.measureText(line).width))
    if (widest <= maxWidth) break
    size = Math.floor(size * (maxWidth / widest))
  }
  g.font = `700 ${size}px Oswald, sans-serif`
  g.fillStyle = style.fg
  if (style.glow) {
    g.shadowColor = style.glow
    g.shadowBlur = size * 0.28
  }
  const gap = size * 1.08
  const start = height / 2 - ((n - 1) * gap) / 2
  style.lines.forEach((line, i) => {
    g.fillText(line, width / 2, start + i * gap, maxWidth)
  })
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  tex.needsUpdate = true
  return tex
}
