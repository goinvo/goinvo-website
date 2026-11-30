import { describe, expect, it } from 'vitest'
import { execSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { ACCESS_KEY, ACCESS_SCRIPT, applyAccessPrefs, readStored } from '@/lib/accessPrefs'

/**
 * The accessibility settings are applied twice: by an inline script before first paint,
 * and by the store once the page is running. If the two disagree, a setting flashes off
 * and on at every page load, or is applied by one and never by the other.
 */
function attributesFromScript(stored: Record<string, string>, search = '') {
  const attributes: Record<string, string> = {}
  const document = { documentElement: { setAttribute: (name: string, value: string) => { attributes[name] = value } } }
  const localStorage = { getItem: (key: string) => stored[key] ?? null }
  new Function('document', 'localStorage', 'location', ACCESS_SCRIPT)(document, localStorage, { search })
  return attributes
}

function attributesFromStore(stored: Record<string, string>, search = '') {
  const attributes: Record<string, string> = {}
  const root = { setAttribute: (name: string, value: string) => { attributes[name] = value }, removeAttribute: (name: string) => { delete attributes[name] } }
  applyAccessPrefs(root, readStored({ getItem: key => stored[key] ?? null }, search))
  return attributes
}

const cases: [string, Record<string, string>, string?][] = [
  ['nothing stored', {}],
  ['everything on', { [ACCESS_KEY]: JSON.stringify({ motion: 'low', text: true, contrast: true, links: true, spacing: true }) }],
  ['motion full only', { [ACCESS_KEY]: JSON.stringify({ motion: 'full' }) }],
  ['everything off', { [ACCESS_KEY]: JSON.stringify({ motion: null, text: false, contrast: false, links: false, spacing: false }) }],
  ['values of the wrong type', { [ACCESS_KEY]: JSON.stringify({ motion: 'fast', text: 'yes', contrast: 1, links: null }) }],
  ['a damaged record', { [ACCESS_KEY]: '{not json' }],
  ['a record that is not an object', { [ACCESS_KEY]: '"low"' }],
  ['the homepage\'s earlier keys', { 'goinvo-human-home-motion': 'low', 'goinvo-human-large-text': 'true' }],
  ['a new record beside the earlier keys', { [ACCESS_KEY]: JSON.stringify({ text: false }), 'goinvo-human-large-text': 'true' }],
  ['?motion= over a stored choice', { [ACCESS_KEY]: JSON.stringify({ motion: 'low', links: true }) }, '?motion=full'],
  ['?motion= with nothing stored', {}, '?motion=low'],
  ['an unknown ?motion=', { [ACCESS_KEY]: JSON.stringify({ motion: 'low' }) }, '?motion=wild'],
]

describe('accessibility settings: the before-paint script and the store agree', () => {
  for (const [name, stored, search] of cases) {
    it(name, () => {
      expect(attributesFromScript(stored, search)).toEqual(attributesFromStore(stored, search))
    })
  }

  it('the cases are not all empty (the comparison is live)', () => {
    expect(attributesFromScript(cases[1][1])).toEqual({
      'data-access-motion': 'low', 'data-access-text': 'large', 'data-access-contrast': 'more', 'data-access-links': 'underline', 'data-access-spacing': 'wide',
    })
    expect(attributesFromScript(cases[7][1])).toEqual({ 'data-access-motion': 'low', 'data-access-text': 'large' })
    expect(attributesFromScript(cases[9][1], cases[9][2])).toEqual({ 'data-access-motion': 'full', 'data-access-links': 'underline' })
  })
})

describe('accessibility settings: every attribute the store writes has CSS behind it', () => {
  const css = readFileSync(join(__dirname, '..', 'src', 'app', 'access.css'), 'utf8')
  for (const selector of ["[data-access-motion='low']", "[data-access-text='large']", "[data-access-contrast='more']", "[data-access-links='underline']", "[data-access-spacing='wide']"]) {
    it(selector, () => { expect(css).toContain(selector) })
  }
})

describe('accessibility settings: one hook decides reduced motion', () => {
  it('no component asks Framer Motion directly', () => {
    const files = execSync('git ls-files src', { cwd: join(__dirname, '..'), encoding: 'utf8' }).split('\n').filter(file => /\.(ts|tsx)$/.test(file) && file !== 'src/lib/motion.ts')
    const offenders = files.filter(file => /import\s*\{[^}]*\buseReducedMotion\b[^}]*\}\s*from\s*'framer-motion'/.test(readFileSync(join(__dirname, '..', file), 'utf8')))
    expect(offenders).toEqual([])
  })
})
