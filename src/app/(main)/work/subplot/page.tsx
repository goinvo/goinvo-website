import type { CSSProperties } from 'react'
import type { Metadata } from 'next'
import { SetCaseStudyHero } from '@/components/work/SetCaseStudyHero'
import Image from 'next/image'
import { Label } from '@/components/ui/Label'
import { cloudfrontImage } from '@/lib/utils'
import { teamHeadshots } from '@/data/team-headshots'
import { teamBios } from '@/data/team-bios'
import { SubplotEmbed } from './SubplotEmbed'
import './subplot.css'

/*
 * Subplot: a product page for the tool, hand-built (not a Sanity case study) because it embeds the
 * live tool. GoInvo's type and accent on a solid black ground; JetBrains Mono (the tool's own
 * face) for the Subplot wordmark and the step numbers.
 * PROTOTYPE: noindex until the copy and visuals are signed off.
 * Artwork in public/images/work/subplot/: turn/00-17.webp are the hero's turning-heart frames,
 * exported at 2x from the Figma frame "360_animation_inverted"; heart-tiles.svg is exported straight
 * from the tool.
 */

const TOOL_URL = 'https://drawing-with-data.vercel.app'
const MANIFESTO_URL = 'https://www.goinvo.com/' // TODO: the GoInvo design manifesto

export const metadata: Metadata = {
  title: 'Subplot: Draw with Data',
  description:
    'Every image, shape and 3D model holds information: its tones, edges, depth, and contours. Subplot reads these data points and uses them to redraw the original.',
  alternates: { canonical: '/work/subplot' },
  robots: { index: false, follow: false },
}

const IMG = '/images/work/subplot'

/*
 * The turning heart: 18 frames exported at 2x from the Figma frame "360_animation_inverted", one for
 * every 20 degrees from 70 down to -270, each drawn in a different style. w is the image's width in
 * 2x pixels; the two slices frames are larger than their 426 x 628 frame (the box spills over), so l
 * and t say where the frame sits inside the image. The frames' black is converted to transparency.
 * fill is the frame's "Fill" layer (x, y, width, height in the 213 x 314 frame), exported as SVG
 * (turn/fill-NN.svg) in the page's black: under a heart it hides the wordmark behind it. Three frames
 * have no Fill layer in Figma (-30, -50, -130); mask marks the silhouette traced from the drawing
 * itself (turn/fill-NN.webp, the same size and place as the frame image) used instead.
 */
const TURN: { angle: number; style: string; w: number; l?: number; t?: number; fill?: [number, number, number, number]; mask?: boolean }[] = [
  { angle: 70, style: 'dots', w: 426, fill: [15, 11, 185, 294] },
  { angle: 50, style: 'slices', w: 514, l: 45, t: 31 },
  { angle: 30, style: 'heat', w: 426 },
  { angle: 10, style: 'relief', w: 426, fill: [31.14, 4.93, 148, 293] },
  { angle: -10, style: 'binary', w: 426, fill: [33, 12, 146, 290] },
  { angle: -30, style: 'window', w: 426, mask: true },
  { angle: -50, style: 'anchors', w: 426, mask: true },
  { angle: -70, style: 'contours', w: 426, fill: [16.08, 12, 182, 291] },
  { angle: -90, style: 'characters', w: 426, fill: [11.08, 11, 189, 291] },
  { angle: -110, style: 'dots', w: 426, fill: [17.08, 12, 181, 288] },
  { angle: -130, style: 'slices', w: 514, l: 44, t: 42, mask: true },
  { angle: -150, style: 'heat', w: 426, fill: [26.08, 12, 159, 290] },
  { angle: -170, style: 'relief', w: 426 },
  { angle: -190, style: 'binary', w: 426, fill: [33, 12, 146, 290] },
  { angle: -210, style: 'window', w: 426 },
  { angle: -230, style: 'anchors', w: 418, l: -4 },
  { angle: -250, style: 'contours', w: 426, fill: [16.11, 12, 182, 291] },
  { angle: -270, style: 'characters', w: 427, fill: [11, 11, 191, 291] },
]
/** The hero's still row: frames 5 to 11 (-30 to -150), -90 in the centre; opacity steps down outward. */
const ROW = [5, 6, 7, 8, 9, 10, 11]
const ROW_OPACITY = [0.3, 0.5, 0.75, 1, 0.75, 0.5, 0.3]
const CENTRE = 8
/** The turning heart's pace: a new angle every 1.2s (21.6s for a full turn), fading in over 0.6s. */
const SPIN_STEP = 1.2
const SPIN_FADE = 0.6
/** Steps from frame i to the next frame that has a Fill (its fill stays on until that one takes over). */
const stepsToNextFill = (i: number) => {
  for (let g = 1; g <= 18; g++) if (TURN[(i + g) % 18].fill || TURN[(i + g) % 18].mask) return g
  return 18
}
const turnSrc = (i: number) => `${IMG}/turn/${String(i).padStart(2, '0')}.webp`

