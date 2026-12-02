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
const mix = (a: number, b: number, t: number) => a + (b - a) * t
const stops = [0, 0.32, 0.72, 1]
const diagramBounds = (el: HTMLElement) => {
  const viewport = window.innerHeight
  const start = el.getBoundingClientRect().top + window.scrollY - viewport * 0.44
  return { start, distance: el.offsetHeight - viewport * 0.25 }
}
function filament(d: string, amount: number, color: string, width: number) {
  return <path d={d} pathLength="1" strokeDasharray="1" strokeDashoffset={1 - amount}
    opacity={amount > 0 ? 1 : 0} stroke={color} strokeWidth={width} strokeLinecap="round" />
}

export function IpsosFlowDiagram({ low }: { low: boolean }) {
  const figure = useRef<HTMLElement>(null)
  const [progress, setProgress] = useState(0)
  const [idle, setIdle] = useState(false)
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
  return <figure ref={figure} className={styles.track} data-still={low} aria-label="How 15 research tools became Ipsos Flow">
    <div className={styles.stage}>
      <aside className={styles.tools} aria-label="Original tools">
        <label htmlFor="flow-tool" className={styles.heading}>15 tools</label>
        <select id="flow-tool" value={selected} onChange={e=>trace(e.target.value)} className={styles.picker}>
          <option value="">Trace a tool</option>{tools.map(tool=><option key={tool.name}>{tool.name}</option>)}
        </select>
        <div className={styles.toolList}>{tools.map(tool=><button type="button" key={tool.name}
          aria-pressed={selected===tool.name} onPointerEnter={()=>hover(tool.name)} onPointerLeave={()=>hover('')}
          onClick={()=>trace(selected===tool.name?'':tool.name)}>{tool.name}</button>)}</div>
      </aside>
      <svg className={styles.art} viewBox="433 40 984 905" fill="none" role="img"
        aria-label="Fifteen tool tiles assemble into a grid and connect through five shared objects to one platform."
        onPointerDown={e=>{if(e.button===0){moved.current=false;drag.current={x:e.clientX,angle}}}}
        onPointerMove={e=>{if(!drag.current)return;const dx=e.clientX-drag.current.x;if(Math.abs(dx)>5){moved.current=true;e.currentTarget.setPointerCapture(e.pointerId);setAngle(drag.current.angle+dx*0.4)}}}
        onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}} onPointerLeave={()=>{if(!moved.current)drag.current=null}}>
        <use href={planes+'#tools'} transform={bottom.matrix} opacity={phase(p,.16,.37)} />
        {tools.map((tool,i)=>{
          const settle=phase(p,.015*(i%5),.25+.015*(i%5))
          const end=bottom.point(tool)
          const x=mix(590+(i*213)%665,end.x,settle)
          const y=mix(240+(i*149)%470,end.y,settle)
          const spin=mix((i*47)%120-60,45+angle,settle)
          return <g key={tool.name} transform={`translate(${x} ${y}) scale(1 ${mix(1,slope,settle)}) rotate(${spin})`}>
            <rect x="-32" y="-32" width="64" height="64" fill={active?.name===tool.name?'#b8ebea':'#9bbbc0'}
              fillOpacity={mix(.26+(i%4)*.12,.22,settle)} stroke="#b1d3d7" strokeWidth="1.8"/>
          </g>
        })}
        <g transform={bottom.matrix}>
          {filament('M642 616 L925 780.6',phase(p,.25,.42),'#bbf4f0',3)}
          {[0,1,2,3,4].map(i=><g key={i}>{filament(`M${698.725+i*56.57} ${649.127+i*32.87} l226.28 -131.47`,phase(p,.30+i*.017,.45+i*.017),'#a2d9de',2.5)}</g>)}
        </g>
        <use href={planes+'#objects'} transform={middle.matrix} opacity={phase(p,.38,.65)}/>
        {tools.map((tool,i)=>{
          const obj=objects.find(o=>o.name===tool.shared)!
          const a=bottom.point(tool), z=middle.point(obj)
          const start=.40+objects.indexOf(obj)*.04
          return <g key={tool.name} opacity={!active||active.name===tool.name?1:.20}>
            {filament(connection(a,z),phase(p,start+(i%3)*.01,start+.18),active?'#ffe0b8':'#a5dddd',active?4:2)}
            <circle cx={a.x} cy={a.y} r="4" fill="#d2edee" opacity={phase(p,.27,.42)}/>
          </g>
        })}
        <use href={planes+'#platform'} transform={top.matrix} opacity={phase(p,.65,.84)}/>
        {objects.map((obj,i)=>{const a=middle.point(obj)
          return <g key={obj.name} opacity={!active||active.shared===obj.name?1:.22}>
            {filament(connection(a,target),phase(p,.64+i*.018,.86+i*.014),'#ffbb83',2.8)}
            <circle cx={a.x} cy={a.y} r="5" fill="#a4ecee" opacity={phase(p,.46+i*.04,.57+i*.04)}/>
          </g>
        })}
        <use href={planes+'#tag'} opacity={phase(p,.82,.97)}/>
        {p>.32 && tools.map(tool=>{const pos=bottom.point(tool);return <circle key={tool.name} cx={pos.x} cy={pos.y} r="17" fill="transparent"
          className="cursor-pointer" onPointerEnter={()=>hover(tool.name)} onPointerLeave={()=>hover('')} onClick={()=>{if(!moved.current)trace(tool.name)}}><title>{tool.name}</title></circle>})}
      </svg>
      <aside className={styles.features} aria-label="Platform and shared objects">
        <div className={styles.platform} style={{opacity:phase(p,.80,.95)}}>Ipsos Flow</div>
        <span className={styles.heading} style={{opacity:phase(p,.36,.49)}}>Shared objects</span>
        <ul>{objects.map((obj,i)=><li key={obj.name} style={{opacity:phase(p,.43+i*.04,.56+i*.04)*(active && active.shared !== obj.name ? .42 : 1)}}>{obj.name}</li>)}</ul>
      </aside>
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
