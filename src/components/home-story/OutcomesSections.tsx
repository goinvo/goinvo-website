'use client'

import Image from 'next/image'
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
  { href: '/work/mass-snap', image: `${imageBase}/snap-how-close.jpg`, alt: 'The Massachusetts SNAP application on a phone: an income summary that says what it got from you, under a How Close Am I? button', fit: 'object-left-top', label: 'Massachusetts SNAP', note: 'Online applications went from 7% to 70%' },
  { href: '/work/hgraph', image: `${imageBase}/hgraph-hands.jpg`, alt: 'hGraph on an iPad in a clinician’s hands: one health score for each member of a family', fit: 'object-center', label: 'hGraph', note: 'Open health visualization' },
  { href: '/work/ipsos-facto', image: `${imageBase}/facto-ask.jpg`, alt: 'Ipsos Facto on a phone: an answer with numbered citations and a box to ask a follow-up', fit: 'object-center', label: 'Ipsos Facto', note: 'Adopted by over 90% of analysts' },
]

const flowAlt = {
  wide: 'The Ipsos Flow workspace: one navigation from program to delivery, the project tree beside it, and a quote with its scripting setup and field markets on the same screen.',
  tall: 'The Ipsos Flow workspace: one navigation from program to delivery, with the project tree and a question’s settings beside it.',
}

export const outcomesQuotes = {
  moon: { quote: 'We needed to make sure we could do this. Invo proved we could. We needed to make sure we could sell this. Invo gave us the tools to do that, too.', name: 'George Moon', role: 'VP of Product, CodeRyte Inc.', source: 'https://www.goinvo.com/enterprise/' },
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

/** A client's words, large, with who said it and where it is published. */
export function PullQuote({ quote, tone = 'white', id }: { quote: typeof outcomesQuotes[keyof typeof outcomesQuotes]; tone?: 'white' | 'grey' | 'dark'; id?: string }) {
  return <Section tone={tone} id={id} data-pull-quote aria-label={`${quote.name} on working with GoInvo`} spacing="none" className="py-20 md:py-28">
    <figure className="m-0 max-w-[46ch]">
      <blockquote cite={quote.source} className="m-0"><p className={cn('m-0', type.quote)}>“{quote.quote}”</p></blockquote>
      <figcaption className={cn('mt-6', type.label)}>{quote.name}<br /><span className="text-gray">{quote.role}</span></figcaption>
    </figure>
  </Section>
}

const fewer = ['Fewer steps.', 'Fewer tools.', 'Less cognitive overhead.', 'More human utility.']

/** Section 4. The published Ipsos consolidation: 15 tools became one. */
export function Disappear({ low }: { low: boolean }) {
  return <Section tone="dark" spacing="none" className="pt-24 md:pt-32" id="disappear" aria-labelledby="disappear-title">
    <div className="grid items-start gap-12 md:grid-cols-2 md:gap-16">
      <div>
        <SectionHeading id="disappear-title" text="Make software disappear." className="max-w-[12ch]" />
        <ul className="m-0 mt-10 list-none p-0">{fewer.map(line => <li key={line} className={cn('border-t border-white/25 py-4', type.lead)}>{line}</li>)}</ul>
      </div>
      <div>
        <p data-tools-number className="m-0 font-serif text-[clamp(88px,13vw,220px)] leading-[0.85] tracking-[-0.05em]">15 <span aria-hidden="true">→</span><span className="sr-only">to</span> <span className="text-secondary">1</span></p>
        <h3 className={cn('mb-0 mt-8 max-w-[22ch]', type.title)}>Ipsos ran its research across 15 disconnected tools. Now it is one platform.</h3>
        <p className={cn('mb-4 mt-5 max-w-[44ch]', type.body)}>We designed a single research operations platform for Ipsos’s global workflow, so teams work from one source of truth and stop moving data between tools by hand.</p>
        <TextLink href="https://www.goinvo.com/work/from-15-disconnected-tools-to-one/">Read the case study</TextLink>
        <details className="mt-4">
      <summary className="w-fit cursor-pointer py-2 underline">View the finished workspace</summary>
    <div className="mt-4">
      <span className="relative hidden aspect-[1900/968] overflow-hidden ring-1 ring-white/15 md:block"><Image src={`${imageBase}/ipsos-flow-workspace.jpg`} alt={flowAlt.wide} fill sizes="(min-width:1680px) 1560px, 92vw" className="object-cover" /></span>
      <span className="relative block aspect-[580/908] overflow-hidden ring-1 ring-white/15 md:hidden"><Image src={`${imageBase}/ipsos-flow-workspace-tall.jpg`} alt={flowAlt.tall} fill sizes="92vw" className="object-cover" /></span>
    </div>
    </details>
      </div>
    </div>

    <div data-flow-visual className="mt-14 md:mt-20"><IpsosFlowDiagram low={low} /></div>
  </Section>
}

/** Section 5. The open, forward-looking work, ending on Eric Topol and the way to reach us. */
export function Imagine() {
  return <Section id="imagine" aria-labelledby="imagine-title">
    <SectionHeading id="imagine-title" text="Imagine how good it could be." className="max-w-[14ch]" />
    <ul aria-label="Vision work" className="m-0 mt-12 grid list-none gap-10 p-0 md:mt-16 md:grid-cols-3 md:gap-8">{openSource.items.map(item => <li key={item.href}>
      <a href={`https://www.goinvo.com${item.href}/`} className="group block text-inherit no-underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary">
        <span className="relative block aspect-[4/3] overflow-hidden bg-tertiary-lightest"><Image src={item.image} alt={item.alt} fill sizes="(min-width:768px) 30vw, 90vw" className="object-cover transition-transform duration-500 ease-standard group-hover:scale-[1.03] motion-reduce:transition-none" /></span>
        <span className={cn('mt-5 block', type.label)}>{item.eyebrow}</span>
        <span className={cn('mt-2 block group-hover:underline', type.title)}>{item.title}</span>
        <span className={cn('mt-2 block text-gray', type.body)}>{item.cite}</span>
      </a>
    </li>)}</ul>
    <figure className="m-0 mt-20 max-w-[50ch] border-t border-black/15 pt-12 md:mt-28">
      <blockquote cite={outcomesQuotes.topol.source} className="m-0"><p className={cn('m-0', type.quote)}>“{outcomesQuotes.topol.quote}”</p></blockquote>
      <figcaption className={cn('mt-6', type.label)}>{outcomesQuotes.topol.name}<br /><span className="text-gray">{outcomesQuotes.topol.role}</span></figcaption>
    </figure>
    <p className="mb-0 mt-10"><TextLink href="#contact">Let’s talk</TextLink></p>
  </Section>
}
