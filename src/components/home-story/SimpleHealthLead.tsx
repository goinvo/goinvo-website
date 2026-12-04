'use client'

import { useEffect, useId, useMemo, useRef, useState } from 'react'


import { createPortal } from 'react-dom'

const projects = [
  { name: 'Digital Health Components', detail: 'Eva’s conversation sits above the decision rules and data layers.', image: '/images/experiments/home-2026/dhc-receipt-concept.webp', problem: 'Product teams need to see which clinical rule drives each patient prompt.', url: 'https://goinvo.github.io/DigitalHealthServiceComponents/' },
  { name: 'Determinants of Health', detail: 'Sleep is highlighted within individual behavior.', image: '/images/experiments/home-2026/determinantsofhealth.jpg', problem: 'A medical record can miss the living conditions shaping a patient’s health.', url: 'https://www.goinvo.com/vision/determinants-of-health/' },
  { name: 'hGraph', detail: 'Weight is highlighted outside the reference band.', image: '/images/clients/hgraph/hgraph-labs-health-metrics.jpg', problem: 'A long list of lab results makes it hard to spot what needs attention first.', url: 'https://www.goinvo.com/work/hgraph/' },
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

const tau = Math.PI * 2
const values = [1.1, .84, .67, .96, .94, .75, 1.03, .9, .82, .97, .85, .88]

function diagramPoint(project: number, strand: number, t: number) {
  const angle = tau * t - Math.PI / 2
  if (project === 0) {
    const corners = [[120,18.2],[203.7,38],[120,57.8],[36.3,38],[120,18.2]]
    const side = Math.min(3, Math.floor(t * 4)), f = t * 4 - side
    return corners[side].map((v, axis) => v + (corners[side+1][axis] - v) * f + (axis === 1 ? 64 * strand : 0))
  }
  let radius = strand ? 30 : 51
  if (project === 2 && strand) {
    const i = Math.min(11, Math.floor(t * 12)), f = t * 12 - i
    const start = tau * i / 12 - Math.PI / 2, end = start + tau / 12
    return [Math.cos, Math.sin].map((trig, axis) => (axis ? 72 : 120) + 49 * ((1-f)*values[i]*trig(start) + f*values[(i+1)%12]*trig(end)))
  }
  return [120 + radius*Math.cos(angle), 72 + radius*Math.sin(angle)]
}

const factors = [
  { share: 36, icon: 'individual-behavior' }, { share: 24, icon: 'social-circumstances' },
  { share: 22, icon: 'genetics-biology' }, { share: 11, icon: 'medical-care' },
  { share: 7, icon: 'environment' },
]
function radialPoint(radius: number, turn: number) {
  return [120+radius*Math.sin(turn*tau),72-radius*Math.cos(turn*tau)]
}
function ProjectDetail({index}:{index:number}){
  const highlight='#ffbb83'
  if(index===0)return <>
    {[0,1,2].map(level=><g key={level} transform={`matrix(.93 .22 -.93 .22 120 ${102-level*32})`} strokeWidth="1.3">
      <path d="M-45 -45H45V45H-45Z" fill={level===2?'#40565a':'#30515a'} stroke={level===2?highlight:'#89bec4'}/>
      {[-22,0,22].map(t=><path key={t} d={`M${t} -45V45 M-45 ${t}H45`} opacity=".22"/>)}
      {level===0 && Array.from({length:15},(_,i)=><rect key={i} x={-26+i%5*11} y={-14+Math.floor(i/5)*11} width="8" height="8" fill={i%4?'#9fd9db':'#42646a'} stroke="none"/>)}
      {level===1 && <><path d="M-31 6L-13 -15 5 7 26 -13 M5 7L22 21"/>{[[-31,6],[-13,-15],[5,7],[26,-13],[22,21]].map(([x,y])=><circle key={x} cx={x} cy={y} r="3" fill="#a9edef"/>)}</>}
      {level===2 && <g fill="#24434d" stroke={highlight}><path d="M-33 -22H9V0H-18L-25 6V0H-33Z"/><path d="M-8 4H28V22H22V27L14 22H-8Z"/><path d="M-26 -15H2M-26 -9H-7M-2 11H18" /></g>}
    </g>)}
    <path d="M151 38L162 33H188" stroke={highlight}/><text x="191" y="36" fill={highlight} stroke="none" fontSize="10">Eva</text>
  </>
  if(index===1){
    let total=0
    return <>{factors.map(({share,icon},i)=>{
      const start=total/100
      total+=share
      const stop=total/100, mid=(start+stop)/2
      const [x,y]=radialPoint(39,mid)
      return <g key={icon}><path d={`M120 72L${radialPoint(51,start)}A51 51 0 0 1 ${radialPoint(51,stop)}Z`} strokeWidth=".7" fill={i===0?'#655d51':'#34565f'}/>
        {i!==0 && <image href={`/images/vision/determinants-of-health/${icon}.svg`} x={x-5.5} y={y-5.5} width="11" height="11"/>}</g>
    })}
    {[19,32,44].map(r=><circle key={r} cx="120" cy="72" r={r} strokeWidth=".6" opacity=".55"/>)}
    {[.035,.105,.18,.25,.325].map((turn,i)=><path key={turn} d={`M120 72Q126 66 ${radialPoint(21,.17)}Q${radialPoint(33,turn)} ${radialPoint(48,turn)}`} stroke={highlight} strokeWidth={i===2?2.6:.8}/>)}
    <circle cx="120" cy="72" r="5" fill="#a9edef"/><circle cx={radialPoint(48,.18)[0]} cy={radialPoint(48,.18)[1]} r="3" fill={highlight}/>
    <path d={`M${radialPoint(48,.18)}l8 -8h6`} stroke={highlight}/><text x="177" y="45" fill={highlight} stroke="none" fontSize="10">Sleep</text>
    </>
  }
  return <><circle cx="120" cy="72" r="41" strokeWidth="10" opacity=".26"/>
    {[24,36,46].map(r=><circle key={r} cx="120" cy="72" r={r} strokeWidth=".6" opacity=".5"/>)}
    {values.map((_,i)=><path key={i} d={`M${radialPoint(17,i/12)}L${radialPoint(51,i/12)}`} strokeWidth=".65" opacity=".44"/>)}
    <polygon points={values.map((v,i)=>radialPoint(49*v,i/12).join(',')).join(' ')} fill="#a9edef" fillOpacity=".15" strokeWidth="1.4"/>
    {values.map((v,i)=><circle key={i} cx={radialPoint(49*v,i/12)[0]} cy={radialPoint(49*v,i/12)[1]} r={i===0?3.5:2.2} stroke="#24434d" strokeWidth=".8" fill={v>1?highlight:'#bdebed'}/>)}
    <circle cx="120" cy="18.1" r="6" stroke={highlight} strokeWidth=".8"/><path d="M126 18h8l6 5h7" stroke={highlight} strokeWidth="1"/><text x="150" y="26" fontSize="10" fill={highlight} stroke="none">Weight</text>
  </>
}

function ProjectDrawing({ index, progress, imageOpacity }: { index: number; progress: number; imageOpacity: number }) {
  const id=useId()
  const stroke = index === 0 ? '#ffbb83' : '#a9edef'
  // Frame each finished drawing by its own bounds while keeping the full strand visible at the start.
  const width = 154 + ((index === 0 ? 198 : 174) - 154) * progress
  const height = 144 + ((index === 0 ? 126 : 122) - 144) * progress
  return <svg aria-hidden="true" viewBox={[(240-width)/2,(144-height)/2,width,height].join(' ')} className="block h-[clamp(100px,17svh,155px)] w-full md:h-[clamp(150px,24svh,244px)]" fill="none" strokeWidth="1.5" strokeLinejoin="round">
    <defs>
      <clipPath id={id+'-print'}><rect x="49" y="30" width="142" height="84" rx="2"/></clipPath>
    </defs>
    <g opacity={progress}><g id={id+'-details'} stroke={stroke}>
      <ProjectDetail index={index}/>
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
function smooth(value: number) {
  const t=Math.max(0,Math.min(1,value))
  return t*t*(3-2*t)
}

// Sample the spine by distance so the helix keeps its pitch through horizontal sweeps.
function strandSpine(axis: number, width: number, margin: number, seams: number[], end: number, mobile: boolean) {
  const inset=Math.min(margin*.52, mobile?22:46)
  let side=mobile?inset:width-inset
  let y=mobile?130:320
  let path=`M ${axis} 0 C ${axis} ${y*.54} ${side} ${y*.36} ${side} ${y}`
  for(const seam of seams){
    const reach=mobile?86:150
    const other=width-side, middle=width/2, delta=other-side
    path+=` L ${side} ${seam-reach}`
    path+=` C ${side} ${seam-reach*.08} ${middle-delta*.22} ${seam+reach*.74} ${middle} ${seam}`
    path+=` S ${other} ${seam+reach*.08} ${other} ${seam+reach}`
    side=other
    y=seam+reach
  }
  path+=` L ${side} ${Math.max(y+1,end)}`
  const curve=document.createElementNS('http://www.w3.org/2000/svg','path')
  curve.setAttribute('d',path)
  const length=curve.getTotalLength(), count=Math.ceil(length/5)
  const points=Array.from({length:count+1},(_,i)=>{
    const distance=length*i/count
    const {x,y}=curve.getPointAtLength(distance)
    return {x,y,distance,nx:1,ny:0}
  })
  points.forEach((point,i)=>{
    const a=points[Math.max(0,i-1)], b=points[Math.min(count,i+1)]
    const dx=b.x-a.x, dy=b.y-a.y, scale=Math.hypot(dx,dy)||1
    point.nx=dy/scale
    point.ny=-dx/scale
  })
  return points
}

function ProjectHelix({ progress, scroll, low }: { progress: number[]; scroll: number; low: boolean }) {
  const anchor=useRef<HTMLSpanElement>(null)
  const traveling=scroll===1 && !low
  const svg = useRef<SVGSVGElement>(null)
  const phase = useRef(0)
  useEffect(() => {
    const canvas = svg.current!
    const container = anchor.current!.parentElement!
    const outcomes=document.getElementById('evidence')!
    const next=document.getElementById('human')!
    const panel=container.closest('.sticky')!
    let viewportHeight=0, viewportWidth=0, canvasTop=0, canvasLeft=0, evidenceTop=0, nextTop=0, header=0
    const rows=Array.from(outcomes.querySelectorAll<HTMLElement>('[data-evidence-row]'))
    let spine: ReturnType<typeof strandSpine>=[]
    let geometryKey=""
    let outerMargin=0
    let scrollFrame=0
    const drawings = Array.from(container.querySelectorAll<SVGSVGElement>('li svg'))
    const rails = canvas.querySelectorAll<SVGPathElement>('[data-rail]')
    const rungs = canvas.querySelectorAll<SVGPathElement>('[data-rungs]')
    const marks=canvas.querySelectorAll<SVGGElement>('[data-client-mark]')
    let frame = 0, previous = 0
    let active = true
    let origins: { x: number; y: number; scale: number; top: number; bottom: number }[] = []
    function measure() {
      const box = canvas.getBoundingClientRect()
      viewportHeight=window.innerHeight
      viewportWidth=document.documentElement.clientWidth
      canvasTop=box.top
      canvasLeft=box.left
      evidenceTop=outcomes.getBoundingClientRect().top
      nextTop=next.getBoundingClientRect().top
      const content=rows[0]?.getBoundingClientRect()
      outerMargin=content?Math.min(content.left,viewportWidth-content.right):32
      if(traveling){
        const axis=drawings[0].getBoundingClientRect()
        const seams=rows.slice(1).map(row=>row.getBoundingClientRect().top-evidenceTop)
        const end=nextTop-evidenceTop+viewportHeight*2
        const geometry=[axis.left+axis.width/2,viewportWidth,outerMargin,...seams,end].map(Math.round).join(',')
        if(geometry!==geometryKey){
          spine=strandSpine(axis.left+axis.width/2,viewportWidth,outerMargin,seams,end,viewportWidth<768)
          geometryKey=geometry
        }
      }
      header=parseFloat(getComputedStyle(panel).top)||0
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
      if(traveling){
        canvas.style.visibility=nextTop < -viewportHeight*.4 ? 'hidden' : 'visible'
        if(canvas.style.visibility==='hidden'){previous=0;return}
      }
      if (time && previous) phase.current += Math.min(60,time-previous)*tau/8000
      previous = time
      const first=origins[0], last=origins[origins.length-1]
      const top=first.top+2, bottom=last.bottom-2
      const center=first.x+120*first.scale, radius=34*Math.min(drawings[0].clientWidth/154,drawings[0].clientHeight/144)
      function helix(y: number, rail: number) {
        const fraction=(y-top)/(bottom-top)
        const zoom=low?0:smooth((scroll-.42)/.58)
        const fullY=header+(viewportHeight-header)*fraction
        const screenY=y+canvasTop+(fullY-y-canvasTop)*zoom
        const mobile=viewportWidth<768
        // Above the pictures on phones, bend into the gutter beside the quotation.
        const quoteGutter=mobile?smooth((first.top+canvasTop+Math.max(0,viewportHeight-evidenceTop)-screenY)/90)*zoom:0
        const axis=center+canvasLeft
        const heroX=axis+(15-axis)*quoteGutter
        const angle=fraction*tau*2.4+phase.current+rail*Math.PI
        const span=radius*(1+.18*zoom)*(1-.9*quoteGutter)
        return [heroX+span*Math.sin(angle)-canvasLeft,screenY-canvasTop]
      }
      marks.forEach((mark,index)=>{
        const mobile=viewportWidth<768
        // Keep the phone marks beside the figures, below the quotation.
        const spacing=index/(marks.length-1)
        const fraction=mobile && !low ? .54+.38*spacing : .1+.8*spacing
        const y=top+(bottom-top)*fraction
        const rail=index%2
        const [x,py]=helix(y,rail)
        const [nextX,nextY]=helix(y+1,rail)
        const tilt=Math.atan2(nextX-x,nextY-py)*180/Math.PI
        const visibility=smooth((scroll-.65)/.32)*(traveling?smooth((evidenceTop-py-canvasTop-16)/65):1)
        const orbit=fraction*tau*2.4+phase.current+rail*Math.PI
        const depth=Math.cos(orbit)
        const perspective=1/(1-.22*depth)
        const scale=(mobile?.69:1)*perspective
        const yaw=Math.sin(orbit)
        mark.setAttribute('opacity',String(visibility*(.75+.25*depth)))
        mark.setAttribute('transform',`translate(${x} ${py}) rotate(${-tilt*.32}) skewY(${yaw*9}) scale(${scale*(1-.23*yaw*yaw)} ${scale})`)
      })
      if(traveling){
        const ink=smooth((viewportHeight-evidenceTop)/(viewportHeight*.8))
        canvas.style.opacity=String(1-smooth((viewportHeight*.45-nextTop)/(viewportHeight*.85)))
        canvas.style.setProperty('--rail-cool',`color-mix(in srgb,#a9edef,#007385 ${ink*100}%)`)
        canvas.style.setProperty('--rail-light',`color-mix(in srgb,#b1d3d7,#417c85 ${ink*100}%)`)
      }
      origins.forEach((origin,index)=>{
        const start=index ? (origins[index-1].bottom+origin.top)/2 : top
        const end=index+1<origins.length ? (origin.bottom+origins[index+1].top)/2 : bottom
        if(traveling && evidenceTop<viewportHeight){
          const h=viewportHeight-header
          const startY=header+h*(start-top)/(bottom-top)
          const endY=header+h*(end-top)/(bottom-top)
          const samples: {rails:number[][]; distance:number; y:number}[]=[]
          const sample=(y:number)=>{
            const local=top+(y-header)/h*(bottom-top)
            samples.push({rails:[helix(local,0),helix(local,1)],distance:y-evidenceTop,y})
          }
          for(let y=startY;y<Math.min(endY,evidenceTop);y+=5)sample(y)
          if(endY<=evidenceTop)sample(endY)
          const seamAngle=(evidenceTop-header)/h*tau*2.4+phase.current
          // Partition by path order: an S-curve can cross the same screen height twice.
          const from=spine.findIndex(point=>evidenceTop+point.y>=startY)
          let to=spine.findIndex(point=>evidenceTop+point.y>=endY)
          if(index===2){
            for(let i=spine.length-1;i>=0;i--){
              if(evidenceTop+spine[i].y<=endY){to=Math.min(i+1,spine.length-1);break}
            }
          }
          if(to<0)to=spine.length-1
          for(let i=from;i>=0 && i<=to;i++){
            const point=spine[i]
            const y=evidenceTop+point.y
            const taper=smooth(point.distance/(viewportWidth<768?110:320))
            const width=radius*1.18*(1-taper)+Math.min(outerMargin*.24,viewportWidth<768?8:13)*taper
            const angle=seamAngle+point.distance*tau/(h/2.4)+point.distance*tau/290*taper
            const unwind=smooth((y-nextTop+viewportHeight*.3)/(viewportHeight*.65))
            const pair=[0,1].map(rail=>{
              const offset=width*(Math.sin(angle+rail*Math.PI)*(1-unwind)+(rail?1:-1)*unwind)
              return [point.x+point.nx*offset-canvasLeft,y+point.ny*offset-canvasTop]
            })
            samples.push({rails:pair,distance:point.distance,y})
          }
          const path=(rail:number)=>samples.map((s,i)=>(i?'L':'M')+s.rails[rail].map(v=>v.toFixed(2)).join(' ')).join(' ')
          for(let rail=0;rail<2;rail++)rails[index*2+rail].setAttribute('d',path(rail))
          const bars=samples.filter((s,i)=>i && Math.floor(s.distance/20)!==Math.floor(samples[i-1].distance/20) && s.y<nextTop+viewportHeight*.07)
          rungs[index].setAttribute('d',bars.map(s=>'M'+s.rails[0].join(' ')+'L'+s.rails[1].join(' ')).join(' '))
          return
        }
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
      if ((active || traveling) && !low && progress.some(value=>value<1) && !document.hidden) frame=requestAnimationFrame(render)
    }
    const resize=new ResizeObserver(measure)
    resize.observe(container);drawings.forEach(drawing=>resize.observe(drawing))
    const observer=new IntersectionObserver(([entry])=>{active=entry.isIntersecting;previous=0;measure()})
    observer.observe(container)
    function updatePosition(){
      if(!scrollFrame)scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;measure()})
    }
    if(traveling)window.addEventListener('scroll',updatePosition,{passive:true})
    document.addEventListener('visibilitychange',measure)
    measure()
    return ()=>{cancelAnimationFrame(frame);cancelAnimationFrame(scrollFrame);window.removeEventListener('scroll',updatePosition);resize.disconnect();observer.disconnect();document.removeEventListener('visibilitychange',measure)}
  },[progress,scroll,traveling,low])
  const drawing=<svg ref={svg} aria-hidden="true" data-strand={traveling?"travel":"local"} className={traveling?"pointer-events-none fixed inset-0 z-[2] h-full w-full overflow-hidden":"pointer-events-none absolute inset-0 h-full w-full overflow-visible"} fill="none" strokeLinecap="round" strokeLinejoin="round">
    {projects.map((project,index)=><path key={project.name} data-rungs="" stroke="var(--rail-cool,#a9edef)" opacity={1-progress[index]}/>)}
    {projects.flatMap((project,index)=>[0,1].map(rail=><path key={project.name+rail} data-rail="" stroke={rail?(index===0?'#ffbb83':'var(--rail-cool,#a9edef)'):'var(--rail-light,#b1d3d7)'} strokeWidth={1.8+(1-progress[index])*1.5}/>))}
    {clientMarks.map(mark=><g key={mark.name} data-client-mark={mark.name} opacity="0">
      <svg x={-mark.width/2} y={-mark.height/2} width={mark.width} height={mark.height} viewBox={mark.crop}>
        <image href={'/images/logos/'+mark.file} width="326" height="112" style={{filter:'brightness(0) invert(1)'}}/>
      </svg>
    </g>)}
  </svg>
  return <><span hidden ref={anchor}/>{traveling?createPortal(drawing,document.body):drawing}</>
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
    <div ref={stage} className="sticky top-[var(--spacing-header-height,50px)] mx-auto flex min-h-[calc(100svh-var(--spacing-header-height,50px))] max-w-[1480px] flex-col justify-center px-4 py-4 md:grid md:grid-cols-[minmax(0,.72fr)_minmax(0,1.5fr)] md:items-center md:content-center md:gap-x-[4vw] md:px-[4vw] md:py-6">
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
      <ProjectHelix progress={diagramProgress} scroll={scroll} low={low}/>
      <ul inert={scroll>=.5} style={{opacity:introOpacity}} className="relative m-0 grid list-none gap-y-2 p-0 md:gap-y-4">
        {projects.map((project,i)=><li key={project.name} onPointerEnter={e=>{if(e.pointerType==='mouse'){setPinned(null);setHovered(i)}}} onPointerLeave={e=>{if(e.pointerType==='mouse')setHovered(null)}}
          onFocus={e=>{if(e.target.matches(':focus-visible'))setFocused(i)}} onBlur={()=>setFocused(null)} className="grid border-t border-white/15 grid-cols-[50%_minmax(0,1fr)] items-center gap-x-3 md:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] md:gap-x-5">
          <button type="button" className="w-full cursor-pointer bg-transparent p-0 focus-visible:outline focus-visible:outline-offset-2" aria-label={`Preview ${project.name} artwork`} aria-description={project.detail} aria-pressed={pinned===i}
            onClick={()=>{setFocused(null);setPinned(pinned===i?null:i)}}>
            <ProjectDrawing index={i} progress={diagramProgress[i]} imageOpacity={1-progress[i]}/>
          </button>
          <div className="min-w-0 py-1">
            <h2 className="m-0 font-serif text-[clamp(1.45rem,2.4vw,2.2rem)] font-normal leading-tight"><a className="text-inherit underline decoration-1 underline-offset-4" href={project.url}>{project.name}</a></h2>
            <p className="mb-0 mt-1 max-w-[32ch] text-sm leading-snug md:text-base">{project.problem}</p>
          </div>
        </li>)}
      </ul>
      <span className="sr-only" aria-hidden={scroll<.5}>Selected clients include {clientMarks.map(mark=>mark.name).join(', ')}.</span>
      <dl data-studio-figures aria-hidden={scroll<.5} style={{opacity:proofOpacity}} className="pointer-events-none absolute inset-y-0 right-0 m-0 grid w-[calc(50%-0.75rem)] grid-rows-3 items-center md:w-[calc((100%-1.25rem)/2.35)]">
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
