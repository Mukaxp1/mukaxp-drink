import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { FLAVORS, getState, type Flavor, type FlavorId } from './store'

/*
 * A 473 ml can at true proportions (168 x 66 mm), 1 unit = 27 mm.
 * Everything is procedural: lathe profiles for the metal, a canvas label printed onto
 * a varnished metallic material, and a droplet normal map for the condensation.
 */
const R = 1.22
/* label u = 0.25 holds the front panel; this turn brings it to the camera */
const FRONT = 0
const BODY_BOTTOM = 0.34
const BODY_TOP = 5.5

/* -------- label: drawn once per flavour, reused -------- */
const LW = 1024, LH = 704
const Q = 2 /* label pixels per layout pixel */
function paintLabel(c: HTMLCanvasElement, f: Flavor) {
  const x = c.getContext('2d')!
  x.setTransform(Q, 0, 0, Q, 0, 0)
  x.clearRect(0, 0, LW, LH)
  const g = x.createLinearGradient(0, 0, 0, LH)
  g.addColorStop(0, f.deep); g.addColorStop(0.45, f.base); g.addColorStop(1, f.deep)
  x.fillStyle = g; x.fillRect(0, 0, LW, LH)

  // bare-metal stripes top and bottom (painted white here, the metalness map keeps them silver)
  x.fillStyle = '#e9edf2'
  x.fillRect(0, 0, LW, 22); x.fillRect(0, LH - 22, LW, 22)

  // each flavour has its own print pattern
  x.save()
  const tint = f.ink === '#ffffff' ? 'rgba(255,255,255,' : 'rgba(0,0,0,'
  if (f.id === 'voltagem') {
    // a diagonal lightning band that wraps the can
    x.fillStyle = tint + '.2)'
    x.beginPath(); x.moveTo(0, LH * 0.62); x.lineTo(LW * 0.55, LH * 0.42); x.lineTo(LW * 0.5, LH * 0.5); x.lineTo(LW, LH * 0.30); x.lineTo(LW, LH * 0.40); x.lineTo(LW * 0.45, LH * 0.6); x.lineTo(LW * 0.5, LH * 0.52); x.lineTo(0, LH * 0.74); x.closePath(); x.fill()
  } else if (f.id === 'maracuja') {
    // halftone dots that grow towards the bottom
    x.fillStyle = tint + '.24)'
    for (let yy = 40; yy < LH - 30; yy += 22) for (let xx = (yy / 22) % 2 ? 11 : 0; xx < LW; xx += 22) {
      const r = 1 + 8 * Math.pow(yy / LH, 1.6)
      x.beginPath(); x.arc(xx, yy, r, 0, Math.PI * 2); x.fill()
    }
  } else if (f.id === 'melancia') {
    // soft horizontal waves with a few seeds
    x.lineWidth = 16
    for (let k = 0; k < 7; k++) {
      x.strokeStyle = tint + (k % 2 ? '.1)' : '.2)')
      x.beginPath()
      for (let xx = 0; xx <= LW; xx += 8) x.lineTo(xx, 90 + k * 88 + Math.sin(xx / LW * Math.PI * 6 + k) * 14)
      x.stroke()
    }
    x.fillStyle = 'rgba(20,4,8,.45)'
    let sd = 3
    const rr = () => ((sd = (sd * 16807) % 2147483647) / 2147483647)
    for (let i = 0; i < 46; i++) { x.save(); x.translate(rr() * LW, 50 + rr() * (LH - 100)); x.rotate(rr() * 3); x.beginPath(); x.ellipse(0, 0, 4, 8, 0, 0, Math.PI * 2); x.fill(); x.restore() }
  } else {
    // fine diagonal pinstripes and a big citrus wheel on the back
    x.strokeStyle = tint + '.18)'; x.lineWidth = 6
    for (let k = -LH; k < LW; k += 26) { x.beginPath(); x.moveTo(k, LH); x.lineTo(k + LH, 0); x.stroke() }
    x.strokeStyle = tint + '.2)'; x.lineWidth = 10
    const wx = LW * 0.62, wy = LH * 0.5
    x.beginPath(); x.arc(wx, wy, 150, 0, Math.PI * 2); x.stroke()
    for (let a = 0; a < 10; a++) { x.beginPath(); x.moveTo(wx, wy); x.lineTo(wx + Math.cos(a * Math.PI / 5) * 140, wy + Math.sin(a * Math.PI / 5) * 140); x.stroke() }
  }
  x.restore()

  // the front panel sits around u = 0.25 (facing +z after the mesh rotation)
  const cx = LW * 0.25
  x.fillStyle = f.ink
  x.textAlign = 'center'
  x.font = '800 40px Archivo, Arial, sans-serif'
  x.fillText('ENERGÉTICO', cx, 96)

  // big vertical wordmark
  x.save()
  x.translate(cx + 6, LH * 0.52)
  x.rotate(-Math.PI / 2)
  ;(x as CanvasRenderingContext2D & { fontStretch: string }).fontStretch = 'condensed'
  x.font = '900 138px Archivo, Arial, sans-serif'
  x.textAlign = 'center'
  x.textBaseline = 'middle'
  x.fillText('MUKAXP', 0, -40, 420)
  x.font = '800 60px Archivo, Arial, sans-serif'
  x.fillText('DRINK', 0, 58, 420)
  ;(x as CanvasRenderingContext2D & { fontStretch: string }).fontStretch = 'normal'
  x.restore()

  x.font = '800 40px Archivo, Arial, sans-serif'
  x.fillText(f.name.toUpperCase(), cx, LH - 96)
  x.font = '600 26px Archivo, Arial, sans-serif'
  x.fillText('ZERO AÇÚCAR  473 ML', cx, LH - 56)

  // back panel: small print
  const bx = LW * 0.75
  x.font = '700 30px Archivo, Arial, sans-serif'
  x.fillText('160 MG CAFEÍNA', bx, 160)
  x.font = '500 22px Archivo, Arial, sans-serif'
  ;['Taurina 1000 mg', 'Vitaminas B3, B6 e B12', '12 kcal por lata', 'Agite levemente antes de abrir'].forEach((t, i) => x.fillText(t, bx, 220 + i * 36))
  x.font = '500 18px Archivo, Arial, sans-serif'
  ;['Não recomendado para crianças, gestantes,', 'nutrizes e pessoas sensíveis à cafeína.'].forEach((t, i) => x.fillText(t, bx, LH - 120 + i * 26))
  // barcode
  x.fillStyle = '#ffffff'; x.fillRect(bx - 90, LH - 330, 180, 110)
  x.fillStyle = '#111'
  for (let i = 0, px = bx - 78; px < bx + 78; i++) { const w = 1 + ((i * 7) % 4); x.fillRect(px, LH - 318, w, 80); px += w + 2 + (i % 3) }

}

