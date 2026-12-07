import { describe, expect, it } from 'vitest'
import { studioGridFillerSpan, studioGridMembers } from '@/lib/studioGrid'

const person = (name: string) => ({ name, image: `https://example.test/${encodeURIComponent(name)}.jpg` })
const names = (list: { name: string }[]) => list.map((member) => member.name)

describe('studioGridMembers', () => {
  it('never shows a person twice when Jon is already in the first nine', () => {
    const team = ['A', 'B', 'C', 'D', 'Jonathan Follett', 'E', 'F', 'Tala Habbab', 'Alexandra Coston', 'G'].map(person)
    const grid = names(studioGridMembers(team))
    expect(new Set(grid).size).toBe(grid.length)
    expect(grid).not.toContain('Tala Habbab')
    expect(grid.filter((name) => name === 'Jonathan Follett')).toHaveLength(1)
  })

  it('never shows a person twice when the input repeats someone', () => {
    const team = ['A', 'B', 'A', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'A'].map(person)
    const grid = names(studioGridMembers(team))
    expect(new Set(grid).size).toBe(grid.length)
  })

  it('adds Alexandra once when she is past the ninth place', () => {
    const team = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'Alexandra Coston'].map(person)
    const grid = names(studioGridMembers(team))
    expect(grid).toHaveLength(10)
    expect(grid.filter((name) => name === 'Alexandra Coston')).toHaveLength(1)
  })

  it('skips people without a photo', () => {
    expect(studioGridMembers([{ name: 'A', image: '' }, person('B')])).toEqual([person('B')])
  })
})

describe('studioGridFillerSpan', () => {
  it('fills the rest of the last row', () => {
    expect(studioGridFillerSpan(9)).toBe(3)
    expect(studioGridFillerSpan(10)).toBe(2)
    expect(studioGridFillerSpan(11)).toBe(1)
  })
})
