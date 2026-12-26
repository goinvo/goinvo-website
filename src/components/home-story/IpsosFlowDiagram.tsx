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
  { start: 0, text: 'Ipsos teams kept research moving by hand.' },
  { start: .29, text: 'A project was split across spreadsheets, quoting tools and shared drives. Each handoff meant someone had to carry the data into the next tool.' },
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

// The tool grid as a floor plan. Columns are 80 apart and rows 160 apart in the plane's own space,
// so a tile's cell is 1 column wide and 2 rows deep. Each room is the outline of the cells it holds.
const cell = (col: number, row: number): Point => ({ x: centerX + 56.57 * (col - row), y: heights.tools + 32.87 * (col + row) })
// A label hangs off one corner of its room, on the empty floor outside the walls: [anchor, right, down] in screen pixels.
// A phone has 25px of floor left of the grid, so its third label goes above the room, not beside it.
type RoomLabel = ['start'|'middle'|'end', number, number]
// The outer walls sit one cell in from every edge of the floor, so the margin is the same on all four sides
// and each label hangs off a corner of the floor's own diamond. A phone crops the floor at the tiles: its walls hug them.
const roomPlan = (w: number): { walls: [number,number][]; label: [number,number]; wide: RoomLabel; phone: RoomLabel }[] => [
  { walls:[[-w,-3],[-.5,-3],[-.5,-1],[.5,-1],[.5,1],[-1.5,1],[-1.5,-1],[-w,-1]], label:[-w,-3], wide:['middle',0,-12], phone:['middle',0,-40] },
  { walls:[[.5,-1],[1.5,-1],[1.5,1],[w,1],[w,3],[-.5,3],[-.5,1],[.5,1]], label:[w,3], wide:['middle',0,26], phone:['middle',0,40] },
  { walls:[[-w,-1],[-1.5,-1],[-1.5,1],[-.5,1],[-.5,3],[-w,3]], label:[-w,3], wide:['end',-12,6], phone:['start',14,-104] },
  { walls:[[-.5,-3],[w,-3],[w,1],[1.5,1],[1.5,-1],[-.5,-1]], label:[w,-3], wide:['start',12,6], phone:['end',44,-86] },
]
type HandoffExample = { field:string; value:string; previous?:string; entered?:string; entry?:{field:string; value:string}; also?:string[]
  sourceField?:string; wrongField?:string; source:string; target:string; problem:string }
type FrictionKind = 'reentry' | 'stale' | 'approval' | 'schema'
const frictions: { kind:FrictionKind; name:string; example:HandoffExample }[] = [
  { kind:'reentry', name:'Entering data twice', example:
    { field:'Project ID', value:'ST-204', source:'Excel sheets', target:'Quoting tool', problem:'ST-204 is in the spreadsheet. The quote asks for it again.' },
  },
  // One change has to be made by hand in every tool that holds the number, and one of them is missed.
  { kind:'stale', name:'Outdated numbers', example:
    { field:'Sample size', previous:'1,000', value:'1,200', source:'Contracts', target:'Panel mgmt', also:['Acquired CRM','Survey tool'],
      problem:'The contract changed to 1,200 participants. Three tools need the new number and one still shows 1,000.' },
  },
  // The tools share no format, so nothing counts until a person has checked it.
  { kind:'approval', name:'Chasing approvals', example:
    { field:'Approval', previous:'Waiting', value:'Approved', entry:{field:'Response rate', value:'31%'}, source:'Reporting', target:'Approvals',
      problem:'The tools share no format, so every entry waits for a person to approve it.' },
  },
  // Two tools write the same thing two ways.
  { kind:'schema', name:'Mismatched fields', example:
    { field:'Market', value:'DE', entered:'Germany', source:'Staffing', target:'Local scripts', problem:'Staffing writes “DE”. Local scripts only takes “Germany”. Someone matches them by hand.' },
  },
]

const Person = ({x, y, fill}: { x: number; y: number; fill: string }) => <g transform={`translate(${x} ${y})`} fill={fill}>
  <circle cy="-7" r="6"/><path d="M-11 13 a11 12 0 0 1 22 0 z"/>
</g>

// Start a looping scene part-way through, so the four do not move in step.
function useLoopOffset(offset: number, off: boolean) {
  const group = useRef<SVGGElement>(null)
  useLayoutEffect(() => {
    if (off) return
    for (const animation of group.current?.getAnimations({subtree:true}) ?? []) animation.currentTime = 5500 * offset
  }, [offset,off])
  return group
}

