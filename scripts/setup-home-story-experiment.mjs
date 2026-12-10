// Registers the readout for the story homepage test. Run with --write to create;
// reruns preserve any later Studio edits.
import 'dotenv/config'
import { config } from 'dotenv'
import { createClient } from '@sanity/client'

config({ path: '.env.local', quiet: true })

const doc = {
  _id: 'experiment-home-story-reel',
  _type: 'marketingExperiment',
  title: 'Homepage: current vs story with the reel',
  status: 'idea',
  hypothesis: 'The story homepage, which opens on the reel and leads with outcomes, brings more visitors to the work and to the contact form than the current homepage.',
  expectedSignal: 'More sessions reaching the selected work, with contact intent no lower.',
  targetType: 'homepage',
  targetPath: '/',
  flagKey: 'home-story-variant',
  variants: [
    { _key: 'control', _type: 'experimentVariant', key: 'control', label: 'Current homepage', notes: '50% of visitors.', previewUrl: '/?home-story-variant=control' },
    { _key: 'story', _type: 'experimentVariant', key: 'story', label: 'Story homepage with the reel', notes: '50% of visitors.', previewUrl: '/?home-story-variant=story' },
  ],
  primaryMetric: 'Sessions reaching selected work',
  trackedMetrics: [
    ['work-exploration-clicks', 'Work exploration clicks', 'view_work_click', 'secondary'],
    ['discovery-form-starts', 'Contact or booking form starts', 'discovery_form_start', 'secondary'],
    ['qualified-discovery-call-clicks', 'Qualified discovery-call clicks', 'qualified_discovery_call_click', 'guardrail'],
    ['discovery-calls-booked', 'Discovery calls booked', 'discovery_call_booked', 'diagnostic'],
  ].map(([key, label, eventName, role]) => ({ _key: key, _type: 'experimentMetric', key, label, eventName, role, comparison: 'comparative', source: 'vercelEvent', unit: 'events' })),
  qaNotes: 'Server-side 50/50 assignment, sticky visitor cookie, forced preview links excluded from measurement. Measurement key: 2026-12-09-initial-v1. Both arms report section reach for "hero" and "selected-work". The arms end in different contact steps (a scheduler on the current page, a message form on the story page), so discovery-call clicks and bookings exist only in the control arm. Planned length: 8 whole weeks.',
}

if (!process.argv.includes('--write')) {
  console.log(JSON.stringify(doc, null, 2))
} else {
  if (!process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || !process.env.SANITY_WRITE_TOKEN) throw new Error('Sanity project and write token are required')
  const client = createClient({ projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID, dataset: process.env.NEXT_PUBLIC_MARKETING_INTERNAL_DATASET || process.env.SANITY_OUTREACH_DATASET || 'outreach', token: process.env.SANITY_WRITE_TOKEN, apiVersion: '2026-09-08', useCdn: false })
  const existing = await client.fetch('*[_type == "marketingExperiment" && flagKey == $flagKey][0]{_id}', { flagKey: doc.flagKey })
  const result = existing || await client.createIfNotExists(doc)
  console.log(`Experiment readout ready: ${result._id}`)
}
