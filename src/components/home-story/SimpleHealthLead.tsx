'use client'

import { useEffect, useMemo, useRef, useState } from 'react'


import Image from 'next/image'
import { createPortal } from 'react-dom'

const projects = [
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
    </>
  }
  return <><circle cx="120" cy="72" r="41" strokeWidth="10" opacity=".26"/>
    {[24,36,46].map(r=><circle key={r} cx="120" cy="72" r={r} strokeWidth=".6" opacity=".5"/>)}
    {values.map((_,i)=><path key={i} d={`M${radialPoint(17,i/12)}L${radialPoint(51,i/12)}`} strokeWidth=".65" opacity=".44"/>)}
    <polygon points={values.map((v,i)=>radialPoint(49*v,i/12).join(',')).join(' ')} fill="#a9edef" fillOpacity=".15" strokeWidth="1.4"/>
    {values.map((v,i)=><circle key={i} cx={radialPoint(49*v,i/12)[0]} cy={radialPoint(49*v,i/12)[1]} r={i===0?3.5:2.2} stroke="#24434d" strokeWidth=".8" fill={v>1?highlight:'#bdebed'}/>)}
    <circle cx="120" cy="18.1" r="6" stroke={highlight} strokeWidth=".8"/>
  </>
}

function ProjectDrawing({ index, progress }: { index: number; progress: number }) {
  const stroke = index === 0 ? '#ffbb83' : '#a9edef'
  // Frame each finished drawing by its own bounds while keeping the full strand visible at the start.
  const width = 154 + ((index === 0 ? 180 : 122) - 154) * progress
  const height = 144 + ((index === 0 ? 126 : 122) - 144) * progress
  return <svg aria-hidden="true" viewBox={[(240-width)/2,(144-height)/2,width,height].join(' ')} style={{maxWidth:index===0?undefined:"23svh"}} className="mx-auto block h-[clamp(100px,17svh,155px)] w-full md:h-[clamp(150px,24svh,244px)]" fill="none" strokeWidth="1.5" strokeLinejoin="round">
    <g opacity={progress} stroke={stroke}><ProjectDetail index={index}/></g>
  </svg>
}

// Adjacent sections share the same endpoints and rotation phase when they join.
function smooth(value: number) {
  const t=Math.max(0,Math.min(1,value))
  return t*t*(3-2*t)
}

// Reserve space beyond the outside rail as well as the center of the curve.
function edgeClearance(width: number) {
  return Math.max(22,Math.min(72,width*.045))
}

