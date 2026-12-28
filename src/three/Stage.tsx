import { Component, useRef, type ReactNode, type RefObject } from 'react'
import { Canvas, useFrame, type CanvasProps } from '@react-three/fiber'
import { useInView } from 'motion/react'
import { Vector3 } from 'three'

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? (
      <p className="absolute inset-x-6 bottom-28 max-w-sm font-medium">
        The 3D scene needs WebGL, which this browser has turned off. The rest of
        the page works without it.
      </p>
    ) : (
      this.props.children
    )
  }
}

/** A canvas that only renders while it is on screen. */
export function Stage({ children, ...props }: CanvasProps) {
  const ref = useRef<HTMLDivElement>(null)
  const visible = useInView(ref, { margin: '100px' })
  return (
    <div ref={ref} className="absolute inset-0">
      <Boundary>
        <Canvas flat dpr={[1, 1.75]} frameloop={visible ? 'always' : 'never'} {...props}>
          {children}
        </Canvas>
      </Boundary>
    </div>
  )
}

const v = new Vector3()

/** Pins the DOM children of `layer` to 3D points, in order. */
export function Anchors({
  layer,
  at,
}: {
  layer: RefObject<HTMLElement | null>
  at: (index: number, out: Vector3) => void
}) {
  useFrame(({ camera, size }) => {
    const items = layer.current?.children
    if (!items) return
    for (let i = 0; i < items.length; i++) {
      at(i, v)
      v.project(camera)
      const x = ((v.x + 1) / 2) * size.width
      const y = ((1 - v.y) / 2) * size.height
      ;(items[i] as HTMLElement).style.transform = `translate(${x}px, ${y}px)`
    }
  })
  return null
}
