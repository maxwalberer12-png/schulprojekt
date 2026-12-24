'use client'

import { useEffect, useRef } from 'react'

/** Progressive enhancement: pending content is never hidden, even if IO fails. */
export function SiteMotion() {
  const marker = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const root = marker.current?.closest<HTMLElement>('.site-root')
    if (!root) return
    const preference = matchMedia('(prefers-reduced-motion: reduce)')
    let observer: IntersectionObserver | undefined
    const seen = new WeakSet<HTMLElement>()
    const nodes = Array.from(
      root.querySelectorAll<HTMLElement>(
        '.section-heading > *, .bento-card, .dark-band-step, .compare-card, .catalog-preview, .product-grid > figure, .feature-notes > article, .subject-list > article, .process > h2, .three-col > article, .gallery-grid > article, .pilot-note > h2, .pilot-note > p, .example-page > div, .closing > *'
      )
    )

    const clear = () => {
      observer?.disconnect()
      nodes.forEach(node => {
        delete node.dataset.reveal
        node.style.removeProperty('--reveal-delay')
      })
    }

    const setup = () => {
      clear()
      if (preference.matches || typeof IntersectionObserver === 'undefined') return
      try {
        observer = new IntersectionObserver(
          entries => {
            entries.forEach(entry => {
              if (!entry.isIntersecting) return
              const node = entry.target as HTMLElement
              seen.add(node)
              node.dataset.reveal = 'revealed'
              observer?.unobserve(node)
            })
          },
          { threshold: 0.04, rootMargin: '0px 0px -32px 0px' }
        )
        nodes.forEach(node => {
          // Above-fold content, anchor targets and the hero remain immediately readable.
          if (seen.has(node) || node.getBoundingClientRect().top < innerHeight || node.closest(':target')) return
          node.dataset.reveal = 'pending'
          const siblings = node.parentElement ? Array.from(node.parentElement.children) : []
          node.style.setProperty('--reveal-delay', `${Math.min(siblings.indexOf(node) * 65, 220)}ms`)
          observer?.observe(node)
        })
      } catch {
        clear()
      }
    }

    // Subtle scroll progress hairline & sticky header elevation.
    let scrollFrame = 0
    const updateScrollState = () => {
      scrollFrame = 0
      const doc = document.documentElement
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight)
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll))
      root.style.setProperty('--scroll-progress', progress.toFixed(4))
      if (window.scrollY > 12) {
        root.dataset.scrolled = 'true'
      } else {
        delete root.dataset.scrolled
      }
    }
    const onScroll = () => {
      if (scrollFrame) return
      scrollFrame = requestAnimationFrame(updateScrollState)
    }

    // Let the browser own URL, history, focus and fragment targeting. Only enhance
    // the resulting scroll; no wheel/touch/popstate handlers or global CSS.
    let frame = 0
    const anchor = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey ||
        preference.matches
      )
        return
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href]') : null
      if (
        !link ||
        !root.contains(link) ||
        link.classList.contains('skip') ||
        link.hasAttribute('download') ||
        (link.target && link.target !== '_self')
      )
        return
      const url = new URL(link.href, location.href)
      if (url.origin !== location.origin || url.pathname !== location.pathname || url.search !== location.search || !url.hash)
        return
      let target: HTMLElement | null
      try {
        target = document.getElementById(decodeURIComponent(url.hash.slice(1)))
      } catch {
        return
      }
      if (!target || !root.contains(target)) return
      const x = scrollX
      const y = scrollY
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => {
        if (event.defaultPrevented || preference.matches || location.hash !== url.hash) return
        const endX = scrollX
        const endY = scrollY
        scrollTo({ left: x, top: y, behavior: 'instant' as ScrollBehavior })
        scrollTo({ left: endX, top: endY, behavior: 'smooth' })
      })
    }

    setup()
    updateScrollState()
    preference.addEventListener('change', setup)
    window.addEventListener('scroll', onScroll, { passive: true })
    root.addEventListener('click', anchor)
    return () => {
      cancelAnimationFrame(frame)
      cancelAnimationFrame(scrollFrame)
      clear()
      delete root.dataset.scrolled
      root.style.removeProperty('--scroll-progress')
      preference.removeEventListener('change', setup)
      window.removeEventListener('scroll', onScroll)
      root.removeEventListener('click', anchor)
    }
  }, [])
  return <span ref={marker} data-site-motion="" hidden />
}
