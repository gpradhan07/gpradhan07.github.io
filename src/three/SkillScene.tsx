import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import {
  CanvasTexture,
  Color,
  Euler,
  ExtrudeGeometry,
  Group,
  MathUtils,
  type MeshBasicMaterial,
  Quaternion,
  Shape,
  ShapeGeometry,
  SRGBColorSpace,
  Vector3,
} from 'three'
import { Anchors, Stage } from '@/three/Stage'
import { SKILLS } from '@/constants/profile'
import { usePalette } from '@/lib/theme'
import { rgb } from '@/lib/viridis'

/** The size of an open card. In the stack every layer is smaller. */
const W = 4.3
const H = 3.05
const THICK = 0.14
const REST = 0.62
/** The space between layers, for a stack of this height at most. */
const gapFor = (height: number) => Math.min(0.6, height / (SKILLS.length - 1))
const FOV = 22
/** How far the stack is tipped towards the viewer, and turned. */
const TIP = 0.5
const SPIN = -0.62
/** The open card turns inwards, towards the stack. */
const LEAN = -0.36
/** Seconds each layer stays open until the visitor picks one. */
const STAY = 5

const TONES = SKILLS.map((_, i) => rgb(0.14 + (i / (SKILLS.length - 1)) * 0.8))

/** Dark text on the bright layers, light text on the deep ones. */
const textOn = ([r, g, b]: number[]) => (r * 0.3 + g * 0.59 + b * 0.11 > 112 ? '#12061d' : '#ffffff')

function rounded(w: number, h: number, r: number) {
  const [x, y] = [w / 2, h / 2]
  return new Shape()
    .moveTo(-x + r, -y)
    .lineTo(x - r, -y)
    .quadraticCurveTo(x, -y, x, -y + r)
    .lineTo(x, y - r)
    .quadraticCurveTo(x, y, x - r, y)
    .lineTo(-x + r, y)
    .quadraticCurveTo(-x, y, -x, y - r)
    .lineTo(-x, -y + r)
    .quadraticCurveTo(-x, -y, -x + r, -y)
}

