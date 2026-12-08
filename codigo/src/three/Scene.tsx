import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { Can, StillCan, shadowMat } from './Can'
import type { FlavorId } from './store'

/**
 * One fixed canvas behind the page. Markers in the DOM ([data-st]) name a pose;
 * the board eases between the poses of the markers above and below the middle of the screen.
 */
type Pose = { p: [number, number, number]; r: [number, number, number]; s: number; e: number }

const DESKTOP: Record<string, Pose> = {
  hero:    { p: [4.4, -17, 0],   r: [0.7, 0, 0],      s: 1.3,  e: 1 },
  open:    { p: [4.4, -2.2, 0],  r: [0.7, 0, 0],      s: 1.3,  e: 1 },
  flavor:  { p: [-4.4, -0.3, 0], r: [0.08, 0, -0.08],  s: 1.4,  e: 0 },
  away:    { p: [4.4, -16, 0],   r: [0.1, 0, 0],      s: 0.8,  e: 0 },
}
const PHONE: Record<string, Pose> = {
  hero:    { p: [0, -17, 0],     r: [0.08, 0, 0.1],   s: 0.95, e: 0 },
  open:    { p: [0, 4.2, 0],     r: [0.7, 0, 0],      s: 0.85, e: 1 },
  flavor:  { p: [0, 4.9, 0],     r: [0.08, 0, 0],     s: 0.85, e: 0 },
  away:    { p: [0, 16, 0],      r: [0.1, 0, 0],      s: 0.5,  e: 0 },
}

const smooth = (t: number) => t * t * (3 - 2 * t)

function readPose(phone: boolean): Pose {
  const set = phone ? PHONE : DESKTOP
  const marks = Array.from(document.querySelectorAll<HTMLElement>('[data-st]'))
  if (!marks.length) return set.hero
  const mid = scrollY + innerHeight * 0.5
  const pts = marks.map((m) => {
    const r = m.getBoundingClientRect()
    return { y: r.top + scrollY + r.height / 2, pose: set[m.dataset.st!] ?? set.hero }
  })
  pts[0].y = Math.min(pts[0].y, innerHeight * 0.5)
  if (mid <= pts[0].y) return pts[0].pose
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1]
    if (mid < b.y) {
      const t = smooth((mid - a.y) / (b.y - a.y))
      const L = (x: number, y: number) => x + (y - x) * t
      return {
        p: [L(a.pose.p[0], b.pose.p[0]), L(a.pose.p[1], b.pose.p[1]), L(a.pose.p[2], b.pose.p[2])],
        r: [L(a.pose.r[0], b.pose.r[0]), L(a.pose.r[1], b.pose.r[1]), L(a.pose.r[2], b.pose.r[2])],
        s: L(a.pose.s, b.pose.s),
        e: L(a.pose.e, b.pose.e),
      }
    }
  }
  return pts[pts.length - 1].pose
}

function Rig() {
  const group = useRef<THREE.Group>(null)
  const explode = useRef(0)
  const { size, camera } = useThree()
  const phone = size.width / size.height < 0.8 || size.width < 1024
  const pointer = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera
    cam.fov = phone ? 34 : 26
    cam.updateProjectionMatrix()
  }, [phone, camera])

  useEffect(() => {
    const on = (e: PointerEvent) => { pointer.current = { x: e.clientX / innerWidth - 0.5, y: e.clientY / innerHeight - 0.5 } }
    addEventListener('pointermove', on)
    return () => removeEventListener('pointermove', on)
  }, [])

  // enter from below, already turning
  const first = useRef(true)
  useFrame((_, dt) => {
    const g = group.current
    if (!g) return
    const pose = readPose(phone)
    if (first.current) {
      first.current = false
      g.position.set(pose.p[0], pose.p[1] - 7, pose.p[2])
      g.rotation.set(pose.r[0] + 0.4, pose.r[1], pose.r[2])
      g.scale.setScalar(pose.s * 0.9)
    }
    const k = 1 - Math.pow(0.0009, dt)    // frame-rate independent easing
    const px = phone ? 0 : pointer.current.x * 0.08
    const py = phone ? 0 : pointer.current.y * 0.05
    g.position.x += (pose.p[0] - g.position.x) * k
    g.position.y += (pose.p[1] - g.position.y) * k
    g.position.z += (pose.p[2] - g.position.z) * k
    g.rotation.x += (pose.r[0] + py - g.rotation.x) * k
    g.rotation.y += (pose.r[1] + px - g.rotation.y) * k
    g.rotation.z += (pose.r[2] - g.rotation.z) * k
    const s = g.scale.x + (pose.s - g.scale.x) * k
    g.scale.setScalar(s)
    explode.current += (pose.e - explode.current) * k
  })

  return (
    <group ref={group}>
      <Can open={explode} />
    </group>
  )
}