function TurnFrame({ i, slot, style }: { i: number; slot?: number; style?: CSSProperties }) {
  const f = TURN[i]
  const vars = { '--w': f.w, '--l': f.l ?? 0, '--t': f.t ?? 0, ...(slot !== undefined ? { '--k': slot } : {}), ...style } as CSSProperties
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={turnSrc(i)} alt="" className="sp-turn-frame" style={vars} loading="eager" decoding="async" />
}

/** A frame's Fill silhouette, in the page's black, placed from the 213 x 314 Figma frame (slot: row
 * place); or, for the frames without one, the silhouette traced from the drawing, placed like the frame. */
function TurnFill({ i, slot }: { i: number; slot?: number }) {
  const f = TURN[i]
  const n = String(i).padStart(2, '0')
  const k: Record<string, number> = slot !== undefined ? { '--k': slot } : {}
  if (f.mask) {
    const vars = { '--w': f.w, '--l': f.l ?? 0, '--t': f.t ?? 0, ...k } as CSSProperties
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={`${IMG}/turn/fill-${n}.webp`} alt="" className="sp-turn-frame sp-turn-fill--mask" style={vars} loading="eager" decoding="async" />
  }
  if (!f.fill) return null
  const vars = { '--fx': f.fill[0], '--fy': f.fill[1], '--fw': f.fill[2], ...k } as CSSProperties
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`${IMG}/turn/fill-${n}.svg`} alt="" className="sp-turn-fill" style={vars} loading="eager" decoding="async" />
}

/** One step of the spinning heart: its Fill silhouette (if it has one) under the drawing. */
function SpinCell({ i, delay }: { i: number; delay: number }) {
  return (
    <span
      className="sp-turn-cell"
      style={{ '--d': `${delay.toFixed(2)}s`, '--fa': `sp-fill-${stepsToNextFill(i)}` } as CSSProperties}
    >
      <TurnFill i={i} />
      <TurnFrame i={i} />
    </span>
  )
}

const STEPS = [
  ['Upload', 'Start with an image, a shape or a 3D model.'],
  ['Read', 'Subplot measures its tones, edges, depth, and contours.'],
  ['Redraw', 'Try different ways to represent the data.'],
  ['Export', 'Set the level of detail, from dense to sparse, and download the SVG.'],
] as const

/** A section's label: GoInvo's own small caps, lifted for the dark ground. */
function Eyebrow({ children }: { children: string }) {
  return (
    <Label as="h2" className="text-[#9a9da1] m-0 mb-6 lg:mb-0 lg:pt-[7px] lg:pr-6 text-balance">
      {children}
    </Label>
  )
}

/** The page's one frame: the demo's width (80% of the screen; full width less padding on phones). */
const FRAME = 'w-[80vw] max-md:w-full max-md:px-5 mx-auto'

/**
 * A chapter on the page's grid: a hairline across the whole frame, then (from lg) twelve columns, the
 * label in the first four and the text in the last eight, so the headline, the labels and the demo
 * share one left edge, the text ends on the demo's right edge, and its lines keep a comfortable
 * reading length (about 700px). aside goes under the label; below lg it stacks. The label stays in view (sticky) while its chapter scrolls,
 * so long chapters keep their heading, as editorial sites do.
 */
function Chapter({ label, id, className = '', children, after, aside }: {
  label: string
  id?: string
  className?: string
  children: React.ReactNode
  after?: React.ReactNode
  aside?: React.ReactNode
}) {
  return (
    <section id={id} className={`${FRAME} pb-24 ${className}`}>
      <div className="border-t border-white/10 pt-8 lg:pt-10 lg:grid lg:grid-cols-12 lg:gap-x-8">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-[calc(var(--spacing-header-height)+32px)]">
            <Eyebrow>{label}</Eyebrow>
            {aside}
          </div>
        </div>
        <div className="lg:col-start-5 lg:col-span-8">{children}</div>
      </div>
      {after}
    </section>
  )
}

