'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import styles from './IpsosFlowDiagram.module.css'
import { objects, tools } from './ipsosFlowData'

const planes = '/images/experiments/home-2026/ipsos-flow-planes.svg'
const centerX = 925
const heights = { tools: 649.13, objects: 434.26, platform: 219.4 }
const slope = 0.581
type Point = { x: number; y: number }

// Rotate each of Chloe's isometric planes about its own centre.
// Project the endpoints with the same matrix so connections stay attached.
function projection(degrees: number, centerY: number) {
  const radians = degrees * Math.PI / 180
  const a = Math.cos(radians), b = Math.sin(radians) * slope
  const c = -Math.sin(radians) / slope, d = a
  const e = centerX - a * centerX - c * centerY
  const f = centerY - b * centerX - d * centerY
  return {
    matrix: `matrix(${a} ${b} ${c} ${d} ${e} ${f})`,
    point: (p: Point) => ({ x: a * p.x + c * p.y + e, y: b * p.x + d * p.y + f }),
  }
}
function connection(from: Point, to: Point) {
  const mid = (from.y + to.y) / 2
  return `M${from.x} ${from.y} C${from.x} ${mid} ${to.x} ${mid} ${to.x} ${to.y}`
}


function phase(progress: number, start: number, end: number) {
  const t = Math.min(1, Math.max(0, (progress - start) / (end - start)))
  return t * t * (3 - 2 * t)
}
// Repeatable blue-noise scatter: independent samples on both axes with a
// little breathing room between tiles. The layout matches across SSR and hydration.
function scatterTiles(count: number) {
  let seed = 7139
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const poses: { x: number; y: number; spin: number; pitch: number; roll: number }[] = []
  for (let i = 0; i < count; i++) {
    let candidate = { x: 0, y: 0 }
    for (let attempt = 0; attempt < 80; attempt++) {
      candidate = { x: 510 + random() * 830, y: 134 + random() * 650 }
      if (poses.every(p => Math.hypot(candidate.x - p.x, candidate.y - p.y) > 84)) break
    }
    poses.push({ ...candidate, spin: random() * 140 - 70, pitch: 24 + random() * 51, roll: random() * 160 - 80 })
  }
  // Center the visible silhouette, including the corners of the tilted tiles.
  const corners = poses.flatMap(pose => {
    const radians = Math.PI / 180
    const spin = pose.spin * radians, roll = pose.roll * radians
    return [-32, 32].flatMap(x => [-32, 32].map(y => {
      const u = x * Math.cos(spin) - y * Math.sin(spin)
      const v = (x * Math.sin(spin) + y * Math.cos(spin)) * Math.cos(pose.pitch * radians)
      return { x: pose.x + u * Math.cos(roll) - v * Math.sin(roll),
        y: pose.y + u * Math.sin(roll) + v * Math.cos(roll) }
    }))
  })
  const midpoint = (axis: 'x' | 'y') => {
    const coordinates = corners.map(corner => corner[axis])
    return (Math.min(...coordinates) + Math.max(...coordinates)) / 2
  }
  const cx = midpoint('x'), cy = midpoint('y')
  return poses.map(pose => ({ ...pose, x: pose.x - cx, y: pose.y - cy }))
}
const scattered = scatterTiles(tools.length)
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const narration = [
  { start: 0, text: 'Ipsos teams kept research moving by carrying data between 15 disconnected tools.' },
  { start: .29, text: 'A project was split across spreadsheets, quoting tools, and shared drives. Each handoff meant someone had to carry the data into the next tool.' },
  { start: .67, text: 'We gave five kinds of work a shared structure. Reporting and shared drives both fed into quotes, so we brought that information together.' },
  { start: .87, text: 'In Ipsos Flow, a project carries its data from quote to delivery. Teams can pick up the work where their colleagues left off.' },
]
const quoteSources = tools.filter(tool => tool.shared === 'Quote')
const signFace = 'matrix(.866019 -.500011 0 1 0 0)'
const rotationStep = 45
const problemStart = .22
const problemStep = .085
const stops = [problemStart + .02,.64,.74,.88,1]
function storyProgress(progress: number) {
  // Allocate actual scroll distance to the close-up, transfer and finished field.
  // The existing upper-layer choreography resumes after the handoff.
  const beats = [[0,0],[problemStart,.37],[problemStart+4*problemStep,.51],[.60,.56],[.69,.635],[.76,.65],[.82,.70],[1,1]]
  const end = beats.findIndex(([at]) => progress <= at)
  const [t0,p0] = beats[Math.max(0,end-1)]
  const [t1,p1] = beats[Math.max(0,end)]
  return t1 === t0 ? p0 : mix(p0,p1,(progress-t0)/(t1-t0))
}
const diagramBounds = (el: HTMLElement) => {
  const stage = el.firstElementChild as HTMLElement
  const inset = parseFloat(getComputedStyle(stage).top) || 0
  const start = el.getBoundingClientRect().top + window.scrollY - inset
  return { start, distance: Math.max(1, el.offsetHeight - stage.offsetHeight - window.innerHeight * .16) }
}
function filament(d: string, amount: number, color: string, width: number) {
  return <path d={d} pathLength="1" strokeDasharray="1" strokeDashoffset={1 - amount}
    opacity={amount > 0 ? 1 : 0} stroke={color} strokeWidth={width} strokeLinecap="round" />
}

