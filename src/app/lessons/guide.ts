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
  /** Was ist das Ziel dieser Etappe? */
  goal: string
  /** Je ein Satz zum Würfelbild davor und danach. */
  before?: string
  after?: string
  /** Wie weit der Würfel danach ist, für das kleine Würfelbild (siehe MiniCube). */
  picture: 0 | 1 | 2 | 3 | 4
  /** Kurze Handgriffe. `at` ist die Nummer im Diagramm, `faces` sind die dabei erlaubten Seiten. */
  recipe: { text: string; at?: 1 | 2 | 3; faces?: Face[] }[]
  /** Was das Werkzeug am Würfel bewirkt. */
  effect?: string
  /** Wie man die betroffenen Teile aussucht. */
  find?: string[]
  tip?: string
  tools: { name?: string; moves: string; places?: string[] }[]
  example?: { size: CubeSize; moves: string; caption: string; solves: boolean }
  stage: number
}

export const PLACE_NAMES: Record<string, string> = {
  UFR: 'oben vorne rechts',
  UBL: 'oben hinten links',
  UBR: 'oben hinten rechts',
  DFR: 'unten vorne rechts',
  DFL: 'unten vorne links',
  UB: 'oben hinten',
  UF: 'oben vorne',
  DB: 'unten hinten',
  FR: 'vorne rechts',
}

/**
 * Beispielkette für den Vorab-Check. Plätze und Teile sind nach ihren Seiten benannt:
 * Auf dem Platz `place` liegt die Ecke, die nach `holds` gehört.
 */
export const CHAIN_EXAMPLE: { place: string; holds: string }[] = [
  { place: 'UFR', holds: 'UBL' },
  { place: 'UBL', holds: 'DFR' },
  { place: 'DFR', holds: 'UFR' },
]