function drawLabel(f: Flavor) {
  const c = document.createElement('canvas'); c.width = LW * Q; c.height = LH * Q
  paintLabel(c, f)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  tex.generateMipmaps = true
  return tex
}

/* metal stays shiny where the label is bare, printed areas are a touch rougher */
function drawRoughness() {
  // green = roughness, blue = metalness: ink is glossy and only half metallic, the bare stripes are polished aluminium
  const c = document.createElement('canvas'); c.width = 8; c.height = LH / 8
  const x = c.getContext('2d')!
  x.fillStyle = 'rgb(0,84,110)'; x.fillRect(0, 0, 8, c.height)
  x.fillStyle = 'rgb(0,40,255)'; x.fillRect(0, 0, 8, 3); x.fillRect(0, c.height - 3, 8, 3)
  return new THREE.CanvasTexture(c)
}

/* condensation: a tangent-space normal map of droplets, tiled around the can */
function drawDroplets() {
  const S = 1024
  const c = document.createElement('canvas'); c.width = c.height = S
  const x = c.getContext('2d')!
  const img = x.createImageData(S, S)
  const d = img.data
  for (let i = 0; i < d.length; i += 4) { d[i] = 128; d[i + 1] = 128; d[i + 2] = 255; d[i + 3] = 255 }
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const drop = (cx: number, cy: number, r: number, stretch: number) => {
    const ry = r * stretch
    for (let y = Math.floor(-ry); y <= ry; y++) for (let xx = Math.floor(-r); xx <= r; xx++) {
      const nx = xx / r, ny = y / ry
      const q = nx * nx + ny * ny
      if (q > 1) continue
      const px = (Math.round(cx + xx) + S) % S, py = (Math.round(cy + y) + S) % S
      const k = (py * S + px) * 4
      const nz = Math.sqrt(1 - q)
      d[k] = 128 + nx * 120; d[k + 1] = 128 - ny * 120; d[k + 2] = 128 + nz * 127
    }
  }
  for (let i = 0; i < 850; i++) drop(rnd() * S, rnd() * S, 2.4 + rnd() * 3.6, 1.1)
  for (let i = 0; i < 150; i++) drop(rnd() * S, rnd() * S, 6 + rnd() * 8, 1.3 + rnd() * 0.5)
  // a few trails running down
  for (let i = 0; i < 34; i++) {
    const tx = rnd() * S, ty = rnd() * S, len = 60 + rnd() * 160, w = 3.2 + rnd() * 2
    for (let s = 0; s < len; s += 2) drop(tx + Math.sin(s * 0.04) * 3, ty + s, w, 1)
    drop(tx, ty + len, w * 2.2, 1.4)
  }
  x.putImageData(img, 0, 0)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(3, 2.2)
  t.anisotropy = 8
  return t
}