type DiagramLabel = { name: string; anchor: Point; opacity: number; kind: 'object' | 'layer' | 'tool'; lines?: string[]; displaySize?: number }

// Lay out the signs in screen pixels, then map them back into the diagram.
// Feature signs use the vertical face transform of Chloe's original Flow tag.
function signOffsets(labels: DiagramLabel[], scale: number) {
  const occupied = [{ left: 870, right: 981, top: 108, bottom: 221 }]
  const offsets = new Map<string, Point>()
  for (const { name, kind, anchor, lines, displaySize } of labels) {
    const size = displaySize ?? 13 / scale
    if (kind === 'layer') {
      occupied.push({left:anchor.x-Math.max(...(lines ?? [name]).map(line=>line.length))*size*.6, right:anchor.x, top:anchor.y-size, bottom:anchor.y+size*((lines?.length ?? 1)-.75)})
      continue
    }
    const faceWidth = name.length * size * .61 + size
    const width = faceWidth * .866019
    const height = size * 1.48
    const rise = faceWidth * .500011
    const baseX = anchor.x - width / 2
    const baseY = anchor.y - 6 / scale
    let left = baseX, bottom = baseY
    // Prefer a nearby sign on the same plane over lifting its name to the plane above.
    const candidates = []
    // Reserve the outer Survey sign at its dot before placing the inner signs.
    const fixed = kind === 'object' && name === 'Survey'
    for (const dy of fixed ? [] : kind === 'tool' ? [0,.5,-.5,1,-1,1.5,-1.5,2,-2] : [0,1,-1,2,-2,3,-3]) {
      for (const dx of (kind === 'tool' ? [0,-.5,.5,-1,1,-1.5,1.5,-2,2] : [0,-.55,.55,-1,1])) {
        const x = Math.min(1410 - width, Math.max(kind === 'tool' ? 308 : 440, baseX + dx * width))
        const y = baseY + dy * (height + rise + 4 / scale)
        if (y - height - rise < 42 || y > 937) continue
        const free = occupied.every(r => x + width + 3 / scale < r.left || x > r.right + 3 / scale ||
          y + 2 / scale < r.top || y - height - rise > r.bottom + 2 / scale)
        if (free) candidates.push({x,y,cost:Math.abs(x-baseX)+2*Math.abs(y-baseY)})
      }
    }
    const nearest = candidates.sort((a,b)=>a.cost-b.cost)[0]
    if (nearest) { left = nearest.x; bottom = nearest.y }
    occupied.push({ left, right: left + width, top: bottom - height - rise, bottom })
    offsets.set(name, { x:left-anchor.x, y:bottom-anchor.y })
  }
  return offsets
}

function DiagramLabels({ labels, scale, before, after, fraction }: {
  labels: DiagramLabel[]; scale: number; before: Map<string, Point>; after: Map<string, Point>; fraction: number
}) {
  return <g pointerEvents="none">{labels.map(({ name, anchor, opacity, kind, lines, displaySize }) => {
    const size = displaySize ?? 13 / scale
    if (kind === 'layer') return <text key={name} data-flow-label="layer" x={anchor.x} y={anchor.y} textAnchor="end"
      aria-label={name} opacity={opacity} fill="#dbefee" fontFamily="var(--font-serif)" fontSize={size} fontWeight={700} letterSpacing="-.025em">
      {(lines ?? [name]).map((line,i)=><tspan key={line} x={anchor.x} dy={i ? size*.91 : 0}>{line}</tspan>)}
    </text>
    const faceWidth = name.length * size * .61 + size
    const width = faceWidth * .866019
    const height = size * 1.48
    const from = before.get(name)!, to = after.get(name)!
    const left = anchor.x + mix(from.x,to.x,fraction)
    const bottom = anchor.y + mix(from.y,to.y,fraction)
    const stemX = Math.max(left, Math.min(left + width, anchor.x))
    const stemY = bottom - (stemX - left) * (.500011 / .866019)
    const ink = kind === 'tool' ? '#ffdec3' : '#a9edef'
    return <g key={name} opacity={opacity} data-flow-label={kind}>
      <path d={`M${anchor.x} ${anchor.y} L${stemX} ${stemY}`} stroke={ink} strokeWidth={1 / scale}/>
      <g transform={`translate(${left} ${bottom}) ${signFace}`}>
        <rect y={-height} width={faceWidth} height={height} fill={ink}/>
        <text x={size / 2} y={-size * .38} fill="#18353d" fontSize={size}
          fontFamily="ui-monospace, monospace" fontWeight={500}>{name}</text>
      </g>
    </g>
  })}</g>
}

