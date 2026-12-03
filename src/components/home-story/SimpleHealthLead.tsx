'use client'

import { useEffect, useId, useMemo, useRef, useState } from 'react'


import styles from './SimpleHealthLead.module.css'

const projects = [
  { name: 'Digital Health Components', image: '/images/experiments/home-2026/dhc-receipt-concept.webp', problem: 'Product teams need to see which clinical rule drives each patient prompt.', url: 'https://goinvo.github.io/DigitalHealthServiceComponents/' },
  { name: 'Determinants of Health', image: '/images/experiments/home-2026/determinantsofhealth.jpg', problem: 'A medical record can miss the living conditions shaping a patient’s health.', url: 'https://www.goinvo.com/vision/determinants-of-health/' },
  { name: 'hGraph', image: '/images/clients/hgraph/hgraph-labs-health-metrics.jpg', problem: 'A long list of lab results makes it hard to spot what needs attention first.', url: 'https://www.goinvo.com/work/hgraph/' },
]

const tau = Math.PI * 2
const values = [1.1, .84, .67, .96, .94, .75, 1.03, .9, .82, .97, .85, .88]

function diagramPoint(project: number, strand: number, t: number) {
  const angle = tau * t - Math.PI / 2
  if (project === 0) {
    const corners = [[120,17],[211,60],[120,103],[29,60],[120,17]]
    const side = Math.min(3, Math.floor(t * 4)), f = t * 4 - side
    return corners[side].map((v, axis) => v + (corners[side+1][axis] - v) * f + (axis === 1 ? 25 * strand : 0))
  }
  let radius = strand ? 30 : 51
  if (project === 2 && strand) {
    const i = Math.min(11, Math.floor(t * 12)), f = t * 12 - i
    const start = tau * i / 12 - Math.PI / 2, end = start + tau / 12
    return [Math.cos, Math.sin].map((trig, axis) => (axis ? 72 : 120) + 49 * ((1-f)*values[i]*trig(start) + f*values[(i+1)%12]*trig(end)))
  }
  return [120 + radius*Math.cos(angle), 72 + radius*Math.sin(angle)]
}

function ProjectDrawing({ index, progress, imageOpacity }: { index: number; progress: number; imageOpacity: number }) {
  const id=useId()
  const stroke = index === 0 ? '#ffbb83' : '#a9edef'
  // Frame each finished drawing by its own bounds while keeping the full strand visible at the start.
  const width = 154 + ((index === 0 ? 192 : 116) - 154) * progress
  const height = 144 + ((index === 0 ? 120 : 116) - 144) * progress
  return <svg aria-hidden="true" viewBox={[(240-width)/2,(144-height)/2,width,height].join(' ')} className="block h-[clamp(100px,17svh,155px)] w-full md:h-[clamp(150px,22svh,230px)]" fill="none" strokeWidth="1.5" strokeLinejoin="round">
    <defs>
      <clipPath id={id+'-print'}><rect x="49" y="30" width="142" height="84" rx="2"/></clipPath>
    </defs>
    <g opacity={progress}><g id={id+'-details'} stroke={stroke}>
      {index===0 && <><path d="M29 72l91-43 91 43-91 43z" fill="#34575e"/><g transform="matrix(.85 .4 -.85 .4 120 38)"><rect width="48" height="48" fill="#f0e3cc"/><image href="/images/experiments/home-2026/dhc-biometric.svg" x="5" y="5" width="38" height="38"/></g></>}
      {index===1 && <>{[40,17].map(r=><circle key={r} cx="120" cy="72" r={r}/>)}{[0,.36,.60,.82,.93].map(t=><path key={t} d={`M${120+17*Math.sin(t*tau)} ${72-17*Math.cos(t*tau)}L${120+51*Math.sin(t*tau)} ${72-51*Math.cos(t*tau)}`}/>)}</>}
      {index===2 && <><circle cx="120" cy="72" r="40" strokeWidth="10" opacity=".23"/>{values.map((v,i)=><circle key={i} cx={120+49*v*Math.sin(i*tau/12)} cy={72-49*v*Math.cos(i*tau/12)} r="2.8" fill={v>1?'#ffbb83':stroke}/>)}</>}
    </g></g>
    <g data-project-image="" opacity={imageOpacity} transform={`rotate(${[-7,5,-4][index]} 120 72)`}>
      <g>
        <rect x="49" y="30" width="142" height="84" rx="2" fill="#eff4ec"/>
        <image href={projects[index].image} x="49" y="30" width="142" height="84" preserveAspectRatio="xMidYMid slice" clipPath={`url(#${id}-print)`}/>
      </g>
    </g>
  </svg>
}

