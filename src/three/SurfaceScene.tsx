import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import {
  Color,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  ShaderMaterial,
  Vector2,
  Vector3,
} from 'three'
import { Anchors, Stage } from '@/three/Stage'
import { descend, EXTENT, HEIGHT, loss, WELLS, type Descent, type Well } from '@/lib/surface'
import { usePalette } from '@/lib/theme'
import { VIRIDIS_GLSL } from '@/lib/viridis'

export type Reading = { step: number; loss: number; well: Well | null; auto: boolean }

const MAX_BALLS = 6
const MAX_DOTS = 1800
const STEPS_PER_SECOND = 34
const INK = new Color('#1b0a2a')
const YELLOW = new Color('#fde725')
const PALE = new Color('#f4f4f5')

/** What shows up against the ground at this loss: paper up high, purple down low. */
const contrast = (l: number, dark: boolean) => (l < 0.36 ? YELLOW : dark && l > 0.86 ? PALE : INK)
/** A CSS hex colour as plain 0 to 1 values, as the shader writes them. */
const raw = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
  return new Vector3(r, g, b)
}

const vertexShader = `
uniform vec2 uCursor;
uniform float uPress;
varying vec3 vPos;
varying float vLoss;
varying vec3 vNormal2;
void main() {
  vec3 p = position;
  vLoss = p.y / ${HEIGHT.toFixed(2)};
  vec2 d = p.xz - uCursor;
  p.y -= uPress * 0.22 * exp(-dot(d, d) * 2.2);
  vPos = p;
  vNormal2 = normal;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`

/** uPaper is the page colour, so the plain and the page are one surface. */
const fragmentShader = `
#define PAPER uPaper
uniform vec3 uPaper;
uniform vec3 uInk;
uniform float uDark;
uniform vec2 uCursor;
uniform float uPress;
uniform float uLines;
uniform float uLand;
varying vec3 vPos;
varying float vLoss;
varying vec3 vNormal2;
${VIRIDIS_GLSL}
void main() {
  vec3 color = viridis(vLoss);
  // Shading is relative to flat ground, so flat areas keep the exact band colour.
  vec3 light = normalize(vec3(-0.6, 0.7, 0.35));
  color *= 1.0 + 0.28 * (dot(normalize(vNormal2), light) - light.y);
  // Only the valleys carry colour; high ground is bare paper.
  float land = smoothstep(0.95, 0.68, vLoss);
  // Yellow fading into black turns olive, so in the dark the colour holds on longer.
  land = mix(land, 1.0 - pow(1.0 - land, 2.6), uDark);
  color = mix(PAPER, color, land);
  float level = vLoss * 26.0 + 0.5;
  float width = max(fwidth(level), 1e-4);
  float line = 1.0 - smoothstep(0.6, 1.5, abs(fract(level) - 0.5) / width);
  float reach = 1.0 - smoothstep(6.5, 11.0, length(vPos.xz - vec2(1.4, 0.2)));
  float near = uPress * exp(-dot(vPos.xz - uCursor, vPos.xz - uCursor) * 0.5);
  vec3 ink = vLoss > 0.34 ? mix(uInk, vec3(0.106, 0.039, 0.165), smoothstep(0.25, 0.6, land)) : vec3(0.75, 0.86, 0.35);
  color = mix(color, ink, line * reach * uLines * (0.2 + 0.45 * near));
  float ring = abs(length(vPos.xz - uCursor) - 0.3);
  // The ring marks where a ball would land, so it stays off the bare paper.
  color = mix(color, ink, land * uPress * uLines * (1.0 - smoothstep(0.015, 0.04, ring)));
  color = mix(PAPER, color, reach);
  // Land on bare paper, so the dive joins the next section.
  gl_FragColor = vec4(mix(color, PAPER, uLand), 1.0);
}`

function Terrain({ material }: { material: ShaderMaterial }) {
  const geometry = useMemo(() => {
    const g = new PlaneGeometry(EXTENT, EXTENT, 260, 260)
    g.rotateX(-Math.PI / 2)
    g.translate(1.4, 0, 0)
    const pos = g.attributes.position
    for (let i = 0; i < pos.count; i++) {
      pos.setY(i, loss(pos.getX(i), pos.getZ(i)) * HEIGHT)
    }
    g.computeVertexNormals()
    return g
  }, [])
  useEffect(() => () => geometry.dispose(), [geometry])
  return <mesh geometry={geometry} material={material} />
}