/** The group and its skills, written on the face of a layer. */
function write(texture: CanvasTexture, index: number) {
  const canvas = texture.image as HTMLCanvasElement
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const { group, items } = SKILLS[index]
  const unit = canvas.width / W
  ctx.setTransform(unit, 0, 0, unit, 0, 0)
  ctx.clearRect(0, 0, W, H)
  ctx.fillStyle = textOn(TONES[index])
  ctx.textBaseline = 'alphabetic'
  ctx.font = `700 0.38px 'Archivo Variable', Geist, sans-serif`
  ctx.fillText(group, 0.26, 0.58)
  // The underline is as long as the heading.
  ctx.beginPath()
  ctx.roundRect(0.26, 0.73, ctx.measureText(group).width, 0.04, 0.02)
  ctx.fill()
  ctx.font = '550 0.215px Geist, sans-serif'
  const rows = Math.ceil(items.length / 2)
  // The second column moves over when the first holds a long name.
  const widest = Math.max(...items.slice(0, rows).map((name) => ctx.measureText(name).width))
  const second = Math.max(2.14, 0.26 + 0.18 + widest + 0.2)
  items.forEach((name, i) => {
    const x = i >= rows ? second : 0.26
    const y = 1.26 + (i % rows) * 0.48
    ctx.beginPath()
    ctx.arc(x + 0.045, y - 0.075, 0.04, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillText(name, x + 0.18, y)
  })
  texture.needsUpdate = true
}

type Props = {
  active: number
  onSelect: (group: number) => void
  /** Called when it is time to open the next layer; leave out to stay put. */
  onNext?: () => void
  labels: RefObject<HTMLElement | null>
  reduced: boolean
}

function World({ active, onSelect, onNext, labels, reduced }: Props) {
  const { gl, size, camera } = useThree()
  const { dark } = usePalette()
  const layers = useRef<(Group | null)[]>([])
  const open = useRef(SKILLS.map((_, i) => (reduced && i === active ? 1 : 0)))
  const run = useRef({ time: 0, stay: 0, hover: -1, x: 0, y: 0 })

  // Side by side on wide screens; the open card sits below the stack on tall ones.
  const view = useMemo(() => {
    const wide = size.width / size.height > 1.35
    const names = size.width < 640 ? 124 : wide ? 172 : 140
    // The stack is a little smaller on tall screens, which leaves more for the card.
    const rest = wide ? REST : 0.53
    const stack = rest * 5.5
    // Everything from the far left of the stack to the far right of the card.
    const gap = 0.7
    const across = stack + gap + W
    const unit = wide
      ? Math.min(size.height / 5, (size.width - names - 14) / across)
      : Math.min(size.height / 7.2, (size.width - 24) / (W + 0.3), (size.width - names - 20) / stack)
    // On wide screens the stack keeps to the left edge and the card to the right.
    const half = size.width / unit / 2
    const spare = Math.max(0, half * 2 - (names + 14) / unit - across)
    const distance = size.height / unit / (2 * Math.tan((FOV * Math.PI) / 360))
    // The tilted card's right edge comes closer, so it looks further out than it is.
    const near = 0.2 - (Math.sin(LEAN) * W) / 2
    const limit = ((half - 0.12) * (distance - near)) / distance - (Math.cos(LEAN) * W) / 2
    const left = names / unit - half + Math.max(0, spare - 1.2) / 2
    return {
      rest,
      layerGap: gapFor(wide ? 3.64 : 2.6),
      distance,
      stack: wide ? new Vector3(left + stack / 2, 0, 0) : new Vector3(names / unit / 2, 1.9, 0),
      card: wide
        ? new Vector3(Math.min(limit, left + stack + gap + Math.min(spare, 1.2) + W / 2), 0, 0.2)
        : new Vector3(0, -1.8, 0.2),
    }
  }, [size])

  useEffect(() => {
    camera.position.set(0, 0, view.distance)
    camera.lookAt(0, 0, 0)
  }, [camera, view])

  const slab = useMemo(() => {
    const g = new ExtrudeGeometry(rounded(W, H, 0.22), {
      depth: THICK,
      bevelEnabled: true,
      bevelSize: 0.03,
      bevelThickness: 0.03,
      bevelSegments: 3,
      curveSegments: 10,
    })
    return g.translate(0, 0, -THICK / 2)
  }, [])
  const slot = useMemo(() => {
    const shape = rounded(W, H, 0.22)
    shape.holes.push(rounded(W - 0.07, H - 0.07, 0.19))
    return new ShapeGeometry(shape, 10)
  }, [])
  const faces = useMemo(
    () =>
      SKILLS.map(() => {
        const canvas = document.createElement('canvas')
        canvas.width = 1376
        canvas.height = Math.round((1376 * H) / W)
        const texture = new CanvasTexture(canvas)
        texture.colorSpace = SRGBColorSpace
        texture.anisotropy = 8
        return texture
      }),
    [],
  )
  useEffect(() => {
    let live = true
    const all = () => live && faces.forEach(write)
    all()
    // Write again once the site's own fonts are in.
    Promise.all([
      document.fonts.load("700 40px 'Archivo Variable'"),
      document.fonts.load('550 40px Geist'),
    ]).then(all, () => {})
    return () => {
      live = false
    }
  }, [faces])
  useEffect(
    () => () => {
      slab.dispose()
      slot.dispose()
      faces.forEach((f) => f.dispose())
    },
    [slab, slot, faces],
  )

  const lying = useMemo(() => new Quaternion(), [])
  const facing = useMemo(() => new Quaternion(), [])
  const tmp = useMemo(
    () => ({
      e: new Euler(),
      tip: new Quaternion(),
      spin: new Quaternion(),
      flat: new Quaternion(),
      v: new Vector3(),
    }),
    [],
  )
  /** Where a layer rests in the stack. */
  const restAt = (i: number, out: Vector3) => {
    const up = ((SKILLS.length - 1) / 2 - i) * view.layerGap
    return out.set(view.stack.x, view.stack.y + up * Math.cos(TIP), up * Math.sin(TIP))
  }
  const slots = useRef<(Group | null)[]>([])
  const texts = useRef<(MeshBasicMaterial | null)[]>([])

  useEffect(() => {
    run.current.stay = 0
  }, [active])

  useFrame(({ pointer }, delta) => {
    const dt = Math.min(delta, 0.05)
    const r = run.current
    if (!reduced) {
      r.time += dt
      r.stay += dt
      r.x += (MathUtils.clamp(pointer.x, -1, 1) - r.x) * Math.min(1, dt * 4)
      r.y += (MathUtils.clamp(pointer.y, -1, 1) - r.y) * Math.min(1, dt * 4)
      if (onNext && r.stay > STAY) {
        r.stay = 0
        onNext()
      }
    }
    tmp.tip.setFromEuler(tmp.e.set(TIP, 0, 0))
    tmp.spin.setFromEuler(tmp.e.set(0, SPIN + r.x * 0.12 + Math.sin(r.time * 0.6) * 0.04, 0))
    tmp.flat.setFromEuler(tmp.e.set(-Math.PI / 2, 0, 0))
    lying.copy(tmp.tip).multiply(tmp.spin).multiply(tmp.flat)
    facing.setFromEuler(tmp.e.set(-0.04 - r.y * 0.07 + Math.sin(r.time * 0.9) * 0.015, LEAN + r.x * 0.12, 0))

    // The layer that is going back clears the way before the next one comes out.
    const busy = Math.max(...open.current.map((k, i) => (i === active ? 0 : k)))
    SKILLS.forEach((_, i) => {
      const goal = i === active && busy < 0.45 ? 1 : i === active ? open.current[i] : 0
      const speed = 1 - Math.exp(-dt * (i === active ? 4.2 : 7))
      const k = (open.current[i] += (goal - open.current[i]) * (reduced ? 1 : speed))
      const layer = layers.current[i]
      const empty = slots.current[i]
      const text = texts.current[i]
      // Closed layers stay plain; the words appear as a layer opens.
      if (text) text.opacity = MathUtils.smoothstep(k, 0.2, 0.7)
      if (!layer || !empty) return
      restAt(i, layer.position)
      empty.position.copy(layer.position)
      empty.quaternion.copy(lying)
      empty.scale.setScalar(view.rest)
      empty.visible = k > 0.25
      // Slide out first, then turn to face the viewer.
      const slide = MathUtils.smoothstep(k, 0, 0.9)
      const turn = MathUtils.smoothstep(k, 0.2, 1)
      layer.position.lerp(view.card, slide)
      layer.position.z += Math.sin(slide * Math.PI) * 1.4
      if (i === r.hover && i !== active) layer.position.x += 0.14
      layer.quaternion.copy(lying).slerp(facing, turn)
      layer.scale.setScalar(MathUtils.lerp(view.rest, 1, turn))
    })
  })

  const select = (i: number) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    if (e.delta < 6) onSelect(i)
  }
  const hover = (i: number) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation()
    run.current.hover = i
    gl.domElement.style.cursor = i >= 0 && i !== active ? 'pointer' : ''
  }

  return (
    <>
      <ambientLight intensity={2.1} />
      <directionalLight
        position={[-2, 7, 6]}
        intensity={1.5}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0015}
        shadow-radius={5}
      />
      {SKILLS.map(({ group }, i) => (
        <group key={group}>
          <group
            ref={(g) => {
              slots.current[i] = g
            }}
          >
            <mesh geometry={slot}>
              <meshBasicMaterial color={dark ? '#5a5a63' : '#a79fb5'} />
            </mesh>
          </group>
          <group
            ref={(g) => {
              layers.current[i] = g
            }}
          >
            <mesh
              geometry={slab}
              castShadow
              receiveShadow
              onClick={select(i)}
              onPointerOver={hover(i)}
              onPointerOut={hover(-1)}
            >
              <meshLambertMaterial color={new Color(`rgb(${TONES[i].join(',')})`)} />
            </mesh>
            <mesh position-z={THICK / 2 + 0.036}>
              <planeGeometry args={[W, H]} />
              <meshBasicMaterial
                ref={(m) => {
                  texts.current[i] = m
                }}
                map={faces[i]}
                transparent
                opacity={0}
                depthWrite={false}
              />
            </mesh>
          </group>
        </group>
      ))}
      <Anchors
        layer={labels}
        at={(i, out) => {
          // The corner of the layer that reaches furthest left.
          restAt(i, out)
          let left = Infinity
          let y = 0
          for (const [a, b] of [
            [-1, -1],
            [-1, 1],
            [1, -1],
            [1, 1],
          ]) {
            tmp.v.set((a * W * view.rest) / 2, (b * H * view.rest) / 2, 0).applyQuaternion(lying)
            if (tmp.v.x < left) [left, y] = [tmp.v.x, tmp.v.y]
          }
          out.x += left
          out.y += y
        }}
      />
    </>
  )
}

export default function SkillScene(props: Props) {
  return (
    <Stage
      shadows="percentage"
      camera={{ fov: FOV, near: 1, far: 80 }}
      style={{ touchAction: 'pan-y' }}
      aria-hidden
    >
      <World {...props} />
    </Stage>
  )
}
