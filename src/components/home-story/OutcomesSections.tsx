'use client'

import { useRef } from 'react'
import Image from 'next/image'
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import { cn } from '@/lib/utils'
import { type } from '@/components/ui/type'
import { Section } from '@/components/ui/Section'
import { SectionHeading } from '@/components/ui/SectionHeading'
import { TextLink } from '@/components/ui/TextLink'
import { IpsosFlowDiagram } from './IpsosFlowDiagram'
import { openSource } from './storyContent'

/**
 * The "outcomes" homepage structure (review branch): five sections in the order
 * make the right thing / make better things, faster / actual outcomes / make software
 * disappear / imagine how good it could be. Sections 2 and 3 reuse the prototype stage
 * and the evidence rows in HumanHome; the rest live here. Every quote and number is
 * already published on the site, and every picture is cut from an image a case study
 * already publishes (the crops live in public/images/experiments/home-2026).
 */

const imageBase = '/images/experiments/home-2026'

/** Shipped work, one picture dominant and two smaller: each links to its case study.
 * Each picture is the detail that carries the result (the screen, not the cover), cut
 * large enough to read at phone size; `fit` keeps that detail in frame as the tile changes shape. */
const collage = [
  { href: '/work/all-of-us', image: `${imageBase}/all-of-us-dashboard.jpg`, alt: 'All of Us participant portal showing a behavioral health activity and a personal result for openness', fit: 'object-center', label: 'NIH All of Us', note: 'Designing the participant portal for a national health study' },
  { href: '/work/hgraph', image: `${imageBase}/hgraph-hands.jpg`, alt: 'hGraph on an iPad in a clinician’s hands: one health score for each member of a family', fit: 'object-center', label: 'hGraph', note: 'Adopted by Walgreens, Crossover Health and NextGen' },
  { href: '/work/ipsos-facto', image: `${imageBase}/facto-ask.jpg`, alt: 'Ipsos Facto on a phone: an answer with numbered citations and a box to ask a follow-up', fit: 'object-center', label: 'Ipsos Facto', note: 'Adopted by over 90% of analysts' },
]

const outcomesQuotes = {
  moon: { quote: 'We needed to make sure we could do this. Invo proved we could. We needed to make sure we could sell this. Invo gave us the tools to do that, too.', name: 'George Moon', role: 'VP of Product, CodeRyte Inc.', source: 'https://www.goinvo.com/work/3m-coderyte/' },
  quina: { quote: "GoInvo has been instrumental in transforming our vision into something tangible and impactful, helping us navigate the complexities of healthcare while elevating both our internal strategy and external reputation through exceptional design.", name: "Andre Quina", role: "Arcadia Health", source: undefined },
  gershfang: { quote: 'Invo beautifully helped shape our next generation clinician and patient experience.', name: 'Igor Gershfang', role: 'Emerging Tech Director, Walgreens', source: 'https://www.goinvo.com/work/' },
  topol: { quote: 'The GoInvo studio is one of the most talented groups of designers I have ever met in the healthcare space. Not only are their ideas, designs, and graphics remarkable, but I haven’t yet figured out how they know so much about medicine and its future.', name: 'Eric Topol, MD', role: 'Scripps Research Translational Institute', source: 'https://www.goinvo.com/open-source-health-design/' },
}

function CollageCard({ item, className, imageClass, sizes, priority }: { item: typeof collage[number]; className?: string; imageClass: string; sizes: string; priority?: boolean }) {
  return <a href={`https://www.goinvo.com${item.href}/`} data-collage-card className={cn('group flex flex-col text-inherit no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary', className)}>
    <span className={cn('relative block overflow-hidden bg-tertiary-lightest', imageClass)}><Image src={item.image} alt={item.alt} fill sizes={sizes} priority={priority} className={cn('object-cover transition-transform duration-500 ease-standard group-hover:scale-[1.03] motion-reduce:transition-none', item.fit)} /></span>
    <span className="block pt-3"><span className={cn('block group-hover:underline', type.label)}>{item.label}</span><span className={cn('block text-gray', type.caption)}>{item.note}</span></span>
  </a>
}

