import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { BufferAttribute, BufferGeometry, Color, InstancedMesh, Matrix4 } from 'three'
import { Anchors, Stage } from '@/three/Stage'
import { usePalette } from '@/lib/theme'
import { rgb } from '@/lib/viridis'

/** Square layers that narrow towards the answers, as in a small CNN. */
const GRIDS = [6, 5, 4, 3]
const LAYER_X = [-4.4, -2.2, -0.2, 1.6, 3.3]
/** Seconds for one input to cross the network, and until the next one starts. */
const CROSS = 1.9
const CYCLE = 4.6

const hash = (n: number) => {
  const s = Math.sin(n * 91.7 + 3.1) * 43758.5453
  return s - Math.floor(s)
}

const tone = (t: number) => {
  const [r, g, b] = rgb(t)
  return new Color(`rgb(${r},${g},${b})`)
}
const RAMP = Array.from({ length: 33 }, (_, i) => tone(i / 32))
const shade = (t: number) => RAMP[Math.round(Math.min(1, t) * 32)]
const YELLOW = new Color('#fde725')
const FAINT = { light: new Color('#dcd8e4'), dark: new Color('#35353b') }

type Node = { layer: number; x: number; y: number; z: number }

function build(outputs: number) {
  const layers: Node[][] = GRIDS.map((n, layer) =>
    Array.from({ length: n * n }, (_, i) => ({
      layer,
      x: LAYER_X[layer],
      y: (Math.floor(i / n) - (n - 1) / 2) * 0.68,
      z: ((i % n) - (n - 1) / 2) * 0.68,
    })),
  )
  layers.push(
    Array.from({ length: outputs }, (_, i) => ({
      layer: GRIDS.length,
      x: LAYER_X[GRIDS.length],
      y: ((outputs - 1) / 2 - i) * 1.25,
      z: 0,
    })),
  )
  const nodes = layers.flat()
  const starts = layers.map((_, l) => layers.slice(0, l).reduce((sum, layer) => sum + layer.length, 0))
  const links: [number, number][] = []
  layers.slice(0, -1).forEach((layer, l) => {
    layer.forEach((a, i) => {
      // Each node feeds its nearest neighbours; the last layer feeds every answer.
      layers[l + 1]
        .map((b, j) => ({ j, far: Math.hypot(a.y - b.y, a.z - b.z) }))
        .sort((p, q) => p.far - q.far)
        .slice(0, 4)
        .forEach(({ j }) => links.push([starts[l] + i, starts[l + 1] + j]))
    })
  })
  return { nodes, links, first: starts[GRIDS.length] }
}

/** How far the network is turned at rest, and how far the pointer can turn it. */
const TURN = 0.5
const LEAN = 0.3
const PITCH = 0.2
const FOV = 30
const FLOOR = -2.3
const LIGHT = [-3, 9, 6] as const

/** The camera's right, up and backward directions at one angle. */
const axes = (turn: number) => {
  const [s, c, sp, cp] = [Math.sin(turn), Math.cos(turn), Math.sin(PITCH), Math.cos(PITCH)]
  return { right: [c, 0, -s], up: [-sp * s, cp, -sp * c], back: [s * cp, sp, c * cp] }
}
const dot = (a: number[], x: number, y: number, z: number) => a[0] * x + a[1] * y + a[2] * z

/**
 * Keeps every ball, shadow and name inside the canvas at any angle. The distance
 * suits the widest angle, so turning never changes the size of the network.
 */
function framing(nodes: Node[], first: number, width: number, height: number) {
  const focal = height / 2 / Math.tan((FOV * Math.PI) / 360)
  const side = (width / 2 - 14) / focal
  const named = (width / 2 - (width < 640 ? 136 : 156)) / focal
  const tall = (height / 2 - 10) / focal
  const points = nodes.flatMap(({ x, y, z }, i) => {
    const drop = (y - FLOOR) / LIGHT[1]
    const output = i >= first
    return [
      { x, y, z, radius: output ? 0.36 : 0.32, room: output ? named : side },
      { x: x - LIGHT[0] * drop, y: FLOOR, z: z - LIGHT[2] * drop, radius: 0.36, room: side },
    ]
  })
  /** The least distance that fits, and the middle of the picture at a distance. */
  const fit = (turn: number, distance?: number) => {
    const { right, up, back } = axes(turn)
    const seen = points.map((p) => ({
      ...p,
      h: dot(right, p.x, p.y, p.z),
      v: dot(up, p.x, p.y, p.z),
      d: dot(back, p.x, p.y, p.z),
    }))
    const left = Math.min(...seen.map((p) => p.h - p.radius - side * p.d))
    const low = Math.min(...seen.map((p) => p.v - p.radius - tall * p.d))
    const high = Math.max(...seen.map((p) => p.v + p.radius + tall * p.d))
    const least = Math.max(
      (high - low) / (2 * tall),
      ...seen.map((p) => (p.h + p.radius + p.room * p.d - left) / (side + p.room)),
    )
    const at = distance ?? least
    const edge = Math.max(...seen.map((p) => p.h + p.radius + p.room * (p.d - at)))
    return { least, h: (left + side * at + edge) / 2, v: (low + high) / 2 }
  }
  const steps = Array.from({ length: 13 }, (_, i) => TURN - LEAN + (i / 12) * LEAN * 2)
  const distance = Math.max(...steps.map((turn) => fit(turn).least)) * 1.005
  return { distance, centre: (turn: number) => fit(turn, distance) }
}

type Props = {
  outputs: number
  labels: RefObject<HTMLElement | null>
  reduced: boolean
  /** The output that just won, or null while the next input is passing through. */
  onAnswer: (output: number | null) => void
}

