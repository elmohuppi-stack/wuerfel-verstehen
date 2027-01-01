/** Der Lösungsweg. Plätze und Beispiele werden in tests/guide.test.ts nachgerechnet. */
import type { CubeSize, Face } from '../../engine'

export interface Tool {
  moves: string
  /** Die Plätze, auf die das Werkzeug wirkt. Bei drei Plätzen wandern die Teile in dieser Reihenfolge. */
  places: string[]
  /** Seiten, mit denen man das zweite und dritte Teil holt, ohne die schon geholten zu bewegen. */
  safe: Face[][]
}

export const TOOLS = {
  corners: { moves: "[R U R', D]", places: ['UFR', 'DFR', 'DFL'], safe: [['D', 'L', 'B'], ['L', 'B']] },
  twists: { moves: "[R' D R D' R' D R D', U]", places: ['UFR', 'UBR'], safe: [['D', 'L', 'B']] },
  edges: { moves: "[U R U', M]", places: ['UB', 'DB', 'FR'], safe: [['D', 'F', 'R', 'L'], ['F', 'R', 'L']] },
  flips: { moves: "M' U M' U M' U2 M U M U M U2", places: ['UB', 'UF'], safe: [['D', 'F', 'R', 'L']] },
} satisfies Record<string, Tool>

export interface Step {
  id: string
  title: string
  /** Ein Satz: Was ist danach erreicht? */
  goal: string
  /** Wie weit der Würfel danach ist, für das kleine Würfelbild (siehe MiniCube). */
  picture: 0 | 1 | 2 | 3 | 4
  /** Kurze Handgriffe. `at` ist die Nummer im Diagramm, `faces` sind die dabei erlaubten Seiten. */
  recipe: { text: string; at?: 1 | 2 | 3; faces?: Face[] }[]
  /** Bild, wie man die betroffenen Teile findet. */
  chain?: string[]
  tip?: string
  tools: { name?: string; moves: string; places?: string[] }[]
  example?: { size: CubeSize; moves: string; caption: string; solves: boolean }
  stage: number
}

export const PLACE_NAMES: Record<string, string> = {
  UFR: 'oben vorne rechts',
  UBR: 'oben hinten rechts',
  DFR: 'unten vorne rechts',
  DFL: 'unten vorne links',
  UB: 'oben hinten',
  UF: 'oben vorne',
  DB: 'unten hinten',
  FR: 'vorne rechts',
}

export const STEPS: Step[] = [
  {
    id: 'parity',
    title: 'Gerade machen',
    goal: 'Einmal prüfen, dann geht später alles auf.',
    picture: 0,
    chain: ['Ecke A', 'Platz von A', 'Platz von B'],
    recipe: [
      { text: 'Folge einer Ecke zu ihrem Platz, bis die Kette sich schließt.' },
      { text: 'Jede Kette zählt eins weniger als ihre Länge.' },
      { text: 'Summe aller Ketten ungerade? Einmal:', faces: ['U'] },
    ],
    tools: [],
    stage: 7,
  },
  {
    id: 'corners',
    title: 'Ecken hinbringen',
    goal: 'Alle Ecken am richtigen Platz.',
    picture: 1,
    chain: ['A', 'Ziel von A', 'Ziel der nächsten'],
    recipe: [
      { text: 'Erste Ecke nach', at: 1 },
      { text: 'Zweite nach', at: 2, faces: ['D', 'L', 'B'] },
      { text: 'Dritte nach', at: 3, faces: ['L', 'B'] },
      { text: 'Werkzeug, dann deine Züge rückwärts.' },
    ],
    tip: 'Kette schon nach zwei zu? Nimm als dritte eine andere falsche.',
    tools: [{ ...TOOLS.corners }],
    example: { size: 3, moves: "[L': [R U R', D]]", caption: 'Ein Zug holen, Werkzeug, ein Zug zurück.', solves: true },
    stage: 4,
  },
  {
    id: 'twists',
    title: 'Ecken drehen',
    goal: 'Alle Ecken richtig herum.',
    picture: 2,
    recipe: [
      { text: 'Verdrehte Ecke nach', at: 1 },
      { text: 'Noch eine nach', at: 2, faces: ['D', 'L', 'B'] },
      { text: 'Werkzeug, dann zurück. Noch falsch? Nochmal.' },
    ],
    tools: [{ ...TOOLS.twists }],
    example: { size: 3, moves: "[F2: [R' D R D' R' D R D', U]]", caption: 'Zwei verdrehte Ecken.', solves: true },
    stage: 4,
  },
  {
    id: 'edges',
    title: 'Kanten hinbringen',
    goal: 'Alle Kanten am richtigen Platz.',
    picture: 3,
    chain: ['A', 'Ziel von A', 'Ziel der nächsten'],
    recipe: [
      { text: 'Erste Kante nach', at: 1 },
      { text: 'Zweite nach', at: 2, faces: ['D', 'F', 'R', 'L'] },
      { text: 'Dritte nach', at: 3, faces: ['F', 'R', 'L'] },
      { text: 'Werkzeug, dann zurück.' },
    ],
    tools: [{ ...TOOLS.edges }],
    example: { size: 3, moves: "[R: [U R U', M]]", caption: 'Drei Kanten.', solves: true },
    stage: 6,
  },
  {
    id: 'flips',
    title: 'Kanten kippen',
    goal: 'Fertig, der Würfel ist gelöst.',
    picture: 4,
    recipe: [
      { text: 'Gekippte Kante nach', at: 1 },
      { text: 'Noch eine nach', at: 2, faces: ['D', 'F', 'R', 'L'] },
      { text: 'Werkzeug, dann zurück.' },
    ],
    tip: 'M = die mittlere Schicht.',
    tools: [{ ...TOOLS.flips }],
    example: { size: 3, moves: "[F2: M' U M' U M' U2 M U M U M U2]", caption: 'Zwei gekippte Kanten.', solves: true },
    stage: 6,
  },
  {
    id: 'big',
    title: '4×4 und 5×5',
    goal: 'Dieselbe Idee, mehr Teile.',
    picture: 4,
    recipe: [
      { text: 'Ecken, beim 5×5 auch die Mittelkanten, wie oben.' },
      { text: 'Dann Flügel, zuletzt Zentren.' },
      { text: 'Flügel ungerade? Einmal 2R.' },
    ],
    tools: [
      { name: 'Flügel', moves: "[R U R', 2D]" },
      { name: 'X-Zentren', moves: '[R, [2U: 2R]]' },
      { name: 'Plus-Zentren (5×5)', moves: '[R, [2U: 3R]]' },
    ],
    example: { size: 4, moves: "[R U R', 2D]", caption: 'Drei Flügel, sonst nichts.', solves: false },
    stage: 8,
  },
]