/** Section 1. The headline, what we do under it, and shipped work beside it. */
export function Lead() {
  return <Section spacing="none" id="lead" aria-labelledby="lead-title" className="pb-16 pt-28 md:pb-20 md:pt-32">
    <div className="grid items-end gap-12 min-[1100px]:grid-cols-[0.8fr_1.2fr] min-[1100px]:gap-16">
      <div className="min-[1100px]:pb-6">
        <h1 id="lead-title" className="m-0 font-serif text-[clamp(3.2rem,15vw,4.4rem)] font-normal leading-[0.94] tracking-[-0.05em] md:text-[clamp(4.4rem,7.4vw,9rem)]">Make the <em>right</em> thing.</h1>
        <p className={cn('mb-0 mt-8 max-w-[30ch]', type.subhead)}>Software design for healthcare, government and enterprise.</p>
        <p className="mb-0 mt-8"><TextLink href="#contact">Let’s talk</TextLink></p>
      </div>
      <div data-collage className="grid grid-cols-2 gap-3 md:gap-4 min-[1100px]:grid-cols-[1.7fr_1fr] min-[1100px]:grid-rows-2">
        <CollageCard item={collage[0]} priority sizes="(min-width:1100px) 38vw, 90vw" className="col-span-2 min-[1100px]:col-span-1 min-[1100px]:row-span-2" imageClass="aspect-[4/3] min-[1100px]:aspect-auto min-[1100px]:min-h-[52svh] min-[1100px]:flex-1" />
        <CollageCard item={collage[1]} sizes="(min-width:1100px) 22vw, 45vw" imageClass="aspect-[4/3] min-[1100px]:aspect-auto min-[1100px]:flex-1" />
        <CollageCard item={collage[2]} sizes="(min-width:1100px) 22vw, 45vw" imageClass="aspect-[4/3] min-[1100px]:aspect-auto min-[1100px]:flex-1" />
      </div>
    </div>
  </Section>
}