/* -------- geometry -------- */
function lathe(pts: [number, number][], seg = 160) {
  return new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg)
}

function buildGeo() {
  const body = new THREE.CylinderGeometry(R, R, BODY_TOP - BODY_BOTTOM, 160, 1, true)
  body.translate(0, (BODY_TOP + BODY_BOTTOM) / 2, 0)
  const bottom = lathe([
    [0, 0.3], [0.5, 0.24], [0.78, 0.12], [0.9, 0.03], [0.97, 0], [1.04, 0.01], [1.1, 0.06], [1.16, 0.16], [1.2, 0.26], [R, BODY_BOTTOM],
  ])
  const shoulder = lathe([
    [R, BODY_TOP], [1.215, 5.62], [1.18, 5.76], [1.1, 5.92], [1.02, 6.04], [0.985, 6.1], [0.985, 6.15], [1.0, 6.2], [0.985, 6.25], [0.955, 6.24], [0.945, 6.18], [0.94, 6.12],
  ])
  // countersink, then the panel with its stiffening ring
  const lid = lathe([
    [0.94, 6.12], [0.91, 6.02], [0.88, 5.99], [0.86, 6.02], [0.84, 6.05], [0.7, 6.06], [0.66, 6.04], [0.62, 6.06], [0, 6.065],
  ])
  // tab: a flat ring with a finger hole, bent slightly
  const shape = new THREE.Shape()
  shape.absarc(0, 0.12, 0.3, Math.PI * 0.95, Math.PI * 0.05, true)
  shape.lineTo(0.28, -0.42)
  shape.absarc(0, -0.42, 0.28, 0, Math.PI, true)
  shape.closePath()
  const hole = new THREE.Path()
  hole.absellipse(0, -0.38, 0.17, 0.13, 0, Math.PI * 2, false, 0)
  shape.holes.push(hole)
  const tab = new THREE.ExtrudeGeometry(shape, { depth: 0.025, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 24 })
  tab.rotateX(-Math.PI / 2)
  const rivet = new THREE.CylinderGeometry(0.07, 0.08, 0.04, 20)
  // the scored opening, revealed when the tab lifts
  const mouth = new THREE.Shape()
  mouth.moveTo(-0.32, 0.0); mouth.quadraticCurveTo(-0.36, 0.42, 0, 0.5); mouth.quadraticCurveTo(0.36, 0.42, 0.32, 0.0); mouth.closePath()
  const opening = new THREE.ShapeGeometry(mouth, 16).rotateX(-Math.PI / 2)
  const score = new THREE.EdgesGeometry(opening)
  return { body, bottom, shoulder, lid, tab, rivet, opening, score }
}

/* drag state shared with the window listeners; the can's screen box is refreshed every frame */
const drag = { on: false, x: 0, y: 0, vx: 0, vy: 0, last: 0, idle: 99 }
/* the orientation you give the can by hand, on top of its own slow turn */
const orient = new THREE.Quaternion()
const UP = new THREE.Vector3(0, 1, 0), RIGHT = new THREE.Vector3(1, 0, 0)
const qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qy = new THREE.Quaternion(), ID = new THREE.Quaternion()
function turn(ax: number, ay: number) {
  qa.setFromAxisAngle(UP, ax); qb.setFromAxisAngle(RIGHT, ay)
  orient.premultiply(qb).premultiply(qa).normalize()
}
const screen = { x0: 0, y0: 0, x1: 0, y1: 0 }
const box = new THREE.Box3()
const v = new THREE.Vector3()

