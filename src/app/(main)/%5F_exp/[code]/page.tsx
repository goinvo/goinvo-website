import { generatePermutations } from 'flags/next'
import { HomePageRenderer } from '@/components/home/HomePageRenderer'
import { getMarketingFlagsSecret, marketingExperimentFlags } from '@/flags'
import { HOME_STORY_CONTROL_HERO, getExperimentExposure, getPrecomputedExperimentVariant } from '@/lib/experiments/registry'
import { StoryTracking } from '@/components/home-story/StoryTracking'
import { HomeArm } from '@/components/home/HomeArm'
import { ExperimentExposure } from '@/components/analytics/ExperimentExposure'
import { metadata as homeMetadata } from '@/app/(main)/page'

export const revalidate = 3600
export const dynamicParams = true
// This route renders the real homepage content, served at / via the A/B rewrite,
// so it MUST stay indexable — a `noindex` here silently de-indexed the homepage.
// Canonicalize to / so search engines index the homepage and consolidate the
// internal /__exp variant URLs onto it (Google's recommended A/B-test setup).
export const metadata = {
  ...homeMetadata,
  alternates: { canonical: '/' },
}

export async function generateStaticParams() {
  const secret = getMarketingFlagsSecret()
  if (!secret) return []

  const codes = await generatePermutations(marketingExperimentFlags, null, secret)
  return codes.map((code) => ({ code }))
}

// The current homepage: the control arm of the story test, with one fixed hero.
export default async function ExperimentHomePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params
  const assignment = await getPrecomputedExperimentVariant('/', code)
  return (
    <>
      <HomeArm arm="control" />
      {assignment && <ExperimentExposure experiment={getExperimentExposure(assignment.experiment, 'control', '/')} />}
      {assignment && <StoryTracking variant="control" />}
      <HomePageRenderer heroVariant={HOME_STORY_CONTROL_HERO} />
    </>
  )
}
