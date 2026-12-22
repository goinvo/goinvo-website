import type { CSSProperties } from 'react'

/* Shared by the Subplot page (hero row, How it works) and its Vision card. Styles live in subplot.css,
   scoped to [data-subplot]. */
export const IMG = '/images/vision/subplot'

/*
 * The turning heart: 18 frames exported at 2x from the Figma frame "360_animation_inverted", one for
 * every 20 degrees from 70 down to -270, each drawn in a different style. w is the image's width in
 * 2x pixels; the two slices frames are larger than their 426 x 628 frame (the box spills over), so l
 * and t say where the frame sits inside the image. The frames' black is converted to transparency.
 * fill is the frame's "Fill" layer (x, y, width, height in the 213 x 314 frame), exported as SVG
 * (turn/fill-NN.svg) in the page's black: under the spinning heart it hides the wordmark behind it.
 */
export const TURN: { angle: number; style: string; w: number; l?: number; t?: number; fill?: [number, number, number, number] }[] = [
  { angle: 70, style: 'dots', w: 426, fill: [15, 11, 185, 294] },
  { angle: 50, style: 'slices', w: 514, l: 45, t: 31 },
  { angle: 30, style: 'heat', w: 426 },
  { angle: 10, style: 'relief', w: 426, fill: [31.14, 4.93, 148, 293] },
  { angle: -10, style: 'binary', w: 426, fill: [33, 12, 146, 290] },
  { angle: -30, style: 'window', w: 426 },
  { angle: -50, style: 'anchors', w: 426 },
  { angle: -70, style: 'contours', w: 426, fill: [16.08, 12, 182, 291] },
  { angle: -90, style: 'characters', w: 426, fill: [11.08, 11, 189, 291] },
  { angle: -110, style: 'dots', w: 426, fill: [17.08, 12, 181, 288] },
  { angle: -130, style: 'slices', w: 514, l: 44, t: 42 },
  { angle: -150, style: 'heat', w: 426, fill: [26.08, 12, 159, 290] },
  { angle: -170, style: 'relief', w: 426 },
  { angle: -190, style: 'binary', w: 426, fill: [33, 12, 146, 290] },
  { angle: -210, style: 'window', w: 426 },
  { angle: -230, style: 'anchors', w: 418, l: -4 },
  { angle: -250, style: 'contours', w: 426, fill: [16.11, 12, 182, 291] },
  { angle: -270, style: 'characters', w: 427, fill: [11, 11, 191, 291] },
]
export const CENTRE = 8
/** The turning heart's pace: a new angle every 1.2s (21.6s for a full turn), fading in over 0.6s. */
const SPIN_STEP = 1.2
const SPIN_FADE = 0.6
/** Steps from frame i to the next frame that has a Fill (its fill stays on until that one takes over). */
const stepsToNextFill = (i: number) => {
  for (let g = 1; g <= 18; g++) if (TURN[(i + g) % 18].fill) return g
  return 18
}
const turnSrc = (i: number) => `${IMG}/turn/${String(i).padStart(2, '0')}.webp`

export function TurnFrame({ i, slot, style }: { i: number; slot?: number; style?: CSSProperties }) {
  const f = TURN[i]
  const vars = { '--w': f.w, '--l': f.l ?? 0, '--t': f.t ?? 0, ...(slot !== undefined ? { '--k': slot } : {}), ...style } as CSSProperties
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={turnSrc(i)} alt="" className="sp-turn-frame" style={vars} loading="eager" decoding="async" />
}

/** A frame's Fill silhouette, in the page's black, placed from the 213 x 314 Figma frame (slot: row place). */
export function TurnFill({ i, slot }: { i: number; slot?: number }) {
  const fill = TURN[i].fill
  if (!fill) return null
  const vars = { '--fx': fill[0], '--fy': fill[1], '--fw': fill[2], ...(slot !== undefined ? { '--k': slot } : {}) } as CSSProperties
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`${IMG}/turn/fill-${String(i).padStart(2, '0')}.svg`} alt="" className="sp-turn-fill" style={vars} loading="eager" decoding="async" />
}

/** One step of the spinning heart: its Fill silhouette (if it has one) under the drawing. */
function SpinCell({ i, delay }: { i: number; delay: number }) {
  return (
    <span
      className="sp-turn-cell"
      style={{ '--d': `${delay.toFixed(2)}s`, '--fa': `sp-fill-${stepsToNextFill(i)}` } as CSSProperties}
    >
      <TurnFill i={i} />
      <TurnFrame i={i} />
    </span>
  )
}

/** The heart turning through a full circle, redrawn in a different style at every step. */
export function TurningHeart({ className = '' }: { className?: string }) {
  return (
    <div
      role="img"
      aria-label="An anatomical heart turning through a full circle, redrawn in a different style at every step"
      className={`sp-spin relative ${className}`}
    >
      {TURN.map((f, i) => (
        <SpinCell key={f.angle} i={i} delay={((i - CENTRE + 18) % 18) * SPIN_STEP - SPIN_FADE - 18 * SPIN_STEP} />
      ))}
    </div>
  )
}
