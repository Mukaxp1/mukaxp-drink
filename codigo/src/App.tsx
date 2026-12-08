import { lazy, Suspense, useEffect } from 'react'
import Lenis from 'lenis'

import { Hero } from '@/sections/Hero'
import { Nav } from '@/sections/Nav'
import { Inside } from '@/sections/Inside'
import { Flavors } from '@/sections/Flavors'
import { Nutrition } from '@/sections/Nutrition'
import { Buy } from '@/sections/Buy'
import { Faq } from '@/sections/Faq'
import { Footer } from '@/sections/Footer'
import { flavorOf, getState } from '@/three/store'

const Scene = lazy(() => import('@/three/Scene').then((m) => ({ default: m.Scene })))

export default function App() {
  useEffect(() => {
    let lenis: Lenis | null = null
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      lenis = new Lenis({ lerp: 0.1, anchors: true })
      const raf = (t: number) => { lenis?.raf(t); requestAnimationFrame(raf) }
      requestAnimationFrame(raf)
    }
    // the ground follows the screen's middle: night over the nutrition table, the flavour's tint over the flavours
    const night = document.getElementById('ficha')!
    const flav = document.getElementById('sabores')!
    let last = '', id = 0
    const inMid = (el: HTMLElement) => { const r = el.getBoundingClientRect(), m = innerHeight / 2; return r.top < m && r.bottom > m }
    const tick = () => {
      const g = inMid(night) ? 'var(--color-night)' : inMid(flav) ? flavorOf(getState().flavor).tint : 'var(--color-paper)'
      if (g !== last) { last = g; document.documentElement.style.setProperty('--ground', g) }
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => { cancelAnimationFrame(id); lenis?.destroy() }
  }, [])

  return (
    <>
      <a className="skip" href="#main">Pular para o conteúdo</a>
      <Suspense fallback={null}>
        <Scene />
      </Suspense>
      <div className="relative z-20"><Nav /></div>
      <main id="main" className="relative z-10">
        <Hero />
        <Inside />
        <Flavors />
        <Nutrition />
        <Buy />
        <Faq />
      </main>
      <Footer />
    </>
  )
}
