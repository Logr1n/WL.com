import { Component, type ReactNode } from 'react'
import { Shader, CursorTrail } from 'shaders/react'

class Quiet extends Component<{ children: ReactNode }, { on: boolean }> {
  state = { on: true }
  static getDerivedStateFromError() {
    return { on: false }
  }
  render() {
    return this.state.on ? this.props.children : null
  }
}

function paint(name: string) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim()
}

export function Trail() {
  const accent = paint('--accent')
  const olive = paint('--olive')
  return (
    <Quiet>
      <Shader className="trail">
        <CursorTrail colorA={accent} colorB={olive} radius={0.7} length={0.9} softness={0.65} shrink={0.8} opacity={0.55} />
      </Shader>
    </Quiet>
  )
}