// The two issues that a single form cannot show: an entry held for approval, and one change owed to three tools.
function WindowScene({kind, example, offset}: { kind: 'approval' | 'stale'; example: HandoffExample; offset: number }) {
  const group = useLoopOffset(offset, false)
  const surface = '#ffd1c8', ink = '#ffb1a6', dark = '#203e48', pale = '#ffcdc5', good = '#a9efdc'
  // One form and two people. The first enters a value and waits, the approver arrives,
  // reads the form and approves it.
  if (kind === 'approval') return <g ref={group} fontSize="11">
    <text x="100" y="43" textAnchor="middle" fill={pale}>{example.source}</text>
    <rect x="58" y="49" width="84" height="46" rx="2" fill={surface}/>
    <text x="65" y="63" fill={dark}>{example.entry?.field}</text>
    <rect x="64" y="69" width="72" height="20" rx="1" fill="#fffaf6" stroke="#b57970"/>
    <text className={styles.from14} x="70" y="83" fill={dark} fontWeight={600}>{example.entry?.value}</text>
    <rect className={styles.from78} x="64" y="69" width="72" height="20" rx="1" stroke="#267062" strokeWidth="2"/>
    <rect className={styles.scan} x="58" y="48" width="84" height="3" fill="#a9edef"/>
    <text className={styles.asking} x="100" y="113" textAnchor="middle" fill={pale}>Waiting for approval</text>
    <text className={styles.from78} x="100" y="113" textAnchor="middle" fill={good}>Approved</text>
    <Person x={30} y={74} fill={pale}/>
    <g className={styles.waiting} transform="translate(170 74)">
      <path className={styles.spin} d="M0 -9 A9 9 0 1 1 -9 0" stroke={pale} strokeWidth="2.5" strokeLinecap="round"/>
    </g>
    <g className={styles.arrive}><Person x={170} y={74} fill={good}/></g>
    <g className={styles.from78} transform="translate(170 49)">
      <circle r="8" fill={good}/><path d="M-3.5 0 l2.5 2.5 l4.5 -5.5" stroke={dark} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </g>
  </g>
  const places = [example.target, ...(example.also ?? [])]
  return <g ref={group} fontSize="11">
    <text x="37" y="61" textAnchor="middle" fill={pale}>{example.source}</text>
    <g className={styles.chipHop}>
      <rect x="10" y="67" width="54" height="20" rx="1" fill={ink}/>
      <text className={styles.until20} x="15" y="81" fill={dark} fontWeight={600}>{example.previous}</text>
      <text className={styles.from20} x="15" y="81" fill={dark} fontWeight={600}>{example.value}</text>
    </g>
    {places.map((name,i) => {
      const y = 40 + i * 26, missed = i === places.length - 1
      return <g key={name}>
        <rect x="76" y={y} width="114" height="22" rx="2" fill={surface}/>
        <text x="82" y={y+15} fill={dark} fontSize="10.5">{name}</text>
        {missed ? <>
          <rect className={styles.from62} x="77" y={y+1} width="112" height="20" rx="2" stroke="#c2413a" strokeWidth="2"/>
          <text className={styles.staleBlink} x="184" y={y+15} textAnchor="end" fill="#8f2a25" fontWeight={600}>{example.previous}</text>
        </> : <>
          <text className={i ? styles.until62 : styles.until40} x="184" y={y+15} textAnchor="end" fill={dark} fontWeight={600}>{example.previous}</text>
          <text className={i ? styles.from62 : styles.from40} x="184" y={y+15} textAnchor="end" fill={dark} fontWeight={600}>{example.value}</text>
        </>}
      </g>
    })}
  </g>
}

