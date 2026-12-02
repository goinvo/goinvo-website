'use client'

import { useEffect, useRef, useState } from 'react'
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

export function IpsosFlowDiagram({ low }: { low: boolean }) {
  const [angle, setAngle] = useState(0)
  const [selected, select] = useState('')
  const [entered, setEntered] = useState(false)
  const figure = useRef<HTMLElement>(null)
  const drag = useRef<{ x: number; angle: number } | null>(null)
  const moved = useRef(false)
  useEffect(() => {
    if (!figure.current) return
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setEntered(true); observer.disconnect() }
    }, { threshold: 0.15 })
    observer.observe(figure.current)
    return () => observer.disconnect()
  }, [])
  const bottom = projection(angle, heights.tools)
  const middle = projection(angle, heights.objects)
  const platform = projection(angle, heights.platform)
  const target = { x: centerX, y: heights.platform }
  const active = tools.find(tool => tool.name === selected)
  const rotateButton = 'min-h-11 min-w-11 rounded-full border border-black/30 text-xl hover:bg-white focus-visible:outline-2'
  return <figure ref={figure} aria-label="Explore the Ipsos Flow diagram" className="m-0 bg-[#f6f6f6] text-[#303334]">
    <div className="grid items-center gap-3 px-5 py-6 md:grid-cols-[minmax(200px,1fr)_2.2fr] md:gap-8 md:px-12">
      <div className="md:pl-2">
        <label htmlFor="flow-tool" className="block text-lg font-semibold">Trace a tool into Flow</label>
        <select id="flow-tool" value={selected} onChange={e=>select(e.target.value)} className="mt-3 min-h-11 w-full rounded border border-black/35 bg-white px-3">
          <option value="">All 15 tools</option>
          {tools.map(tool=><option key={tool.name}>{tool.name}</option>)}
        </select>
        <p aria-live="polite" className="my-4 min-h-12 text-sm">{active ? `${active.name} → ${active.shared} → Ipsos Flow` : '15 tools feed five shared objects in one research platform.'}</p>
        <div className="flex items-center gap-2">
          <button type="button" className={rotateButton} aria-label="Rotate diagram left" onClick={()=>setAngle(a=>a-15)}>↶</button>
          <button type="button" className={rotateButton} aria-label="Rotate diagram right" onClick={()=>setAngle(a=>a+15)}>↷</button>
          <button type="button" className="min-h-11 px-2 text-sm underline" onClick={()=>{setAngle(0);select('')}}>Reset view</button>
        </div>
      </div>
      <svg viewBox="438 48 974 900" fill="none" aria-label="Isometric diagram of tools, shared objects, and the Flow platform"
        className="block w-full cursor-grab select-none active:cursor-grabbing" style={{touchAction:'pan-y'}}
        onPointerDown={e=>{if(e.button!==0)return;drag.current={x:e.clientX,angle};moved.current=false}}
        onPointerMove={e=>{if(!drag.current)return;const dx=e.clientX-drag.current.x;if(Math.abs(dx)>4){moved.current=true;e.currentTarget.setPointerCapture(e.pointerId)}if(moved.current)setAngle(drag.current.angle+dx*0.5)}}
        onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}} onPointerLeave={()=>{if(!moved.current)drag.current=null}}>
        <use href={planes+'#tools'} transform={bottom.matrix}/>
        {tools.map(tool=>{
          const end=objects.find(obj=>obj.name===tool.shared)!
          const p=bottom.point(tool)
          const lit=tool.name===selected
          return <g key={tool.name} opacity={active && !lit ? 0.2 : 1}>
            <path d={connection(p,middle.point(end))} stroke={lit?'#00677a':'#64949a'} strokeWidth={lit?4:1.8} pathLength="1"
              className={entered && !low ? 'motion-safe:animate-[flow-draw_750ms_ease-out_both]' : undefined}/>
            <circle {...{cx:p.x,cy:p.y}} r={lit?7:3.5} fill="#444441"/>
          </g>
        })}
        <use href={planes+'#objects'} transform={middle.matrix}/>
        {objects.map(obj=>{const p=middle.point(obj);const lit=active?.shared===obj.name
          return <g key={obj.name} opacity={active && !lit ? 0.2 : 1}>
            <path d={connection(p,target)} stroke={lit?'#b64e12':'#779495'} strokeWidth={lit?4:2.2} pathLength="1"
              className={entered && !low ? 'motion-safe:animate-[flow-draw_550ms_ease-out_400ms_both]' : undefined}/>
            <circle cx={p.x} cy={p.y} r={lit?7:4} fill="#007385"/>
          </g>
        })}
        <use href={planes+'#platform'} transform={platform.matrix}/>
        <use href={planes+'#tag'}/>
        {tools.map(tool=>{const p=bottom.point(tool);return <circle key={tool.name} cx={p.x} cy={p.y} r="13" fill="transparent" className="cursor-pointer"
          onClick={()=>{if(!moved.current)select(tool.name)}}><title>{tool.name}</title></circle>})}
      </svg>
    </div>
    <style>{'@keyframes flow-draw { from { stroke-dasharray: 1; stroke-dashoffset: 1 } to { stroke-dasharray: 1; stroke-dashoffset: 0 } }'}</style>
  </figure>
}
