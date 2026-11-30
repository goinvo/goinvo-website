'use client'

/** The live accessibility settings: one store shared by the settings dialog, the homepage
 * and `useReducedMotion`. The record's shape and the before-paint script: accessPrefs.ts. */
import { useSyncExternalStore } from 'react'
import { ACCESS_DEFAULTS, ACCESS_KEY, applyAccessPrefs, readStored, type AccessPrefs } from '@/lib/accessPrefs'

let current: AccessPrefs | null = null
const listeners = new Set<() => void>()

function snapshot(): AccessPrefs {
  if (current) return current
  try { current = readStored(localStorage, location.search) } catch { current = ACCESS_DEFAULTS }
  return current
}

export function setAccessPrefs(patch: Partial<AccessPrefs>) {
  current = { ...snapshot(), ...patch }
  applyAccessPrefs(document.documentElement, current)
  try { localStorage.setItem(ACCESS_KEY, JSON.stringify(current)) } catch { /* The settings still apply for this visit. */ }
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  // Another tab changed the settings: follow it.
  const sync = (event: StorageEvent) => {
    if (event.key !== ACCESS_KEY) return
    current = null
    applyAccessPrefs(document.documentElement, snapshot())
    for (const each of listeners) each()
  }
  addEventListener('storage', sync)
  return () => { listeners.delete(listener); removeEventListener('storage', sync) }
}

const serverSnapshot = () => ACCESS_DEFAULTS

/** The settings, live. On the server and during hydration these are the defaults. */
export function useAccessPrefs(): AccessPrefs {
  return useSyncExternalStore(subscribe, snapshot, serverSnapshot)
}