function GridHandoff({kind, example, from, to, also, scale, offset, still, transfer, bare, abstract, flat}: {
  kind: FrictionKind; example: HandoffExample; from: Point; to: Point; also?: Point[]; scale: number
  transfer?: number; offset: number; still: boolean; bare?: boolean; abstract?: boolean; flat?: boolean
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
  // A window draws the form flat, facing the reader. The grid draws it on the tilted sign face.
  const face = flat ? undefined : signFace
  const flightX = dx+(flat ? 1 : .866019)*landing, flightY = dy+32-(flat ? 0 : .500011)*landing
  const flightTransform = `translate(${flightX*flight} ${flightY*flight})`
  // A phone shows one handoff's form at a time. The other three keep their line and dots.
  // On the grid each handoff is only its motion: a blank chip that leaves the source and reaches the target, or fails to.
  // The words are in that handoff's window.
  if (abstract) {
    // Each issue moves differently, so the four can be told apart without words:
    // a chip bounces off and is filled in by hand, one change reaches two of three tools,
    // an entry goes away to be checked and comes back, a square value meets a round field.
    const fly = {'--flight-x':`${dx}px`,'--flight-y':`${dy}px`,'--recoil-x':`${dx*.72}px`,'--recoil-y':`${dy*.72}px`} as React.CSSProperties
    const slot = () => <rect x="-12" y="-7" width="24" height="14" rx="1.5" fill="#24434d" stroke="#ffe3de" strokeDasharray="3 2"/>
    const hole = (className?: string) => <circle className={className} r="8" fill="#24434d" stroke="#ffe3de" strokeDasharray="3 2"/>
    const chip = (fill = '#fffaf6', className?: string) => <rect className={className} x="-12" y="-7" width="24" height="14" rx="1.5" fill={fill} stroke="#24434d" strokeWidth="1.5"/>
    const at = (point: Point) => `translate(${(point.x-from.x)*scale} ${(point.y-from.y)*scale}) ${signFace}`
    const ends = [to, ...(also ?? [])]
    return <g ref={group} data-friction={kind} data-grid-handoff={example.field} data-mode="abstract" className={styles.gridHandoff}>
      {ends.map((end,i) => <path key={i} d={`M${from.x} ${from.y} L${end.x} ${end.y}`} stroke={ink} pathLength={1} strokeDasharray=".025 .035" vectorEffect="non-scaling-stroke"/>)}
      {[from,...ends].map((point,i) => <circle key={i} cx={point.x} cy={point.y} r={3.5/scale} fill={ink} stroke="#24434d" strokeWidth={1/scale}/>)}
      <g transform={`translate(${from.x} ${from.y}) scale(${1/scale})`} pointerEvents="none">
        {kind === 'reentry' && <>
          <g transform={at(to)}>{slot()}
            {[0,1,2].map(i => <rect key={i} className={styles.typed} style={{animationDelay:`${i*.3}s`}} x={-8+i*6} y="-3" width="4" height="6" fill="#fffaf6"/>)}
          </g>
          <g className={styles.chipBounce} style={fly}><g transform={signFace}>{chip()}</g></g>
        </>}
        {kind === 'stale' && <>
          {ends.map((end,i) => <g key={i} transform={at(end)}>
            {chip('#a8635c', i === ends.length - 1 ? styles.staleBlink : undefined)}
            {i < ends.length - 1 && chip('#fffaf6', i ? styles.from62 : styles.from40)}
          </g>)}
          <g className={styles.chipHop}><g transform={signFace}>{chip('#a8635c')}{chip('#fffaf6',styles.from20)}</g></g>
        </>}
        {kind === 'approval' && <>
          <g transform={signFace}>{slot()}</g>
          <g transform={at(to)}>{hole(styles.waitPulse)}</g>
          <g className={styles.escalate} style={fly}><g transform={signFace}>{chip()}</g></g>
        </>}
        {kind === 'schema' && <>
          <g transform={at(to)}>{hole()}<circle className={styles.typed} r="8" fill="#fffaf6" stroke="#24434d" strokeWidth="1.5"/></g>
          <g className={styles.chipBounce} style={fly}><g transform={signFace}>{chip()}</g></g>
        </>}
      </g>
    </g>
  }
  if (bare) return <g data-friction={kind} data-grid-handoff={example.field} data-mode="bare" className={styles.gridHandoff}>
    <path d={`M${from.x} ${from.y} L${to.x} ${to.y}`} stroke={ink} pathLength={1} strokeDasharray=".025 .035" vectorEffect="non-scaling-stroke"/>
    {[from,to].map((point,i) => <circle key={i} cx={point.x} cy={point.y} r={3.5/scale} fill={ink} stroke="#24434d" strokeWidth={1/scale}/>)}
  </g>
  return <g ref={group} data-friction={kind} data-grid-handoff={example.field} data-mode={connected ? 'connected' : 'manual'} data-still-example={still}
    className={styles.gridHandoff}>
    {!flat && <path d={`M${from.x} ${from.y} L${to.x} ${to.y}`} stroke={ink} pathLength={1} strokeDasharray={connected ? 1 : ".025 .035"} strokeDashoffset={connected ? 1-phase(flight,0,.55) : undefined} vectorEffect="non-scaling-stroke"/>}
    <g data-handoff-source="" transform={`translate(${from.x} ${from.y}) scale(${1/scale})`}>
      {!flat && <circle r="3.5" fill={ink} stroke="#24434d" strokeWidth="1"/>}
      {/* Someone retypes it: a person stands where the value was while the field is typed in. */}
      {flat && (kind === 'reentry' || example.entered) && <g className={styles.typist}><Person x={-27} y={0} fill="#ffcdc5"/></g>}
      {example.sourceField && <g transform={face}><text x={flat ? -27 : 0} y={flat ? -15 : 21} textAnchor="middle" style={{fill:ink}}>{example.sourceField}</text></g>}
    </g>
    <g data-handoff-target="" transform={`translate(${to.x} ${to.y}) scale(${1/scale})`}>
      {!flat && <circle r="3.5" fill={ink} stroke="#24434d" strokeWidth="1"/>}
      <g transform={`${face ?? ''} translate(0 32)`}><g className={connected || flat ? undefined : styles.formArrival}>
        {example.wrongField && !connected && <g className={styles.wrongSlot}>
          <rect x={left} y="-54" width="102" height="22" rx="2" fill={surface}/>
          <text x={left+8} y="-39">{example.wrongField}</text>
        </g>}
        <rect x={left} y="-29" width="102" height="46" rx="2" fill={surface}/>
        <text x={left+8} y="-16">{example.field}</text>
        <rect className={!connected && (kind==='reentry' || example.entered) ? styles.fieldImpact : undefined} x={fieldLeft} y="-9" width="90" height="20" rx="1" fill="#fffaf6" stroke={connected ? "#267062" : "#b57970"}/>
        {example.previous && (!connected || flight < 1) && <text x={fieldLeft+6} y="4" className={connected ? styles.value : styles.oldValue}>{example.previous}</text>}
        <text x={fieldLeft+6} y="4" className={styles.value}>{connected ? (flight === 1 ? example.value : null) : kind !== 'reentry' && !example.entered ? <tspan className={styles.reconciled}>{example.value}</tspan> : Array.from(example.entered ?? example.value,(c,i)=>
          <tspan key={i} className={styles.typed} style={{animationDelay:`${i*(example.entered ? .09 : .16)}s`}}>{c}</tspan>)}</text>
      </g></g>
    </g>
    <g transform={`translate(${from.x} ${from.y}) scale(${1/scale})`} pointerEvents="none">
      <g className={connected ? undefined : styles.flyingValue} transform={connected ? flightTransform : undefined} opacity={connected && flight === 1 ? 0 : 1} style={{'--flight-x':`${flightX}px`,'--flight-y':`${flightY}px`,
        '--recoil-x':`${flightX*.78}px`,'--recoil-y':`${flightY*.78}px`} as React.CSSProperties}>
        <g transform={face}><rect x={tagLeft} y="-10" width="54" height="20" rx="1" fill={ink}/>
        <text x={tagLeft+5} y="4" className={styles.value}>{example.value}</text></g>
        {example.entered && !connected && <g className={styles.mismatch} transform={face}>
          <circle cx={tagLeft+27} cy="22" r="9" fill="#c2413a"/><text x={tagLeft+27} y="26.5" textAnchor="middle" style={{fill:'#fffaf6',font:'700 14px var(--font-sans,sans-serif)'}}>≠</text>
        </g>}
      </g>
    </g>
  </g>
}

export function IpsosFlowDiagram({ low, caseStudyLink }: { low: boolean; caseStudyLink?: React.ReactNode }) {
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
  const captions = useRef<HTMLDivElement>(null)
  const [captionHeight, setCaptionHeight] = useState(0)
  useEffect(() => {
    const node = captions.current
    if (!node) return
    const measure = () => setCaptionHeight(node.offsetHeight)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  const compact = viewport.mobile
  const fullWidth = compact ? 1254 : 1500
  const openingHeight = 932
  const scale = Math.min(viewport.width / fullWidth, viewport.height / openingHeight)
  // The close-up. A wide window frames the whole plane. A phone is 412px across, so it
  // frames the tiles and lets the plane's empty corners run off the edge: 0.61px per unit, not 0.43.
  const closeWidth = compact ? 680 : 960
  const closeHeight = compact ? closeWidth * viewport.height / viewport.width : 570
  const closeLeft = compact ? 630 : 445
  const closeTop = compact ? 640 - closeHeight / 2 : 364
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
    // The first frame sets the clock, so the turn starts from zero.
    let start = -1
    function tick(now: number) {
      if (start < 0) start = now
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
  // The grid is a floor plan cut into four rooms, one per handoff, and all four play at once.
  // The room labels replace the old row of links. Clicking a room pins its sentence.
  const sections = !low
  const handoffIndex = compact ? (low ? pinned ?? 0 : pinned) : inspected ?? pinned
  const chooseHandoff = (i: number) => pin(sections && pinned === i ? null : i)
  const peek = (i: number | null) => { if (!compact) inspect(i) }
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
  // On a phone the choices show which handoff the scroll is on, so they arrive with the first.
  const choicesOpacity = low ? 1 : phase(p,compact ? .375 : .405,compact ? .395 : .45)*(1-phase(p,.51,.55))
  const transfer = connected ? (low ? 1 : phase(p,.573,.635)) : undefined

  const connectedCaption = phase(p,.55,.564) * (1-phase(p,.669,.70))
  const rooms = roomPlan(compact ? 2.5 : 3)
  const roomsShown = low && handoffVisible && !connected ? 1 : 0
  const problemColor = (base: string) => `color-mix(in srgb, ${base}, #ff9389 ${problem * 100}%)`
  const focus = phase(p,.09,.37) * (1 - phase(p,.65,.70))
  const canRotate = p >= .67 && focus === 0
  const strokeScale = Math.min(viewport.width / mix(fullWidth,closeWidth,focus), viewport.height / mix(openingHeight,closeHeight,focus))
  const gridNames = phase(p,.24,.31) * (1 - phase(p,.55,.62))
  // Keep the original signs at their dots while the form opens and the camera pulls back.
  const endpointNames = low ? Number(staticHandoff) : phase(p,.31,.40)*(1-phase(p,.69,.72))
  const openingLeft = viewport.mobile ? 298 : -35
  const openingTop = 18
  const viewBox = [mix(openingLeft,closeLeft,focus), mix(openingTop,closeTop,focus), mix(fullWidth,closeWidth,focus), mix(openingHeight,closeHeight,focus)].join(" ")
  // What the screen shows, in the drawing's units: the viewBox is fitted inside the element, so one side has spare room.
  const seenLeft = mix(openingLeft,closeLeft,focus) + mix(fullWidth,closeWidth,focus) / 2 - viewport.width / strokeScale / 2
  const seenTop = mix(openingTop,closeTop,focus) + mix(openingHeight,closeHeight,focus) / 2 - viewport.height / strokeScale / 2
  // Play the upper-tier sequence only after the close-up has pulled back.
  const tiers = .38 + Math.max(0, (p - .67) / .33) * .62
  const bottom = projection(angle, heights.tools)
  const middle = projection(angle, heights.objects)
  const top = projection(angle, heights.platform)
  const target = { x: centerX, y: heights.platform }
  const active = tools.find(tool => tool.name === (highlight || selected))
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
  // The tool names are drawn over the forms: a form covering the name of the tool it belongs to leaves the pair unreadable.
  const gridNameSigns = (gridNames > 0 || endpointNames > 0) && <g data-grid-names="" pointerEvents="none">
          {tools.map(tool => {
            const dot = bottom.point(tool)
            const shownHandoffs = sections && !connected && handoffIndex === null ? frictions : [friction]
            const isSource = shownHandoffs.some(item => item.example.source === tool.name)
            const isTarget = shownHandoffs.some(item => item.example.target === tool.name || sections && !connected && item.example.also?.includes(tool.name))
            const endpoint = isSource || isTarget
            const others = compact ? 1 - phase(p,.34,.38) : low ? 1 : 1 - problem
            const opacity = endpoint ? Math.max(gridNames*toolVisibility(tool),endpointNames) : gridNames*toolVisibility(tool)*others
            if (opacity <= 0) return null
            const size = endpoint ? Math.max(16,(compact ? 12 : 10)/strokeScale) : 16
            const words = tool.name.split(' ')
            const width = Math.max(...words.map(word => word.length)) * size * .61 + size
            // On a phone the names are larger: the value tag on the source dot and the form right of the target dot covered them.
            // Lift the source's name clear of the tag and move the target's name left of the form.
            const lift = sections && !connected ? (endpoint ? problem * 15 / strokeScale : 0) : isSource && (compact || shownHandoffs.length > 1) ? endpointNames * (compact ? 14 : 11) / strokeScale : 0
            const aside = !(sections && !connected) && compact && isTarget ? -endpointNames * (width / 2 + 2 / strokeScale) : 0
            return <g key={tool.name} data-grid-name={tool.name} opacity={opacity} transform={`translate(${dot.x} ${dot.y - 4 - lift}) ${signFace} translate(${aside} 0)`}>
              <rect x={-width / 2} y={-size * (words.length + .35)} width={width} height={size * (words.length + .35)} fill={problemColor("#a9edef")}/>
              <text textAnchor="middle" fill="#18353d" fontFamily="ui-monospace, monospace" fontWeight={500} fontSize={size}>
                {words.map((word,i) => <tspan key={word} x="0" y={-size * (words.length - i - .72)}>{word}</tspan>)}
              </text>
            </g>
          })}
        </g>
  // The four windows and their connectors. The connectors are drawn under the tool names and the windows over everything.
  const handoffWindows = sections && problem > 0 ? (() => {
            // One window per handoff, in screen pixels, beside the corner of the floor nearest its handoff.
            // A phone fits two across: 200px each. A short phone shrinks them, down to 60%.
            const margin = compact ? 4 : 10, gap = compact ? 10 : 18
            const size = compact ? Math.max(.6, Math.min(1, (viewport.width - 3 * margin) / 400, (viewport.height - 250) / 264)) : 1.25
            const width = 200 * size, height = 132 * size
            const screen = (at: Point) => ({ x: (at.x - seenLeft) * strokeScale, y: (at.y - seenTop) * strokeScale })
            // The floor's diamond. A phone crops the floor at the tiles, so it uses the block of tiles.
            const [cols,rows] = compact ? [2.6,3.2] : [4,4]
            const tip = { top:screen(bottom.point(cell(-cols,-rows))), right:screen(bottom.point(cell(cols,-rows))),
              bottom:screen(bottom.point(cell(cols,rows))), left:screen(bottom.point(cell(-cols,rows))) }
            const edge = (a: Point, b: Point, x: number) => a.y + Math.max(0, Math.min(1, (x - a.x) / (b.x - a.x))) * (b.y - a.y)
            const corner = [1,2,0,3]
            const placed = frictions.map((item,i) => {
              const right = corner[i] % 2 === 1, low = corner[i] > 1
              // No farther out than the floor's side corner, and as close to the floor as its sloping edge allows.
              const x = right ? Math.min(viewport.width - margin - width, Math.max(viewport.width / 2 + margin / 2, tip.right.x + 40 - width))
                : Math.max(margin, Math.min(viewport.width / 2 - margin / 2 - width, tip.left.x - 40))
              const inner = right ? x : x + width
              const side = right ? tip.right : tip.left
              const y = low ? Math.min(viewport.height - margin - height, edge(side, tip.bottom, inner) + gap)
                : Math.max(margin, edge(side, tip.top, inner) - gap - height)
              return { x, y, low, right }
            })
            // The two upper windows share a top edge and the two lower ones share theirs.
            const level = (low: boolean) => { const ys = placed.filter(box => box.low === low).map(box => box.y); return low ? Math.max(...ys) : Math.min(...ys) }
            const boxes = placed.map(box => ({ ...box, y: level(box.low) }))
            const spot = (i: number) => {
              const from = bottom.point(tools.find(tool=>tool.name===frictions[i].example.source)!)
              const to = bottom.point(tools.find(tool=>tool.name===frictions[i].example.target)!)
              return screen({ x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 })
            }
            return {
              connectors: <g opacity={problem} transform={`translate(${seenLeft} ${seenTop}) scale(${1/strokeScale})`} data-handoff-connectors="">
              {boxes.map((box,i) => {
                // The connector leaves the window straight up or down, then bends onto the grid's own angle to reach its handoff.
                const end = spot(i), startY = box.low ? box.y : box.y + height, toward = box.low ? 1 : -1
                const startX = Math.max(box.x + 18, Math.min(box.x + width - 18, end.x))
                const run = Math.abs(startX - end.x), turn = Math.sign(startX - end.x), bendY = end.y + toward * run * .5774, round = Math.min(10, run / 2)
                // Too far to the side for that: leave through the window's inner side instead, level, then bend.
                const sideX = box.right ? box.x : box.x + width, out = box.right ? 1 : -1
                const sideY = box.low ? box.y + 18 : box.y + height - 18
                const bendX = end.x + out * Math.abs(sideY - end.y) / .5774
                const path = run < 2 ? `M${startX} ${startY} L${end.x} ${end.y}`
                  : run * .5774 <= Math.abs(startY - end.y) - 14
                  ? `M${startX} ${startY} L${startX} ${bendY + toward * round} Q${startX} ${bendY} ${startX - turn * round * .866} ${bendY - toward * round * .5} L${end.x} ${end.y}`
                  : (sideX - bendX) * out >= 14
                  ? `M${sideX} ${sideY} L${bendX + out * 10} ${sideY} Q${bendX} ${sideY} ${bendX - out * 8.66} ${sideY - toward * 5} L${end.x} ${end.y}`
                  : `M${sideX} ${sideY} L${end.x} ${end.y}`
                return <g key={i} opacity={handoffIndex !== null && handoffIndex !== i ? .25 : 1} pointerEvents="none">
                  <path d={path} stroke="#24434d" strokeWidth="3.5" strokeLinejoin="round"/>
                  <path d={path} stroke="#ffe3de" strokeWidth="1.5" strokeLinejoin="round"/>
                </g>
              })}
              </g>,
              windows: <g opacity={problem} transform={`translate(${seenLeft} ${seenTop}) scale(${1/strokeScale})`} data-handoff-windows="">
              {boxes.map((box,i) => { const end = spot(i); return <circle key={i} cx={end.x} cy={end.y} r="4" fill="#ffe3de" stroke="#24434d" pointerEvents="none" opacity={handoffIndex !== null && handoffIndex !== i ? .25 : 1}/> })}
              {frictions.map((item,i) => {
                // Source on the left, target on the right, the pair centred in the window. The tag sits level with the field it flies to.
                const to = { x:77, y:58 }, from = { x:68, y:91 }
                return <svg key={item.kind} data-window={item.kind} data-scenario={item.kind} data-paused={paused}
                  x={boxes[i].x} y={boxes[i].y} width={width} height={height} viewBox="0 0 200 132"
                  role="button" tabIndex={0} aria-label={item.name} aria-pressed={handoffIndex===i} className="cursor-pointer"
                  opacity={handoffIndex !== null && handoffIndex !== i ? .5 : 1}
                  onClick={()=>chooseHandoff(i)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();chooseHandoff(i)}}}>
                  <rect x=".75" y=".75" width="198.5" height="130.5" rx="3" fill="#2f525c" stroke="#ff9389" strokeWidth={handoffIndex===i ? 2.5 : 1.5}/>
                  <text x="100" y="19" textAnchor="middle" fill="#ffe3de" fontWeight={600} fontSize="12.5">{item.name}</text>
                  {item.kind === 'approval' || item.kind === 'stale' ? <WindowScene kind={item.kind} example={item.example} offset={.14+i*.19}/> : <>
                    <text x="41" y={from.y - 16} textAnchor="middle" fill="#ffcdc5" fontSize="11">{item.example.source}</text>
                    <text x="135" y={to.y - 2} textAnchor="middle" fill="#ffcdc5" fontSize="11">{item.example.target}</text>
                    <GridHandoff kind={item.kind} example={item.example} scale={1} flat from={from} to={to} offset={.14+i*.19} still={false}/>
                  </>}
                </svg>
              })}
              </g>,
            }
  })() : null
  return <figure ref={figure} className={styles.track} data-still={low} aria-label="How 15 research tools became Ipsos Flow">
    <div className={styles.stage}>
      {/* The opening line is drawn over the tiles and the caption under them is still empty:
          on a phone the drawing moves down by half that empty caption, to the middle of the screen. */}
      <div className={styles.scene} style={{'--intro-shift':`${compact && !low ? captionStrength[0] * captionHeight / 2 : 0}px`} as React.CSSProperties}>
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
        {roomsShown > 0 && <g data-handoff-rooms="" opacity={roomsShown} transform={bottom.matrix}>
          {rooms.map((room,i) => <polygon key={i} points={room.walls.map(([col,row]) => {const at = cell(col,row); return `${at.x},${at.y}`}).join(' ')}
            fill="#ff9389" fillOpacity={handoffIndex === null ? .26 : handoffIndex === i ? .42 : .06}
            stroke="#24434d" strokeWidth="3" strokeLinejoin="round" vectorEffect="non-scaling-stroke"
            className="cursor-pointer" onClick={()=>{if(!moved.current) chooseHandoff(i)}}/>)}
        </g>}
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
            onPointerEnter={e=>{if(!connected && e.pointerType==='mouse') peek(i)}}
            onPointerLeave={()=>peek(null)} onFocus={()=>peek(i)} onBlur={()=>peek(null)}
            onClick={()=>{if(!connected) chooseHandoff(i)}} onKeyDown={e=>{if(!connected && (e.key==='Enter'||e.key===' ')){e.preventDefault();chooseHandoff(i)}}}>
            {!connected && <path d={`M${from.x} ${from.y} L${to.x} ${to.y}`} stroke="transparent" strokeWidth="18" vectorEffect="non-scaling-stroke"/>}
            <GridHandoff kind={item.kind} example={item.example} scale={compact ? strokeScale : strokeScale / 1.25} abstract={sections && !connected} bare={compact && low && !connected && handoffIndex!==i}
              from={from} to={to} also={item.example.also?.map(name => bottom.point(tools.find(tool=>tool.name===name)!))} transfer={transfer} offset={.14+i*.19} still={low}/>
          </g>
        })}
        {handoffWindows?.connectors}
        {gridNameSigns}
        {handoffWindows?.windows}
        {low && roomsShown > 0 && <g data-room-labels="" opacity={roomsShown}>
          {rooms.map((room,i) => {
            const at = bottom.point(cell(...room.label)), name = frictions[i].name
            const [anchor,right,down] = compact ? room.phone : room.wide
            const width = name.length * 6.9 + 18, left = anchor === 'start' ? 0 : anchor === 'end' ? -width : -width / 2
            return <g key={name} transform={`translate(${at.x} ${at.y}) scale(${1/strokeScale}) translate(${right} ${down})`}
              role="button" tabIndex={0} aria-label={name} aria-pressed={handoffIndex===i} className="cursor-pointer"
              opacity={handoffIndex !== null && handoffIndex !== i ? .55 : 1}
              onClick={()=>chooseHandoff(i)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();chooseHandoff(i)}}}>
              <rect x={left} y="-17" width={width} height="24" rx="2" fill={handoffIndex===i ? '#ffcdc5' : '#24434d'} stroke="#ff9389"/>
              <text x={left + width / 2} y="0" textAnchor="middle" fill={handoffIndex===i ? '#203e48' : '#ffe3de'} fontFamily="var(--font-sans,sans-serif)" fontWeight={600} fontSize="12.5">{name}</text>
            </g>
          })}
        </g>}
      </svg>
      {!low && captionStrength[0] > 0 && <p className={styles.intro} style={{
        opacity: captionStrength[0], '--intro-blur': `${(1-captionStrength[0])*5}px`,
      } as React.CSSProperties}>{narration[0].text}</p>}
      </div>
      <div ref={captions} className={styles.narration} data-flow-narration="">
        {handoffVisible && <div className={styles.handoffTools} style={{opacity:choicesOpacity}} inert={!choicesOpacity} aria-hidden={!choicesOpacity}>
          {sections && compact && <div className={styles.exampleControls}>
            <button type="button" aria-label={paused?'Resume animation':'Pause animation'} onClick={()=>pause(!paused)}>
              <svg viewBox="0 0 20 20" width="16" height="16" fill="currentColor" aria-hidden="true"><path d={paused?'M5 3 17 10 5 17Z':'M4 3h4v14H4zM12 3h4v14h-4z'}/></svg>
            </button>
          </div>}
          {!sections && <div className={styles.frictionChoices} role="group" aria-label="Handoff problems">
            {frictions.map((item,i)=><button type="button" key={item.name} aria-pressed={handoffIndex===i}
              onPointerEnter={e=>{if(e.pointerType==='mouse') peek(i)}} onPointerLeave={()=>peek(null)} onFocus={()=>peek(i)} onBlur={()=>peek(null)} onClick={()=>chooseHandoff(i)}>{item.name}</button>)}
          </div>}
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
          return <p key={start} style={{opacity:low ? 1 : captionStrength[index]*(index===1 ? 1-phase(p,.52,.55) : 1-connectedCaption)}}>{!connected && handoffVisible && index===1 ? (handoffIndex===null ? 'Someone has to step in at each of these four handoffs.' : example.problem) : text}</p>
        })}
      </div>
      <div className={styles.controls}>
      {!compact && handoffVisible && !connected && !low && <div className={styles.exampleControls}>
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
      <div className={styles.cue}>
        {caseStudyLink && (low || p >= narration[3].start)
          ? caseStudyLink
          : !low && idle && !pastOpening.current && p < narration[1].start && (
            <button type="button" onClick={advance}>Scroll to continue ↓</button>
          )}
      </div>
      <span className="sr-only" aria-live="polite">{selected && `${selected} → ${tools.find(tool=>tool.name===selected)?.shared} → Ipsos Flow`}</span>
    </div>
      {low && <button type="button" className={styles.stillHandoff} aria-pressed={staticHandoff} onClick={()=>setStaticHandoff(!staticHandoff)}>Explore a manual handoff</button>}
  </figure>
}
