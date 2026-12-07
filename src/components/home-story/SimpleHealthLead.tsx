'use client'

import { useEffect, useMemo, useRef, useState } from 'react'


import Image from 'next/image'

const projects: { name: string; image: string; video?: string; alt: string; headline: string; detail: string; problem: string; url: string }[] = [
  // The loop is rendered in Rendomat from the tool's own vector output (scripts/render-hero-work-drawing.mjs there).
  { name: 'Drawing with Data', image: '/images/experiments/home-2026/hero-work/drawing-with-data.jpg', video: '/images/experiments/home-2026/hero-work/drawing-with-data.mp4', alt: 'A heart drawn from 98 round marks, the centre marks in orange.', headline: 'A picture made of data marks', detail: '', problem: 'Our tool redraws a shape as marks, from 318 down to 16, to find the coarsest version that still reads.', url: 'https://drawing-with-data.vercel.app' },
  { name: 'Digital Health Components', image: '/images/experiments/home-2026/dhc-component-viewer.webp', alt: 'Detail of the original service map showing the patient and clinician health managers above the health summary layers.', headline: 'From patient prompt to clinical rule', detail: 'Our open component map connects the conversation a patient sees to the rules and data behind it. Product and engineering teams can use the same map to scope a release.', problem: 'Product teams need to see which clinical rule drives each patient prompt.', url: 'https://goinvo.github.io/DigitalHealthServiceComponents/' },
  { name: 'Determinants of Health', image: '/images/experiments/home-2026/determinantsofhealth.jpg', alt: 'GoInvo’s illustrated Determinants of Health map.', headline: 'A wider view of health', detail: 'We mapped five influences on health together so care teams can bring daily routines, social circumstances, and the environment into a conversation about care.', problem: 'A medical record can miss the living conditions shaping a patient’s health.', url: 'https://www.goinvo.com/vision/determinants-of-health/' },
  { name: 'hGraph', image: '/images/clients/hgraph/hgraph-labs-health-metrics.jpg', alt: 'The hGraph interface displaying a patient’s lab measurements around the reference band.', headline: 'A patient’s readings at a glance', detail: 'We arranged health measures around a common reference band. A clinician can spot a reading outside the band and still see how it fits with the rest of the patient’s health.', problem: 'A long list of lab results makes it hard to spot what needs attention first.', url: 'https://www.goinvo.com/work/hgraph/' },
]

// The source wordmarks share a 326 by 112 artboard with different amounts of whitespace.
const clientMarks = [
  { name: '3M', file: 'logo-3m.svg', crop: '112 33 90 48', width: 40, height: 22 },
  { name: 'Walgreens', file: 'logo-walgreens.svg', crop: '67 34 193 45', width: 84, height: 20 },
  { name: 'NIH', file: 'logo-nih.svg', crop: '41 34 249 40', width: 106, height: 18 },
  { name: 'BD', file: 'logo-bd.svg', crop: '96 29 132 52', width: 48, height: 19 },
  { name: 'Ipsos', file: 'logo-ipsos.svg', crop: '118 9 91 93', width: 36, height: 37 },
  { name: 'MITRE', file: 'logo-mitre.svg', crop: '96 36 134 40', width: 72, height: 22 },
]

// The studio's three promises, shown beside the headline before the example projects.
const promises = [
  { title: 'Make the right thing', body: 'Product vision, strategy, and validation. Turn scientific and technical advances into commercial opportunities.' },
  { title: 'Make it real, faster', body: 'Decades of product experience amplified by AI-assisted design and engineering.' },
  { title: 'Proteins to pixels', body: 'Deep expertise across biotech, medical devices, clinical intelligence, and healthcare software.' },
]

const tau = Math.PI * 2

