'use client'

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type ReactNode,
} from 'react'
import Lenis from 'lenis'
import styles from './landing.module.css'

interface SmoothScrollContextValue {
  scrollToSection: (targetId: string) => void
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  scrollToSection: () => {},
})

export function useSmoothScroll() {
  return useContext(SmoothScrollContext)
}

export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null)

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    if (prefersReducedMotion) {
      return
    }

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => 1 - Math.pow(1 - t, 4),
      smoothWheel: true,
      touchMultiplier: 1.5,
    })

    lenisRef.current = lenis

    let rafId = 0
    const raf = (time: number) => {
      lenis.raf(time)
      rafId = window.requestAnimationFrame(raf)
    }
    rafId = window.requestAnimationFrame(raf)

    return () => {
      window.cancelAnimationFrame(rafId)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [])

  const scrollToSection = useCallback((targetId: string) => {
    const cleanId = targetId.replace(/^#/, '')
    const el = document.getElementById(cleanId)
    if (!el) return

    const triggerReveal = () => {
      el.classList.remove(styles.sectionReveal)
      // Force reflow so the subtle entrance animation replays cleanly
      void el.offsetWidth
      el.classList.add(styles.sectionReveal)
    }

    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, {
        offset: -76,
        duration: 1.35,
        easing: (t: number) =>
          t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
        onComplete: triggerReveal,
      })
      window.setTimeout(triggerReveal, 260)
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      triggerReveal()
    }
  }, [])

  return (
    <SmoothScrollContext.Provider value={{ scrollToSection }}>
      {children}
    </SmoothScrollContext.Provider>
  )
}
