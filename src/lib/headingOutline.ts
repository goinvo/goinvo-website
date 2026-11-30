/**
 * Heading levels as a screen reader should announce them. Articles come from the CMS with
 * the level chosen for its look (an h4 straight under an h2, an h3 straight under the h1),
 * and a skipped level reads as a missing section to someone moving through a page by its
 * headings. Each heading keeps its tag and its style; where it skips, it gets the level
 * one below its parent.
 *
 * A heading's parent is the nearest earlier heading with a shallower tag. Siblings that
 * share a tag always share a level, so correcting one never nests the next under it.
 */
export function outlineLevels(tags: number[]): number[] {
  const stack: { tag: number; level: number }[] = []
  return tags.map(tag => {
    while (stack.length && stack[stack.length - 1].tag >= tag) stack.pop()
    const parent = stack[stack.length - 1]
    // With no parent, a page's first heading stands as written (a page may open on an h2).
    const level = parent ? parent.level + 1 : tag
    stack.push({ tag, level })
    return level
  })
}
