import type { Metadata } from 'next'
import { TurningHeart } from '../TurningHeart'
import '../subplot.css'

/*
 * MOCKUP (not for commit): the Subplot card as it would sit in the Vision grid, beside two live cards.
 * The card markup copies FeatureCard in src/components/vision/VisionGrid.tsx; the neighbours' copy and
 * images are taken from goinvo.com/vision.
 */
export const metadata: Metadata = { title: 'Subplot card mockup', robots: { index: false, follow: false } }

const NEIGHBOURS = [
  {
    title: 'The Human-Centered Design Behind AI Clinicians Can Trust',
    meta: 'Feature | Dec.2025',
    caption: 'Designing AI that people can understand, trust, and use through human-centered design.',
    image: 'https://cdn.sanity.io/images/a1wsimxr/production/d3bf52884f914d8f6a7b0f539cc7a26cb9261d15-2000x967.jpg?w=800',
  },
  {
    title: 'Doodle to Demo',
    meta: 'Feature | Dec.2025',
    caption: 'Using generative AI as our storytelling partner',
    video: 'https://dd17w042cevyt.cloudfront.net/videos/features/doodle-to-demo/Video_R4-C.mp4',
  },
]

const CARD = 'group block bg-white overflow-hidden shadow-card hover:shadow-card-hover transition-shadow duration-500 ease-out no-underline'

function Body({ title, meta, caption }: { title: string; meta: string; caption: string }) {
  return (
    <div className="p-4">
      <p className="font-bold text-black mb-1 leading-snug">{title}</p>
      <p className="text-gray text-sm mb-1">{meta}</p>
      <p className="text-gray text-sm">{caption}</p>
    </div>
  )
}

export default function SubplotCardMockup() {
  return (
    <div className="max-width content-padding mx-auto pt-[calc(var(--spacing-header-height)+48px)] pb-24">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <a href="/vision/subplot" className={CARD}>
          <div data-subplot className="sp-card-art h-[260px] overflow-hidden flex items-center justify-center">
            <TurningHeart />
          </div>
          <Body
            title="Subplot: Build your own tools"
            meta="Feature | Dec.2026"
            caption="Artists, designers, and engineers have always hacked, bent, and reinvented their instruments in pursuit of something better. Subplot exists because our vision outgrew the tools we had, so we built one that works for us."
          />
        </a>
        {NEIGHBOURS.map((n) => (
          <a key={n.title} href="#" className={CARD}>
            <div className="h-[260px] overflow-hidden bg-gray-medium">
              {n.video ? (
                <video src={n.video} autoPlay muted loop playsInline className="w-full h-full object-cover" />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={n.image} alt="" className="w-full h-full object-cover" />
              )}
            </div>
            <Body title={n.title} meta={n.meta} caption={n.caption} />
          </a>
        ))}
      </div>
    </div>
  )
}