let shared: ReturnType<typeof makeAssets> | null = null
function makeAssets() {
  const g = buildGeo()
  const labels = Object.fromEntries(FLAVORS.map((f) => [f.id, drawLabel(f)])) as Record<FlavorId, THREE.CanvasTexture>
  const drops = drawDroplets()
  const rough = drawRoughness()
  const labelMat = (map: THREE.Texture) => new THREE.MeshPhysicalMaterial({
    map, metalness: 1, roughness: 1, roughnessMap: rough, metalnessMap: rough,
    clearcoat: 1, clearcoatRoughness: 0.06,
    normalMap: drops, normalScale: new THREE.Vector2(0.28, 0.28),
    clearcoatNormalMap: drops, clearcoatNormalScale: new THREE.Vector2(0.6, 0.6),
  })
  const alu = new THREE.MeshPhysicalMaterial({ color: '#d9dde3', metalness: 1, roughness: 0.2, clearcoat: 0.6, clearcoatRoughness: 0.12, normalMap: drops, normalScale: new THREE.Vector2(0.35, 0.35) })
  const lid = new THREE.MeshStandardMaterial({ color: '#a9b0ba', metalness: 1, roughness: 0.38 })
  const tab = new THREE.MeshStandardMaterial({ color: '#dfe3e8', metalness: 1, roughness: 0.32, side: THREE.DoubleSide })
  const hole = new THREE.MeshBasicMaterial({ color: '#05070b' })
  const score = new THREE.LineBasicMaterial({ color: '#8a9099', transparent: true, opacity: 0.8 })
  const byFlavor = Object.fromEntries(FLAVORS.map((f) => [f.id, labelMat(labels[f.id])])) as Record<FlavorId, THREE.MeshPhysicalMaterial>
  // the webfont may land after the first paint: reprint the labels once it is ready
  document.fonts?.ready.then(() => FLAVORS.forEach((f) => { paintLabel(labels[f.id].image as HTMLCanvasElement, f); labels[f.id].needsUpdate = true }))
  return { g, labels, drops, rough, labelMat, byFlavor, mats: { alu, lid, tab, hole, score } }
}
export const assets = () => (shared ??= makeAssets())

/* a closed can standing still, for the line-up in the hero */
export function StillCan({ flavor, ...props }: { flavor: FlavorId } & React.ComponentProps<'group'>) {
  const { g, byFlavor, mats } = assets()
  return (
    <group {...props}>
      <group position-y={-3.1}>
        <mesh geometry={g.body} material={byFlavor[flavor]} rotation-y={-Math.PI / 2} />
        <mesh geometry={g.bottom} material={mats.alu} />
        <mesh geometry={g.shoulder} material={mats.alu} />
        <mesh geometry={g.lid} material={mats.lid} />
        <lineSegments geometry={g.score} material={mats.score} position={[0, 6.072, 0.61]} />
        <mesh geometry={g.rivet} material={mats.tab} position={[0, 6.08, -0.02]} />
        <mesh geometry={g.tab} material={mats.tab} rotation-y={Math.PI} position={[0, 6.1, -0.02]} />
      </group>
    </group>
  )
}

