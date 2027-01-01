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
  goal: string
  text: string[]
  recipe: string[]
  example?: { size: CubeSize; moves: string; caption: string; solves: boolean }
  tool?: { moves: string; effect: string }
  stage: number
}

export const STEPS: Step[] = [
  {
    id: 'start',
    title: 'Überblick',
    goal: 'Verstehen, wie jeder Schritt funktioniert.',
    text: [
      'Du löst nicht Seite für Seite, sondern Teil für Teil: zuerst die Ecken, dann die Kanten. Beim 3×3 bleiben die Mittelsteine ohnehin an ihrem Platz. Beim 2×2 entfallen die Schritte mit Kanten.',
      'Dafür brauchst du nur vier Werkzeuge. Ein Werkzeug ist eine kurze Zugfolge, die wenige Teile an festen Plätzen bewegt und alles andere in Ruhe lässt.',
      'Die Teile liegen aber selten genau an diesen Plätzen. Deshalb holst du sie mit ein paar Vorbereitungszügen dorthin, benutzt das Werkzeug und machst die Vorbereitung rückwärts. Geschrieben wird das [Vorbereitung: Werkzeug].',
    ],
    recipe: [
      'Halte den Würfel immer gleich: Weiß oben, Grün vorne. Dann ist Rot rechts, Orange links, Blau hinten und Gelb unten, auch beim 2×2 ohne Mittelsteine.',
      'Ein Platz heißt nach seinen Seiten: UFR ist die Ecke oben, vorne, rechts.',
      'Der richtige Platz eines Teils ergibt sich aus seinen Farben: Die Ecke Weiß-Grün-Rot gehört nach oben, vorne, rechts.',
      'Rückwärts heißt: letzter Zug zuerst, jeder in die Gegenrichtung. Aus L U wird U\u2019 L\u2019.',
    ],
    stage: 3,
  },
  {
    id: 'parity',
    title: '1. Gerade machen',
    goal: 'Dafür sorgen, dass die Werkzeuge später ausreichen.',
    text: [
      'Die Werkzeuge bewegen immer drei Teile oder drehen zwei. Damit allein geht es nur auf, wenn die Ecken „gerade“ vertauscht sind. Das prüfst du einmal am Anfang.',
    ],
    recipe: [
      'Nimm eine Ecke und schau, wohin sie gehört. Schau dort, welche Ecke liegt und wohin diese gehört. Weiter, bis du wieder am Anfang bist: Das ist eine Kette.',
      'Eine Kette aus n Plätzen zählt n − 1. Eine Ecke am richtigen Platz zählt 0.',
      'Wiederhole das, bis alle acht Ecken in einer Kette waren, und zähle zusammen.',
      'Ist die Summe ungerade, drehe einmal U. Ist sie gerade, tust du nichts.',
    ],
    stage: 7,
  },
  {
    id: 'corners',
    title: '2. Ecken an ihren Platz',
    goal: 'Jede Ecke liegt richtig, darf aber noch verdreht sein.',
    text: ['Das Werkzeug schickt drei Ecken der Vorderseite im Kreis: von UFR nach DFR, von DFR nach DFL, von DFL nach UFR.'],
    tool: { moves: TOOLS.corners.moves, effect: 'UFR → DFR → DFL → UFR' },
    recipe: [
      'Suche eine falsch liegende Ecke A. Ihr Ziel ist Platz 2, dort liegt Ecke B. Das Ziel von B ist Platz 3. Gehört B dorthin, wo A liegt, nimm als Platz 3 eine andere falsche Ecke.',
      'Hole A mit beliebigen Zügen nach UFR.',
      'Hole die Ecke von Platz 2 nach DFR, nur mit D, L und B. So bleibt UFR liegen.',
      'Hole die Ecke von Platz 3 nach DFL, nur mit L und B.',
      'Führe das Werkzeug aus, dann die Vorbereitung rückwärts. Wiederhole, bis alle Ecken richtig liegen.',
    ],
    example: { size: 3, moves: "[L': [R U R', D]]", caption: 'Ein Zug Vorbereitung, dann das Werkzeug, dann zurück.', solves: true },
    stage: 4,
  },
  {
    id: 'twists',
    title: '3. Ecken richtig drehen',
    goal: 'Alle Ecken zeigen die richtigen Farben.',
    text: ['Das Werkzeug verdreht nur die zwei Ecken UFR und UBR, in entgegengesetzte Richtungen.'],
    tool: { moves: TOOLS.twists.moves, effect: 'UFR und UBR verdrehen sich' },
    recipe: [
      'Hole eine verdrehte Ecke A mit beliebigen Zügen nach UFR.',
      'Hole eine zweite verdrehte Ecke B nach UBR, nur mit D, L und B.',
      'Werkzeug, dann Vorbereitung rückwärts. Stimmt A noch nicht, wiederhole das Ganze einmal.',
      'Weiter mit den nächsten zwei, bis keine Ecke mehr verdreht ist.',
    ],
    example: { size: 3, moves: "[F2: [R' D R D' R' D R D', U]]", caption: 'Zwei verdrehte Ecken.', solves: true },
    stage: 4,
  },
  {
    id: 'edges',
    title: '4. Kanten an ihren Platz',
    goal: 'Jede Kante liegt richtig, darf aber noch gekippt sein.',
    text: ['Das Werkzeug schickt drei Kanten im Kreis: von UB nach DB, von DB nach FR, von FR nach UB.'],
    tool: { moves: TOOLS.edges.moves, effect: 'UB → DB → FR → UB' },
    recipe: [
      'Suche wie bei den Ecken Kante A, ihr Ziel (Platz 2) und das Ziel der Kante, die dort liegt (Platz 3).',
      'Hole A mit beliebigen Zügen nach UB.',
      'Hole die Kante von Platz 2 nach DB, nur mit D, F, R und L.',
      'Hole die Kante von Platz 3 nach FR, nur mit F, R und L.',
      'Werkzeug, dann Vorbereitung rückwärts. Wiederhole, bis alle Kanten richtig liegen.',
    ],
    example: { size: 3, moves: "[R: [U R U', M]]", caption: 'Drei Kanten.', solves: true },
    stage: 6,
  },
  {
    id: 'flips',
    title: '5. Kanten richtig drehen',
    goal: 'Der Würfel ist gelöst.',
    text: ['Das Werkzeug kippt nur die zwei Kanten UB und UF. M ist die mittlere Schicht zwischen L und R.'],
    tool: { moves: TOOLS.flips.moves, effect: 'UB und UF kippen' },
    recipe: [
      'Hole eine gekippte Kante mit beliebigen Zügen nach UB.',
      'Hole eine zweite gekippte Kante nach UF, nur mit D, F, R und L.',
      'Werkzeug, dann Vorbereitung rückwärts. Wiederhole, bis alle Kanten stimmen.',
    ],
    example: { size: 3, moves: "[F2: M' U M' U M' U2 M U M U M U2]", caption: 'Zwei gekippte Kanten.', solves: true },
    stage: 6,
  },
  {
    id: 'big',
    title: '4×4 und 5×5',
    goal: 'Dieselbe Methode mit zusätzlichen Teilen.',
    text: [
      'Ecken löst du genau wie oben. Neu sind die Flügelkanten und die beweglichen Zentren. Auch dafür gilt [Vorbereitung: Werkzeug].',
      'Flügel: [R U R\u2019, 2D]. X-Zentren: [R, [2U: 2R]]. Plus-Zentren beim 5×5: [R, [2U: 3R]]. Die Mittelkanten des 5×5 gehen wie beim 3×3.',
    ],
    recipe: [
      'Reihenfolge: gerade machen, Ecken, Mittelkanten (nur 5×5), Flügel, Zentren.',
      'Sind die Flügel ungerade, hilft eine innere Drehung wie 2R.',
      'Die genauen Plätze jedes Werkzeugs siehst du in der Werkbank, geübt wird in den Stufen 8 und 9.',
    ],
    example: { size: 4, moves: "[R U R', 2D]", caption: 'Das Flügel-Werkzeug: drei Flügel, sonst nichts.', solves: false },
    stage: 8,
  },
]