export const STEPS: Step[] = [
  {
    id: 'parity',
    title: 'Vorab-Check',
    goal: 'Prüfen, ob am Ende alles aufgehen kann. Sonst bleiben zwei Teile vertauscht.',
    picture: 0,
    before: 'Verwürfelt.',
    after: 'Sieht noch genauso wild aus, geht aber sicher auf.',
    recipe: [
      { text: 'Nimm irgendein Eckteil. Seine drei Farben sagen, in welche Würfelecke es gehört.' },
      { text: 'Geh zu dieser Würfelecke. Dort sitzt gerade ein anderes Teil. Wohin gehört das? Geh dorthin.' },
      { text: 'Weiter so, bis du wieder bei der Würfelecke ankommst, mit der du begonnen hast. Diese Runde heißt Kette.' },
      { text: 'Jede Kette zählt eins weniger als ihre Länge: 3 Ecken zählen 2, 2 Ecken zählen 1. Ein Teil, das schon richtig sitzt, zählt 0.' },
      { text: 'Beginne neue Ketten mit Ecken, die noch nicht dran waren, bis alle 8 dran waren. Dann zähl zusammen.' },
      { text: 'Summe gerade: nichts tun. Summe ungerade: einmal oben drehen.', faces: ['U'] },
    ],
    tools: [],
    stage: 7,
  },
  {
    id: 'corners',
    title: 'Ecken an ihren Platz',
    goal: 'Jede Ecke dorthin bringen, wohin ihre drei Farben gehören. Verdreht darf sie noch sein.',
    picture: 1,
    effect: 'Es schiebt die drei Ecken auf den Plätzen 1, 2 und 3 im Kreis: 1 → 2 → 3 → 1. Alles andere am Würfel bleibt genau so.',
    before: 'Verwürfelt.',
    after: 'Alle Ecken am Platz, manche noch verdreht.',
    find: [
      'Ecke 1: irgendeine, die am falschen Platz liegt.',
      'Ecke 2: die, die dort liegt, wo Ecke 1 hingehört.',
      'Ecke 3: die, die dort liegt, wo Ecke 2 hingehört.',
    ],
    recipe: [
      { text: 'Ecke 1 nach', at: 1 },
      { text: 'Ecke 2 nach', at: 2, faces: ['D', 'L', 'B'] },
      { text: 'Ecke 3 nach', at: 3, faces: ['L', 'B'] },
      { text: 'Werkzeug drehen, dann deine Züge rückwärts. Wiederholen, bis alle Ecken am Platz sind.' },
    ],
    tip: 'Gehört Ecke 2 auf den Platz von Ecke 1? Dann nimm als Ecke 3 eine andere falsche.',
    tools: [{ ...TOOLS.corners }],
    example: { size: 3, moves: "[L': [R U R', D]]", caption: 'Ecke 1 und 2 liegen schon richtig. Ecke 3 sitzt unten hinten links: L\' holt sie auf Platz 3, am Ende bringt L alles zurück.', solves: true },
    stage: 4,
  },
  {
    id: 'twists',
    title: 'Ecken richtig herum',
    goal: 'Verdrehte Ecken auf der Stelle drehen, bis ihre Farben zu den Seiten passen.',
    picture: 2,
    effect: 'Es verdreht die zwei Ecken auf den Plätzen 1 und 2, ohne sie zu verschieben. Alles andere am Würfel bleibt genau so.',
    before: 'Ecken am Platz, manche verdreht.',
    after: 'Alle Ecken fertig.',
    recipe: [
      { text: 'Eine verdrehte Ecke nach', at: 1 },
      { text: 'Noch eine verdrehte nach', at: 2, faces: ['D', 'L', 'B'] },
      { text: 'Werkzeug drehen, dann zurück. Erste Ecke noch verdreht? Das Ganze nochmal.' },
    ],
    tools: [{ ...TOOLS.twists }],
    example: { size: 3, moves: "[F2: [R' D R D' R' D R D', U]]", caption: 'Ecke 2 liegt schon auf Platz 2. Die andere verdrehte sitzt unten vorne links: F2 holt sie auf Platz 1, am Ende bringt F2 alles zurück.', solves: true },
    stage: 4,
  },
  {
    id: 'edges',
    title: 'Kanten an ihren Platz',
    goal: 'Jede Kante dorthin bringen, wohin ihre zwei Farben gehören. Falsch herum darf sie noch sein.',
    picture: 3,
    effect: 'Es schiebt die drei Kanten auf den Plätzen 1, 2 und 3 im Kreis: 1 → 2 → 3 → 1. Alles andere am Würfel bleibt genau so.',
    before: 'Ecken fertig.',
    after: 'Alle Kanten am Platz, manche noch falsch herum.',
    find: [
      'Kante 1: irgendeine, die am falschen Platz liegt.',
      'Kante 2: die, die dort liegt, wo Kante 1 hingehört.',
      'Kante 3: die, die dort liegt, wo Kante 2 hingehört.',
    ],
    recipe: [
      { text: 'Kante 1 nach', at: 1 },
      { text: 'Kante 2 nach', at: 2, faces: ['D', 'F', 'R', 'L'] },
      { text: 'Kante 3 nach', at: 3, faces: ['F', 'R', 'L'] },
      { text: 'Werkzeug drehen, dann zurück. Wiederholen, bis alle Kanten am Platz sind.' },
    ],
    tip: 'Gehört Kante 2 auf den Platz von Kante 1? Dann nimm als Kante 3 eine andere falsche.',
    tools: [{ ...TOOLS.edges }],
    example: { size: 3, moves: "[R: [U R U', M]]", caption: 'Kante 1 und 2 liegen schon richtig. Kante 3 sitzt unten rechts: R holt sie auf Platz 3, am Ende bringt R\' alles zurück.', solves: true },
    stage: 6,
  },
  {
    id: 'flips',
    title: 'Kanten richtig herum',
    goal: 'Falsch herum liegende Kanten umdrehen. Dann ist der Würfel gelöst.',
    picture: 4,
    effect: 'Es dreht die zwei Kanten auf den Plätzen 1 und 2 um, ohne sie zu verschieben. Alles andere am Würfel bleibt genau so.',
    before: 'Kanten am Platz, manche falsch herum.',
    after: 'Gelöst.',
    recipe: [
      { text: 'Eine falsch liegende Kante nach', at: 1 },
      { text: 'Noch eine nach', at: 2, faces: ['D', 'F', 'R', 'L'] },
      { text: 'Werkzeug drehen, dann zurück.' },
    ],
    tip: 'M = die mittlere Schicht.',
    tools: [{ ...TOOLS.flips }],
    example: { size: 3, moves: "[F2: M' U M' U M' U2 M U M U M U2]", caption: 'Eine Kante liegt schon auf Platz 1. Die andere sitzt unten vorne: F2 holt sie auf Platz 2, am Ende bringt F2 alles zurück.', solves: true },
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
