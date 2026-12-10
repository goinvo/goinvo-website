import { notFound } from 'next/navigation'
import { HomeStory } from '@/components/home-story/HomeStory'
import { HomeArm } from '@/components/home/HomeArm'
import { StoryTracking } from '@/components/home-story/StoryTracking'
import { ExperimentExposure } from '@/components/analytics/ExperimentExposure'
import { getExperimentExposure, getPrecomputedExperimentVariant } from '@/lib/experiments/registry'
import { homeSearchEnabled } from '@/lib/designSwitch'
import { metadata as homeMetadata } from '@/app/(main)/page'

// The story arm of the homepage test, served at / by the proxy's rewrite. It stays
// indexable and canonical to /, like the /__exp route.
export const metadata = {
  ...homeMetadata,
  alternates: { canonical: '/' },
}

export default async function StoryHomePage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>
  searchParams: Promise<{ work?: string }>
}) {
  const { code } = await params
  const assignment = await getPrecomputedExperimentVariant('/', code)
  // Only a code the proxy signed for the story arm opens this page.
  // eslint-disable-next-line no-restricted-syntax -- Flags SDK values are not Sanity stega-encoded fields.
  if (!assignment || assignment.variant !== 'story') notFound()
  // The chosen prototype lives in the address, so Back from its case study returns to it.
  const { work } = await searchParams
  return (
    <>
      <HomeArm arm="story" />
      <ExperimentExposure experiment={getExperimentExposure(assignment.experiment, 'story', '/')} />
      <StoryTracking />
      <HomeStory variant="human" hero="simple" teamMembers={[]} work={work} search={homeSearchEnabled()} />
    </>
  )
}