const AUTHOR = 'Maverick Chan'

export default function SubplotCaseStudy() {
  return (
    <div data-case-study data-subplot className="sp-page">
      <SetCaseStudyHero image="" variant="textOnly" />

      {/* Hero, dark: an oversized wordmark sits behind a slow carousel of the heart turning through a
          full 360 degrees, with one line and one action along the bottom. */}
      <section
        id="overview"
        className="relative pt-[calc(var(--spacing-header-height)+24px)] min-h-[100svh] flex flex-col overflow-hidden"
      >
        <h1 className="sr-only">Subplot: draw with data</h1>
        <div className="relative flex-1 flex flex-col items-center justify-center">
          <p aria-hidden className="sp-mono sp-word sp-fade select-none m-0 leading-[0.8] whitespace-nowrap">
            <span className="font-light text-[#34373b]">sub</span><span className="font-bold text-[#7b7e83]">plot</span>
          </p>
          {/* The hero's row of hearts, still: seven angles (-30 to -150 degrees, the end two half off
              screen), each drawn in a different style, stepping down in opacity from the centre. The
              hearts each sit on a black silhouette, so the wordmark doesn't show through them. */}
          <div
            role="img"
            aria-label="A row of anatomical hearts, each turned a little further and drawn in a different style"
            className="sp-turn -mt-[9vw] sm:mt-[calc(var(--sp-u)*-9)]"
          >
            <div className="sp-turn-row sp-rise">
              {ROW.map((i) => (
                <TurnFill key={`fill-${i}`} i={i} slot={i - 5} />
              ))}
              {ROW.map((i) => (
                <TurnFrame key={i} i={i} slot={i - 5} style={{ opacity: ROW_OPACITY[i - 5] }} />
              ))}
            </div>
          </div>
        </div>
        {/* Under the hearts, spread to the demo's width: the headline and intro at the left, the button at
            the right, centred on the pair. On phones the button follows the intro. */}
        <div className={`sp-fade ${FRAME} pb-24 pt-4 md:flex md:items-center md:justify-between md:gap-12`}>
          <div>
            <p className="m-0 font-serif font-light text-white text-[36px] md:text-[48px] leading-[1.05] tracking-[-0.01em]">
              Draw with data.
            </p>
            <p className="m-0 mt-3 max-w-[44rem] text-[17px] leading-[1.7] text-[#c9cbcd]">
              Every image, shape and 3D model holds information: its tones, edges, depth, and contours.
              Subplot reads these data points and uses them to redraw the original.
            </p>
          </div>
          <div className="shrink-0 mt-8 md:mt-0">
            <a href="#try" className="sp-btn no-underline">
              Try Subplot
            </a>
          </div>
        </div>
      </section>


      {/* Where it started: plain body text, set off from the hero by a hairline. */}
      {/* The body sits on one grid at the demo's width (see Chapter): labels in a left column, text in a
          reading column beside them, each chapter opened by a hairline across the frame. */}
      <Chapter label="Where it started">
          <p className="m-0 text-[17px] leading-[1.7] text-[#c9cbcd]">
            As a product and software design company, we sometimes tumble into other design-related work. Recently, a
            cardiovascular research company asked us to redesign their logo. The new mark had to speak to the company’s
            clinical expertise as well as their data science and AI work. Our initial iterations pixelated and digitized
            a heart. Each attempt felt arbitrary and merely decorative, unsuitable for a company built on clinical rigor.
          </p>
          <p className="m-0 mt-5 text-[17px] leading-[1.7] text-[#c9cbcd]">
            So we flipped the approach. What if the heart’s own form supplied the data that could generate the new mark?
          </p>
      </Chapter>

      {/* How it works: the lead-in, then the turning heart beside the steps, in the text column; the live
          tool follows across the whole frame. */}
      <Chapter
        label="How it works"
        id="how"
        className="scroll-mt-16"
        aside={
          // The heart turning through a full circle, redrawn in a different style at every step, under
          // the label (from lg; above the text on smaller screens).
          <div
            role="img"
            aria-label="An anatomical heart turning through a full circle, redrawn in a different style at every step"
            className="sp-spin relative mt-8 max-lg:mx-auto max-lg:mb-8"
          >
            {TURN.map((f, i) => (
              <SpinCell key={f.angle} i={i} delay={((i - CENTRE + 18) % 18) * SPIN_STEP - SPIN_FADE - 18 * SPIN_STEP} />
            ))}
          </div>
        }
        after={
          // The live tool, across the whole frame, with a caption row under it on the grid's two edges.
          <div id="try" className="mt-16 scroll-mt-24">
            <SubplotEmbed url={TOOL_URL} poster={`${IMG}/heart-tiles.svg`} />
            <div className="mt-4 flex items-baseline justify-between gap-4">
              <p className="sp-mono m-0 text-[13px] text-[#9a9da1]">Live demo</p>
              <a href={TOOL_URL} target="_blank" rel="noopener noreferrer" className="text-[15px] text-[#c9cbcd] hover:text-white">
                Open full screen ↗
              </a>
            </div>
          </div>
        }
      >
            <p className="m-0 mb-8 text-[17px] leading-[1.7] text-[#c9cbcd]">
              Subplot grew out of this exploration. Nothing we could immediately find fit the bill, so we built a tool that could work for us.
            </p>
            {/* The steps as rows: a mono number (01–04), then the step's name run into what happens. The text
                is lifted 2px so its capitals centre on the taller mono digits. */}
            <ol className="list-none p-0 m-0 md:flex-1 md:min-w-0">
              {STEPS.map(([title, body], i) => (
                <li
                  key={title}
                  className="m-0 py-4 grid grid-cols-[2.5rem_1fr] md:grid-cols-[3rem_1fr] gap-x-4 items-center"
                >
                  <span aria-hidden className="sp-mono text-[26px] font-light leading-none text-[#9a9da1]">{String(i + 1).padStart(2, '0')}</span>
                  <p className="m-0 -translate-y-[2px] text-[17px] leading-relaxed text-[#9a9da1]">
                    <span className="font-semibold text-white">{title}.</span> {body}
                  </p>
                </li>
              ))}
            </ol>
      </Chapter>

      <Chapter label="“Good enough” isn’t enough">
          <p className="m-0 text-[17px] leading-[1.7] text-[#c9cbcd]">
            AI has made design faster and more accessible than ever. It’s tempting to conclude that designers, and the
            tools they spent years mastering, are now obsolete. I think that misunderstands what design is.
          </p>
          {/* The page's one statement, pulled out in the headline's serif. */}
          <p className="m-0 my-12 font-serif font-light text-white text-[28px] md:text-[36px] leading-[1.15] tracking-[-0.01em]" style={{ textWrap: 'balance' }}>
            Design was never about mastering a tool or how polished the final outcome looks.
          </p>
          <p className="m-0 text-[17px] leading-[1.7] text-[#c9cbcd]">
            Artists, designers, and engineers have always hacked, bent, and reinvented their instruments in pursuit of something better. Lasting
            design comes from the strength of the idea that drove the work and the hunger never to settle for good
            enough. This is what designers are great at: recognizing what isn’t enough, what is still needed, and when
            to build the tool that’ll get them closer to their vision.
          </p>
          <p className="m-0 mt-5 text-[17px] leading-[1.7] text-[#c9cbcd]">
            Subplot exists because our vision for the project outgrew the tools we had. We enlisted AI to help build it.
            Looking at a pixelated heart and deciding it wasn’t good enough? That’s still us.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <a href={TOOL_URL} target="_blank" rel="noopener noreferrer" className="sp-btn no-underline">Open Subplot ↗</a>
            <a href={MANIFESTO_URL} className="sp-btn sp-btn--ghost no-underline">Read the GoInvo design manifesto</a>
          </div>
      </Chapter>

      {/* Author: the site's usual author block (photo beside name and bio, from the team data), as a
          chapter like the rest. */}
      <Chapter label="Author">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 items-start">
          <Image
            src={cloudfrontImage(teamHeadshots[AUTHOR])}
            alt={AUTHOR}
            width={900}
            height={600}
            className="w-full h-auto object-cover"
          />
          <div>
            <p className="m-0 text-[17px] text-[#9a9da1]">
              <strong className="font-semibold text-white">{AUTHOR}</strong>, GoInvo
            </p>
            <p className="m-0 mt-5 text-[17px] leading-[1.7] text-[#9a9da1]">{teamBios[AUTHOR].replace(/([A-Za-z])'([A-Za-z])/g, '$1’$2')}</p>
          </div>
        </div>
      </Chapter>
    </div>
  )
}
