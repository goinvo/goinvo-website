import type { PrototypeId } from './WorkPrototype'

/** Shown above every exploded prototype: why we work at this level of detail. */
export const detailInsight = { eyebrow: 'Why the details matter', statement: 'People trust a system one detail at a time. Get the small decisions right and they stop working around it.' }

/** What a prototype shows and how its parts are annotated: three solutions, each
 * pointing at a target (in the prototype's own pixels; dx/dy is how far that part
 * moves when the layers open) from a label placed on a 12 × 12 grid. */
type Annotated = { problems: string[]; solutions: string[]; emphasis: string[]; reasoning: string[]; targets: { x: number; y: number; dx: number; dy: number }[]; annotationCells: { column: number; span: number; row: number }[] }

/** A second way to look at a prototype, picked under its challenge on the homepage.
 * The first view is always the scene's own full screen. */
export type PrototypeView = { id: PrototypeId; label: string } & Partial<Annotated>

export type PrototypeScene = { id: PrototypeId; title: string; client: string; challenge: string; situation: string; task: string; audience: string; href: string; views?: PrototypeView[] } & Annotated

/** The scene as seen through one of its views: the view's prototype and annotations,
 * the scene's words for everything else. `sceneId` stays the scene's, for the case
 * study it opens and the header it grows into. */
export function sceneView(scene: PrototypeScene, viewId?: string | null) {
  const view = scene.views?.find(item => item.id === viewId) ?? scene.views?.[0]
  return { ...scene, ...(view ?? {}), id: view?.id ?? scene.id, sceneId: scene.id, viewId: view?.id ?? scene.id }
}

export const prototypeScenes: PrototypeScene[] = [
  {
    id: 'clinical', title: 'Clinical Evidence Engine', client: 'Clinical decision support',
    challenge: 'Trust in AI', audience: 'Clinical intelligence',
    situation: 'We designed the rules for the rules.',
    task: 'We designed a clinical workflow that shows an AI recommendation with its sources and the reasons to trust or question it.',
    href: '/work/clinical-evidence-engine',
    problems: ['Evidence scattered across sources.', 'An answer without its reasoning.', 'Confidence that is hard to judge.'],
    solutions: ['Evidence architecture', 'Patient context', 'Anatomy of confidence'],
    emphasis: ['Evidence', 'Patient', 'confidence'],
    reasoning: ['Every recommendation traceable to its source.', 'Clinical evidence applied to the individual.', 'Show the relevance, authority, content, and recency.'],
    targets: [{ x: 480, y: 540, dx: -170, dy: 70 }, { x: 480, y: 260, dx: 60, dy: 0 }, { x: 1118, y: 330, dx: 100, dy: 30 }],
    annotationCells: [{ column: 1, span: 2, row: 3 }, { column: 5, span: 4, row: 1 }, { column: 10, span: 3, row: 1 }],
  },
  {
    id: 'prior', title: 'Prior Authorization', client: 'Cancer treatment review',
    challenge: 'Fragmented workflows', audience: 'Care & Operations',
    situation: 'Reconstruct the patient story.',
    task: 'We redesigned cancer treatment review so the patient’s context, history and the reviewer’s notes sit on one screen.',
    href: '/work/prior-auth',
    problems: ['Patient context scattered across records.', 'A history rebuilt by hand.', 'Notes that interrupt the review.'],
    solutions: ['Persistent patient context', 'Clinical chronology', 'Integrated review'],
    emphasis: ['patient', 'chronology', 'Integrated'],
    reasoning: ['The patient is always in view.', 'Treatments, decisions, documents, and events on one timeline.', 'Read, assess, and document in one workspace.'],
    targets: [{ x: 650, y: 23, dx: 0, dy: -100 }, { x: 333, y: 460, dx: -100, dy: 45 }, { x: 918, y: 776, dx: 80, dy: 95 }],
    annotationCells: [{ column: 1, span: 2, row: 1 }, { column: 1, span: 2, row: 9 }, { column: 11, span: 2, row: 9 }],
  },
  {
    id: 'facto', title: 'Ipsos Facto', client: 'Research intelligence',
    challenge: 'Research at scale', audience: 'Research & insights teams',
    situation: 'AI with a paper trail.',
    task: 'We turned a generic AI chat into a research workflow with guided questions, citations and stated source limits.',
    href: '/work/ipsos-facto',
    problems: ['Prompting your way to an answer.', 'Citations detached from the insight.', 'Source limitations hidden from view.'],
    solutions: ['Research-specific queries', 'Evidence boundaries', 'Source-level traceability'],
    emphasis: ['queries', 'boundaries', 'traceability'],
    reasoning: ['Designed around the work of a researcher.', 'Expose contradictions, limitations, and gaps in the source material.', 'Document. Page. Slide. Timestamp.'],
    targets: [{ x: 580, y: 1193, dx: -80, dy: 100 }, { x: 1500, y: 323, dx: 120, dy: -20 }, { x: 1500, y: 743, dx: 120, dy: -20 }],
    annotationCells: [{ column: 1, span: 2, row: 9 }, { column: 6, span: 4, row: 1 }, { column: 6, span: 4, row: 9 }],

  },
]
