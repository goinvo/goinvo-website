import { describe, expect, it } from 'vitest'
import { outlineLevels } from '@/lib/headingOutline'

describe('heading outline: no announced level skips', () => {
  it('leaves a well-formed outline alone', () => {
    expect(outlineLevels([1, 2, 3, 3, 2, 3, 4, 2])).toEqual([1, 2, 3, 3, 2, 3, 4, 2])
  })
  it('a case study: h3 summary under the h1, h4 under each h2', () => {
    expect(outlineLevels([1, 3, 3, 3, 2, 4, 4, 2, 4, 2])).toEqual([1, 2, 2, 2, 2, 3, 3, 2, 3, 2])
  })
  it('siblings with one tag share one level (correcting the first never nests the second)', () => {
    const levels = outlineLevels([1, 4, 4, 4])
    expect(new Set(levels.slice(1)).size).toBe(1)
    expect(levels).toEqual([1, 2, 2, 2])
  })
  it('a deeper tag under a corrected heading sits one below it', () => {
    expect(outlineLevels([1, 3, 5, 6])).toEqual([1, 2, 3, 4])
  })
  it('a page that opens on an h2 keeps it', () => {
    expect(outlineLevels([2, 4, 2])).toEqual([2, 3, 2])
  })
  it('never skips, whatever the input', () => {
    let seed = 7
    const next = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648
    for (let run = 0; run < 300; run++) {
      const tags = [1, ...Array.from({ length: 12 }, () => 1 + Math.floor(next() * 6))]
      const levels = outlineLevels(tags)
      levels.forEach((level, index) => { if (index) expect(level).toBeLessThanOrEqual(levels[index - 1] + 1) })
    }
  })
})