// Adjacent sections share the same endpoints and rotation phase when they join.
function ProjectHelix({ progress, low }: { progress: number[]; low: boolean }) {
  const svg = useRef<SVGSVGElement>(null)
  const phase = useRef(0)
  useEffect(() => {
    const canvas = svg.current!
    const container = canvas.parentElement!
    const drawings = Array.from(container.querySelectorAll<SVGSVGElement>('li svg'))
    const rails = canvas.querySelectorAll<SVGPathElement>('[data-rail]')
    const rungs = canvas.querySelectorAll<SVGPathElement>('[data-rungs]')
    let frame = 0, previous = 0
    let active = true
    let origins: { x: number; y: number; scale: number; top: number; bottom: number }[] = []
    function measure() {
      const box = canvas.getBoundingClientRect()
      origins = drawings.map(drawing => {
        const m = drawing.getScreenCTM()!
        const bounds = drawing.getBoundingClientRect()
        return { x:m.e-box.left, y:m.f-box.top, scale:m.a, top:bounds.top-box.top, bottom:bounds.bottom-box.top }
      })
      render(0)
    }
    function render(time: number) {
      cancelAnimationFrame(frame)
      if (!origins.length) return
      if (time && previous) phase.current += Math.min(60,time-previous)*tau/8000
      previous = time
      const first=origins[0], last=origins[origins.length-1]
      const top=first.top+2, bottom=last.bottom-2
      const center=first.x+120*first.scale, radius=34*Math.min(drawings[0].clientWidth/154,drawings[0].clientHeight/144)
      function helix(y: number, rail: number) {
        const angle=(y-top)/(bottom-top)*tau*2.4+phase.current+rail*Math.PI
        return [center+radius*Math.sin(angle),y]
      }
      origins.forEach((origin,index)=>{
        const start=index ? (origins[index-1].bottom+origin.top)/2 : top
        const end=index+1<origins.length ? (origin.bottom+origins[index+1].top)/2 : bottom
        for(let rail=0;rail<2;rail++){
          const points=Array.from({length:61},(_,i)=>{
            const t=i/60, a=helix(start+(end-start)*t,rail), b=diagramPoint(index,rail,t)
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
  },[progress,low])
  return <svg ref={svg} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" fill="none" strokeLinecap="round" strokeLinejoin="round">
    {projects.map((project,index)=><path key={project.name} data-rungs="" stroke="#a9edef" opacity={1-progress[index]}/>)}
    {projects.flatMap((project,index)=>[0,1].map(rail=><path key={project.name+rail} data-rail="" stroke={rail?(index===0?'#ffbb83':'#a9edef'):'#b1d3d7'} strokeWidth={1.8+(1-progress[index])*1.5}/>))}
  </svg>
}

export function SimpleHealthLead({ low }: { low:boolean }) {
  const track=useRef<HTMLElement>(null)
  const stage=useRef<HTMLDivElement>(null)
  const [scroll,setScroll]=useState(0)
  useEffect(()=>{
    const host=track.current!, panel=stage.current!
    let frame=0
    function measure(){
      frame=0
      const inset=parseFloat(getComputedStyle(panel).top)||0
      const start=Math.max(0,host.getBoundingClientRect().top+window.scrollY-inset)
      const raw=Math.max(0,Math.min(1,(window.scrollY-start)/Math.max(1,host.offsetHeight-panel.offsetHeight)))
      const t=Math.max(0,Math.min(1,(raw-.08)/.68))
      setScroll(low?Number(t>=.5):t*t*(3-2*t))
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(measure)}
    const observer=new ResizeObserver(schedule)
    observer.observe(host);observer.observe(panel)
    window.addEventListener('scroll',schedule,{passive:true});measure()
    return ()=>{observer.disconnect();window.removeEventListener('scroll',schedule);cancelAnimationFrame(frame)}
  },[low])
  const [hovered,setHovered]=useState<number|null>(null)
  const [focused,setFocused]=useState<number|null>(null)
  const [pinned,setPinned]=useState<number|null>(null)
  const selected=hovered ?? pinned ?? focused
  const [progress,setProgress]=useState(()=>projects.map(()=>1))
  const current=useRef(progress)
  useEffect(()=>{
    const targets=projects.map((_,index)=>selected===index?0:1)
    const from=current.current
    if(from.every((value,index)=>value===targets[index]))return
    if(low){current.current=targets;setProgress(targets);return}
    const start=performance.now()
    let frame=0
    function advance(now:number){
      const t=Math.min(1,(now-start)/360)
      current.current=t===1?targets:from.map((value,index)=>value+(targets[index]-value)*t*t*(3-2*t))
      setProgress(current.current)
      if(t<1)frame=requestAnimationFrame(advance)
    }
    frame=requestAnimationFrame(advance)
    return ()=>cancelAnimationFrame(frame)
  },[selected,low])
  function clear(){setPinned(null);setHovered(null);setFocused(null)}
  const diagramProgress=useMemo(()=>progress.map(value=>value*(1-scroll)),[progress,scroll])
  const proofOpacity=Math.min(1,Math.max(0,(scroll-.45)/.55))
  const introOpacity=Math.max(0,1-scroll/.5)
  return <section ref={track} id="lead"  data-simple-health onKeyDown={e=>{if(e.key==='Escape')clear()}}
    onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))clear()}}
    className="-mx-7 bg-tertiary text-white md:mx-0">
    <div ref={stage} className="sticky top-[var(--spacing-header-height,50px)] mx-auto flex min-h-[calc(100svh-var(--spacing-header-height,50px))] max-w-[1480px] flex-col justify-center px-4 py-4 md:grid md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.35fr)] md:items-center md:content-center md:gap-x-[4vw] md:px-[4vw] md:py-6">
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
      <ProjectHelix progress={diagramProgress} low={low}/>
      <ul inert={scroll>=.5} style={{opacity:introOpacity}} className="relative m-0 grid list-none gap-y-2 p-0 md:gap-y-4">
        {projects.map((project,i)=><li key={project.name} onPointerEnter={e=>{if(e.pointerType==='mouse'){setPinned(null);setHovered(i)}}} onPointerLeave={e=>{if(e.pointerType==='mouse')setHovered(null)}}
          onFocus={e=>{if(e.target.matches(':focus-visible'))setFocused(i)}} onBlur={()=>setFocused(null)} className="grid grid-cols-[45%_minmax(0,1fr)] items-center gap-x-3 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] md:gap-x-5">
          <button type="button" className="w-full cursor-pointer bg-transparent p-0 focus-visible:outline focus-visible:outline-offset-2" aria-label={`Preview ${project.name} artwork`} aria-pressed={pinned===i}
            onClick={()=>{setFocused(null);setPinned(pinned===i?null:i)}}>
            <ProjectDrawing index={i} progress={diagramProgress[i]} imageOpacity={1-progress[i]}/>
          </button>
          <div className="min-w-0 py-1">
            <h2 className="m-0 font-serif text-[clamp(1.45rem,2.4vw,2.2rem)] font-normal leading-tight"><a className="text-inherit underline decoration-1 underline-offset-4" href={project.url}>{project.name}</a></h2>
            <p className="mb-0 mt-1 max-w-[32ch] text-sm leading-snug md:text-base">{project.problem}</p>
          </div>
        </li>)}
      </ul>
      <dl data-studio-figures aria-hidden={scroll<.5} style={{opacity:proofOpacity}} className="pointer-events-none absolute inset-y-0 right-0 m-0 grid w-[calc(55%-0.75rem)] grid-rows-3 items-center md:w-[calc((100%-1.25rem)/2.15)]">
        {[
          ['Our work has been used by','160M patients'],
          ['Prescriptions through software we designed','1B'],
          ['Clients who return for more work','92%'],
        ].map(([label,value])=><div key={label}><dt className="max-w-[28ch] text-sm leading-snug text-[#c2dfe1]">{label}</dt><dd className="m-0 mt-1 font-serif text-[clamp(2rem,3.6vw,4rem)] leading-none text-[#ffdec3]">{value}</dd></div>)}
      </dl>
      </div>
    </div>
    <div aria-hidden="true" style={{height:'calc(90svh / var(--story-speed, 1))'}}/>
  </section>
}
