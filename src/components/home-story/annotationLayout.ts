/**
 * Where the key-moment labels sit when the window is short. The prototype is fitted by
 * height, so in a short wide window it is a narrow page with empty space either side, and
 * a label placed over the middle columns covers a third of it. Every label then moves into
 * the space beside the page: three columns at the left edge or three at the right.
 *
 * A label already at a side stays there. A middle label joins the side with fewer labels
 * (its own half on a tie). Two labels on one side take the top and the bottom.
 */
export type AnnotationCell = { column: number; span: number; row: number }
export type PlacedCell = AnnotationCell & { align: 'start' | 'center' | 'end' }

export const GUTTER_SPAN = 3

export function gutterCells(cells: AnnotationCell[], columns = 12): PlacedCell[] {
  const centre = (cell: AnnotationCell) => cell.column + cell.span / 2
  const mid = columns / 2 + 1
  const side: ('left' | 'right' | null)[] = cells.map(cell => cell.column + cell.span - 1 <= GUTTER_SPAN ? 'left' : cell.column > columns - GUTTER_SPAN ? 'right' : null)
  const count = (which: 'left' | 'right') => side.filter(value => value === which).length
  cells.forEach((cell, index) => {
    if (side[index]) return
    const left = count('left'), right = count('right')
    side[index] = left < right ? 'left' : right < left ? 'right' : centre(cell) <= mid ? 'left' : 'right'
  })
  return cells.map((cell, index) => {
    const same = cells.map((_, other) => other).filter(other => side[other] === side[index]).sort((a, b) => cells[a].row - cells[b].row || a - b)
    const place = same.indexOf(index)
    const column = side[index] === 'left' ? 1 : columns - GUTTER_SPAN + 1
    if (same.length === 1) return { column, span: GUTTER_SPAN, row: cell.row, align: cell.row === 1 ? 'start' : cell.row >= 9 ? 'end' : 'center' }
    // Stacked: spread evenly from the top edge to the bottom edge.
    const row = 1 + Math.round(place * 9 / (same.length - 1))
    return { column, span: GUTTER_SPAN, row, align: place === 0 ? 'start' : place === same.length - 1 ? 'end' : 'center' }
  })
}
