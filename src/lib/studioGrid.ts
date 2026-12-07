export interface StudioGridMember {
  name: string
  image: string
}

export const STUDIO_GRID_COLUMNS = 3
const STUDIO_GRID_PORTRAITS = 9

/**
 * The homepage studio grid: each photographed person once, in CMS order.
 * Jonathan Follett stands in for Tala Habbab, and Alexandra Coston is always
 * included. Nobody is ever repeated to fill a cell; the placeholder tile takes
 * whatever is left of the last row (see studioGridFillerSpan).
 */
export function studioGridMembers(members: StudioGridMember[]): StudioGridMember[] {
  const seen = new Set<string>()
  const unique = members.filter((member) => {
    if (!member.image || seen.has(member.name)) return false
    seen.add(member.name)
    return true
  })
  const hasJon = unique.some((member) => member.name === 'Jonathan Follett')
  const shown = unique.filter((member) => !(hasJon && member.name === 'Tala Habbab'))
  const grid = shown.slice(0, STUDIO_GRID_PORTRAITS)
  const alexandra = shown.find((member) => member.name === 'Alexandra Coston')
  if (alexandra && !grid.includes(alexandra)) grid.push(alexandra)
  return grid
}

/** Cells the placeholder tile must span so the last row has no hole. */
export function studioGridFillerSpan(count: number): 1 | 2 | 3 {
  const used = count % STUDIO_GRID_COLUMNS
  return (STUDIO_GRID_COLUMNS - used) as 1 | 2 | 3
}
