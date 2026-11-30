'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import { outlineLevels } from '@/lib/headingOutline'

/**
 * Announces every heading at its place in the page's outline (src/lib/headingOutline.ts),
 * by setting aria-level where a tag skips a level. Nothing visual changes. Runs again when
 * the page or its content changes.
 */
export function HeadingOutline() {
  const pathname = usePathname()
  useEffect(() => {
    let timer = 0
    const apply = () => {
      const headings = [...document.querySelectorAll<HTMLElement>('h1, h2, h3, h4, h5, h6')].filter(node => !node.closest('dialog, [aria-hidden="true"], [hidden], [data-review-ui]') && node.getClientRects().length > 0)
      const levels = outlineLevels(headings.map(node => Number(node.tagName[1])))
      headings.forEach((node, index) => {
        const wanted = levels[index] === Number(node.tagName[1]) ? null : String(levels[index])
        if (node.getAttribute('aria-level') === wanted) return
        if (wanted) node.setAttribute('aria-level', wanted)
        else node.removeAttribute('aria-level')
      })
    }
    const schedule = () => { clearTimeout(timer); timer = window.setTimeout(apply, 150) }
    apply()
    // Content arrives late (page transitions, live CMS updates, opened panels).
    const observer = new MutationObserver(schedule)
    observer.observe(document.body, { childList: true, subtree: true })
    return () => { clearTimeout(timer); observer.disconnect() }
  }, [pathname])
  return null
}