/** Walks the pointer ray until it dips under the surface. */
function pick(ray: Raycaster['ray'], out: Vector3) {
  for (let t = 2; t < 60; t += 0.08) {
    ray.at(t, out)
    if (out.y < loss(out.x, out.z) * HEIGHT) {
      return Math.hypot(out.x - 1.4, out.z - 0.2) < 9
    }
  }
  return false
}

type Ball = Descent & { t: number; laid: number; auto: boolean; done: boolean }

type Props = {
  progress: RefObject<number>
  labels: RefObject<HTMLElement | null>
  reduced: boolean
  onReading: (r: Reading) => void
}

function World({ progress, labels, reduced, onReading }: Props) {
  const { gl, camera, size } = useThree()
  const balls = useRef<Ball[]>([])
  const meshes = useRef<(Mesh | null)[]>([])
  const dots = useRef<InstancedMesh>(null)
  const dotCount = useRef(0)
  const orbit = useRef({ azimuth: 0, target: 0, lean: 0 })
  const press = useRef(0)
  const { dark, paper, ink } = usePalette()
  const dotLoss = useRef(new Float32Array(MAX_DOTS))

  const material = useMemo(
    () =>
      new ShaderMaterial({
        vertexShader,
        fragmentShader,
        uniforms: {
          uCursor: { value: new Vector2(99, 99) },
          uPress: { value: 0 },
          uLines: { value: 1 },
          uLand: { value: 0 },
          uPaper: { value: new Vector3() },
          uInk: { value: new Vector3() },
          uDark: { value: 0 },
        },
      }),
    [],
  )

  useEffect(() => {
    const el = gl.domElement
    const raycaster = new Raycaster()
    const ndc = new Vector2()
    const hit = new Vector3()
    let down: { x: number; y: number; azimuth: number } | null = null
    let dragged = false

    const locate = (e: PointerEvent) => {
      const box = el.getBoundingClientRect()
      ndc.set(((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2)
      raycaster.setFromCamera(ndc, camera)
      return pick(raycaster.ray, hit)
    }
    const drop = (x: number, z: number, auto: boolean) => {
      balls.current.push({ ...descend(x, z), t: reduced ? 1e6 : 0, laid: 0, auto, done: false })
      if (balls.current.length > MAX_BALLS) balls.current.shift()
    }
    const onDown = (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY, azimuth: orbit.current.target }
      dragged = false
    }
    const onMove = (e: PointerEvent) => {
      if (down) {
        const dx = e.clientX - down.x
        if (Math.abs(dx) > 6) dragged = true
        if (dragged) orbit.current.target = Math.max(-1.1, Math.min(1.1, down.azimuth - dx * 0.004))
      }
      if (e.pointerType === 'mouse') {
        orbit.current.lean = (e.clientX / window.innerWidth - 0.5) * 0.12
        press.current = locate(e) && !dragged ? 1 : 0
        if (press.current) material.uniforms.uCursor.value.set(hit.x, hit.z)
      }
    }
    const onUp = (e: PointerEvent) => {
      if (down && !dragged && Math.abs(e.clientY - down.y) < 8 && progress.current < 0.3 && locate(e)) {
        drop(hit.x, hit.z, false)
      }
      down = null
    }
    const onLeave = () => {
      press.current = 0
    }
    const onCancel = () => {
      down = null
    }
    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerleave', onLeave)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('pointercancel', onCancel)
    // One opening run, so the page explains itself before anyone clicks.
    const opening = window.setTimeout(() => {
      if (!balls.current.length) drop(7, -1.2, true)
    }, 700)
    return () => {
      clearTimeout(opening)
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('pointercancel', onCancel)
    }
  }, [gl, camera, material, progress, reduced])

  // A change of theme repaints the ground and the dots already laid.
  useLayoutEffect(() => {
    material.uniforms.uPaper.value.copy(raw(paper))
    material.uniforms.uInk.value.copy(raw(ink))
    material.uniforms.uDark.value = dark ? 1 : 0
    const inst = dots.current
    if (!inst) return
    for (let i = 0; i < Math.min(MAX_DOTS, dotCount.current); i++) {
      inst.setColorAt(i, contrast(dotLoss.current[i], dark))
    }
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true
  }, [material, paper, ink, dark])

  const tmp = useMemo(
    () => ({ from: new Vector3(), to: new Vector3(), look: new Vector3(), m: new Matrix4() }),
    [],
  )

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    const ease = 1 - Math.exp(-dt * 6)

    // Camera: orbit at the top of the page, then dive into the About valley.
    const aspect = size.width / size.height
    const wide = aspect > 1
    const o = orbit.current
    o.azimuth += (o.target + (reduced ? 0 : o.lean) - o.azimuth) * ease
    const p = progress.current
    const dive = p * p * (3 - 2 * p)
    const about = WELLS[0]
    const floor = loss(about.x, about.z) * HEIGHT
    // Far enough back that every valley fits across the screen.
    const radius = wide ? Math.max(15.5, 30 / aspect) : Math.min(38, 19.5 / aspect)
    const elevation = wide ? 0.86 : 0.9
    const cx = wide ? -0.7 : 1.7
    const cy = wide ? 3.1 : radius * 0.17
    tmp.from.set(
      cx + Math.sin(o.azimuth) * Math.cos(elevation) * radius,
      cy + Math.sin(elevation) * radius,
      Math.cos(o.azimuth) * Math.cos(elevation) * radius,
    )
    tmp.to.set(about.x, floor + 0.45, about.z + 0.02)
    camera.position.lerpVectors(tmp.from, tmp.to, dive)
    tmp.look.set(cx, cy, 0).lerp(tmp.to.set(about.x, floor, about.z), Math.min(1, dive * 1.6))
    camera.lookAt(tmp.look)
    ;(camera as PerspectiveCamera).updateMatrixWorld()

    const u = material.uniforms
    u.uPress.value += (press.current * (1 - Math.min(1, p * 4)) - u.uPress.value) * ease
    u.uLines.value = 1 - Math.min(1, Math.max(0, (dive - 0.75) / 0.25))
    u.uLand.value = 1 - u.uLines.value

    // Balls shrink away early in the dive, or one would fill the screen.
    const shrink = Math.max(0, 1 - dive * 3)
    if (dots.current) dots.current.visible = shrink > 0

    // Balls: one optimiser step at a time, leaving a dot at each.
    const latest = balls.current[balls.current.length - 1]
    for (let i = 0; i < MAX_BALLS; i++) {
      const mesh = meshes.current[i]
      const ball = balls.current[i]
      if (!mesh) continue
      mesh.visible = !!ball && shrink > 0
      mesh.scale.setScalar(Math.max(0.001, shrink))
      if (!ball) continue
      const last = ball.path.length - 1
      ball.t = Math.min(last, ball.t + dt * STEPS_PER_SECOND)
      const k = Math.floor(ball.t)
      const [ax, az] = ball.path[k]
      const [bx, bz] = ball.path[Math.min(last, k + 1)]
      const f = ball.t - k
      const x = ax + (bx - ax) * f
      const z = az + (bz - az) * f
      const l = loss(x, z)
      mesh.position.set(x, l * HEIGHT + 0.14, z)
      ;(mesh.material as MeshBasicMaterial).color.copy(contrast(l, dark))

      const inst = dots.current
      if (inst && ball.laid <= k) {
        for (; ball.laid <= k; ball.laid++) {
          const [dx, dz] = ball.path[ball.laid]
          const dl = loss(dx, dz)
          const slot = dotCount.current++ % MAX_DOTS
          inst.setMatrixAt(slot, tmp.m.makeTranslation(dx, dl * HEIGHT + 0.03, dz))
          dotLoss.current[slot] = dl
          inst.setColorAt(slot, contrast(dl, dark))
        }
        inst.count = Math.min(MAX_DOTS, dotCount.current)
        inst.instanceMatrix.needsUpdate = true
        if (inst.instanceColor) inst.instanceColor.needsUpdate = true
        if (ball === latest) onReading({ step: k, loss: l, well: null, auto: ball.auto })
      }
      if (!ball.done && k >= last) {
        ball.done = true
        if (ball === latest) onReading({ step: last, loss: l, well: ball.well, auto: ball.auto })
      }
    }
  })

  return (
    <>
      <Terrain material={material} />
      <instancedMesh ref={dots} args={[undefined, undefined, MAX_DOTS]} count={0} frustumCulled={false}>
        <sphereGeometry args={[0.042, 8, 6]} />
        <meshBasicMaterial />
      </instancedMesh>
      {Array.from({ length: MAX_BALLS }, (_, i) => (
        <mesh
          key={i}
          visible={false}
          ref={(m) => {
            meshes.current[i] = m
          }}
        >
          <sphereGeometry args={[0.16, 24, 16]} />
          <meshBasicMaterial />
        </mesh>
      ))}
      <Anchors
        layer={labels}
        at={(i, out) => {
          const w = WELLS[i]
          out.set(w.x, HEIGHT * 0.98, w.z)
        }}
      />
    </>
  )
}

export default function SurfaceScene(props: Props) {
  return (
    <Stage
      camera={{ fov: 30, near: 0.05, far: 80 }}
      style={{ touchAction: 'pan-y', cursor: 'crosshair' }}
      aria-hidden
    >
      <World {...props} />
    </Stage>
  )
}
