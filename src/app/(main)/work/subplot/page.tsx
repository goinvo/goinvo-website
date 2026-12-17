import type { Metadata } from 'next'
import { SetCaseStudyHero } from '@/components/work/SetCaseStudyHero'
import { Label } from '@/components/ui/Label'
import { SubplotEmbed } from './SubplotEmbed'
import './subplot.css'

/*
 * Subplot: a product page for the tool, hand-built (not a Sanity case study) because it embeds the
 * live tool. GoInvo's type and accent on a dark ground that fades from black to dark grey;
 * JetBrains Mono (the tool's own face) only for the Subplot wordmark.
 * PROTOTYPE: noindex until the copy and visuals are signed off.
 * Artwork in public/images/work/subplot/: hero-lines.png and hero-silhouette.png are cut from the
 * hero draft; heart-tiles.svg is exported straight from the tool.
 */

const TOOL_URL = 'https://drawing-with-data.vercel.app'
const MANIFESTO_URL = 'https://www.goinvo.com/' // TODO: the GoInvo design manifesto

export const metadata: Metadata = {
  title: 'Subplot: Draw with Data',
  description:
    'Every image, shape and 3D model holds information: its edges, tones, depth and contours. Subplot reads and redraws artifacts using these data points.',
  alternates: { canonical: '/work/subplot' },
  robots: { index: false, follow: false },
}

const IMG = '/images/work/subplot'

const STEPS = [
  ['Upload', 'Start with an image, a shape or a 3D model.'],
  ['Read', 'Subplot measures its tone, edges, depth and distance from the outline.'],
  ['Redraw', 'Experiment with different ways to represent the data.'],
  ['Export', 'Pick the level of detail, from dense to sparse, and take the SVG.'],
] as const

function Art({ src, alt, className, eager }: { src: string; alt: string; className?: string; eager?: boolean }) {
  // Artwork from the tool: a plain <img> keeps the SVGs crisp vectors at any size.
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} className={className} loading={eager ? 'eager' : 'lazy'} fetchPriority={eager ? 'high' : undefined} decoding="async" />
}

/** A section's label: GoInvo's own small caps, lifted for the dark ground. */
function Eyebrow({ children }: { children: string }) {
  return <Label as="h2" className="text-[#9a9da1] m-0 mb-6">{children}</Label>
}

const TEXT = 'max-width max-width-md content-padding mx-auto'