// Sample the spine by distance so the helix keeps its pitch through horizontal sweeps.
function strandSpine(axis: number, width: number, margin: number, bounds: {top:number; bottom:number}[], end: number, mobile: boolean) {
  const inset=edgeClearance(width)+Math.min(margin*.24,mobile?8:13)
  let side=mobile?inset:width-inset
  const middle=width/2
  let y=0
  let path=`M ${axis} 0`
  bounds.forEach((row,index)=>{
    const height=row.bottom-row.top
    const widest=row.top+height*.5
    // The outermost point belongs at the middle of the project, with a vertical tangent.
    // Spend more of the turn in the row padding on narrow screens.
    const shoulder=height*.5+Math.min(mobile?38:52,height*.09)
    const crossHandle=mobile?.76:.48
    const lift=Math.min(mobile?20:40,height*.07)
    if(index===0){
      path+=` C ${axis} ${Math.min(58,widest*.13)} ${side} ${widest-shoulder} ${side} ${widest}`
    }else{
      const across=side-middle
      path+=` C ${middle+across*crossHandle} ${y-lift} ${side} ${widest-shoulder} ${side} ${widest}`
    }
    if(index<bounds.length-1){
      const seam=row.bottom
      path+=` C ${side} ${widest+shoulder} ${middle+(side-middle)*crossHandle} ${seam+lift} ${middle} ${seam}`
      y=seam
      side=width-side
    }else{
      path+=` C ${side} ${row.bottom} ${side} ${row.bottom} ${side} ${end}`
    }
  })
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

function ProjectHelix({ progress, scroll, low, selected }: { selected:number|null; progress: number[]; scroll: number; low: boolean }) {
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
    const barSlot=outcomes.querySelector<HTMLElement>('[data-efficiency-bars]')
    const statistic=barSlot?.closest<HTMLElement>('[data-efficiency-stat]')
    const peopleSlot=outcomes.querySelector<SVGSVGElement>('[data-participant-slot]')
    // Sample the two halves of one figure once; every figure uses the same local coordinates.
    const person=['[data-person-head]','[data-person-body]'].map(selector=>{
      const path=peopleSlot?.querySelector<SVGPathElement>(selector)
      if(!path)return []
      const length=path.getTotalLength()
      return Array.from({length:37},(_,i)=>path.getPointAtLength(length*i/36))
    })
    const peoplePaths=peopleSlot?.querySelectorAll<SVGPathElement>('[data-curve-people]')
    let firstPerson=0, lastPerson=0, count=0
    let staticFiguresKey=""
    let peopleBox:DOMRect|undefined
    const ipsosSlot=outcomes.querySelector<SVGSVGElement>('[data-ipsos-join]')
    const fork=ipsosSlot?.querySelector<SVGPathElement>('[data-branch-fork]')
    // Index each monotone branch by its height, matching the static reduced-motion artwork.
    const branches=Array.from(ipsosSlot?.querySelectorAll<SVGPathElement>('[data-branch-rail]')??[]).map(path=>{
      const length=path.getTotalLength()
      return Array.from({length:101},(_,y)=>{
        let a=0,b=length
        for(let i=0;i<12;i++){
          const mid=(a+b)/2
          if(path.getPointAtLength(mid).y<y)a=mid
          else b=mid
        }
        return path.getPointAtLength((a+b)/2).x/100
      })
    })
    let ipsosBox:DOMRect|undefined
    let split=0, merge=0
    let peopleMorph=0
    let chart:DOMRect|undefined
    let morph=0, shrink=0, slide=0, growth=0, baseDistance=0, outsideX=0
    const spread=outcomes.querySelector<HTMLElement>('[data-outcomes-spread]')
    let spreadTop=Infinity, rootSpacing=0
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
      peopleBox=peopleSlot?.getBoundingClientRect()
      if(traveling && peopleBox){
        peopleMorph=smooth((viewportHeight*.94-peopleBox.top)/(viewportHeight*.38))*
          smooth((peopleBox.bottom-header)/(viewportHeight*.24))
      }
      ipsosBox=ipsosSlot?.getBoundingClientRect()
      if(traveling && ipsosBox){
        split=smooth((viewportHeight*.95-ipsosBox.top)/(viewportHeight*.32))*
          smooth((ipsosBox.bottom-header)/(viewportHeight*.17))
        merge=smooth((viewportHeight*.75-ipsosBox.top)/ipsosBox.height)

      }
      chart=barSlot?.getBoundingClientRect()
      if(traveling && chart && statistic){
        const at=(chart.top+chart.height/2-header)/(viewportHeight-header)
        // One reversible timeline: leave the statistic in the opposite order to arrival.
        const stage=Math.min((1.08-at)/.45,(at-.05)/.27)
        morph=smooth(stage/.24)
        shrink=smooth((stage-.24)/.48)
        slide=smooth((stage-.72)/.28)
        growth=smooth((.63-at)/.21)*(1-smooth((.39-at)/.07))
        // A short viewport gap between outcomes keeps the next morph from taking over the return.
        const following=smooth((.04-at)/.12)
        const preceding=smooth((at-1.08)/.12)
        if(peopleBox)peopleMorph*=peopleBox.top>chart.top?following:preceding
        if(ipsosBox)split*=ipsosBox.top>chart.top?following:preceding
        statistic.style.setProperty('--efficiency-fill',(100*(1-growth))+'%')
        statistic.style.setProperty('--efficiency-labels',String(smooth((slide-.65)/.35)))
      }
      if(fork)fork.style.opacity=String(low?1:split*smooth(merge/.55))
      const content=rows[0]?.getBoundingClientRect()
      outerMargin=content?Math.min(content.left,viewportWidth-content.right):32
      if(traveling || low){
        outcomes.style.setProperty('--spread-inset',(edgeClearance(viewportWidth)+Math.min(outerMargin*.24,viewportWidth<768?8:13))+'px')
        const axis=drawings[0].getBoundingClientRect()
        const bounds=rows.map(row=>{const box=row.getBoundingClientRect();return {top:box.top-evidenceTop,bottom:box.bottom-evidenceTop}})
        spreadTop=spread?.getBoundingClientRect().top??Infinity
        const end=spread?spreadTop-evidenceTop:nextTop-evidenceTop+viewportHeight*2
        rootSpacing=(spread?.querySelector('svg')?.getBoundingClientRect().width??0)*.02
        const geometry=[axis.left+axis.width/2,viewportWidth,outerMargin,...bounds.flatMap(row=>[row.top,row.bottom]),end].map(Math.round).join(',')
        if(geometry!==geometryKey){
          spine=strandSpine(axis.left+axis.width/2,viewportWidth,outerMargin,bounds,end,viewportWidth<768)
          if(peopleBox){
            // The outer arc starts and ends where the spine crosses this row's boundaries.
            const seamDistance=(y:number)=>spine.reduce((best,p)=>
              Math.hypot(p.x-viewportWidth/2,p.y-y)<Math.hypot(best.x-viewportWidth/2,best.y-y)?p:best).distance
            firstPerson=seamDistance(peopleBox.top-evidenceTop)+20
            lastPerson=seamDistance(peopleBox.bottom-evidenceTop)-20
            count=Math.max(1,Math.round((lastPerson-firstPerson)/(viewportWidth<768?48:62)))
          }
          geometryKey=geometry
        }
      }
      if((traveling || low) && chart && barSlot && spine.length){
        // Shorten each rail along the measured outer curve, anchored level with the chart.
        const baseline=chart.bottom-evidenceTop
        const anchorPoint=spine.reduce((nearest,p)=>Math.abs(p.y-baseline)<Math.abs(nearest.y-baseline)?p:nearest)
        baseDistance=anchorPoint.distance
        outsideX=anchorPoint.x-canvasLeft
        // Keep the comparison near the outside strand, with room for both captions.
        const inset=edgeClearance(viewportWidth)
        const left=anchorPoint.x<viewportWidth/2?inset:viewportWidth-inset-chart.width
        const lastShift=parseFloat(barSlot.style.left)||0
        barSlot.style.left=(left-chart.left+lastShift)+'px'
        chart=barSlot.getBoundingClientRect()
        for(const rail of [0,1]){
          const start=anchorPoint.x+Math.min(outerMargin*.24,viewportWidth<768?8:13)*(rail?1:-1)
          const finish=chart.left+chart.width*(rail?.75:.25)
          barSlot.style.setProperty(rail?'--after-shift':'--before-shift',((start-finish)*(low?0:1-slide))+'px')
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
        const heroX=axis+(edgeClearance(viewportWidth)+4-axis)*quoteGutter
        const angle=fraction*tau*2.4+phase.current+rail*Math.PI
        const heroSpan=radius*(1+.18*zoom)*(1-.9*quoteGutter)
        const edgeSpan=Math.min(outerMargin*.24,mobile?8:13)
        const span=heroSpan+(edgeSpan-heroSpan)*(traveling?smooth(1-(evidenceTop-screenY)/210):0)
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
      const onPeopleArc=(distance:number)=>distance>=firstPerson && distance<=lastPerson && count>0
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
          // A band entirely above the seam ends on the hero; appending spine[0] draws a chord across it.
          const from=endY<=evidenceTop?-1:spine.findIndex(point=>evidenceTop+point.y>=startY)
          let to=spine.findIndex(point=>evidenceTop+point.y>=endY)
          if(index===2){
            for(let i=spine.length-1;i>=0;i--){
              if(evidenceTop+spine[i].y<=endY){to=Math.min(i+1,spine.length-1);break}
            }
          }
          if(to<0)to=spine.length-1
          const seamLocal=top+(evidenceTop-header)/h*(bottom-top)
          const joins=[0,1].map(rail=>{
            const [x,y]=helix(seamLocal,rail)
            const offset=Math.min(outerMargin*.24,viewportWidth<768?8:13)*Math.sin(seamAngle+rail*Math.PI)
            return [x-(spine[0].x+spine[0].nx*offset-canvasLeft),y-(evidenceTop+spine[0].ny*offset-canvasTop)]
          })
          for(let i=from;i>=0 && i<=to;i++){
            const point=spine[i]
            const y=evidenceTop+point.y
            const taper=smooth(point.distance/(viewportWidth<768?110:320))
            const width=Math.min(outerMargin*.24,viewportWidth<768?8:13)*(1-smooth(point.distance/180))
            const angle=seamAngle+point.distance*tau/180
            const unwind=smooth((y-nextTop+viewportHeight*.3)/(viewportHeight*.65))
            const pair=[0,1].map(rail=>{
              const straighten=Math.max(unwind,morph)
              const offset=width*(Math.sin(angle+rail*Math.PI)*(1-straighten)+(rail?1:-1)*straighten)
              const approach=smooth(1-(spreadTop-y)/95)
              const rootOffset=rail===1?0:(viewportWidth<768?1:-1)*rootSpacing
              const x=point.nx*offset*(1-approach)+rootOffset*approach
              return [point.x+x-canvasLeft+joins[rail][0]*(1-taper),y+point.ny*offset*(1-approach)-canvasTop+joins[rail][1]*(1-taper)]
            })
            samples.push({rails:pair,distance:point.distance,y})
          }
          for(let rail=0;rail<2;rail++){
            const line=rails[index*2+rail]
            const bar=chart
            const height=bar ? bar.height/3*(rail?1+2*growth:1) : 0
            const barX=bar ? bar.left+bar.width*(rail?.75:.25)-canvasLeft : 0
            const barY=bar ? bar.bottom-canvasTop : 0
            const d=samples.map((sample,i)=>{
              if(peopleMorph && onPeopleArc(sample.distance))return ''
              let [x,y]=sample.rails[rail]
              if(shrink && bar){
                const t=Math.max(0,Math.min(1,(sample.y-header)/h))
                const baselineHeight=bar.height/3
                const distance=sample.distance+(baseDistance-baselineHeight*(1-t)-sample.distance)*shrink
                const u=Math.min(spine.length-1,Math.max(0,distance/spine[spine.length-1].distance*(spine.length-1)))
                const a=spine[Math.floor(u)], b=spine[Math.ceil(u)], f=u%1
                const separation=Math.min(outerMargin*.24,viewportWidth<768?8:13)*(rail?1:-1)
                const curvedX=a.x+(b.x-a.x)*f+(a.nx+(b.nx-a.nx)*f)*separation-canvasLeft
                const curvedY=a.y+(b.y-a.y)*f+(a.ny+(b.ny-a.ny)*f)*separation+evidenceTop-canvasTop
                // Samples above the outcomes start continue down the hero before joining its curve.
                if(distance<0){
                  const local=top+(evidenceTop+distance-header)/h*(bottom-top)
                  const heroPoint=helix(local,rail)
                  x=heroPoint[0]
                  y=heroPoint[1]
                }else{
                  x=curvedX
                  y=curvedY
                }
                const squareUp=smooth((shrink-.8)/.2)
                x+=(outsideX+separation-x)*squareUp
                y+=(barY-height*(1-t)-y)*squareUp
                x+=(barX-x)*slide
              }
              if(split && ipsosBox){
                const t=(sample.y-ipsosBox.top)/ipsosBox.height
                if(t>0 && t<1){
                  const edge=Math.min(.15,72/ipsosBox.height)
                  const weight=split*smooth(t/edge)*smooth((1-t)/edge)
                  const u=t*100, j=Math.floor(u), branch=branches[rail]
                  const position=branch[j]+(branch[j+1]-branch[j])*(u-j)
                  x+=(ipsosBox.left+position*ipsosBox.width-canvasLeft-x)*weight
                  y+=(sample.y-canvasTop-y)*weight
                }
              }
              return (i && !(peopleMorph && onPeopleArc(samples[i-1].distance))?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)
            }).join(' ')
            if(shrink===1 && bar){
              // Once straight, use ordered endpoints. The winding spine can double
              // back at the baseline, where a rounded join protrudes past the bar.
              const separation=Math.min(outerMargin*.24,viewportWidth<768?8:13)*(rail?1:-1)
              const x=(outsideX+separation)*(1-slide)+barX*slide
              const yStart=barY-height*(1-(start-top)/(bottom-top))
              const yEnd=Math.min(barY,barY-height*(1-(end-top)/(bottom-top))+(index<origins.length-1?1:0))
              line.setAttribute('d',`M${x} ${yStart}V${yEnd}`)
            }else line.setAttribute('d',d)
            if(morph){
              line.style.stroke=rail?'#007385':'#74979c'
              line.style.strokeWidth=String(3.3+((bar?.width??100)*.20-3.3)*slide)
              line.style.strokeLinecap=shrink===1?'butt':'round'
            }else if(split){
              line.style.stroke=rail?'#007385':'#ad571e'
              line.style.strokeWidth='2.6'
              line.style.strokeLinecap='round'
            }else{
              line.removeAttribute('style')
              if(samples.length && samples[0].distance>180 && samples[samples.length-1].y<spreadTop-95){
                line.style.stroke='#497e86'
                line.style.strokeWidth='2'
              }
            }
          }
          rungs[index].style.opacity=String(1-morph)
          const bars=samples.filter((s,i)=>i && s.distance<135 && !(peopleMorph>.15 && onPeopleArc(s.distance)) && !(split>.01 && ipsosBox && s.y>ipsosBox.top && s.y<ipsosBox.bottom) && Math.floor(s.distance/20)!==Math.floor(samples[i-1].distance/20) && s.y<Math.min(nextTop+viewportHeight*.07,spreadTop-70))
          rungs[index].setAttribute('d',bars.map(s=>'M'+s.rails[0].join(' ')+'L'+s.rails[1].join(' ')).join(' '))
          return
        }
        if(traveling){
          rails[index*2].removeAttribute('style')
          rails[index*2+1].removeAttribute('style')
          rungs[index].style.removeProperty('opacity')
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
      const figureKey=(low || peopleMorph===1)?geometryKey:''
      if(peoplePaths && peopleBox && count && (peopleMorph || low)){
        if(!figureKey || staticFiguresKey!==figureKey){
          const blend=low?1:peopleMorph
          const step=(lastPerson-firstPerson)/count
          const unit=viewportWidth<768?.75:1.04
          const pointAt=(distance:number)=>{
            const u=Math.max(0,Math.min(spine.length-1,distance/spine[spine.length-1].distance*(spine.length-1)))
            const a=spine[Math.floor(u)],b=spine[Math.ceil(u)],f=u%1
            return {x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,nx:a.nx+(b.nx-a.nx)*f,ny:a.ny+(b.ny-a.ny)*f}
          }
          for(let rail=0;rail<2;rail++){
            const paths=[]
            for(let i=0;i<count;i++){
              const start=firstPerson+step*i
              const center=pointAt(start+step/2)
              const points=person[rail].map((point,j)=>{
                const distance=start+step*j/36
                const base=pointAt(distance)
                const {x,y}=base
                const destX=center.x+(point.x-10)*unit,destY=center.y+(point.y-20)*unit
                return (j?'L':'M')+(x+(destX-x)*blend-peopleBox!.left).toFixed(2)+' '+(y+(destY-y)*blend+evidenceTop-peopleBox!.top).toFixed(2)
              })
              paths.push(points.join(' '))
            }
            peoplePaths[rail].setAttribute('d',paths.join(' '))
            peoplePaths[rail].style.strokeWidth=String(2+(unit-2)*blend)
            peoplePaths[rail].style.fillOpacity=String(smooth((blend-.68)/.32))
          }
          staticFiguresKey=figureKey
        }
      }else if(peoplePaths?.[0]?.hasAttribute('d')){
        peoplePaths.forEach(path=>path.removeAttribute('d'))
        staticFiguresKey=''
      }
      if ((active || traveling) && !low && progress.some(value=>value<1) && !document.hidden) frame=requestAnimationFrame(render)
    }
    const resize=new ResizeObserver(measure)
    resize.observe(container);resize.observe(outcomes);if(peopleSlot)resize.observe(peopleSlot);drawings.forEach(drawing=>resize.observe(drawing))
    const observer=new IntersectionObserver(([entry])=>{active=entry.isIntersecting;previous=0;measure()})
    observer.observe(container)
    function updatePosition(){
      if(!scrollFrame)scrollFrame=requestAnimationFrame(()=>{scrollFrame=0;measure()})
    }
    if(traveling)window.addEventListener('scroll',updatePosition,{passive:true})
    document.addEventListener('visibilitychange',measure)
    measure()
    return ()=>{peoplePaths?.forEach(path=>path.removeAttribute('d'));cancelAnimationFrame(frame);cancelAnimationFrame(scrollFrame);window.removeEventListener('scroll',updatePosition);resize.disconnect();observer.disconnect();document.removeEventListener('visibilitychange',measure)}
  },[progress,scroll,traveling,low])
  const drawing=<svg ref={svg} aria-hidden="true" data-strand={traveling?"travel":"local"} className={traveling?"pointer-events-none fixed inset-0 z-[2] h-full w-full overflow-hidden":"pointer-events-none absolute inset-0 h-full w-full overflow-visible"} fill="none" strokeLinecap="round" strokeLinejoin="round">
    {projects.map((project,index)=><path key={project.name} data-rungs="" stroke="var(--rail-cool,#a9edef)" opacity={1-progress[index]}/>)}
    {projects.flatMap((project,index)=>[0,1].map(rail=><path key={project.name+rail} data-rail="" opacity={selected!==null && selected!==index && scroll===0 ? .45 : 1} style={{transition:low?undefined:"opacity 180ms ease"}} stroke={rail?(index===0?'#ffbb83':'var(--rail-cool,#a9edef)'):'var(--rail-light,#b1d3d7)'} strokeWidth={1.8+(1-progress[index])*1.5}/>))}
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
  function clear(){setPinned(null);setHovered(null);setFocused(null)}
  const diagramProgress=useMemo(()=>projects.map(()=>1-scroll),[scroll])
  const proofOpacity=Math.min(1,Math.max(0,(scroll-.45)/.55))
  const introOpacity=Math.max(0,1-scroll/.5)
  return <section ref={track} id="lead"  data-simple-health onKeyDown={e=>{if(e.key==='Escape')clear()}}
    onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))clear()}}
    className="-mx-7 bg-tertiary text-white md:mx-0">
    <div ref={stage} className="sticky top-[var(--spacing-header-height,50px)] mx-auto flex min-h-[calc(100svh-var(--spacing-header-height,50px))] max-w-[1480px] flex-col justify-center px-4 py-4 md:grid md:grid-cols-[minmax(0,.72fr)_minmax(0,1.5fr)] md:items-center md:content-center md:gap-x-[5vw] md:px-[4vw] md:py-6">
      <div className="grid md:self-center">
      <div className="col-start-1 row-start-1 self-center" aria-hidden={scroll>=.5 || selected!==null} style={{opacity:selected===null?introOpacity:0}} aria-live="off">
      <h1 className="m-0 max-w-[22ch] text-balance font-serif text-[clamp(2.3rem,4.8vw,4.3rem)] font-normal leading-none">Design is the backbone of better care.</h1>
      <p className="mb-4 mt-3 max-w-[48ch] text-base md:text-xl">We help you choose the right product, then design and build it together.</p>
      </div>
      {projects.map((project,i)=><div key={project.name} id={`project-story-${i}`} data-project-story={i} aria-hidden={selected!==i || scroll>=.5}
        className="pointer-events-none col-start-1 row-start-1 self-center" style={{opacity:selected===i?introOpacity:0,transition:low?undefined:'opacity 180ms ease'}}>
        <div className="mb-3 hidden h-[clamp(130px,27svh,290px)] md:block">
        {selected===i && <Image src={project.image} alt={project.alt} width={900} height={650} sizes="(min-width: 768px) 32vw, 0px" className="h-full w-full object-contain object-left"/>}
      </div>
      <p className="mb-2 mt-0 text-sm text-[#ffbb83]">{project.name}</p>
        <h2 className="m-0 max-w-[20ch] text-balance font-serif text-[clamp(1.65rem,3.3vw,3.1rem)] font-normal leading-none">{project.headline}</h2>
        <div className="mt-3 grid grid-cols-[minmax(82px,.65fr)_1.4fr] items-center gap-3 md:block">
          <div className="relative h-28 md:hidden">{selected===i && <Image src={project.image} alt={project.alt} fill sizes="30vw" className="object-contain object-left"/>}</div>
          <p className="m-0 max-w-[42ch] text-sm leading-snug md:text-lg">{project.detail}</p>
        </div>
      </div>)}
      <figure data-studio-quote aria-hidden={scroll<.5} className="col-start-1 row-start-1 m-0 self-center border-l-2 border-[#ffbb83] pl-4 md:pl-6" style={{opacity:proofOpacity}}>
        <blockquote cite="https://www.goinvo.com/open-source-health-design/" className="m-0 max-w-[28ch] font-serif text-[clamp(1.45rem,3.2vw,3.1rem)] leading-[1.12]">“The GoInvo studio is one of the most talented groups of designers I have ever met in the healthcare space.”</blockquote>
        <figcaption className="mt-3 text-sm"><strong>Eric Topol, MD</strong><br/>Scripps Research Translational Institute</figcaption>
      </figure>
      </div>
      <div className="relative md:row-start-1 md:col-start-2">
      <ProjectHelix selected={selected} progress={diagramProgress} scroll={scroll} low={low}/>
      <ul inert={scroll>=.5} style={{opacity:introOpacity}} className="relative m-0 grid list-none gap-y-2 p-0 md:gap-y-4">
        {projects.map((project,i)=><li key={project.name} onPointerEnter={e=>{if(e.pointerType==='mouse'){setPinned(null);setHovered(i)}}} onPointerLeave={e=>{if(e.pointerType==='mouse')setHovered(null)}}
          onFocus={e=>{if(e.target.matches(':focus-visible'))setFocused(i)}} onBlur={()=>setFocused(null)} style={{opacity:selected!==null && selected!==i ? .45 : 1,transition:low?undefined:'opacity 180ms ease'}} className="grid grid-cols-[50%_minmax(0,1fr)] items-center gap-x-1.5 md:grid-cols-[minmax(0,1.47fr)_minmax(0,1fr)] md:gap-x-3">
          <button type="button" style={{maxWidth:"31svh"}} className="ml-auto w-full cursor-pointer bg-transparent p-0 focus-visible:outline focus-visible:outline-offset-2" aria-label={`About ${project.name}`} aria-controls={`project-story-${i}`} aria-expanded={selected===i} aria-pressed={pinned===i}
            onClick={()=>{setFocused(null);setPinned(pinned===i?null:i)}}>
            <ProjectDrawing index={i} progress={diagramProgress[i]}/>
          </button>
          <div className="min-w-0 py-1">
            <h2 className="m-0 font-serif text-[clamp(1.45rem,2.4vw,2.2rem)] font-normal leading-tight"><a className="text-inherit underline decoration-1 underline-offset-4" href={project.url}>{project.name}</a></h2>
            <p className="mb-0 mt-1 max-w-[32ch] text-sm leading-snug md:text-base">{project.problem}</p>
          </div>
        </li>)}
      </ul>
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
    <div aria-hidden="true" style={{height:'calc(90svh / var(--story-speed, 1))'}}/>
  </section>
}
