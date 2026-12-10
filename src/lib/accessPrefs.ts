/**
 * The visitor's accessibility settings, site-wide. One record in localStorage, applied as
 * attributes on <html> before first paint by an inline script in the root layout (nothing
 * flashes, the server never reads it, pages stay static). Every visual difference is CSS
 * keyed on the attributes: src/app/access.css.
 *
 *   motion   'low' | 'full' | null   data-access-motion    null follows the system setting
 *   text     boolean                 data-access-text="large"
 *   contrast boolean                 data-access-contrast="more"
 *   links    boolean                 data-access-links="underline"
 *   spacing  boolean                 data-access-spacing="wide"
 *
 * This file is pure (the root layout, a server component, reads the script from it); the
 * live store and hook are in useAccessPrefs.ts.
 *
 * `?motion=low|full` overrides the stored motion choice for that visit (review links).
 */
export const SCROLL_MULTIPLIERS = [1, 1.5, 2, 3] as const
type ScrollMultiplier = typeof SCROLL_MULTIPLIERS[number]
export type AccessPrefs = { scrollMultiplier: ScrollMultiplier; motion: 'low' | 'full' | null; text: boolean; contrast: boolean; links: boolean; spacing: boolean }

export const ACCESS_KEY = 'goinvo-access'
export const ACCESS_DEFAULTS: AccessPrefs = { scrollMultiplier: 1, motion: null, text: false, contrast: false, links: false, spacing: false }

/** The attribute each setting writes, and the value it writes when on. */
export const ACCESS_ATTRIBUTES = {
  text: ['data-access-text', 'large'],
  contrast: ['data-access-contrast', 'more'],
  links: ['data-access-links', 'underline'],
  spacing: ['data-access-spacing', 'wide'],
} as const

/**
 * Runs in <head>, before paint. Kept as a string because it has to be inline; it must do
 * exactly what `readStored` + `applyAccessPrefs` do (tests/access-prefs.test.ts runs both
 * against the same storage and compares the attributes).
 */
export const ACCESS_SCRIPT = `(function(){try{var d=document.documentElement,p=null,m,q;try{p=JSON.parse(localStorage.getItem('${ACCESS_KEY}')||'null')}catch(e){}if(!p||typeof p!=='object'){p={};m=localStorage.getItem('goinvo-human-home-motion');if(m==='low'||m==='full')p.motion=m;if(localStorage.getItem('goinvo-human-large-text')==='true')p.text=true}q=new URLSearchParams(location.search).get('motion');if(q==='low'||q==='full')p.motion=q;if(p.motion==='low'||p.motion==='full')d.setAttribute('data-access-motion',p.motion);if(p.text===true)d.setAttribute('data-access-text','large');if(p.contrast===true)d.setAttribute('data-access-contrast','more');if(p.links===true)d.setAttribute('data-access-links','underline');if(p.spacing===true)d.setAttribute('data-access-spacing','wide')}catch(e){}})();`

type Store = Pick<Storage, 'getItem'>

/** The stored record, or the homepage's two earlier keys when there is none yet. */
export function readStored(storage: Store, search = ''): AccessPrefs {
  let raw: unknown = null
  try { raw = JSON.parse(storage.getItem(ACCESS_KEY) || 'null') } catch { /* A damaged record reads as none. */ }
  let stored: Partial<Record<keyof AccessPrefs, unknown>>
  if (raw && typeof raw === 'object') stored = raw
  else {
    stored = {}
    const motion = storage.getItem('goinvo-human-home-motion')
    if (motion === 'low' || motion === 'full') stored.motion = motion
    if (storage.getItem('goinvo-human-large-text') === 'true') stored.text = true
  }
  const asked = new URLSearchParams(search).get('motion')
  const motion = asked === 'low' || asked === 'full' ? asked : stored.motion
  return {
    motion: motion === 'low' || motion === 'full' ? motion : null,
    scrollMultiplier: SCROLL_MULTIPLIERS.find(speed => speed === stored.scrollMultiplier) ?? 1,
    text: stored.text === true,
    contrast: stored.contrast === true,
    links: stored.links === true,
    spacing: stored.spacing === true,
  }
}

export function applyAccessPrefs(root: Pick<Element, 'setAttribute' | 'removeAttribute'>, prefs: AccessPrefs) {
  if (prefs.motion) root.setAttribute('data-access-motion', prefs.motion)
  else root.removeAttribute('data-access-motion')
  for (const key of Object.keys(ACCESS_ATTRIBUTES) as (keyof typeof ACCESS_ATTRIBUTES)[]) {
    const [name, value] = ACCESS_ATTRIBUTES[key]
    if (prefs[key]) root.setAttribute(name, value)
    else root.removeAttribute(name)
  }
}