export function WorkQuote({ speaker, column }: { speaker: keyof typeof outcomesQuotes; /** Set in a one-third column: the quote reads at the smaller size. */ column?: boolean }) {
  const { quote, name, role, source } = outcomesQuotes[speaker]
  const featured = speaker === 'topol'
  return <figure className={cn("relative m-0 pl-7 md:pl-9", speaker !== "moon" && "max-w-[54ch]")}>
    <span aria-hidden="true" className="pointer-events-none absolute left-0 top-0 select-none font-serif text-[3rem] leading-[.86] text-secondary md:text-[3.5rem]">“</span>
    <blockquote cite={source} className={cn('m-0 text-pretty font-serif font-normal leading-[1.23] text-tertiary',
      speaker === 'moon' ? 'max-w-[34ch] text-[clamp(1.75rem,3.4vw,3.25rem)]' : featured && !column ? 'max-w-[36ch] text-[clamp(1.5rem,2.2vw,2rem)]' : 'max-w-[41ch] text-[clamp(1.25rem,1.6vw,1.55rem)]')}>{quote}”</blockquote>
    <figcaption className="mt-4 flex items-center gap-3 text-sm leading-snug">
      {featured && <Image src={`${imageBase}/eric-topol.jpg`} width={44} height={44} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" />}
      <span><strong className="block font-semibold">{name}</strong><span className="block text-gray">{role}</span></span>
    </figcaption>
  </figure>
}

// A wall of shipped work, three columns, tilted and run off the edges. The whole wall is one
// link to the work page. As the page scrolls the columns slide against each other.
const wall: [string, number, number][][] = [
  [['snapcover.jpg', 1434, 956], ['determinantsofhealth.jpg', 2000, 2381], ['facto2.jpg', 2000, 1037]],
  [['all-of-us-dashboard.jpg', 1400, 919], ['hero-work/blood.jpg', 1200, 800], ['ipsos-flow-workspace-tall.jpg', 580, 908], ['hero-work/drawing.jpg', 1200, 800]],
  [['precisionautismhero.jpg', 2000, 987], ['dhc-component-viewer.webp', 1201, 791], ['all-of-us-illustrations.jpg', 1400, 788], ['ipsosherodark.jpg', 2000, 1037], ['ipsos-flow-workspace.jpg', 1900, 968]],
]

/** What clients say, as its own band. The wall of work leads: it takes most of the width
 * and runs off three edges. The short quote is the large one, the long one reads small. */
// One column of the wall. It travels `travel` percent of its own height across the scroll.
function WallColumn({ column, progress, travel, low }: { column: [string, number, number][]; progress: MotionValue<number>; travel: number; low: boolean }) {
  // Computed in JS on purpose: a scroll value handed straight to a style is run by the browser's own scroll timeline, which got these ranges wrong before.
  const y = useTransform(progress, value => `${(value - 0.5) * travel}%`)
  return <motion.div style={{ y: low ? '0%' : y, gap: '1.1vw' }} className="flex flex-1 flex-col">
    {column.map(([file, width, height]) => <Image key={file} src={`${imageBase}/${file}`} alt="" width={width} height={height} sizes="(min-width:768px) 28vw, 44vw" className="block h-auto w-full shadow-[0_10px_30px_rgba(0,0,0,.35)]" />)}
  </motion.div>
}

export function Voices({ low = false }: { low?: boolean }) {
  const wallRef = useRef<HTMLAnchorElement>(null)
  const { scrollYProgress } = useScroll({ target: wallRef, offset: ['start end', 'end start'] })
  const long = outcomesQuotes.quina, short = outcomesQuotes.gershfang
  const by = (q: { name: string; role: string }) => <figcaption className="mt-4 text-sm leading-snug"><strong className="block font-semibold">{q.name}</strong><span className="block text-gray">{q.role}</span></figcaption>
  return <section data-voices data-experiment-section="client-voices" aria-label="What clients say" className="-mx-7 grid items-center bg-tertiary-lightest md:mx-0 md:grid-cols-[1.7fr_1fr]">
    <a ref={wallRef} data-work-wall href="https://www.goinvo.com/work/" aria-label="See all the work" className="group relative block aspect-[4/3] overflow-hidden bg-tertiary focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-primary md:aspect-auto md:h-full md:min-h-[min(82svh,46rem)]">
      <div className="absolute left-1/2 top-1/2 flex w-[128%] -translate-x-1/2 -translate-y-1/2 -rotate-[9deg] items-center gap-[1.4%] transition-transform duration-700 ease-standard group-hover:scale-[1.04] group-focus-visible:scale-[1.04] motion-reduce:transition-none">
        {wall.map((column, i) => <WallColumn key={i} column={column} progress={scrollYProgress} travel={[-26, 30, -16][i]} low={low} />)}
      </div>
    </a>
    <div className="px-7 py-14 md:py-20 md:pl-14 md:pr-(--page-gutter)">
      <figure className="m-0">
        <blockquote cite={short.source} className="m-0 max-w-[18ch] text-pretty font-serif text-[clamp(1.6rem,2.3vw,2.3rem)] font-normal leading-[1.18] text-tertiary">“{short.quote}”</blockquote>
        {by(short)}
      </figure>
      <figure className="m-0 mt-10 border-t border-tertiary/20 pt-8">
        <blockquote className="m-0 max-w-[40ch] text-pretty text-[1rem] leading-relaxed">“{long.quote}”</blockquote>
        {by(long)}
      </figure>
    </div>
  </section>
}

const fewer = ['Fewer steps.', 'Fewer tools.', 'Less cognitive overhead.', 'More human utility.']

/** Section 4. The published Ipsos consolidation: 15 tools became one. */
export function Disappear({ low }: { low: boolean }) {
  return <Section tone="dark" spacing="none" className="-mx-7 pt-24 md:mx-0 md:pt-32" id="disappear" aria-labelledby="disappear-title">
    <div className="grid items-start gap-12 md:grid-cols-2 md:gap-16">
      <div>
        <SectionHeading id="disappear-title" text="Make the friction into fiction." className="max-w-[12ch]" />
        <ul className="m-0 mt-10 list-none p-0">{fewer.map(line => <li key={line} className={cn('border-t border-white/25 py-4', type.lead)}>{line}</li>)}</ul>
      </div>
      <div>
        <p data-tools-number className="m-0 font-serif text-[clamp(88px,13vw,220px)] leading-[0.85] tracking-[-0.05em]">15 <span aria-hidden="true">→</span><span className="sr-only">to</span> <span className="text-secondary">1</span></p>
        <h3 className={cn('mb-0 mt-8 max-w-[22ch]', type.title)}>Ipsos ran its research across 15 disconnected tools. Now it is one platform.</h3>
      </div>
    </div>

    <div data-flow-visual className="mt-14 md:mt-20"><IpsosFlowDiagram low={low} /></div>
    <div className="px-7 pb-16 pt-8 text-center md:px-0 md:pb-24"><TextLink href="https://www.goinvo.com/work/from-15-disconnected-tools-to-one/">Read the case study</TextLink></div>
  </Section>
}

/** Section 5. The open, forward-looking work. */
export function Imagine() {
  return <Section id="imagine" aria-labelledby="imagine-title">
    {/* The heading row sits on the same three columns as the cards under it, so the quote starts where the third card starts. */}
    <div className="grid items-end gap-10 md:grid-cols-3 md:gap-8">
      <SectionHeading id="imagine-title" text="Imagine how good it could be." className="max-w-[14ch] md:col-span-2" />
      <WorkQuote speaker="topol" column />
    </div>
    <ul aria-label="Vision work" className="m-0 mt-16 grid list-none gap-10 p-0 md:mt-24 md:grid-cols-3 md:gap-8">{openSource.items.map(item => <li key={item.href}>
      <a href={`https://www.goinvo.com${item.href}/`} className="group block text-inherit no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
        <span className="relative block aspect-[4/3] overflow-hidden bg-tertiary-lightest"><Image src={item.image} alt={item.alt} fill sizes="(min-width:768px) 30vw, 90vw" className="object-cover transition-transform duration-500 ease-standard group-hover:scale-[1.03] motion-reduce:transition-none" /></span>
        <span className={cn('mt-5 block', type.label)}>{item.eyebrow}</span>
        <span className={cn('mt-2 block group-hover:underline', type.title)}>{item.title}</span>
        <span className={cn('mt-2 block text-gray', type.body)}>{item.cite}</span>
      </a>
    </li>)}</ul>
  </Section>
}