function World({ outputs, labels, reduced, onAnswer }: Props) {
  const { gl, camera, size } = useThree()
  const { nodes, links, first } = useMemo(() => build(outputs), [outputs])
  const view = useMemo(() => framing(nodes, first, size.width, size.height), [nodes, first, size])
  const balls = useRef<InstancedMesh>(null)
  const run = useRef({ t: 0, count: 0, answered: false, lean: 0 })
  const tmp = useMemo(() => ({ m: new Matrix4(), c: new Color() }), [])
  const { dark, lift } = usePalette()
  const faint = dark ? FAINT.dark : FAINT.light
  const rest = useMemo(() => LAYER_X.map((_, l) => tone(lift(0.1 + l * 0.15))), [lift])

  const lines = useMemo(() => {
    const g = new BufferGeometry()
    const at = links.flatMap(([a, b]) => [a, b].flatMap((n) => [nodes[n].x, nodes[n].y, nodes[n].z]))
    g.setAttribute('position', new BufferAttribute(new Float32Array(at), 3))
    g.setAttribute('color', new BufferAttribute(new Float32Array(at.length), 3))
    return g
  }, [links, nodes])
  useEffect(() => () => lines.dispose(), [lines])

  // A click sends the next input straight away.
  useEffect(() => {
    const el = gl.domElement
    const next = () => {
      if (run.current.t > CROSS) run.current.t = CYCLE
    }
    el.addEventListener('click', next)
    return () => el.removeEventListener('click', next)
  }, [gl])

  useFrame(({ pointer }, delta) => {
    const dt = Math.min(delta, 0.05)
    const r = run.current
    r.t = reduced ? CROSS + 0.4 : r.t + dt
    if (r.t >= CYCLE) {
      r.t = 0
      r.count++
      r.answered = false
      onAnswer(null)
    }
    const winner = r.count % outputs
    if (!r.answered && r.t > CROSS) {
      r.answered = true
      onAnswer(winner)
    }

    const aim = reduced ? 0 : Math.max(-1, Math.min(1, pointer.x)) * LEAN
    r.lean += (aim - r.lean) * Math.min(1, dt * 4)
    const turn = TURN + r.lean
    const { right, up, back } = axes(turn)
    const { h, v } = view.centre(turn)
    const place = (k: number, along: number) => right[k] * h + up[k] * v + back[k] * along
    camera.position.set(place(0, view.distance), place(1, view.distance), place(2, view.distance))
    camera.lookAt(place(0, 0), place(1, 0), place(2, 0))

    // One front of activity sweeps from the input to the answers.
    const head = LAYER_X[0] - 0.8 + (LAYER_X[4] - LAYER_X[0] + 0.8) * (r.t / CROSS)
    const heat = (x: number) => {
      const behind = head - x
      return behind < 0 ? Math.exp(-(behind ** 2) / 0.12) : Math.exp(-behind / 2.4)
    }
    const inst = balls.current
    if (inst) {
      nodes.forEach((n, i) => {
        const output = i >= first
        const won = output && r.answered && i - first === winner
        const fired = output ? (won ? 1 : 0) : heat(n.x) * hash(i + r.count * 17) ** 1.4
        const s = output ? 0.23 + (won ? 0.12 : 0) : 0.14 + fired * 0.17
        tmp.m.makeScale(s, s, s).setPosition(n.x, n.y, n.z)
        inst.setMatrixAt(i, tmp.m)
        inst.setColorAt(i, won ? YELLOW : shade(lift(0.1 + n.layer * 0.15 + fired * 0.75)))
      })
      inst.instanceMatrix.needsUpdate = true
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true
    }
    const colors = lines.attributes.color as BufferAttribute
    links.forEach(([a, b], i) => {
      const strong = hash(a * 3 + b + r.count * 17) > 0.55 ? 1 : 0.25
      ;[a, b].forEach((n, end) => {
        const { x, layer } = nodes[n]
        tmp.c.copy(faint).lerp(rest[layer], Math.min(1, heat(x) * strong))
        colors.setXYZ(i * 2 + end, tmp.c.r, tmp.c.g, tmp.c.b)
      })
    })
    colors.needsUpdate = true
  })

  return (
    <>
      <ambientLight intensity={1.9} />
      <directionalLight
        position={LIGHT}
        intensity={2}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-8}
        shadow-camera-right={8}
        shadow-camera-top={7}
        shadow-camera-bottom={-7}
      />
      <mesh rotation-x={-Math.PI / 2} position-y={FLOOR} receiveShadow>
        <planeGeometry args={[40, 30]} />
        {/* Black would look like holes on dark paper, so there it is a soft glow. */}
        <shadowMaterial color={dark ? '#26828e' : '#1b0a2a'} opacity={dark ? 0.3 : 0.14} />
      </mesh>
      <lineSegments geometry={lines} frustumCulled={false}>
        <lineBasicMaterial vertexColors />
      </lineSegments>
      <instancedMesh
        key={nodes.length}
        ref={balls}
        args={[undefined, undefined, nodes.length]}
        frustumCulled={false}
        castShadow
      >
        <sphereGeometry args={[1, 24, 16]} />
        <meshLambertMaterial />
      </instancedMesh>
      <Anchors
        layer={labels}
        at={(i, out) => {
          const n = nodes[first + i]
          if (n) out.set(n.x, n.y, n.z)
        }}
      />
    </>
  )
}

export default function NetworkScene(props: Props) {
  return (
    <Stage
      shadows="percentage"
      camera={{ fov: FOV, near: 0.5, far: 80 }}
      style={{ touchAction: 'pan-y' }}
      aria-hidden
    >
      <World {...props} />
    </Stage>
  )
}
