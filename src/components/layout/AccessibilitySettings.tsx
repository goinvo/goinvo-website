'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { MotionConfig } from 'framer-motion'
import { cn } from '@/lib/utils'
import { ACCESS_DEFAULTS, SCROLL_MULTIPLIERS, type AccessPrefs } from '@/lib/accessPrefs'
import { setAccessPrefs, useAccessPrefs } from '@/lib/useAccessPrefs'

const control = 'flex min-h-12 min-w-12 cursor-pointer items-center justify-center bg-transparent text-black hover:bg-tertiary-lightest focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-primary'

const settings: { key: Exclude<keyof AccessPrefs, 'motion' | 'scrollMultiplier'>; label: string; hint: string }[] = [
  { key: 'text', label: 'Larger text', hint: 'Body text about an eighth larger.' },
  { key: 'contrast', label: 'Higher contrast', hint: 'Darker grey text, borders and links.' },
  { key: 'links', label: 'Underline links', hint: 'Links in text and menus are underlined.' },
  { key: 'spacing', label: 'Wider text spacing', hint: 'More room between letters, words and lines.' },
]

function Switch({ name, label, hint, on, toggle }: { name: string; label: string; hint: string; on: boolean; toggle: () => void }) {
  return <button type="button" role="switch" aria-checked={on} data-access-setting={name} aria-describedby={`access-${name}-hint`} onClick={toggle} className="flex min-h-12 w-full cursor-pointer items-center justify-between gap-4 bg-transparent px-3 py-2 text-left text-base text-black hover:bg-tertiary-lightest focus-visible:outline-2 focus-visible:outline-offset-[-3px] focus-visible:outline-primary">
    <span><span className="block">{label}</span><span id={`access-${name}-hint`} className="block text-sm text-gray">{hint}</span></span>
    <span aria-hidden="true" data-access-track className={cn('flex h-6 w-10 shrink-0 items-center rounded-full border border-black p-1', on ? 'bg-secondary' : 'bg-white')}><span className={cn('h-3.5 w-3.5 rounded-full', on ? 'translate-x-4 bg-white' : 'bg-black')} /></span>
  </button>
}

/** Framer Motion follows the visitor's motion choice, on every page. */
export function AccessMotion({ children }: { children: ReactNode }) {
  const { motion } = useAccessPrefs()
  return <MotionConfig reducedMotion={motion === 'low' ? 'always' : motion === 'full' ? 'never' : 'user'}>{children}</MotionConfig>
}

/**
 * The accessibility settings, on every page: a button above the chat widget that opens a
 * dialog of switches. Each choice is remembered and applies site-wide (src/lib/accessPrefs.ts).
 */