// Each promise drawing has two outlines. They are the same two strands that later
// become the helix, so the drawing morphs in place.
function loop(corners: number[][], t: number) {
  const sides = corners.length - 1
  const side = Math.min(sides - 1, Math.floor(t * sides)), f = t * sides - side
  return corners[side].map((v, axis) => v + (corners[side + 1][axis] - v) * f)
}
const promiseOutlines = [
  null,
  [
    [[120,24],[176,24],[176,120],[64,120],[64,24],[120,24]],
    [[128,46],[122,72],[138,72],[110,112],[119,84],[104,84],[128,46]],
  ],
  [
    [[92,44],[116.2,58],[116.2,86],[92,100],[67.8,86],[67.8,58],[92,44]],
    [[150,48],[174,48],[174,96],[126,96],[126,48],[150,48]],
  ],
]
function promisePoint(index: number, strand: number, t: number) {
  const outline = promiseOutlines[index]
  if (outline) return loop(outline[strand], t)
  const angle = tau * t - Math.PI / 2, radius = strand ? 26 : 48
  return [120 + radius * Math.cos(angle), 72 + radius * Math.sin(angle)]
}
function PromiseDetail({index}:{index:number}){
  const highlight='#ffbb83'
  // Make the right thing: one arrow in the centre of a target.
  if(index===0)return <>
    <circle cx="120" cy="72" r="37" strokeWidth=".7" opacity=".5"/>
    <circle cx="120" cy="72" r="7" fill={highlight} stroke="none"/>
    <path d="M166 26L124 68M124 68V57M124 68H135M166 26l-9 1M166 26l-1 9M158 34l-9 1M158 34l-1 9" stroke={highlight} strokeWidth="2"/>
  </>
  // Make it real, faster: a working screen with a bolt through it.
  if(index===1)return <>
    <path d="M64 36H176" strokeWidth=".8"/>
    {[71,78,85].map(x=><circle key={x} cx={x} cy="30" r="1.8" fill="#a9edef" stroke="none"/>)}
    <path d="M74 52H100M74 62H94M74 100H96M146 52H166M150 90H166M144 100H166" strokeWidth="3" opacity=".4"/>
    <path d="M128 46L122 72H138L110 112L119 84H104Z" fill={highlight} fillOpacity=".3" stroke="none"/>
  </>
  // Proteins to pixels: a molecule on the left, a pixel grid on the right.
  return <>
    <path d="M92 50L111 61M111 83L92 94M73 83V61" strokeWidth=".8" opacity=".7"/>
    {[[92,44],[116.2,58],[116.2,86],[92,100],[67.8,86],[67.8,58]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r={i%2?3:4.2} fill={i===1?highlight:'#a9edef'} stroke="#24434d" strokeWidth=".8"/>)}
    <path d="M118 72H124" stroke={highlight} strokeWidth="1.6"/>
    {Array.from({length:16},(_,i)=><rect key={i} x={126+i%4*12+1.5} y={48+Math.floor(i/4)*12+1.5} width="9" height="9" stroke="none" fill={[1,4,5,6,9,14].includes(i)?highlight:'#a9edef'} fillOpacity={[1,4,5,6,9,14].includes(i)?.85:.22}/>)}
  </>
}

function ProjectDrawing({ index, progress }: { index: number; progress: number }) {
  // Frame each finished drawing by its own bounds while keeping the full strand visible at the start.
  const width = 154 + ((index === 0 ? 180 : 122) - 154) * progress
  const height = 144 + ((index === 0 ? 126 : 122) - 144) * progress
  return <svg aria-hidden="true" viewBox={[(240-width)/2,(144-height)/2,width,height].join(' ')} style={{maxWidth:index===0?undefined:"23svh"}} className="mx-auto block h-[clamp(100px,17svh,155px)] w-full md:h-[clamp(150px,24svh,244px)]" fill="none" strokeWidth="1.5" strokeLinejoin="round">
    <g opacity={progress} stroke="#a9edef"><PromiseDetail index={index}/></g>
  </svg>
}

// Adjacent sections share the same endpoints and rotation phase when they join.
function smooth(value: number) {
  const t=Math.max(0,Math.min(1,value))
  return t*t*(3-2*t)
}

