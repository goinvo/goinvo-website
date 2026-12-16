'use client'

import { useEffect } from 'react'
import { trackDiscoveryFormStart, trackEvent } from '@/lib/analytics'

/**
 * The story homepage's two test signals, read from the page instead of wired into every
 * link: a click through to the work (the event the current homepage sends for the same
 * act) and the first click into the contact form. The form is JotForm's, in an iframe,
 * so a click into it is seen as the window losing focus to that frame.
 */
export function StoryTracking() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.<HTMLAnchorElement>('#human-main a[href]')
      if (!link || !/^\/work(?:\/|$)/.test(link.pathname)) return
      if (link.origin !== window.location.origin && link.origin !== 'https://www.goinvo.com') return
      const section = link.closest('[data-experiment-section]')?.getAttribute('data-experiment-section') ?? 'story'
      trackEvent('view_work_click', { link_text: (link.textContent ?? '').trim().slice(0, 80), click_location: `story-${section}`, destination: link.getAttribute('href') ?? '' })
    }
    let started = false
    const onBlur = () => {
      const active = document.activeElement
      if (started || !(active instanceof HTMLIFrameElement) || !active.closest('#contact')) return
      started = true
      trackDiscoveryFormStart({ form_name: 'home_contact', form_location: 'story-contact' })
    }
    document.addEventListener('click', onClick, true)
    window.addEventListener('blur', onBlur)
    return () => {
      document.removeEventListener('click', onClick, true)
      window.removeEventListener('blur', onBlur)
    }
  }, [])
  return null
}