type HandoffExample = { field:string; value:string; previous?:string; sourceField?:string; wrongField?:string; source:string; target:string; problem:string }
type FrictionKind = 'reentry' | 'stale' | 'approval' | 'schema'
const frictions: { kind:FrictionKind; name:string; example:HandoffExample }[] = [
  { kind:'reentry', name:'Entering data twice', example:
    { field:'Project ID', value:'ST-204', source:'Excel sheets', target:'Quoting tool', problem:'ST-204 is in the spreadsheet. The quote asks for it again.' },
  },
  { kind:'stale', name:'Outdated numbers', example:
    { field:'Sample size', previous:'1,000', value:'1,200', source:'Quoting tool', target:'Field exec', problem:'The quote says 1,200 participants. Fieldwork still shows 1,000.' },
  },
  { kind:'approval', name:'Chasing approvals', example:
    { field:'Report status', previous:'Pending', value:'Ready', source:'Approvals', target:'Reporting', problem:'The report has sign-off. Reporting still says “Pending.”' },
  },
  { kind:'schema', name:'Mismatched fields', example:
    {field:'Market', sourceField:'Territory', wrongField:'Office', value:'UK', source:'Staffing', target:'Local scripts', problem:'Staffing calls it “Territory”. Does UK mean office or market?'},
  },
]

function GridHandoff({kind, example, from, to, scale, offset, still, transfer}: {
  kind: FrictionKind; example: HandoffExample; from: Point; to: Point; scale: number
  transfer?: number; offset: number; still: boolean
}) {
  const group = useRef<SVGGElement>(null)
  useLayoutEffect(() => {
    if (still || transfer !== undefined) return
    for (const animation of group.current?.getAnimations({subtree:true}) ?? []) {
      animation.currentTime = 5500 * offset
    }
  }, [offset,still,transfer])
  // Draw in screen pixels at both nodes. The flight vector uses that same unit.
  const dx = (to.x-from.x)*scale, dy = (to.y-from.y)*scale
  const side = dx >= 0 ? 1 : -1
  const left = side > 0 ? 7 : -109
  const fieldLeft = left+6
  const connected = transfer !== undefined
  const ink = connected ? '#a9efdc' : '#ffb1a6'
  const surface = connected ? '#c1eeeb' : '#ffd1c8'
  const flight = transfer ?? 0
  const tagLeft = side > 0 ? -54 : 0
  // Project the field edge (collision) and the first glyph (successful transfer)
  // through the sign face so both animations meet the tilted input exactly.
  const landing = connected ? fieldLeft+6-(tagLeft+5) : side>0 ? fieldLeft : fieldLeft+90
  const flightX = dx+.866019*landing, flightY = dy+32-.500011*landing
  const flightTransform = `translate(${flightX*flight} ${flightY*flight})`
  return <g ref={group} data-friction={kind} data-grid-handoff={example.field} data-mode={connected ? 'connected' : 'manual'} data-still-example={still}
    className={styles.gridHandoff}>
    <path d={`M${from.x} ${from.y} L${to.x} ${to.y}`} stroke={ink} pathLength={1} strokeDasharray={connected ? 1 : ".025 .035"} strokeDashoffset={connected ? 1-phase(flight,0,.55) : undefined} vectorEffect="non-scaling-stroke"/>
    <g data-handoff-source="" transform={`translate(${from.x} ${from.y}) scale(${1/scale})`}>
      <circle r="3.5" fill={ink} stroke="#24434d" strokeWidth="1"/>
      {example.sourceField && <g transform={signFace}><text x="0" y="21" textAnchor="middle" style={{fill:ink}}>{example.sourceField}</text></g>}
    </g>
    <g data-handoff-target="" transform={`translate(${to.x} ${to.y}) scale(${1/scale})`}>
      <circle r="3.5" fill={ink} stroke="#24434d" strokeWidth="1"/>
      <g transform={`${signFace} translate(0 32)`}><g className={connected ? undefined : styles.formArrival}>
        {example.wrongField && !connected && <g className={styles.wrongSlot}>
          <rect x={left} y="-54" width="102" height="22" rx="2" fill={surface}/>
          <text x={left+8} y="-39">{example.wrongField}</text>
        </g>}
        <rect x={left} y="-29" width="102" height="46" rx="2" fill={surface}/>
        <text x={left+8} y="-16">{example.field}</text>
        <rect className={!connected && kind==='reentry' ? styles.fieldImpact : undefined} x={fieldLeft} y="-9" width="90" height="20" rx="1" fill="#fffaf6" stroke={connected ? "#267062" : "#b57970"}/>
        {example.previous && (!connected || flight < 1) && <text x={fieldLeft+6} y="4" className={connected ? styles.value : styles.oldValue}>{example.previous}</text>}
        <text x={fieldLeft+6} y="4" className={styles.value}>{connected ? (flight === 1 ? example.value : null) : kind !== 'reentry' ? <tspan className={styles.reconciled}>{example.value}</tspan> : Array.from(example.value,(c,i)=>
          <tspan key={i} className={styles.typed} style={{animationDelay:`${i*.16}s`}}>{c}</tspan>)}</text>
      </g></g>
    </g>
    <g transform={`translate(${from.x} ${from.y}) scale(${1/scale})`} pointerEvents="none">
      <g className={connected ? undefined : styles.flyingValue} transform={connected ? flightTransform : undefined} opacity={connected && flight === 1 ? 0 : 1} style={{'--flight-x':`${flightX}px`,'--flight-y':`${flightY}px`,
        '--recoil-x':`${flightX*.78}px`,'--recoil-y':`${flightY*.78}px`} as React.CSSProperties}>
        <g transform={signFace}><rect x={tagLeft} y="-10" width="54" height="20" rx="1" fill={ink}/>
        <text x={tagLeft+5} y="4" className={styles.value}>{example.value}</text></g>
      </g>
    </g>
  </g>
}

