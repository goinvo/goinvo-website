'use client'

import { useEffect, useRef, useState } from 'react'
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
  return poses
}
const scattered = scatterTiles(tools.length)
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const stops = [0, 0.45, 0.76, 1]
const diagramBounds = (el: HTMLElement) => {
  const viewport = window.innerHeight
  const start = el.getBoundingClientRect().top + window.scrollY - viewport * 0.44
  // Finish with 16% of a viewport left to scroll before the next section enters.
  return { start, distance: Math.max(1, el.offsetHeight - viewport * 0.72) }
}
function filament(d: string, amount: number, color: string, width: number) {
  return <path d={d} pathLength="1" strokeDasharray="1" strokeDashoffset={1 - amount}
    opacity={amount > 0 ? 1 : 0} stroke={color} strokeWidth={width} strokeLinecap="round" />
}

type DiagramLabel = { name: string; anchor: Point; opacity: number; kind: 'object' | 'layer' | 'tool' }

// Lay out the signs in screen pixels, then map them back into the diagram.
// Feature signs use the vertical face transform of Chloe's original Flow tag.
function DiagramLabels({ labels, scale }: { labels: DiagramLabel[]; scale: number }) {
  const occupied = [{ left: 870, right: 981, top: 108, bottom: 221 }] // Original Flow sign
  return <g pointerEvents="none">{labels.map(({ name, anchor, opacity, kind }) => {
    const layer = kind === 'layer'
    const size = (layer ? 12 : 13) / scale
    if (layer) {
      occupied.push({left:anchor.x-name.length*size*.58, right:anchor.x, top:anchor.y-size, bottom:anchor.y+size*.3})
      return <text key={name} data-flow-label="layer" x={anchor.x} y={anchor.y} textAnchor="end"
        opacity={opacity} fill="#dbefee" fontFamily="system-ui, sans-serif" fontSize={size} fontWeight={500}>{name}</text>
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
    for (const dy of fixed ? [] : [0, 1, -1, 2, -2, 3, -3]) {
      for (const dx of [0, -.55, .55, -1, 1]) {
        const x = Math.min(1410 - width, Math.max(440, baseX + dx * width))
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
    const stemX = Math.max(left, Math.min(left + width, anchor.x))
    const stemY = bottom - (stemX - left) * (.500011 / .866019)
    const ink = kind === 'tool' ? '#ffdec3' : '#a9edef'
    return <g key={name} opacity={opacity} data-flow-label={kind}>
      <path d={`M${anchor.x} ${anchor.y} L${stemX} ${stemY}`} stroke={ink} strokeWidth={1 / scale}/>
      <g transform={`translate(${left} ${bottom}) matrix(.866019 -.500011 0 1 0 0)`}>
        <rect y={-height} width={faceWidth} height={height} fill={ink}/>
        <text x={size / 2} y={-size * .38} fill="#18353d" fontSize={size}
          fontFamily="ui-monospace, monospace" fontWeight={500}>{name}</text>
      </g>
    </g>
  })}</g>
}

export function IpsosFlowDiagram({ low }: { low: boolean }) {
  const figure = useRef<HTMLElement>(null)
  const [progress, setProgress] = useState(0)
  const [idle, setIdle] = useState(false)
  const artwork = useRef<SVGSVGElement>(null)
  const [scale, setScale] = useState(.65)
  useEffect(() => {
    const svg = artwork.current
    if (!svg) return
    const measure = () => {
      const { width, height } = svg.getBoundingClientRect()
      if (width && height) setScale(Math.min(width / 1127, height / 905))
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(svg)
    return () => observer.disconnect()
  }, [])
  const [angle, setAngle] = useState(0)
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
      // Keep the drawing in view through assembly, then release it with its section.
      // The transition layout can clip ancestors, so CSS sticky alone is unreliable here.
      const stage = el!.firstElementChild as HTMLElement
      const travel = el!.offsetHeight - stage.offsetHeight
      const offset = Math.max(0, Math.min(travel, innerHeight * .09 - el!.getBoundingClientRect().top))
      stage.style.transform = `translateY(${offset}px)`
      setProgress(t)
      setIdle(false)
      window.clearTimeout(timer)
      if (t < 0.99 && el!.getBoundingClientRect().top < innerHeight * 0.65)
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
      const stage = el.firstElementChild as HTMLElement
      stage.style.removeProperty('transform')
      cancelAnimationFrame(frame)
      clearTimeout(timer)
    }
  }, [low])
  const p = low ? 1 : progress
  const focus = phase(p,.09,.37) * (1 - phase(p,.50,.67))
  const gridNames = phase(p,.31,.40) * (1 - phase(p,.50,.58))
  const viewBox = [mix(290,615,focus), mix(40,435,focus), mix(1127,620,focus), mix(905,428,focus)].join(" ")
  // Play the upper-tier sequence only after the close-up has pulled back.
  const tiers = .38 + Math.max(0, (p - .67) / .33) * .62
  const bottom = projection(angle, heights.tools)
  const middle = projection(angle, heights.objects)
  const top = projection(angle, heights.platform)
  const target = { x: centerX, y: heights.platform }
  const active = tools.find(tool => tool.name === (highlight || selected))
  const goTo = (t: number) => {
    if (!figure.current || low) return
    const { start, distance } = diagramBounds(figure.current)
    window.scrollTo({ top: start + distance * t, behavior: 'smooth' })
  }
  const advance = () => goTo(stops.find(t => t > p + 0.02) ?? 1)
  const trace = (name: string) => {
    select(name)
    if (name && p < 0.8) goTo(0.85)
  }
  // The captions occupy the open left-hand wedges between the projected planes.
  // Check the whole height of each line against the edges, including at oblique angles.
  const outlines = [
    [heights.platform,226.28], [heights.objects,339.41], [heights.tools,452.55],
  ].map(([y,r]) => {
    const plane = projection(angle,y)
    return [{x:centerX-r,y}, {x:centerX,y:y-r*slope}, {x:centerX+r,y},
      {x:centerX,y:y+r*slope}].map(plane.point)
  })
  function captionGap(preferredY: number, characters: number): Point {
    const size = 12 / scale
    const inset = 6 / scale
    const width = characters * size * .54
    for (const delta of [0,-12,12,-24,24,-36,36,-48,48,-60,60,-72,72,-84,84]) {
      const y = preferredY + delta
      const lo = y - size - inset, hi = y + size * .3 + inset
      let edge = centerX
      for (const polygon of outlines) {
        polygon.forEach((a,i) => {
          const b = polygon[(i+1)%polygon.length]
          if (a.y >= lo && a.y <= hi) edge = Math.min(edge,a.x)
          for (const cut of [lo,hi]) {
            if ((a.y < cut) !== (b.y < cut))
              edge = Math.min(edge,a.x + (b.x-a.x)*(cut-a.y)/(b.y-a.y))
          }
        })
      }
      const right = edge - inset
      if (right - width >= 298) return {x:right, y}
    }
    return {x:298+width, y:preferredY}
  }
  const sharedCaption = scale < .32 ? '5 objects' : '5 shared objects'
  const labels: DiagramLabel[] = [
    { name: '15 tools', anchor: captionGap(540,8), opacity: phase(p,.64,.71), kind:'layer' },
    { name: sharedCaption, anchor: captionGap(315,sharedCaption.length), opacity: phase(tiers,.38,.60), kind:'layer' },
    { name: '1 platform', anchor: captionGap(140,10), opacity: phase(tiers,.68,.86), kind:'layer' },
    ...objects.map((obj,i): DiagramLabel => ({ name:obj.name, anchor:middle.point(obj), kind:'object',
      opacity:phase(tiers,.43+i*.04,.56+i*.04)*(active && active.shared !== obj.name ? .58 : 1) })).sort((a,b) => Number(b.name === 'Survey') - Number(a.name === 'Survey')),
  ]
  if (active) labels.push({name:active.name,anchor:bottom.point(active),kind:'tool',opacity:phase(p,.65,.72)})
  return <figure ref={figure} className={styles.track} data-still={low} aria-label="How 15 research tools became Ipsos Flow">
    <div className={styles.stage}>
      <svg ref={artwork} className={styles.art} viewBox={viewBox} fill="none" role="group"
        aria-label="Fifteen tool tiles assemble into a grid and connect through five shared objects to one platform."
        onPointerDown={e=>{if(e.button===0){moved.current=false;drag.current={x:e.clientX,angle}}}}
        onPointerMove={e=>{if(!drag.current)return;const dx=e.clientX-drag.current.x;if(Math.abs(dx)>5){moved.current=true;e.currentTarget.setPointerCapture(e.pointerId);setAngle(drag.current.angle+dx*0.4)}}}
        onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}} onPointerLeave={()=>{if(!moved.current)drag.current=null}}>
        <use href={planes+'#tools'} transform={bottom.matrix} opacity={phase(p,.16,.37)} />
        {tools.map((tool,i)=>{
          const settle=phase(p,.015*(i%5),.34+.015*(i%5))
          const end=bottom.point(tool)
          const x=mix(scattered[i].x,end.x,settle)
          const y=mix(scattered[i].y,end.y,settle)
          const spin=mix(scattered[i].spin,45+angle,settle)
          const roll = scattered[i].roll * (1 - settle)
          const pitch = mix(scattered[i].pitch, Math.acos(slope) * 180 / Math.PI, settle)
          // Orthographic projection of a rigid square tilted around its local X axis.
          const foreshortening = Math.cos(pitch * Math.PI / 180)
          return <g key={tool.name} transform={`translate(${x} ${y}) rotate(${roll}) scale(1 ${foreshortening}) rotate(${spin})`}>
            <rect x="-32" y="-32" width="64" height="64" fill={active?.name===tool.name?'#b8ebea':'#9bbbc0'}
              fillOpacity={mix(.26+(i%4)*.12,.22,settle)} stroke="#b1d3d7" strokeWidth="1.8"/>
          </g>
        })}
        <g transform={bottom.matrix}>
          {filament('M642 616 L925 780.6',phase(p,.34,.48),'#bbf4f0',3)}
          {[0,1,2,3,4].map(i=><g key={i}>{filament(`M${698.725+i*56.57} ${649.127+i*32.87} l226.28 -131.47`,phase(p,.37+i*.017,.50+i*.017),'#a2d9de',2.5)}</g>)}
        </g>
        <use href={planes+'#objects'} transform={middle.matrix} opacity={phase(tiers,.38,.65)}/>
        {tools.map((tool,i)=>{
          const obj=objects.find(o=>o.name===tool.shared)!
          const a=bottom.point(tool), z=middle.point(obj)
          const start=.40+objects.indexOf(obj)*.04
          return <g key={tool.name} opacity={!active||active.name===tool.name?1:.20}>
            {filament(connection(a,z),phase(tiers,start+(i%3)*.01,start+.18),active?'#ffe0b8':'#a5dddd',active?4:2)}
            <circle cx={a.x} cy={a.y} r="4" fill="#d2edee" opacity={phase(p,.27,.42)}/>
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
        {gridNames > 0 && <g opacity={gridNames} data-grid-names="" pointerEvents="none" fill="white"
          stroke="#24434d" strokeWidth="4" strokeLinejoin="round" paintOrder="stroke"
          fontFamily="system-ui, sans-serif" fontWeight="550" fontSize="19" textAnchor="middle">
          {tools.map(tool => {
            const dot = bottom.point(tool)
            const words = tool.name.split(" ")
            return <text key={tool.name} x={dot.x} y={dot.y - 9 - (words.length - 1) * 19}>
              {words.map((word, i) => <tspan key={word} x={dot.x} dy={i ? 19 : 0}>{word}</tspan>)}
            </text>
          })}
        </g>}
        <DiagramLabels labels={labels} scale={scale}/>
        {p>.40 && tools.map(tool=>{const pos=bottom.point(tool);return <circle key={tool.name} cx={pos.x} cy={pos.y} r="17" fill="transparent"
          role="button" tabIndex={0} aria-label={tool.name} aria-pressed={selected===tool.name}
          onFocus={()=>hover(tool.name)} onBlur={()=>hover('')} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();trace(tool.name)}}}
          className="cursor-pointer" onPointerEnter={()=>hover(tool.name)} onPointerLeave={()=>hover('')} onClick={()=>{if(!moved.current)trace(tool.name)}}><title>{tool.name}</title></circle>})}
      </svg>
      <p className={low ? "sr-only" : styles.problem} style={{ opacity: low ? 1 : 1 - phase(p,.08,.34) }}>
        Ipsos teams moved research data by hand across 15 disconnected tools.
      </p>
      <div className={styles.rotate}>
        <button type="button" aria-label="Rotate diagram left" onClick={()=>setAngle(a=>a-15)}>↶</button>
        <button type="button" aria-label="Rotate diagram right" onClick={()=>setAngle(a=>a+15)}>↷</button>
        <button type="button" aria-label="Reset diagram view" onClick={()=>{select('');hover('');setAngle(0)}}>Reset</button>
      </div>
      <div className={styles.cue}>{!low && idle && p<.99 && <button type="button" onClick={advance}>Scroll to continue ↓</button>}</div>
      <span className="sr-only" aria-live="polite">{selected && `${selected} → ${tools.find(tool=>tool.name===selected)?.shared} → Ipsos Flow`}</span>
    </div>
  </figure>
}