function ProjectHelix({ progress, scroll, low }: { progress: number[]; scroll: number; low: boolean }) {
  const svg = useRef<SVGSVGElement>(null)
  const phase = useRef(0)
  useEffect(() => {
    const canvas = svg.current!
    const container=canvas.parentElement!
    let viewportWidth=0
    const drawings = Array.from(container.querySelectorAll<SVGSVGElement>('li svg'))
    const rails = canvas.querySelectorAll<SVGPathElement>('[data-rail]')
    const rungs = canvas.querySelectorAll<SVGPathElement>('[data-rungs]')
    const marks=canvas.querySelectorAll<SVGGElement>('[data-client-mark]')
    let frame = 0, previous = 0
    let active = true
    let origins: { x: number; y: number; scale: number; top: number; bottom: number }[] = []
    function measure() {
      const box = canvas.getBoundingClientRect()
      viewportWidth=document.documentElement.clientWidth
      origins = drawings.map(drawing => {
        const m = drawing.getScreenCTM()!
        const bounds = drawing.getBoundingClientRect()
        return { x:m.e-box.left, y:m.f-box.top, scale:m.a, top:bounds.top-box.top, bottom:bounds.bottom-box.top }
      })
      render(previous)
    }
    function render(time: number) {
      cancelAnimationFrame(frame)
      if (!origins.length) return
      if(!active || document.hidden){previous=0;return}
      if (time && previous) phase.current += Math.min(60,time-previous)*tau/8000
      previous = time
      const first=origins[0], last=origins[origins.length-1]
      const top=first.top+2, bottom=last.bottom-2
      const center=first.x+120*first.scale, radius=34*Math.min(drawings[0].clientWidth/154,drawings[0].clientHeight/144)
      function helix(y: number, rail: number) {
        const fraction=(y-top)/(bottom-top)
        const angle=fraction*tau*2.4+phase.current+rail*Math.PI
        return [center+radius*Math.sin(angle),y]
      }
      marks.forEach((mark,index)=>{
        const mobile=viewportWidth<768
        // Keep the phone marks beside the figures, below the quotation.
        const spacing=index/(marks.length-1)
        const fraction=.08+.84*spacing
        const y=top+(bottom-top)*fraction
        const rail=index%2
        const [x,py]=helix(y,rail)
        const [nextX,nextY]=helix(y+1,rail)
        const tilt=Math.atan2(nextX-x,nextY-py)*180/Math.PI
        const visibility=smooth((scroll-.65)/.32)
        const orbit=fraction*tau*2.4+phase.current+rail*Math.PI
        const depth=Math.cos(orbit)
        const perspective=1/(1-.22*depth)
        const scale=(mobile?.69:1)*perspective
        const yaw=Math.sin(orbit)
        mark.setAttribute('opacity',String(visibility*(.75+.25*depth)))
        mark.setAttribute('transform',`translate(${x} ${py}) rotate(${-tilt*.32}) skewY(${yaw*9}) scale(${scale*(1-.23*yaw*yaw)} ${scale})`)
      })
      origins.forEach((origin,index)=>{
        const start=index ? (origins[index-1].bottom+origin.top)/2 : top
        const end=index+1<origins.length ? (origin.bottom+origins[index+1].top)/2 : bottom
        for(let rail=0;rail<2;rail++){
          const points=Array.from({length:61},(_,i)=>{
            const t=i/60, a=helix(start+(end-start)*t,rail), b=promisePoint(index,rail,t)
            const x=a[0]+(origin.x+origin.scale*b[0]-a[0])*progress[index]
            const y=a[1]+(origin.y+origin.scale*b[1]-a[1])*progress[index]
            return (i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)
          })
          rails[index*2+rail].setAttribute('d',points.join(' '))
        }
        const bars=[]
        for(let i=0;i<32;i++){
          const y=top+(bottom-top)*(i+.5)/32
          if(y>=start && y<end)bars.push('M'+helix(y,0).join(' ')+'L'+helix(y,1).join(' '))
        }
        rungs[index].setAttribute('d',bars.join(' '))
      })
      if (active && !low && progress.some(value=>value<1) && !document.hidden) frame=requestAnimationFrame(render)
    }
    const resize=new ResizeObserver(measure)
    resize.observe(container);drawings.forEach(drawing=>resize.observe(drawing))
    const observer=new IntersectionObserver(([entry])=>{active=entry.isIntersecting;previous=0;measure()})
    observer.observe(container)
    document.addEventListener('visibilitychange',measure)
    measure()
    return ()=>{cancelAnimationFrame(frame);resize.disconnect();observer.disconnect();document.removeEventListener('visibilitychange',measure)}
  },[progress,scroll,low])
  return <svg ref={svg} aria-hidden="true" data-strand="local" className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" fill="none" strokeLinecap="round" strokeLinejoin="round">
    {promises.map((project,index)=><path key={project.title} data-rungs="" stroke="var(--rail-cool,#a9edef)" opacity={1-progress[index]}/>)}
    {promises.flatMap((project,index)=>[0,1].map(rail=><path key={project.title+rail} data-rail="" stroke={rail?(index===0?'#b1d3d7':index===1?'#ffbb83':'var(--rail-cool,#a9edef)'):'var(--rail-light,#b1d3d7)'} strokeWidth={1.8+(1-progress[index])*1.5}/>))}
    {clientMarks.map(mark=><g key={mark.name} data-client-mark={mark.name} opacity="0">
      <svg x={-mark.width/2} y={-mark.height/2} width={mark.width} height={mark.height} viewBox={mark.crop}>
        <image href={'/images/logos/'+mark.file} width="326" height="112" style={{filter:'brightness(0) invert(1)'}}/>
      </svg>
    </g>)}
  </svg>
}