export function IpsosFlowDiagram({ low }: { low: boolean }) {
  const [pinned, pin] = useState<number | null>(null)
  const [inspected, inspect] = useState<number | null>(null)
  const [paused, pause] = useState(false)
  const pastOpening = useRef(false)
  const [staticHandoff, setStaticHandoff] = useState(false)
  const [staticConnected, setStaticConnected] = useState(false)
  const figure = useRef<HTMLElement>(null)
  const [progress, setProgress] = useState(0)
  const [idle, setIdle] = useState(false)
  const artwork = useRef<SVGSVGElement>(null)
  const [viewport, setViewport] = useState({width:815,height:585,mobile:false})
  const fullWidth = viewport.mobile ? 1254 : 1500
  const scale = Math.min(viewport.width / fullWidth, viewport.height / 900)
  useEffect(() => {
    const svg = artwork.current
    if (!svg) return
    const measure = () => {
      const { width, height } = svg.getBoundingClientRect()
      if (width && height) setViewport({width,height,mobile:window.matchMedia('(max-width:700px)').matches})
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(svg)
    return () => observer.disconnect()
  }, [])
  const [angle, setAngle] = useState(0)
  const displayed = useRef(0)
  const destination = useRef(0)
  const turnFrame = useRef(0)
  function showAngle(value: number) {
    displayed.current = value
    setAngle(value)
  }
  useEffect(() => {
    if (low) showAngle(destination.current)
    return () => cancelAnimationFrame(turnFrame.current)
  }, [low])
  function stepRotation(direction: number) {
    cancelAnimationFrame(turnFrame.current)
    const from = displayed.current
    const to = destination.current + direction * rotationStep
    destination.current = to
    if (low) { showAngle(to); return }
    const start = performance.now()
    function tick(now: number) {
      const t = Math.min(1,(now-start)/400)
      showAngle(mix(from,to,phase(t,0,1)))
      if (t < 1) turnFrame.current = requestAnimationFrame(tick)
    }
    turnFrame.current = requestAnimationFrame(tick)
  }
  const [selected, select] = useState('')
  const [highlight, hover] = useState('')
  const drag = useRef<{ x: number; angle: number } | null>(null)
  const moved = useRef(false)
  useEffect(() => {
    const el = figure.current
    if (!el || low) return
    let frame = 0, timer = 0
    function measure() {
      frame = 0
      const { start, distance } = diagramBounds(el!)
      const t = Math.max(0, Math.min(1, (window.scrollY - start) / distance))
      setProgress(t)
      setIdle(false)
      window.clearTimeout(timer)
      if (storyProgress(t) >= narration[1].start) pastOpening.current = true
      if (!pastOpening.current && el!.getBoundingClientRect().top < innerHeight * 0.65)
        timer = window.setTimeout(() => setIdle(true), 1800)
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(measure) }
    measure()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    const observer = new ResizeObserver(schedule)
    observer.observe(document.body)
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      observer.disconnect()
      cancelAnimationFrame(frame)
      clearTimeout(timer)
    }
  }, [low])
  const p = low ? 1 : storyProgress(progress)
  const handoffIndex = inspected ?? pinned
  const friction = frictions[handoffIndex ?? 0]
  const example = friction.example
  // Fade through a clear frame so adjacent lines never overprint one another.
  const captionStrength = narration.map(({start},i) => {
    const next = narration[i+1]?.start ?? 2
    return (i === 0 ? 1 : phase(p,start,start+.035)) * (1-phase(p,next-.055,next))
  })
  const problem = phase(p,.36,.40) * (1-phase(p,.51,.56))
  const connected = low ? staticHandoff && staticConnected : p >= .56 && p < .70
  const handoffVisible = low ? staticHandoff : p >= .37 && p < .70
  const choicesOpacity = low ? 1 : phase(p,.405,.45)*(1-phase(p,.51,.55))
  const transfer = connected ? (low ? 1 : phase(p,.573,.635)) : undefined

  const connectedCaption = phase(p,.55,.564) * (1-phase(p,.669,.70))
  const problemColor = (base: string) => `color-mix(in srgb, ${base}, #ff9389 ${problem * 100}%)`
  const focus = phase(p,.09,.37) * (1 - phase(p,.65,.70))
  const canRotate = p >= .67 && focus === 0
  const strokeScale = Math.min(viewport.width / mix(fullWidth,960,focus), viewport.height / mix(900,570,focus))
  const gridNames = phase(p,.24,.31) * (1 - phase(p,.55,.62))
  // Keep the original signs at their dots while the form opens and the camera pulls back.
  const endpointNames = low ? Number(staticHandoff) : phase(p,.31,.40)*(1-phase(p,.69,.72))
  const openingLeft = viewport.mobile ? 298 : -35
  const openingTop = 50
  const openingHeight = 900
  const viewBox = [mix(openingLeft,445,focus), mix(openingTop,364,focus), mix(fullWidth,960,focus), mix(openingHeight,570,focus)].join(" ")
  // Play the upper-tier sequence only after the close-up has pulled back.
  const tiers = .38 + Math.max(0, (p - .67) / .33) * .62
  const bottom = projection(angle, heights.tools)
  const middle = projection(angle, heights.objects)
  const top = projection(angle, heights.platform)
  const target = { x: centerX, y: heights.platform }
  const active = tools.find(tool => tool.name === (highlight || selected))
  const compact = viewport.mobile
  const quoteStrength = active || low ? 0 : captionStrength[2]
  // Carry the Quote sources from the close-up into the narrated trace.
  const quoteNames = active || low ? 0 : phase(p,.686,.718) * (1-phase(p,narration[3].start-.055,narration[3].start))
  const keyVisible = compact && quoteNames > 0
  const [quoteSource, setQuoteSource] = useState('')
  useEffect(() => {
    if (!keyVisible) setQuoteSource('')
  }, [keyVisible])
  const isolated = keyVisible ? quoteSource : ''
  function toolEmphasis(tool: typeof tools[number]) {
    if (isolated) return tool.name === isolated ? 1 : 0
    if (active || low) return 0
    if (tool.shared === 'Quote') return quoteStrength
    return 0
  }
  function toolVisibility(tool: typeof tools[number]) {
    if (isolated) return tool.name === isolated ? 1 : .2
    if (active) return active.name === tool.name ? 1 : .2
    if (low) return 1
    return tool.shared === 'Quote' ? 1 : 1 - quoteStrength * .8
  }
  const goTo = (t: number) => {
    if (!figure.current || low) return
    const { start, distance } = diagramBounds(figure.current)
    window.scrollTo({ top: start + distance * t, behavior: 'smooth' })
  }
  const advance = () => goTo(stops.find(t => t > progress + 0.02) ?? 1)
  const trace = (name: string) => {
    select(name)
    if (name && p < 0.8) goTo(.92)
  }
  // Place the display captions outside the leftmost extent of each rotating plane.
  function labelsAt(degrees: number): DiagramLabel[] {
    const displaySize = Math.min(compact ? 86 : 104, (compact ? 36 : 80) / strokeScale)
    const labels: DiagramLabel[] = []
    if (!compact) {
      labels.push(
        { name: '15 tools', anchor:{x:446,y:647}, displaySize, opacity: phase(p,.64,.71), kind:'layer' },
        { name: '5 shared objects', anchor:{x:540,y:330}, lines:['5 shared','objects'], displaySize, opacity: phase(tiers,.38,.60), kind:'layer' },
      )
    }
    labels.push(
      { name: '1 platform', anchor:{x:compact ? 690 : 680,y:compact ? 125 : 193}, lines:compact ? ['1','platform'] : undefined, displaySize, opacity: phase(tiers,.68,.86), kind:'layer' },
      ...objects.map((obj,i): DiagramLabel => ({ name:obj.name, anchor:projection(degrees,heights.objects).point(obj), kind:'object',
        opacity:phase(tiers,.43+i*.04,.56+i*.04)*(active && active.shared !== obj.name ? .58 : obj.name === 'Quote' ? 1 : 1 - quoteStrength * .7) })).sort((a,b) => Number(b.name === 'Survey') - Number(a.name === 'Survey')),
    )
    if (quoteNames > 0 && !compact) {
      const plane = projection(degrees,heights.tools)
      for (const tool of tools) {
        if (tool.shared === 'Quote') labels.push({name:tool.name, anchor:plane.point(tool), kind:'tool', opacity:quoteNames})
      }
    }
    if (active) labels.push({name:active.name,anchor:projection(degrees,heights.tools).point(active),kind:'tool',opacity:phase(p,.65,.72)})
    return labels
  }
  const stop = Math.floor(angle / rotationStep) * rotationStep
  const fraction = (angle - stop) / rotationStep
  const labels = labelsAt(angle)
  const before = signOffsets(fraction ? labelsAt(stop) : labels,scale)
  const after = fraction ? signOffsets(labelsAt(stop + rotationStep),scale) : before
  return <figure ref={figure} className={styles.track} data-still={low} aria-label="How 15 research tools became Ipsos Flow">
    <div className={styles.stage}>
      <div className={styles.scene}>
      <svg ref={artwork} className={styles.art} viewBox={viewBox} fill="none" role="group" data-rotatable={canRotate}
        aria-label="Fifteen tool tiles assemble into a grid and connect through five shared objects to one platform."
        onPointerDown={e=>{if(canRotate && e.button===0){cancelAnimationFrame(turnFrame.current);destination.current=displayed.current;moved.current=false;drag.current={x:e.clientX,angle:displayed.current}}}}
        onPointerMove={e=>{if(!drag.current)return;const dx=e.clientX-drag.current.x;if(Math.abs(dx)>5){moved.current=true;e.currentTarget.setPointerCapture(e.pointerId);destination.current=drag.current.angle+dx*0.4;showAngle(destination.current)}}}
        onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}} onPointerLeave={()=>{if(!moved.current)drag.current=null}}>
        <polygon data-grid-surface="" points="924.55,386 1377.1,648.95 924.55,911.89 472,648.95"
          transform={bottom.matrix} fill="#406570" opacity={phase(p,.16,.29)*(1-phase(p,.65,.70))}/>
        <use href={planes+'#tools'} transform={bottom.matrix} opacity={phase(p,.16,.29)} />
        {problem > 0 && <polygon points="472.45,649.13 925,386.2 1377.55,649.13 925,912.06"
          transform={bottom.matrix} fill="#da6159" fillOpacity={.24*problem} stroke="#ff9389" strokeOpacity={problem} />}
        {tools.map((tool,i)=>{
          const settle=phase(p,.015*(i%5),.26+.012*(i%5))
          const end=bottom.point(tool)
          const x=mix(openingLeft + fullWidth / 2 + scattered[i].x,end.x,settle)
          const y=mix(openingTop + openingHeight / 2 + scattered[i].y,end.y,settle)
          const spin=mix(scattered[i].spin,45+angle,settle)
          const roll = scattered[i].roll * (1 - settle)
          const pitch = mix(scattered[i].pitch, Math.acos(slope) * 180 / Math.PI, settle)
          // Orthographic projection of a rigid square tilted around its local X axis.
          const foreshortening = Math.cos(pitch * Math.PI / 180)
          return <g key={tool.name} opacity={toolVisibility(tool)} transform={`translate(${x} ${y}) rotate(${roll}) scale(1 ${foreshortening}) rotate(${spin})`}>
            <rect x="-32" y="-32" width="64" height="64" fill={active?.name===tool.name?'#b8ebea':problemColor('#9bbbc0')}
              fillOpacity={mix(1,mix(.22,.95,toolEmphasis(tool)),phase(p,.65,.70))} stroke={toolEmphasis(tool) > 0 ? "#ffe0b8" : problemColor("#b1d3d7")} strokeWidth={1.8 + 2 * toolEmphasis(tool)}/>
          </g>
        })}
        <g transform={bottom.matrix}>
          {filament('M642 616 L925 780.6',phase(p,.56,.62),'#bbf4f0',3)}
          {[0,1,2,3,4].map(i=><g key={i}>{filament(`M${698.725+i*56.57} ${649.127+i*32.87} l226.28 -131.47`,phase(p,.58+i*.008,.64+i*.008),'#a2d9de',2.5)}</g>)}
        </g>
        <use href={planes+'#objects'} transform={middle.matrix} opacity={phase(tiers,.38,.65)}/>
        {tools.map((tool,i)=>{
          const obj=objects.find(o=>o.name===tool.shared)!
          const a=bottom.point(tool), z=middle.point(obj)
          const start=.40+objects.indexOf(obj)*.04
          return <g key={tool.name} data-tool-route={tool.name} opacity={toolVisibility(tool)}>
            {filament(connection(a,z),isolated === tool.name ? 1 : phase(tiers,start+(i%3)*.01,start+.18),active || toolEmphasis(tool) > 0 ? '#ffe0b8' : '#a5dddd',active ? 4 : 2 + 2.5 * toolEmphasis(tool))}
            <circle cx={a.x} cy={a.y} r="4" fill={handoffVisible && (tool.name===example.source || tool.name===example.target) ? (connected ? "#a9efdc" : "#ffb1a6") : "#d2edee"} opacity={phase(p,.27,.42)}/>
          </g>
        })}
        <use href={planes+'#platform'} transform={top.matrix} opacity={phase(tiers,.65,.84)}/>
        {objects.map((obj,i)=>{const a=middle.point(obj)
          return <g key={obj.name} opacity={!active||active.shared===obj.name?1:.22}>
            {filament(connection(a,target),phase(tiers,.64+i*.018,.86+i*.014),'#ffbb83',2.8)}
            <circle cx={a.x} cy={a.y} r="5" fill="#a4ecee" opacity={phase(tiers,.46+i*.04,.57+i*.04)}/>
          </g>
        })}
        <use href={planes+'#tag'} opacity={phase(tiers,.82,.97)}/>
        {(gridNames > 0 || endpointNames > 0) && <g data-grid-names="" pointerEvents="none">
          {tools.map(tool => {
            const dot = bottom.point(tool)
            const endpoint = tool.name === example.source || tool.name === example.target
            const opacity = endpoint ? Math.max(gridNames*toolVisibility(tool),endpointNames) : gridNames*toolVisibility(tool)
            if (opacity <= 0) return null
            const size = endpoint ? Math.max(16,10/strokeScale) : 16
            const words = tool.name.split(' ')
            const width = Math.max(...words.map(word => word.length)) * size * .61 + size
            return <g key={tool.name} data-grid-name={tool.name} opacity={opacity} transform={`translate(${dot.x} ${dot.y - 4}) ${signFace}`}>
              <rect x={-width / 2} y={-size * (words.length + .35)} width={width} height={size * (words.length + .35)} fill={problemColor("#a9edef")}/>
              <text textAnchor="middle" fill="#18353d" fontFamily="ui-monospace, monospace" fontWeight={500} fontSize={size}>
                {words.map((word,i) => <tspan key={word} x="0" y={-size * (words.length - i - .72)}>{word}</tspan>)}
              </text>
            </g>
          })}
        </g>}
        <DiagramLabels labels={labels} scale={scale} before={before} after={after} fraction={fraction}/>
        {compact && quoteNames > 0 && <g opacity={quoteNames} pointerEvents="none" aria-hidden="true">
          {quoteSources.map((tool,i) => {
            const dot = bottom.point(tool)
            return <g key={tool.name} opacity={isolated && isolated !== tool.name ? .25 : 1} transform={`translate(${dot.x} ${dot.y}) scale(${1/strokeScale})`}>
              <circle r={isolated === tool.name ? 9 : 7} fill="#ffdec3" stroke="#24434d" strokeWidth="1"/>
              <text textAnchor="middle" y="3.5" fontFamily="system-ui,sans-serif" fontWeight="650" fontSize="10" fill="#18353d">{i+1}</text>
            </g>
          })}
        </g>}
        {p>.40 && !handoffVisible && tools.map(tool=>{const pos=bottom.point(tool);return <circle key={tool.name} cx={pos.x} cy={pos.y} r="17" fill="transparent"
          role="button" tabIndex={0} aria-label={tool.name} aria-pressed={selected===tool.name}
          onFocus={()=>hover(tool.name)} onBlur={()=>hover('')} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();trace(tool.name)}}}
          className="cursor-pointer" onPointerEnter={()=>hover(tool.name)} onPointerLeave={()=>hover('')} onClick={()=>{if(!moved.current)trace(tool.name)}}><title>{tool.name}</title></circle>})}
        {handoffVisible && frictions.map((item,i)=>{
          if (connected && item !== friction) return null
          const from = bottom.point(tools.find(tool=>tool.name===item.example.source)!)
          const to = bottom.point(tools.find(tool=>tool.name===item.example.target)!)
          return <g key={item.kind} data-scenario={item.kind} data-paused={paused} role={connected ? undefined : 'button'}
            tabIndex={connected ? undefined : 0} aria-label={item.name} aria-pressed={connected ? undefined : handoffIndex===i}
            opacity={!connected && handoffIndex!==null && handoffIndex!==i ? .42 : 1}
            onPointerEnter={e=>{if(!connected && e.pointerType==='mouse') inspect(i)}}
            onPointerLeave={()=>inspect(null)} onFocus={()=>inspect(i)} onBlur={()=>inspect(null)}
            onClick={()=>{if(!connected) pin(i)}} onKeyDown={e=>{if(!connected && (e.key==='Enter'||e.key===' ')){e.preventDefault();pin(i)}}}>
            {!connected && <path d={`M${from.x} ${from.y} L${to.x} ${to.y}`} stroke="transparent" strokeWidth="18" vectorEffect="non-scaling-stroke"/>}
            <GridHandoff kind={item.kind} example={item.example} scale={strokeScale*(compact && !connected ? 1.35 : 1)}
              from={from} to={to} transfer={transfer} offset={.14+i*.19} still={low}/>
          </g>
        })}
      </svg>
      {!low && captionStrength[0] > 0 && <p className={styles.intro} style={{
        opacity: captionStrength[0], '--intro-blur': `${(1-captionStrength[0])*5}px`,
      } as React.CSSProperties}>{narration[0].text}</p>}
      </div>
      <div className={styles.narration} data-flow-narration="">
        {handoffVisible && <div className={styles.handoffTools} style={{opacity:choicesOpacity}} inert={!choicesOpacity} aria-hidden={!choicesOpacity}>
          <div className={styles.frictionChoices} role="group" aria-label="Handoff problems">
            {frictions.map((item,i)=><button type="button" key={item.name} aria-pressed={handoffIndex===i}
              onPointerEnter={e=>{if(e.pointerType==='mouse') inspect(i)}} onPointerLeave={()=>inspect(null)} onFocus={()=>inspect(i)} onBlur={()=>inspect(null)} onClick={()=>pin(i)}>{item.name}</button>)}
          </div>
          {low && <button type="button" aria-pressed={staticConnected} onClick={()=>setStaticConnected(!staticConnected)}>Connected tools</button>}

        </div>}
        {compact && !low && <ol className={styles.quoteKey} style={{opacity:quoteNames}} inert={!keyVisible} aria-hidden={!keyVisible}>
          {quoteSources.map((tool,i) => <li key={tool.name}>
            <button type="button" aria-pressed={isolated === tool.name}
              onClick={() => setQuoteSource(current => current === tool.name ? '' : tool.name)}>
              <span aria-hidden="true">{i+1}</span>{tool.name}
            </button>
          </li>)}
        </ol>}
        {(!low || staticConnected && staticHandoff) && <p style={{opacity:low ? 1 : connectedCaption}}>We interviewed Ipsos teams across countries to learn where handoffs broke down. Together, we designed a workflow that carries project details from one team to the next.</p>}
        {narration.map(({ start, text }, index) => {
          if (!low && index === 0) return null
          return <p key={start} style={{opacity:low ? 1 : captionStrength[index]*(index===1 ? 1-phase(p,.52,.55) : 1-connectedCaption)}}>{!connected && handoffVisible && index===1 ? (handoffIndex===null ? 'One study. Four handoffs that need someone to step in.' : example.problem) : text}</p>
        })}
      </div>
      <div className={styles.controls}>
      {handoffVisible && !connected && !low && <div className={styles.exampleControls}>
        <button type="button" aria-label={paused?'Resume animation':'Pause animation'} onClick={()=>pause(!paused)}>
          <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor" aria-hidden="true"><path d={paused?'M5 3 17 10 5 17Z':'M4 3h4v14H4zM12 3h4v14h-4z'}/></svg>
        </button>
      </div>}
      {canRotate && ([-1, 1] as const).map(direction => (
        <button key={direction} type="button" className={styles.rotate}
          data-side={direction < 0 ? 'left' : 'right'}
          aria-label={direction < 0 ? 'Rotate diagram left' : 'Rotate diagram right'}
          onClick={() => stepRotation(direction)}>
          <svg viewBox="0 0 48 32" width="48" height="32" fill="none" aria-hidden="true">
            <path d="M6 9 C3 21 21 26 41 17 M30 13 L42 17 L36 27"
              stroke="currentColor" strokeWidth={1.8 * strokeScale} vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      ))}
      </div>
      <div className={styles.cue}>{!low && idle && !pastOpening.current && p < narration[1].start && <button type="button" onClick={advance}>Scroll to continue ↓</button>}</div>
      <span className="sr-only" aria-live="polite">{selected && `${selected} → ${tools.find(tool=>tool.name===selected)?.shared} → Ipsos Flow`}</span>
    </div>
      {low && <button type="button" className={styles.stillHandoff} aria-pressed={staticHandoff} onClick={()=>setStaticHandoff(!staticHandoff)}>Explore a manual handoff</button>}
  </figure>
}
