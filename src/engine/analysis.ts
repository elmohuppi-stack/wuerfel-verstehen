/** Fragen an einen Zustand: Was hat sich geändert, wohin ist ein Teil gewandert? */
import { apply, colorAt, type Cube, solvedCube } from './cube'
import { geometry, type CubeSize, type Piece, type PieceKind } from './geometry'
import { parseMoves, NotationError, type Move } from './notation'

/** Teile, deren Platz jetzt anders belegt ist als im Vergleichszustand. */
export function changedPieces(cube: Cube, before: Cube = solvedCube(cube.size)): Piece[] {
  return geometry(cube.size).pieces.filter((piece) =>
    piece.slots.some((slot) => cube.stickers[slot] !== before.stickers[slot]),
  )
}

export function countByKind(pieces: readonly Piece[]): Partial<Record<PieceKind, number>> {
  const count: Partial<Record<PieceKind, number>> = {}
  for (const piece of pieces) count[piece.kind] = (count[piece.kind] ?? 0) + 1
  return count
}

/** Der Platz (als Teil), an dem das Teil mit der Heimat `pieceId` jetzt liegt. */
export function locatePiece(cube: Cube, pieceId: number): Piece {
  const { pieces, pieceOfSlot } = geometry(cube.size)
  const homeSlot = pieces[pieceId]!.slots[0]!
  return pieces[pieceOfSlot[cube.stickers.indexOf(homeSlot)]!]!
}

/**
 * Die Überschneidung für den Kommutator: Welche Plätze in der Schicht des
 * Einzelzugs `layerMove` belegt die Folge `sequence` neu?
 * Ist es genau einer, tauscht [sequence, layerMove] drei Teile im Kreis.
 */
export function changedInLayer(
  size: CubeSize,
  sequence: string | readonly Move[],
  layerMove: string,
): Piece[] {
  const move = parseMoves(size, layerMove)
  if (move.length !== 1) throw new NotationError(`"${layerMove}" ist kein einzelner Zug`)
  const inLayer = new Set(changedPieces(apply(solvedCube(size), move)).map((p) => p.id))
  // Das Drehzentrum einer Seite zählt nicht mit: Der Zug lässt es am Platz,
  // deshalb kann es den Kommutator nicht stören.
  return changedPieces(apply(solvedCube(size), sequence)).filter((p) => inLayer.has(p.id))
}

const PARITY_KINDS = ['corner', 'midge', 'wing'] as const
export type ParityKind = (typeof PARITY_KINDS)[number]

/**
 * Ob für eine Teileart eine ungerade Anzahl von Vertauschungen nötig ist.
 * Zentren fehlen, weil gleichfarbige Zentren austauschbar sind.
 */
export function oddParity(cube: Cube): Partial<Record<ParityKind, boolean>> {
  const { pieces, pieceOfSlot } = geometry(cube.size)
  const result: Partial<Record<ParityKind, boolean>> = {}

  for (const kind of PARITY_KINDS) {
    const ofKind = pieces.filter((p) => p.kind === kind)
    if (ofKind.length === 0) continue
    const seen = new Set<number>()
    let swaps = 0
    for (const start of ofKind) {
      if (seen.has(start.id)) continue
      let id = start.id
      let length = 0
      while (!seen.has(id)) {
        seen.add(id)
        length++
        id = pieceOfSlot[cube.stickers[pieces[id]!.slots[0]!]!]!
      }
      swaps += length - 1
    }
    result[kind] = swaps % 2 === 1
  }
  return result
}

/**
 * Teile, die sichtbar falsch liegen. Gleichfarbige Zentren sind austauschbar,
 * deshalb zählt hier die Farbe und nicht die Identität.
 */
export function misplacedPieces(cube: Cube): Piece[] {
  const { pieces, slots } = geometry(cube.size)
  return pieces.filter((piece) =>
    piece.slots.some((slot) => colorAt(cube, slot) !== slots[slot]!.face),
  )
}
