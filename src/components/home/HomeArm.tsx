'use client'

import { useLayoutEffect, useSyncExternalStore, type ReactNode } from 'react'

/**
 * The homepage test's two arms share one site. The story arm is drawn in the human
 * design, which is CSS keyed on <html data-design="human">, so the arm sets the
 * attribute for as long as its page is mounted and the current homepage clears it.
 * The inline script does the same while the HTML is parsed, ahead of hydration.
 */
const apply = (story: boolean) => {
  const root = document.documentElement
  if (story) {
    root.setAttribute('data-design', 'human')
    root.setAttribute('data-home-arm', 'story')
  } else if (root.hasAttribute('data-home-arm')) {
    root.removeAttribute('data-design')
    root.removeAttribute('data-home-arm')
  }
}

const script = (story: boolean) =>
  story
    ? "(function(){var d=document.documentElement;d.setAttribute('data-design','human');d.setAttribute('data-home-arm','story')})();"
    : "(function(){var d=document.documentElement;if(d.hasAttribute('data-home-arm')){d.removeAttribute('data-design');d.removeAttribute('data-home-arm')}})();"

export function HomeArm({ arm }: { arm: 'control' | 'story' }) {
  const story = arm === 'story'
  useLayoutEffect(() => {
    apply(story)
    return () => apply(false)
  }, [story])
  return <script dangerouslySetInnerHTML={{ __html: script(story) }} />
}

/** For the header: is the story arm's homepage the page on screen? */
export function subscribeHomeArm(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-home-arm'] })
  return () => observer.disconnect()
}
export const readHomeArm = () => document.documentElement.getAttribute('data-home-arm') === 'story'

/** Renders its children only on the story arm's homepage. */
export function WhenStoryArm({ children }: { children: ReactNode }) {
  return useSyncExternalStore(subscribeHomeArm, readHomeArm, () => false) ? children : null
}
