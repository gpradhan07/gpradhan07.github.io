import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import {
  Color,
  DoubleSide,
  Group,
  Mesh,
  MeshLambertMaterial,
  OrthographicCamera,
  type Vector3,
} from 'three'
import { Anchors, Stage } from '@/three/Stage'

export type Counts = { served: number; wrong: number; quarantined: number; health: number }

export type PipelineControls = { gate: boolean; corruptNext: number }

const STAGE_X = [-6, -3, 0, 3, 6]
const START = -8
const END = 8
const POOL = 16
const SPACING = 1.25
const SPEED = 1.35

const INK = '#1b0a2a'
const YELLOW = '#fde725'
const CORAL = '#ff5a52'
const PALE = '#f3f7ee'
const good = new Color(YELLOW)
const bad = new Color(CORAL)

type Item = { x: number; bad: boolean; wrong: boolean; fall: number; last: number; live: boolean }

type Props = {
  controls: RefObject<PipelineControls>
  labels: RefObject<HTMLElement | null>
  selected: number
  reduced: boolean
  onSelect: (i: number) => void
  onCounts: (c: Counts) => void
}

function World({ controls, labels, selected, reduced, onSelect, onCounts }: Props) {
  const { camera, size } = useThree()
  const groups = useRef<(Group | null)[]>([])
  const scan = useRef<Mesh>(null)
  const ring = useRef<Mesh>(null)
  const plates = useRef<Group>(null)
  const counts = useRef<Counts>({ served: 0, wrong: 0, quarantined: 0, health: 1 })

  // Open mid-run: the belt is already full on the first frame.
  const items = useMemo<Item[]>(
    () =>
      Array.from({ length: POOL }, (_, i) => {
        const x = START + i * SPACING
        return { x, bad: false, wrong: false, fall: 0, last: x, live: x < END }
      }),
    [],
  )
  const health = useMemo(() => new MeshLambertMaterial({ color: YELLOW }), [])

  useEffect(() => {
    const cam = camera as OrthographicCamera
    // On a tall screen the belt runs up the screen instead of across it.
    const tall = size.width < size.height * 1.25
    if (tall) cam.position.set(9, 11, 5.5)
    else cam.position.set(-5, 9, 14)
    cam.lookAt(0, 0.2, 0.5)
    cam.zoom = tall ? Math.min(size.width / 11.5, size.height / 15) : Math.min(size.width / 17, size.height / 8.2)
    cam.updateProjectionMatrix()
  }, [camera, size])

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05) * (reduced ? 0.45 : 1)
    const c = counts.current
    let changed = false

    let tail = Infinity
    for (const it of items) if (it.live && it.fall === 0) tail = Math.min(tail, it.x)

    items.forEach((it, i) => {
      const g = groups.current[i]
      if (!g) return
      if (!it.live) {
        g.visible = false
        if (tail > START + SPACING) {
          Object.assign(it, { x: START, last: START, wrong: false, fall: 0, live: true })
          it.bad = controls.current.corruptNext > 0
          if (it.bad) controls.current.corruptNext--
          tail = START
        }
        return
      }
      if (it.fall > 0) {
        it.fall += dt
        if (it.fall > 1.6) it.live = false
      } else {
        it.last = it.x
        it.x += dt * SPEED
        const crossed = (x: number) => it.last < x && it.x >= x
        if (it.bad && crossed(STAGE_X[1]) && controls.current.gate) {
          it.fall = 0.001
          c.quarantined++
          changed = true
        }
        if (crossed(STAGE_X[3])) {
          c.health = it.bad ? Math.max(0.12, c.health * 0.78) : c.health + (1 - c.health) * 0.12
          it.wrong = Math.random() > c.health
          it.bad = false
          changed = true
        }
        if (crossed(STAGE_X[4])) {
          if (it.wrong) c.wrong++
          else c.served++
          changed = true
        }
        if (it.x > END) it.live = false
      }

      g.visible = it.live
      const f = Math.min(1, it.fall / 0.9)
      const hop = Math.sin(f * Math.PI) * 0.9
      g.position.set(it.x, 0.62 + hop - f * 0.15, f * 3.4)
      const edge = Math.min(1, (it.x - START) / 0.6, (END - it.x) / 0.6)
      g.scale.setScalar(Math.max(0.01, edge) * (it.fall > 1.2 ? Math.max(0.01, (1.6 - it.fall) / 0.4) : 1))
      const shape = it.x < STAGE_X[2] ? 0 : it.x < STAGE_X[3] ? 1 : 2
      for (let k = 0; k < 3; k++) {
        const m = g.children[k] as Mesh
        m.visible = k === shape
        ;(m.material as MeshLambertMaterial).color.copy(it.bad || it.wrong ? bad : good)
      }
      g.rotation.set(it.bad ? Math.sin(clock.elapsedTime * 9 + i) * 0.35 : 0, shape === 2 ? clock.elapsedTime : 0, 0)
    })

    health.color.lerp(good.clone().lerp(bad, 1 - c.health), 0.12)
    if (ring.current) ring.current.rotation.x += dt * 1.6
    if (plates.current) {
      plates.current.children.forEach((p, i) => {
        p.position.y = 0.35 + i * 0.42 + Math.sin(clock.elapsedTime * 2.4 - i * 0.7) * 0.05
      })
    }
    if (scan.current) {
      const open = controls.current.gate ? 1 : 0.02
      scan.current.scale.y += (open - scan.current.scale.y) * 0.15
      scan.current.position.y = 0.2 + 0.75 * scan.current.scale.y
    }
    if (changed) onCounts({ ...c })
  })

  const pointer = (on: boolean) => () => {
    document.body.style.cursor = on ? 'pointer' : ''
  }
  useEffect(() => () => void (document.body.style.cursor = ''), [])

  return (
    <>
      <ambientLight intensity={1.7} />
      <directionalLight
        position={[-4, 10, 5]}
        intensity={2.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={8}
        shadow-camera-bottom={-8}
      />
      <mesh rotation-x={-Math.PI / 2} position-y={-0.16} receiveShadow>
        <planeGeometry args={[40, 30]} />
        <shadowMaterial color={INK} opacity={0.26} />
      </mesh>

      {/* Belt and the quarantine tray */}
      <mesh position={[0, 0.05, 0]} receiveShadow castShadow>
        <boxGeometry args={[15.4, 0.3, 1.05]} />
        <meshLambertMaterial color={INK} />
      </mesh>
      <mesh position={[-3, 0, 3.4]} receiveShadow castShadow>
        <boxGeometry args={[1.7, 0.2, 1.5]} />
        <meshLambertMaterial color={CORAL} />
      </mesh>

      {STAGE_X.map((x, i) => (
        <group
          key={x}
          position-x={x}
          onClick={(e) => {
            e.stopPropagation()
            onSelect(i)
          }}
          onPointerOver={pointer(true)}
          onPointerOut={pointer(false)}
        >
          <mesh position-y={-0.04} receiveShadow castShadow>
            <boxGeometry args={[1.9, 0.2, 2.1]} />
            <meshLambertMaterial color={selected === i ? PALE : '#4c2a72'} />
          </mesh>
          {i === 0 && (
            <mesh position-y={2} castShadow>
              <cylinderGeometry args={[0.95, 0.42, 1.3, 32, 1, true]} />
              <meshLambertMaterial color={PALE} side={DoubleSide} />
            </mesh>
          )}
          {i === 1 && (
            <>
              {[-0.8, 0.8].map((z) => (
                <mesh key={z} position={[0, 0.95, z]} castShadow>
                  <boxGeometry args={[0.28, 1.9, 0.28]} />
                  <meshLambertMaterial color={PALE} />
                </mesh>
              ))}
              <mesh position-y={2} castShadow>
                <boxGeometry args={[0.36, 0.36, 1.9]} />
                <meshLambertMaterial color={PALE} />
              </mesh>
              <mesh ref={scan} position-y={0.95} rotation-y={Math.PI / 2}>
                <planeGeometry args={[1.32, 1.5]} />
                <meshBasicMaterial color={YELLOW} transparent opacity={0.5} side={DoubleSide} depthWrite={false} />
              </mesh>
            </>
          )}
          {i === 2 && (
            <mesh ref={ring} position-y={0.75} castShadow>
              <torusGeometry args={[1, 0.16, 16, 6]} />
              <meshLambertMaterial color={PALE} flatShading />
            </mesh>
          )}
          {i === 3 && (
            <group ref={plates}>
              {[1.5, 1.25, 1, 0.75].map((s, k) => (
                <mesh key={s} position-y={0.35 + k * 0.42} castShadow material={health}>
                  <boxGeometry args={[s, 0.2, s]} />
                </mesh>
              ))}
            </group>
          )}
          {i === 4 && (
            <>
              <mesh position-y={0.22} castShadow>
                <cylinderGeometry args={[0.85, 0.95, 0.24, 40]} />
                <meshLambertMaterial color={PALE} />
              </mesh>
              <mesh position-y={1.7} rotation-x={Math.PI / 2} castShadow>
                <torusGeometry args={[0.7, 0.09, 12, 40]} />
                <meshLambertMaterial color={PALE} />
              </mesh>
            </>
          )}
        </group>
      ))}

      {items.map((it, i) => (
        <group
          key={i}
          ref={(g) => {
            groups.current[i] = g
          }}
          onClick={(e) => {
            e.stopPropagation()
            if (it.x < STAGE_X[3] && it.fall === 0) it.bad = true
          }}
          onPointerOver={pointer(true)}
          onPointerOut={pointer(false)}
        >
          <mesh castShadow>
            <boxGeometry args={[0.52, 0.52, 0.52]} />
            <meshLambertMaterial />
          </mesh>
          <mesh castShadow>
            <sphereGeometry args={[0.32, 24, 16]} />
            <meshLambertMaterial />
          </mesh>
          <mesh castShadow>
            <octahedronGeometry args={[0.38]} />
            <meshLambertMaterial />
          </mesh>
          {/* Generous invisible target: the records move. */}
          <mesh>
            <sphereGeometry args={[0.62, 8, 6]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
        </group>
      ))}

      <Anchors
        layer={labels}
        at={(i: number, out: Vector3) => {
          if (i < 5) out.set(STAGE_X[i], 0, 1.35)
          else out.set(-3, 0, 4.3)
        }}
      />
    </>
  )
}

export default function PipelineScene(props: Props) {
  return (
    <Stage orthographic shadows="percentage" camera={{ near: -30, far: 80, zoom: 50 }} style={{ touchAction: 'pan-y' }} aria-hidden>
      <World {...props} />
    </Stage>
  )
}