export default function SubplotCaseStudy() {
  return (
    <div data-case-study data-subplot className="sp-page">
      <SetCaseStudyHero image="" variant="textOnly" />

      {/* Hero, dark: an oversized wordmark sits behind the hearts (the draft artwork, inverted and
          cropped to the hearts), with one line and one action along the bottom. */}
      <section
        id="overview"
        className="relative pt-[var(--spacing-header-height)] min-h-[100svh] flex flex-col overflow-hidden"
      >
        <h1 className="sr-only">Subplot: draw with data</h1>
        <div className="relative flex-1 flex flex-col items-center justify-center">
          <p aria-hidden className="sp-mono sp-word sp-fade select-none m-0 leading-[0.8] whitespace-nowrap">
            <span className="font-light text-[#34373b]">sub</span><span className="font-bold text-[#7b7e83]">plot</span>
          </p>
          <div className="sp-hearts sp-rise w-[190%] sm:w-full max-w-none sm:max-w-[1700px] -mt-[9vw]">
            {/* Two layers cut from the hero draft (rows 300-900): each heart's solid silhouette in the
                page colour, which knocks the wordmark out wherever a heart overlaps it, and the drawing
                itself as white lines on transparent. */}
            <Art src={`${IMG}/hero-silhouette.png`} alt="" className="absolute inset-0 block w-full h-full" eager />
            <Art
              src={`${IMG}/hero-lines.png`}
              alt="An anatomical heart drawn seven ways: points, outline, contours, symbols, dots, slices and blur"
              className="absolute inset-0 block w-full h-full"
              eager
            />
          </div>
        </div>
        <div className={`sp-fade ${TEXT} w-full pb-12 pt-8`}>
          <div>
            <p className="header-xl m-0 text-white">Draw with data.</p>
            <p className="m-0 mt-3 text-[18px] md:text-[20px] leading-[1.6] text-[#c9cbcd]">
              Every image, shape and 3D model holds information: its edges, tones, depth and contours.
              Subplot reads and redraws artifacts using these data points.
            </p>
          </div>
          <a href="#try" className="sp-btn no-underline mt-8">
            Try Subplot
          </a>
        </div>
      </section>


      {/* Where it started: plain body text. */}
      <section className={`${TEXT} pt-16 pb-14`}>
        <Eyebrow>Where it started</Eyebrow>
        <p className="m-0 text-[17px] leading-[1.7] text-[#c9cbcd]">
          A cardiovascular research company asked us to redesign their logo. It needed to speak to the company’s
          clinical expertise as well as their data science and AI work. Initial explorations to turn a heart into pixels
          and code felt arbitrary and merely decorative, at odds with clinical rigor we were after. What if, instead,
          we could use the heart’s own data to generate the new mark?
        </p>
      </section>

      {/* How it works: four steps, then a detail image (to come). */}
      <section id="how" className={`${TEXT} pb-16 scroll-mt-16`}>
        <Eyebrow>How it works</Eyebrow>
        <p className="m-0 mb-8 text-[17px] leading-[1.7] text-[#c9cbcd]">
          Subplot grew out of that exploration. No tool could exactly execute what we had in mind, so we built our own.
        </p>
        {/* The steps as rows: numeral, name, then what happens. */}
        <ol className="list-none p-0 m-0 border-b border-white/10">
          {STEPS.map(([title, body], i) => (
            <li
              key={title}
              className="m-0 py-4 border-t border-white/10 grid grid-cols-[2.5rem_1fr] md:grid-cols-[3rem_7rem_1fr] gap-x-4 items-baseline"
            >
              <span aria-hidden className="font-serif text-3xl font-light text-white leading-none">{i + 1}</span>
              <p className="m-0 text-[17px] font-semibold text-white">{title}</p>
              <p className="m-0 col-start-2 md:col-start-auto mt-1 md:mt-0 text-[16px] leading-relaxed text-[#9a9da1]">{body}</p>
            </li>
          ))}
        </ol>

        {/* Detail image goes here (to come). */}
      </section>

      {/* Try it: a cover that loads the tool on request. */}
      <section id="try" className="pb-16 scroll-mt-16">
        <div className={`${TEXT} flex items-baseline justify-between gap-4`}>
          <Eyebrow>Try it</Eyebrow>
          <a href={TOOL_URL} target="_blank" rel="noopener noreferrer" className="text-[15px] text-[#c9cbcd] hover:text-white mb-6">
            Open full screen ↗
          </a>
        </div>
        {/* The demo runs wider than the text: 80% of the screen. */}
        <div className="w-[80vw] max-md:w-full max-md:px-5 mx-auto">
          <SubplotEmbed url={TOOL_URL} poster={`${IMG}/heart-tiles.svg`} />
        </div>
      </section>

      {/* Closing */}
      <section className={`${TEXT} pb-24`}>
        <Eyebrow>Build your own tools</Eyebrow>
        <p className="header-lg m-0 text-white">
          Mastering a tool isn&rsquo;t design. Tools change fast, and faster still with AI. What lasts is the vision,
          and the hunger never to settle for good enough.
        </p>
        <p className="m-0 mt-5 text-[17px] leading-[1.7] text-[#c9cbcd]">
          AI lets almost anyone make something that looks designed, and some say that makes designers obsolete. That
          mistakes the look of design for the thing itself. Good design often goes unnoticed: it feels natural because
          someone understood how people experience the world and shaped the thing around them. That understanding,
          and the taste that comes with it, is still human.
        </p>
        <p className="m-0 mt-5 text-[17px] leading-[1.7] text-[#c9cbcd]">
          So is knowing what&rsquo;s missing. Speed matters, but so does what we make with it. When the tools
          can&rsquo;t do what we imagine, we build the one that can. That kind of disobedience is a design skill.
        </p>
        <div className="mt-8 flex flex-wrap gap-4">
          <a href={TOOL_URL} target="_blank" rel="noopener noreferrer" className="sp-btn no-underline">Open Subplot ↗</a>
          <a href={MANIFESTO_URL} className="sp-btn sp-btn--ghost no-underline">Read the GoInvo design manifesto</a>
        </div>
      </section>
    </div>
  )
}