export function Can({ open }: { open: { current: number } }) {
  const { camera, size } = useThree()
  const { g, labels, drops, labelMat, mats: m } = assets()
  const mats = useMemo(() => ({ ...m, label: labelMat(labels.voltagem) }), [m, labelMat, labels])

  // swap the printed label when the flavour changes, with a quick spin
  const spin = useRef(0)
  const base = useRef(FRONT)
  const cur = useRef<FlavorId>('voltagem')

  const root = useRef<THREE.Group>(null)
  const swayAmp = useRef(0.75)
  const swayT = useRef(0)

  useEffect(() => {
    const inside = (e: PointerEvent) => e.clientX > screen.x0 && e.clientX < screen.x1 && e.clientY > screen.y0 && e.clientY < screen.y1
    const blocked = (e: PointerEvent) => !!(e.target as Element).closest?.('a,button,input,select,textarea,label,[role=radio],[role=switch],nav,header')
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || blocked(e) || !inside(e)) return
      drag.on = true; drag.x = e.clientX; drag.y = e.clientY; drag.vx = drag.vy = 0; drag.last = performance.now()
      if (e.pointerType === 'mouse') e.preventDefault()
      document.documentElement.style.cursor = 'grabbing'
    }
    const move = (e: PointerEvent) => {
      if (!drag.on) {
        if (e.pointerType === 'mouse') document.documentElement.style.cursor = !blocked(e) && inside(e) ? 'grab' : ''
        return
      }
      const now = performance.now()
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y
      drag.x = e.clientX; drag.y = e.clientY
      // mouse: free 360 in every direction. touch: sideways only, so the page still scrolls
      const ax = dx * 0.011, ay = e.pointerType === 'mouse' ? dy * 0.011 : 0
      turn(ax, ay)
      const k = 16 / Math.max(8, now - drag.last)
      drag.vx = ax * k; drag.vy = ay * k
      drag.last = now
      drag.idle = 0
    }
    const up = () => {
      if (!drag.on) return
      drag.on = false
      document.documentElement.style.cursor = ''
    }
    addEventListener('pointerdown', down)
    addEventListener('pointermove', move, { passive: true })
    addEventListener('pointerup', up)
    addEventListener('pointercancel', up)
    return () => {
      removeEventListener('pointerdown', down); removeEventListener('pointermove', move)
      removeEventListener('pointerup', up); removeEventListener('pointercancel', up)
    }
  }, [])
  const tabPivot = useRef<THREE.Group>(null)
  const hole = useRef<THREE.Mesh>(null)
  useFrame((_, dt) => {
    const f = getState().flavor
    if (f !== cur.current) { cur.current = f; spin.current = Math.PI * 2; mats.label.map = labels[f]; mats.label.needsUpdate = true }
    const r = root.current
    if (r) {
      const s = Math.min(spin.current, dt * 9 * Math.max(0.25, spin.current / (Math.PI * 2)))
      spin.current -= s
      base.current += s
      // after a drag the can keeps spinning and slows down
      if (!drag.on) {
        // let go mid-swipe and it keeps turning, slowing down
        if (Math.abs(drag.vx) + Math.abs(drag.vy) > 1e-4) turn(drag.vx, drag.vy)
        const d = Math.pow(0.05, dt); drag.vx *= d; drag.vy *= d
        drag.idle += dt
        // after a few quiet seconds it stands back up, front to the camera
        if (drag.idle > 4) orient.slerp(ID, 1 - Math.exp(-dt * 1.4))
      }
      // the slow product-shot sway fades out while you hold the can and comes back after a pause
      const target = drag.idle > 2.5 ? 0.75 : 0
      swayAmp.current += (target - swayAmp.current) * Math.min(1, dt * 1.2)
      swayT.current += dt * (swayAmp.current / 0.75)
      qy.setFromAxisAngle(UP, base.current + Math.sin(swayT.current * 0.45) * swayAmp.current)
      r.quaternion.copy(orient).multiply(qy)

      // screen box of the can, so a press on it starts a drag
      box.setFromObject(r)
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
      for (let i = 0; i < 8; i++) {
        v.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z).project(camera)
        const sx = (v.x * 0.5 + 0.5) * size.width, sy = (-v.y * 0.5 + 0.5) * size.height
        x0 = Math.min(x0, sx); x1 = Math.max(x1, sx); y0 = Math.min(y0, sy); y1 = Math.max(y1, sy)
      }
      const padX = (x1 - x0) * 0.08
      Object.assign(screen, { x0: x0 - padX, x1: x1 + padX, y0, y1 })
    }
    // tab lifts around its rivet, the opening darkens in
    const o = open.current
    if (tabPivot.current) tabPivot.current.rotation.x = o * 1.05
    if (hole.current) hole.current.scale.setScalar(Math.max(0.001, o))
    // condensation drifts down slowly
    drops.offset.y -= dt * 0.004
  })

  return (
    <>
    <group ref={root}>
    <group position-y={-3.1}>
      <mesh geometry={g.body} material={mats.label} rotation-y={-Math.PI / 2} />
      <mesh geometry={g.bottom} material={mats.alu} />
      <mesh geometry={g.shoulder} material={mats.alu} />
      <mesh geometry={g.lid} material={mats.lid} />
      <group position={[0, 6.065, -0.05]}>
        <mesh geometry={g.opening} material={mats.hole} position={[0, 0.006, 0.66]} ref={hole} />
        <lineSegments geometry={g.score} material={mats.score} position={[0, 0.007, 0.66]} />
      </group>
      <mesh geometry={g.rivet} material={mats.tab} position={[0, 6.08, -0.02]} />
      <group ref={tabPivot} position={[0, 6.1, -0.02]}>
        <mesh geometry={g.tab} material={mats.tab} rotation-y={Math.PI} position={[0, 0, 0]} />
      </group>
    </group>
    </group>
    <mesh rotation-x={-Math.PI / 2} position-y={-3.14} material={shadowMat}><circleGeometry args={[2.6, 48]} /></mesh>
    </>
  )
}

export const shadowMat = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128
  const x = c.getContext('2d')!
  const gr = x.createRadialGradient(64, 64, 8, 64, 64, 64)
  gr.addColorStop(0, 'rgba(10,16,32,.55)'); gr.addColorStop(0.5, 'rgba(10,16,32,.2)'); gr.addColorStop(1, 'rgba(10,16,32,0)')
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128)
  return new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })
})()