/* the hero line-up: four closed cans standing still, scrolling away with the page */
type Spot = { f: FlavorId; p: [number, number, number]; ry: number }
const LINEUP_DESKTOP: Spot[] = [
  { f: 'melancia', p: [2.3, 0.7, -3.2], ry: 0.28 },
  { f: 'limao',    p: [8.3, 0.7, -3.2], ry: -0.28 },
  { f: 'voltagem', p: [3.9, -0.6, 1.4], ry: 0.18 },
  { f: 'maracuja', p: [6.8, -0.6, 1.0], ry: -0.22 },
]
const LINEUP_PHONE: Spot[] = [
  { f: 'melancia', p: [-2.5, 5.0, -3], ry: 0.28 },
  { f: 'limao',    p: [2.5, 5.0, -3], ry: -0.28 },
  { f: 'voltagem', p: [-1.25, 3.7, 1.2], ry: 0.18 },
  { f: 'maracuja', p: [1.35, 3.7, 1.0], ry: -0.22 },
]

function Lineup() {
  const group = useRef<THREE.Group>(null)
  const { size, camera } = useThree()
  const phone = size.width / size.height < 0.8 || size.width < 1024
  const spots = phone ? LINEUP_PHONE : LINEUP_DESKTOP
  const scale = phone ? 0.78 : 1
  useFrame(() => {
    const g = group.current
    if (!g) return
    // move up exactly as fast as the page scrolls
    const cam = camera as THREE.PerspectiveCamera
    const h = 2 * cam.position.z * Math.tan((cam.fov * Math.PI) / 360)
    const off = (scrollY / innerHeight) * h
    g.position.y = off
    g.visible = off < h * 1.3
  })
  return (
    <group ref={group}>
      <group rotation-x={0.08}>
        {spots.map((sp) => (
          <group key={sp.f} position={sp.p} scale={scale}>
            <StillCan flavor={sp.f} rotation-y={sp.ry} />
            <mesh rotation-x={-Math.PI / 2} position-y={-3.14} material={shadowMat}><circleGeometry args={[2.4, 40]} /></mesh>
          </group>
        ))}
      </group>
    </group>
  )
}

export function Scene() {
  const [source, setSource] = useState<HTMLElement | undefined>()
  useEffect(() => { setSource(document.getElementById('root') ?? undefined) }, [])
  const gl = useMemo(() => ({ antialias: true, alpha: true, powerPreference: 'high-performance' as const }), [])
  if (!source) return null
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0">
      <Canvas
        dpr={[1, 2]}
        gl={gl}
        camera={{ position: [0, 0, 32], fov: 26, near: 1, far: 100 }}
        eventSource={source}
        eventPrefix="client"
        onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.0 }}
      >
        <ambientLight intensity={0.15} />
        <directionalLight position={[5, 10, 8]} intensity={1.1} />
        {/* studio softboxes: two tall strips give the can its long vertical highlights */}
        <Environment resolution={512} frames={1}>
          <color attach="background" args={['#4a515d']} />
          <Lightformer form="rect" intensity={4} position={[-5, 1, 6]} rotation-y={-0.6} scale={[1.6, 14, 1]} />
          <Lightformer form="rect" intensity={2.6} position={[6, 1, 4]} rotation-y={0.9} scale={[1.1, 14, 1]} />
          <Lightformer form="rect" intensity={1.6} position={[0, 9, 0]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} />
          <Lightformer form="rect" intensity={1.2} position={[0, 0, -8]} scale={[20, 4, 1]} color="#cfe0ff" />
          <Lightformer form="rect" intensity={0.6} position={[0, -6, 2]} rotation-x={-Math.PI / 2} scale={[10, 6, 1]} />
          {/* a thin rim light behind, so the edges of the can separate from the ground */}
          <Lightformer form="rect" intensity={3} position={[3, 2, -6]} rotation-y={Math.PI * 0.85} scale={[0.6, 12, 1]} />
        </Environment>
        <Lineup />
        <Rig />
      </Canvas>
    </div>
  )
}
