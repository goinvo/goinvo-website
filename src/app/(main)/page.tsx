import type { Metadata } from 'next'
import { HomePageRenderer } from '@/components/home/HomePageRenderer'
import { HomeStory } from '@/components/home-story/HomeStory'
import { homeSearchEnabled, humanIsDefault } from '@/lib/designSwitch'
import { HOME_STORY_CONTROL_HERO } from '@/lib/experiments/registry'

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  title: {
    absolute: 'Boston UX Design Agency | GoInvo Boston',
  },
  description:
    'GoInvo is a Boston-based UX design agency specializing in healthcare software design. We deliver beautiful, useful experiences for patients, clinicians, and organizations.',
}

export default async function HomePage({ searchParams }: { searchParams: Promise<{ work?: string }> }) {
  if (!humanIsDefault) return <HomePageRenderer heroVariant={HOME_STORY_CONTROL_HERO} />
  // The chosen prototype lives in the address, so Back from its case study returns to it.
  const { work } = await searchParams
  return <HomeStory variant="human" teamMembers={[]} work={work} search={homeSearchEnabled()} />
}
