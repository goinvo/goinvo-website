'use client'

import { useEffect } from 'react'
import { trackDiscoveryFormStart, trackEvent } from '@/lib/analytics'

// Control's arrow links already report their own clicks. Its project cards
// and the story page's work links share this delegated handler.
export function StoryTracking({ variant = 'story' }: { variant?: 'story' | 'control' }) {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return
      const link = event.target.closest<HTMLAnchorElement>('a[href]')
      if (!link || !link.closest(variant === 'story' ? '#human-main' : '[data-experiment-section]')) return
      if (link.hasAttribute('data-work-click-tracked')) return
      if (link.origin !== window.location.origin && link.origin !== 'https://www.goinvo.com' && link.origin !== 'https://goinvo.com') return
      if (!/^\/work(?:\/|$)/.test(link.pathname)) return

      const section = link.closest('[data-experiment-section]')?.getAttribute('data-experiment-section') ?? 'content'
      trackEvent('view_work_click', {
        link_text: (link.getAttribute('aria-label') || link.textContent || '').trim().slice(0, 80),
        click_location: `${variant}-${section}`,
        destination: link.pathname,
      })
    }
    let started = false
    const onBlur = () => {
      const active = document.activeElement
      if (started || !(active instanceof HTMLIFrameElement) || !active.closest('#contact')) return
      started = true
      trackDiscoveryFormStart({ form_name: 'home_contact', form_location: 'story-contact' })
    }
    document.addEventListener('click', onClick, true)
    if (variant === 'story') window.addEventListener('blur', onBlur)
    return () => {
      document.removeEventListener('click', onClick, true)
      window.removeEventListener('blur', onBlur)
    }
  }, [variant])
  return null
}
