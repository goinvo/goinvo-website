'use client'

import { useEffect, useMemo, useRef, useState } from 'react'


import Image from 'next/image'

// The first screen plays one silent reel, rendered in Rendomat (scripts/render-hero-deck.mjs
// there). Its words are inside the picture, so `transcript` repeats them for anyone who cannot
// see it or wants to read at their own speed. Keep it in step with the deck's words in
// Rendomat's data/hero-short/build.mjs.
const reel = {
  video: '/images/experiments/home-2026/hero-work/reel.mp4',
  poster: '/images/experiments/home-2026/hero-work/reel.jpg',
  transcript: [
    'Everything is designed.',
    '91% of our clients come back for more work. Thirty client marks scroll past, among them 3M, Walgreens, NIH, BD, Ipsos and MITRE. Here’s why:',
    'You see it work before you invest.',
    'Ipsos Facto launched as a basic chatbot. Few researchers used it. We made every answer show its source.',
    '90%+ adoption across Ipsos. 10M+ API calls a month.',
    'We build tools your team keeps. A recording of Drawing with Data plays.',
    'Massachusetts SNAP. We shadowed case workers, then put a working prototype in stakeholders’ hands.',
    'For every language, age, skill and stress level. The design is shown on a laptop, a tablet and a phone.',
    'Before: 90 questions on the SNAP application. Fifty are struck out, leaving 40.',
    'Only 7% of SNAP applications came in online. Then 70% of SNAP applications came in online.',
    'NIH set out to enroll 1 million people in health research. We led design of the participant portal. 700,000+ people have enrolled.',
    'We demand open source healthcare. So we open-source our own work. 65+ open source projects you can check before you hire us.',
    'Three ways to work with us. Design Diagnostic: a fixed-scope read on where your product stands and what to do next. 4 to 8 weeks, two senior designers. Product Launch: design and launch working software, end to end. 2 to 4 months, full design team. Embedded Partnership: we become your long-term product team. 6 to 24 months, dedicated embedded team.',
    'Everything is designed. Book a discovery call. goinvo.com',
  ],
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`

/** The reel with its own controls. It plays by itself unless the visitor asked for less motion,
 * stops when the page scrolls past it, and stays stopped once the visitor has paused it. */
function ReelPlayer({ low, away }: { low: boolean; away: boolean }) {
  const video = useRef<HTMLVideoElement>(null)
  const words = useRef<HTMLDivElement>(null)
  const stopped = useRef(false)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [length, setLength] = useState(0)
  const [reading, setReading] = useState(false)
  useEffect(() => {
    const film = video.current
    if (!film) return
    if (away || reading) film.pause()
    else if (!low && !stopped.current) void film.play().catch(() => {})
  }, [away, low, reading])
  useEffect(() => { if (reading) words.current?.focus() }, [reading])
  function toggle() {
    const film = video.current
    if (!film) return
    if (film.paused) { stopped.current = false; void film.play().catch(() => {}) }
    else { stopped.current = true; film.pause() }
  }
  const button = 'inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 border border-white/35 bg-transparent px-3 text-sm text-white hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffbb83]'
  return <div data-reel-player className="group relative flex h-full w-full flex-col bg-[#0c0f11] md:block">
    <div className="relative aspect-video w-full overflow-hidden md:absolute md:inset-0 md:aspect-auto">
      <video ref={video} src={reel.video} poster={reel.poster} muted loop playsInline autoPlay={!low} preload="metadata"
        aria-label="GoInvo work reel. Silent. Its words are in the transcript." className="h-full w-full cursor-pointer object-contain"
        onClick={toggle} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onLoadedMetadata={event => setLength(event.currentTarget.duration)} onDurationChange={event => setLength(event.currentTarget.duration)}
        onTimeUpdate={event => { setTime(event.currentTarget.currentTime); if (Number.isFinite(event.currentTarget.duration)) setLength(event.currentTarget.duration) }} />
      {reading && <div ref={words} id="reel-transcript" role="region" aria-label="What the video says" tabIndex={-1}
        onKeyDown={event => { if (event.key === 'Escape') setReading(false) }}
        className="fixed inset-0 z-50 overflow-auto bg-[#16181a] p-5 pb-44 pt-16 text-white focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#ffbb83] md:absolute md:inset-0 md:z-auto md:p-10 md:pb-44">
        <div className="flex items-center justify-between gap-4">
          <h2 className="m-0 font-serif text-2xl font-normal text-[#ffdec3] md:text-3xl">What the video says</h2>
          <button type="button" className={`${button} md:hidden`} onClick={() => setReading(false)}>Close</button>
        </div>
        <ol className="m-0 mt-4 grid list-none gap-3 p-0 font-serif text-lg leading-snug md:text-2xl">
          {reel.transcript.map(line => <li key={line}>{line}</li>)}
        </ol>
      </div>}
    </div>
    <div role="group" aria-label="Video controls" className={`relative z-10 flex flex-wrap items-center gap-2 bg-[#0c0f11] px-4 pb-6 pt-4 transition-opacity duration-200 md:absolute md:inset-x-0 md:bottom-0 md:gap-3 md:bg-transparent md:bg-gradient-to-t md:from-black/85 md:to-black/0 md:pb-3 md:pl-[4vw] md:pr-[25rem] md:pt-8 ${playing && !reading ? 'opacity-100 md:opacity-0 md:focus-within:opacity-100 md:group-hover:opacity-100' : 'opacity-100'}`}>
      <button type="button" className={button} onClick={toggle} aria-label={playing ? 'Pause the video' : 'Play the video'}>
        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 14 14" fill="currentColor">{playing ? <path d="M2 1h3.5v12H2zM8.5 1H12v12H8.5z" /> : <path d="M2.5 1l10 6-10 6z" />}</svg>
        <span>{playing ? 'Pause' : 'Play'}</span>
      </button>
      <button type="button" className={button} onClick={() => { const film = video.current; if (film) { film.currentTime = 0; stopped.current = false; setReading(false); void film.play().catch(() => {}) } }}>Restart</button>
      <input type="range" min={0} max={length || 1} step={0.1} value={Math.min(time, length || 1)} aria-label="Video position" aria-valuetext={`${clock(time)} of ${clock(length)}`}
        onChange={event => { const film = video.current; if (film) { film.currentTime = Number(event.currentTarget.value); setTime(film.currentTime) } }}
        className="h-11 min-w-24 flex-1 cursor-pointer accent-[#ffbb83] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ffbb83]" />
      <span aria-hidden="true" className="min-w-[5.5em] text-sm tabular-nums text-[#c2dfe1]">{clock(time)} / {clock(length)}</span>
      <button type="button" className={button} aria-expanded={reading} aria-controls="reel-transcript" onClick={() => setReading(open => !open)}>{reading ? 'Back to video' : 'Transcript'}</button>
      <a href="/work/" className={`${button} no-underline`}>See the work</a>
    </div>
  </div>
}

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

function ProjectHelix({ progress, scroll, low, opacity }: { progress: number[]; scroll: number; low: boolean; opacity: number }) {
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
    // Top and bottom edge of the whole pinned section, in the helix's own coordinates.
    let full = { top: 0, bottom: 0 }
    function measure() {
      const box = canvas.getBoundingClientRect()
      const stage = canvas.closest('[data-simple-health]')!.firstElementChild!.getBoundingClientRect()
      // On a phone the headline sits above the helix, so it starts under the words there.
      full = { top: document.documentElement.clientWidth<768 ? 0 : stage.top - box.top, bottom: stage.bottom - box.top }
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
      // The strands start as the three icons and grow to the full height of the section as they become the helix.
      const reach=smooth(scroll)
      const top=first.top+2+(full.top-first.top-2)*reach, bottom=last.bottom-2+(full.bottom-last.bottom+2)*reach
      const center=first.x+120*first.scale, radius=0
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
        mark.setAttribute('transform',`translate(${x-(mobile?44:72)} ${py}) scale(${mobile?.69:1})`)
        mark.setAttribute('opacity',String(visibility))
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
  return <svg ref={svg} aria-hidden="true" data-strand="local" style={{opacity}} className="pointer-events-none absolute inset-0 h-full w-full overflow-visible" fill="none" strokeLinecap="round" strokeLinejoin="round">
    {promises.map((project,index)=><path key={project.title} data-rungs="" stroke="var(--rail-cool,#a9edef)" opacity={1-progress[index]}/>)}
    {promises.flatMap((project,index)=>[0,1].map(rail=><path key={project.title+rail} data-rail="" stroke={rail?(index===0?'#b1d3d7':index===1?'#ffbb83':'var(--rail-cool,#a9edef)'):'var(--rail-light,#b1d3d7)'} strokeWidth={1.8+(1-progress[index])*1.5}/>))}
    {clientMarks.map(mark=><g key={mark.name} data-client-mark={mark.name} opacity="0">
      <svg x={-mark.width/2} y={-mark.height/2} width={mark.width} height={mark.height} viewBox={mark.crop}>
        <image href={'/images/logos/'+mark.file} width="326" height="112" style={{filter:'brightness(0) invert(1)'}}/>
      </svg>
    </g>)}
  </svg>
}

// The reel is the whole lead. The slides that used to follow it (three points, the helix of clients, the figures) repeat what the reel says.
export function SimpleHealthLead({ low }: { low:boolean }) {
  return <section id="lead" data-experiment-section="hero" data-simple-health aria-label="Healthcare design at GoInvo" className="-mx-7 bg-[#0c0f11] pt-[var(--spacing-header-height,50px)] text-white md:mx-0">
    <div className="px-6 pb-4 pt-6 md:sr-only">
      <h1 className="m-0 font-serif text-4xl font-normal leading-[1.02] text-white">Everything is designed.</h1>
      <p className="mb-0 mt-2 text-base leading-snug text-[#c2dfe1]">Healthcare and enterprise software designed from research through shipped code.</p>
    </div>
    <div data-studio-work className="relative md:h-[calc(100svh-var(--spacing-header-height,50px))] md:min-h-[20rem]">
      <ReelPlayer low={low} away={false} />
    </div>
  </section>
}

export function SimpleHealthLeadWithSlides({ low }: { low:boolean }) {
  const track=useRef<HTMLElement>(null)
  const stage=useRef<HTMLDivElement>(null)
  // Three slides. points: 0 on the reel, 1 on the three points with their icons.
  // scroll: 0 on the three points, 1 once the icons have become the helix of clients.
  const [points,setPoints]=useState(0)
  const [scroll,setScroll]=useState(0)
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
      setPoints(low?Number(first>=.5):first*first*(3-2*first))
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
  const reelOpacity=Math.max(0,1-points*2)
  const pointsOpacity=Math.max(0,points*2-1)
  return <section ref={track} id="lead" data-experiment-section="hero" data-simple-health
    className="-mx-7 bg-tertiary text-white md:mx-0">
    {/* After the video slide nothing runs off the right edge, so the whole composition moves right until the side margins match. */}
    <div ref={stage} style={{['--shift' as string]:points}} className="sticky top-[var(--spacing-header-height,50px)] flex min-h-[calc(100svh-var(--spacing-header-height,50px))] flex-col justify-center overflow-hidden px-4 py-4 md:grid md:grid-cols-[minmax(0,.5fr)_minmax(0,1.6fr)] md:items-center md:content-center md:gap-x-[3.5vw] md:py-6 md:pl-[calc(4vw+var(--shift)*5vw)] md:pr-0">
      <div data-studio-work inert={points>=.5} style={{opacity:reelOpacity}} className="absolute inset-0 z-10">
        <ReelPlayer low={low} away={points>=.5} />
      </div>
      <div className="grid md:self-center">
      <div data-studio-opening style={{opacity:pointsOpacity*introOpacity}} className="col-start-1 row-start-1 self-center">
        <h1 className="m-0 whitespace-nowrap font-serif text-[clamp(2.4rem,4.6vw,4.6rem)] font-normal leading-[.95]">Everything<br/>is designed.</h1>
      </div>
      <div data-studio-credentials aria-hidden={scroll<.5} className="col-start-1 row-start-1 self-center" style={{opacity:proofOpacity}}>
        <h2 className="m-0 max-w-[14ch] text-balance font-serif text-[clamp(1.9rem,3.4vw,3.4rem)] font-normal leading-none">Our designs are the backbone of better care.</h2>
        <figure data-studio-quote className="m-0 mt-4 border-l-2 border-[#ffbb83] pl-4 md:mt-7">
          <blockquote cite="https://www.goinvo.com/open-source-health-design/" className="m-0 max-w-[30ch] font-serif text-[clamp(1rem,1.4vw,1.4rem)] leading-snug">“The GoInvo studio is one of the most talented groups of designers I have ever met in the healthcare space.”</blockquote>
          <figcaption className="mt-2 text-sm"><strong>Eric Topol, MD</strong><br/>Scripps Research Translational Institute</figcaption>
        </figure>
      </div>
      </div>
      <div className="relative mt-4 flex flex-col justify-center md:row-start-1 md:col-start-2 md:mt-0 md:min-h-[calc(100svh-var(--spacing-header-height,50px)-3rem)]">
      <ProjectHelix progress={diagramProgress} scroll={scroll} low={low} opacity={pointsOpacity}/>
      <ul data-studio-promises inert={points<.5 || scroll>=.5} aria-hidden={points<.5 || scroll>=.5} style={{opacity:pointsOpacity*introOpacity}} className="relative m-0 grid list-none gap-y-2 p-0 md:mx-auto md:w-full md:max-w-[56rem] md:gap-y-4">
        {promises.map((promise,i)=><li key={promise.title} className="grid grid-cols-[42%_minmax(0,1fr)] items-center gap-x-2 md:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] md:gap-x-6">
          <div style={{maxWidth:"31svh"}} className="ml-auto w-full"><ProjectDrawing index={i} progress={diagramProgress[i]}/></div>
          <div className="min-w-0 py-1 font-serif text-[1rem] leading-snug md:text-[clamp(1.1rem,1.55vw,1.55rem)]">
            <h2 className="m-0 font-serif text-[1em] font-normal leading-snug text-[#ffdec3]">{promise.title}</h2>
            <p className="m-0 max-w-[34ch]">{promise.body}</p>
          </div>
        </li>)}
      </ul>
      <span className="sr-only" aria-hidden={scroll<.5}>Selected clients include {clientMarks.map(mark=>mark.name).join(', ')}.</span>
      <dl data-studio-figures aria-hidden={scroll<.5} style={{opacity:proofOpacity}} className="pointer-events-none absolute inset-y-0 right-0 m-0 grid w-[calc(58%-0.5rem)] content-center gap-y-[clamp(1.25rem,4.5svh,3rem)] md:left-[calc(50%-28rem+56rem*.4+2rem)] md:w-auto md:pr-[4vw]">
        {[
          ['Our work has been used by','160M patients'],
          ['Prescriptions through software we designed','1B'],
          ['Clients who return for more work','92%'],
        ].map(([label,value])=><div key={label}><dt className="max-w-[28ch] text-sm leading-snug text-[#c2dfe1] md:text-base">{label}</dt><dd className="m-0 mt-1 font-serif text-[clamp(2rem,5vw,5.4rem)] leading-none text-[#ffdec3]">{value}</dd></div>)}
      </dl>
      </div>
    </div>
    <div aria-hidden="true" style={{height:'calc(170svh / var(--story-speed, 1))'}}/>
  </section>
}
