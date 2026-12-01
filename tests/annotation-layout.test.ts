import { describe, expect, it } from 'vitest'
import { gutterCells, GUTTER_SPAN } from '@/components/home-story/annotationLayout'
import { prototypeScenes } from '@/components/home-story/prototypeContent'

const layouts = prototypeScenes.flatMap(scene => [{ id: scene.id, cells: scene.annotationCells }, ...(scene.views ?? []).filter(view => 'annotationCells' in view).map(view => ({ id: `${scene.id}/${view.id}`, cells: (view as unknown as { annotationCells: typeof scene.annotationCells }).annotationCells }))])

describe('short windows: no key-moment label sits over the prototype', () => {
  it('there are layouts to check', () => { expect(layouts.length).toBeGreaterThanOrEqual(3) })
  for (const { id, cells } of layouts) {
    const placed = gutterCells(cells)
    it(`${id}: every label is in the left or right three columns`, () => {
      for (const cell of placed) { expect([1, 12 - GUTTER_SPAN + 1]).toContain(cell.column); expect(cell.span).toBe(GUTTER_SPAN) }
    })
    it(`${id}: two labels on one side never share rows`, () => {
      for (const column of [1, 12 - GUTTER_SPAN + 1]) {
        const rows = placed.filter(cell => cell.column === column).map(cell => cell.row).sort((a, b) => a - b)
        rows.forEach((row, index) => { if (index) expect(row - rows[index - 1]).toBeGreaterThanOrEqual(4) })
      }
    })
    it(`${id}: a label that was at a side stays on it`, () => {
      cells.forEach((cell, index) => {
        if (cell.column + cell.span - 1 <= GUTTER_SPAN) expect(placed[index].column).toBe(1)
        if (cell.column > 12 - GUTTER_SPAN) expect(placed[index].column).toBe(12 - GUTTER_SPAN + 1)
      })
    })
  }
  it('a middle label joins the emptier side', () => {
    expect(gutterCells([{ column: 1, span: 2, row: 3 }, { column: 5, span: 4, row: 1 }, { column: 1, span: 2, row: 9 }])[1].column).toBe(10)
  })
})