export function SimpleHealthLead({ low }: { low:boolean }) {
  const track=useRef<HTMLElement>(null)
  const stage=useRef<HTMLDivElement>(null)
  const [scroll,setScroll]=useState(0)
  // 0 while the real designs show, 1 once the three statements have replaced them.
  const [statements,setStatements]=useState(0)
  const [active,setActive]=useState(0)
  useEffect(()=>{
    const host=track.current!, panel=stage.current!
    let frame=0
    function measure(){
      frame=0
      const inset=parseFloat(getComputedStyle(panel).top)||0
      const start=Math.max(0,host.getBoundingClientRect().top+window.scrollY-inset)
      const raw=Math.max(0,Math.min(1,(window.scrollY-start)/Math.max(1,host.offsetHeight-panel.offsetHeight)))
      const first=Math.max(0,Math.min(1,(raw-.1)/.2))
      const t=Math.max(0,Math.min(1,(raw-.5)/.38))
      setStatements(low?Number(first>=.5):first*first*(3-2*first))
      setScroll(low?Number(t>=.5):t*t*(3-2*t))
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(measure)}
    const observer=new ResizeObserver(schedule)
    observer.observe(host);observer.observe(panel)
    window.addEventListener('scroll',schedule,{passive:true});measure()
    return ()=>{observer.disconnect();window.removeEventListener('scroll',schedule);cancelAnimationFrame(frame)}
  },[low])
  const diagramProgress=useMemo(()=>promises.map(()=>1-scroll),[scroll])
  const proofOpacity=Math.min(1,Math.max(0,(scroll-.45)/.55))
  const introOpacity=Math.max(0,1-scroll/.5)
  return <section ref={track} id="lead"  data-simple-health
    className="-mx-7 bg-tertiary text-white md:mx-0">
    <div ref={stage} className="sticky top-[var(--spacing-header-height,50px)] mx-auto flex min-h-[calc(100svh-var(--spacing-header-height,50px))] max-w-[1480px] flex-col justify-center px-4 py-4 md:grid md:grid-cols-[minmax(0,.72fr)_minmax(0,1.5fr)] md:items-center md:content-center md:gap-x-[5vw] md:px-[4vw] md:py-6">
      <div className="grid md:self-center">
      <div className="col-start-1 row-start-1 self-center" aria-hidden={scroll>=.5} style={{opacity:introOpacity}}>
      <h1 className="m-0 max-w-[22ch] text-balance font-serif text-[clamp(2.3rem,4.8vw,4.3rem)] font-normal leading-none">Design is the backbone of better care.</h1>
      <p className="mb-4 mt-3 max-w-[48ch] text-base md:text-xl">We help you choose the right product, then design and build it together.</p>
      </div>
      <figure data-studio-quote aria-hidden={scroll<.5} className="col-start-1 row-start-1 m-0 self-center border-l-2 border-[#ffbb83] pl-4 md:pl-6" style={{opacity:proofOpacity}}>
        <blockquote cite="https://www.goinvo.com/open-source-health-design/" className="m-0 max-w-[28ch] font-serif text-[clamp(1.45rem,3.2vw,3.1rem)] leading-[1.12]">“The GoInvo studio is one of the most talented groups of designers I have ever met in the healthcare space.”</blockquote>
        <figcaption className="mt-3 text-sm"><strong>Eric Topol, MD</strong><br/>Scripps Research Translational Institute</figcaption>
      </figure>
      </div>
      <div className="relative md:row-start-1 md:col-start-2">
      <div data-studio-work inert={statements>=.5 || scroll>=.5} style={{opacity:Math.max(0,1-statements*2)*introOpacity}} className="absolute inset-0 z-10 flex flex-col">
        <a href={projects[active].url} aria-label={`See ${projects[active].name}`} className={`relative block min-h-0 flex-1 overflow-hidden ${projects[active].video?'':'bg-[#1b343c]'}`}>
          {projects.map((project,i)=><Image key={project.name} src={project.image} alt={i===active?project.alt:''} fill priority={i===0} sizes="(min-width: 768px) 58vw, 100vw"
            className={project.video?'object-contain':'object-cover object-top'} style={{opacity:i===active?1:0,transition:low?undefined:'opacity 240ms ease'}}/>)}
          {!low && projects[active].video && <video key={projects[active].video} src={projects[active].video} poster={projects[active].image} autoPlay muted loop playsInline aria-hidden="true" className="absolute inset-0 h-full w-full object-contain"/>}
        </a>
        <p className="mb-0 mt-3 max-w-[60ch] text-sm leading-snug md:text-lg"><strong className="font-serif text-[1.15em] font-normal text-[#ffdec3]">{projects[active].headline}.</strong> {projects[active].problem}</p>
        <div role="group" aria-label="Choose a design" className="mt-2 flex flex-wrap gap-x-5 gap-y-1 md:mt-3 md:gap-x-8">
          {projects.map((project,i)=><button key={project.name} type="button" aria-pressed={i===active} onClick={()=>setActive(i)} onPointerEnter={e=>{if(e.pointerType==='mouse')setActive(i)}}
            className={`cursor-pointer border-0 border-b-2 bg-transparent px-0 py-1 text-left text-sm text-white focus-visible:outline focus-visible:outline-offset-2 md:text-base ${i===active?'border-[#ffbb83]':'border-transparent opacity-60'}`}>{project.name}</button>)}
        </div>
      </div>
      <div style={{opacity:Math.max(0,statements*2-1)}}>
      <ProjectHelix progress={diagramProgress} scroll={scroll} low={low}/>
      <ul aria-hidden={statements<.5 || scroll>=.5} style={{opacity:introOpacity}} className="relative m-0 grid list-none gap-y-2 p-0 md:gap-y-4">
        {promises.map((promise,i)=><li key={promise.title} className="grid grid-cols-[50%_minmax(0,1fr)] items-center gap-x-1.5 md:grid-cols-[minmax(0,1.47fr)_minmax(0,1fr)] md:gap-x-3">
          <div style={{maxWidth:"31svh"}} className="ml-auto w-full"><ProjectDrawing index={i} progress={diagramProgress[i]}/></div>
          <div data-studio-promise className="min-w-0 py-1">
            <h2 className="m-0 font-serif text-[clamp(1.45rem,2.4vw,2.2rem)] font-normal leading-tight text-[#ffdec3]">{promise.title}</h2>
            <p className="mb-0 mt-1 max-w-[34ch] text-sm leading-snug md:text-base">{promise.body}</p>
          </div>
        </li>)}
      </ul>
      </div>
      <span className="sr-only" aria-hidden={scroll<.5}>Selected clients include {clientMarks.map(mark=>mark.name).join(', ')}.</span>
      <dl data-studio-figures aria-hidden={scroll<.5} style={{opacity:proofOpacity}} className="pointer-events-none absolute inset-y-0 right-0 m-0 grid w-[calc(50%-0.375rem)] grid-rows-3 items-center md:w-[calc((100%-0.75rem)/2.47)]">
        {[
          ['Our work has been used by','160M patients'],
          ['Prescriptions through software we designed','1B'],
          ['Clients who return for more work','92%'],
        ].map(([label,value])=><div key={label}><dt className="max-w-[28ch] text-sm leading-snug text-[#c2dfe1]">{label}</dt><dd className="m-0 mt-1 font-serif text-[clamp(2rem,3.6vw,4rem)] leading-none text-[#ffdec3]">{value}</dd></div>)}
      </dl>
      </div>
    </div>
    <div aria-hidden="true" style={{height:'calc(170svh / var(--story-speed, 1))'}}/>
  </section>
}