export function AccessibilitySettings() {
  const dialog = useRef<HTMLDialogElement>(null)
  const prefs = useAccessPrefs()
  // The system's own motion setting, shown as the switch's state until the visitor chooses.
  const [systemLow, setSystemLow] = useState(false)
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setSystemLow(media.matches)
    sync()
    media.addEventListener('change', sync)
    return () => media.removeEventListener('change', sync)
  }, [])
  const low = prefs.motion ? prefs.motion === 'low' : systemLow
  useEffect(() => {
    if (prefs.scrollMultiplier === 1) return
    function onWheel(event: WheelEvent) {
      if (!event.cancelable || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !event.deltaY || event.deltaX) return
      const page = document.scrollingElement
      if (!page || document.querySelector('dialog[open], [aria-modal="true"]') ||
          [document.body, page].some(el => ['hidden', 'clip'].includes(getComputedStyle(el).overflowY))) return
      // Leave controls and nested scrolling areas to the browser.
      for (const el of event.composedPath()) {
        if (el === page || el === document.body) break
        if (!(el instanceof Element)) continue
        if (el.matches('input, select, textarea, [contenteditable]:not([contenteditable="false"])')) return
        if (el.scrollHeight > el.clientHeight && /^(auto|scroll|overlay)$/.test(getComputedStyle(el).overflowY)) return
      }
      const unit = event.deltaMode === WheelEvent.DOM_DELTA_PAGE ? page.clientHeight :
        event.deltaMode === WheelEvent.DOM_DELTA_LINE ? parseFloat(getComputedStyle(page).lineHeight) || 16 : 1
      event.preventDefault()
      window.scrollBy({ top: event.deltaY * unit * prefs.scrollMultiplier, behavior: 'instant' })
    }
    window.addEventListener('wheel', onWheel, { passive: false })
    return () => window.removeEventListener('wheel', onWheel)
  }, [prefs.scrollMultiplier])
  const changed = prefs.scrollMultiplier !== 1 || prefs.motion !== null || settings.some(setting => prefs[setting.key])

  function toggleMotion() {
    const motion = low ? 'full' : 'low'
    setAccessPrefs({ motion })
    // A `?motion=` in the address would win over the choice on the next load: keep it in step.
    const url = new URL(location.href)
    if (url.searchParams.has('motion')) { url.searchParams.set('motion', motion); history.replaceState(history.state, '', url) }
  }
  function reset() {
    setAccessPrefs(ACCESS_DEFAULTS)
    const url = new URL(location.href)
    if (url.searchParams.has('motion')) { url.searchParams.delete('motion'); history.replaceState(history.state, '', url) }
  }

  return <aside data-ui data-access-ui aria-label="Accessibility tools" className="pointer-events-none fixed inset-0 z-[70] text-black print:hidden">
    {/* Sits above the site's chat widget, which owns the bottom-right corner. */}
    <div className="pointer-events-auto absolute bottom-24 right-2 flex flex-col items-center gap-1 rounded-full bg-white shadow-[0_2px_12px_#24434d40] md:flex-row">
      <button type="button" className={cn(control, 'rounded-full')} aria-label="Accessibility settings" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="4.5" r="2" /><path d="M4 9h16M12 8v7m0-5-4 10m4-10 4 10" /></svg>
      </button>
    </div>
    <dialog ref={dialog} aria-labelledby="access-title" className="pointer-events-auto fixed bottom-4 left-auto right-4 top-auto m-0 max-h-[calc(100dvh-32px)] w-[360px] max-w-[calc(100vw-32px)] flex-col overflow-hidden bg-white p-6 open:flex text-black shadow-[0_4px_32px_#24434d33] backdrop:bg-[#24434d20] md:right-6">{/* taste-skill-ignore: a real modal dialog. The switches scroll; the title and Reset stay in view. */}
      <div className="mb-3 flex shrink-0 items-center justify-between gap-4"><h2 id="access-title" className="m-0 font-sans text-xl font-normal">Accessibility</h2><button type="button" className={control} aria-label="Close accessibility settings" onClick={() => dialog.current?.close()}>×</button></div>
      <p className="mb-4 mt-0 shrink-0 text-sm text-gray">Your choices are saved in this browser and apply to every page.</p>
      <div data-access-list className="flex min-h-0 flex-col gap-1 overflow-auto">
        <Switch name="motion" label="Low motion" hint="Stops scroll effects and page transitions." on={low} toggle={toggleMotion} />
        <label className="flex min-h-12 items-center justify-between gap-3 px-3 py-2 text-base">
          <span>Scroll speed<span className="block text-sm text-gray">Faster wheel scrolling and fewer swipes through animations.</span></span>
          <select data-access-setting="scrollMultiplier" value={prefs.scrollMultiplier}
            onChange={event => setAccessPrefs({ scrollMultiplier: SCROLL_MULTIPLIERS.find(speed => String(speed) === event.target.value) ?? 1 })}
            className="min-h-11 rounded border border-gray bg-white px-2 text-black">
            {SCROLL_MULTIPLIERS.map(speed => <option key={speed} value={speed}>{speed}&times;{speed === 1 ? ' (default)' : ''}</option>)}
          </select>
        </label>
        {settings.map(setting => <Switch key={setting.key} name={setting.key} label={setting.label} hint={setting.hint} on={prefs[setting.key]} toggle={() => setAccessPrefs({ [setting.key]: !prefs[setting.key] })} />)}
      </div>
      <button type="button" data-access-reset disabled={!changed} onClick={reset} className={cn(control, 'mt-4 w-full shrink-0 border border-black px-3 text-base disabled:cursor-default disabled:opacity-40')}>Reset to defaults</button>
    </dialog>
  </aside>
}
