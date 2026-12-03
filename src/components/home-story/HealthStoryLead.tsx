"use client"

import { useEffect, useRef } from 'react'
import { mountHealthStory } from './healthStoryScene'

export function HealthStoryLead({ low }: { low: boolean }) {
  const host = useRef<HTMLElement>(null)
  const scene = useRef<ReturnType<typeof mountHealthStory> | null>(null)
  const initialMotion = useRef(low)

  useEffect(() => {
    if (!host.current) return
    const mounted = mountHealthStory(host.current, initialMotion.current)
    scene.current = mounted
    return () => {
      mounted.dispose()
      scene.current = null
    }
  }, [])

  useEffect(() => { scene.current?.setMotion(low) }, [low])

  return <section id="lead" ref={host} aria-label="Healthcare design at GoInvo" className="-mx-7 bg-tertiary text-white md:mx-0">
    <div className="mx-auto max-w-6xl px-7 py-28">
      <h1 className="font-serif text-6xl">Design is the backbone of better care.</h1>
      <p>We untangle complexity so care teams can see what matters and decide what to do next.</p>
      <a href="#human">Explore the work ↓</a>
    </div>
  </section>
}
