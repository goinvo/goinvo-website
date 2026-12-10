import React from 'react'
import { describe, expect, it, vi } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { assignHomeHeroVariant, assignHomeStoryVariant, getMarketingFlagsSecret, marketingExperimentFlags } from '@/flags'
import { serialize } from 'flags/next'
import { getExperimentExposure, getPrecomputedExperimentVariant, homeHeroExperiment, homeStoryExperiment } from '@/lib/experiments/registry'
import { getExperimentRewritePath, getStoryRewritePath, shouldProxyMarketingExperiment } from '@/lib/experiments/proxy'
import { validateExperimentBeacon } from '@/lib/marketing/beaconValidation'
import { HomeConceptContent } from '@/components/home/HomeConceptContent'

/**
 * The component's props parameter is optional (`= {}`), which makes
 * createElement infer an empty props type and reject `heroVariant`. Naming the
 * props explicitly keeps the test honest without changing the component.
 */
const renderHome = (heroVariant: 'control' | 'runway') =>
  renderToStaticMarkup(
    React.createElement(HomeConceptContent as (props: Parameters<typeof HomeConceptContent>[0] & object) => React.ReactElement, {
      heroVariant,
    }),
  )

vi.mock('@/components/home/HomeConceptInteractions', () => ({ HomeConceptInteractions: () => null }))
vi.mock('@/components/home/HomeConceptCalendlyCta', () => ({ HomeConceptCalendlyCta: () => null }))

describe('homepage hero experiment', () => {
  it('assigns stable, balanced cohorts with a safe missing-visitor fallback', () => {
    const visitors = Array.from({ length: 10000 }, (_, index) => `visitor-${index}`)
    const treatment = visitors.filter((id) => assignHomeHeroVariant(id) === 'runway').length
    expect(treatment).toBeGreaterThan(4800)
    expect(treatment).toBeLessThan(5200)
    for (const id of visitors.slice(0, 100)) expect(assignHomeHeroVariant(id)).toBe(assignHomeHeroVariant(id))
    expect(assignHomeHeroVariant()).toBe('control')
    console.log(`Checked 10,000 assignments: ${10000 - treatment} control / ${treatment} runway`)
  })

  it('splits the story test evenly, on a seed of its own', () => {
    const visitors = Array.from({ length: 10000 }, (_, index) => `visitor-${index}`)
    const story = visitors.filter((id) => assignHomeStoryVariant(id) === 'story')
    expect(story.length).toBeGreaterThan(4800)
    expect(story.length).toBeLessThan(5200)
    expect(assignHomeStoryVariant()).toBe('control')
    // Independent of the hero test's cohorts: about half of each old cohort lands in each arm.
    const fromRunway = story.filter((id) => assignHomeHeroVariant(id) === 'runway').length / story.length
    expect(fromRunway).toBeGreaterThan(0.45)
    expect(fromRunway).toBeLessThan(0.55)
  })

  it.each(['control', 'story'] as const)('decodes the %s arm of the story test and accepts its analytics', async (variant) => {
    const code = await serialize(marketingExperimentFlags, ['control', 'present', 'control', variant], getMarketingFlagsSecret())
    expect(await getPrecomputedExperimentVariant('/', code)).toMatchObject({ variant, experiment: homeStoryExperiment })
    const payload = getExperimentExposure(homeStoryExperiment, variant, '/')
    expect(validateExperimentBeacon({ ...payload, eventName: 'experiment_exposure' })).toMatchObject({ variant })
    expect(validateExperimentBeacon({ ...payload, eventName: 'discovery_call_booked' })).toMatchObject({ variant })
    expect(validateExperimentBeacon({ ...payload, measurement_key: 'old', eventName: 'experiment_exposure' })).toBeNull()
  })

  it('no longer counts the ended hero test', () => {
    const payload = getExperimentExposure(homeHeroExperiment, 'runway', '/')
    expect(validateExperimentBeacon({ ...payload, eventName: 'experiment_exposure' })).toBeNull()
  })

  it('sends each arm to its own route and never proxies those routes again', () => {
    expect(getStoryRewritePath('abc')).toBe('/__story/abc')
    expect(getExperimentRewritePath('/', 'abc')).toBe('/__exp/abc')
    expect(shouldProxyMarketingExperiment('/')).toBe(true)
    expect(shouldProxyMarketingExperiment('/__story/abc')).toBe(false)
    expect(shouldProxyMarketingExperiment('/__exp/abc')).toBe(false)
  })

  it('renders exactly one hero and keeps everything below it identical', () => {
    const control = renderHome('control')
    const runway = renderHome('runway')
    for (const html of [control, runway]) {
      expect(html.match(/<h1\b/g)).toHaveLength(1)
      expect(html.match(/data-experiment-section="hero"/g)).toHaveLength(1)
      expect(html).toContain('Book a discovery call')
      expect(html).toContain('Or see the work')
    }
    expect(control).toContain('Complex software that ships, and moves the numbers.')
    expect(control).not.toContain('Everything is designed')
    expect(runway).toContain('Everything is designed')
    expect(runway).not.toContain('Complex software that ships, and moves the numbers.')
    const belowHero = (html: string) => html.slice(html.indexOf('<section data-experiment-section="client-proof"'))
    expect(belowHero(control).length).toBeGreaterThan(1000)
    expect(belowHero(runway)).toBe(belowHero(control))
  })
})
