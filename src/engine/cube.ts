/**
 * Würfelzustand. Jeder Sticker behält seine Identität, auch wenn er dieselbe
 * Farbe hat wie andere. So lässt sich jedes Teil verfolgen.
 */
import {
  FACES,
  FACE_AXIS,
  faceOfNormal,
  geometry,
  normalOf,
  rotateQuarter,
  slotKey,
  type CubeSize,
  type Face,
} from './geometry'
import { parseMoves, type Move } from './notation'

export interface Cube {
  readonly size: CubeSize
  /** stickers[Platz] = ursprünglicher Platz des Stickers, der dort liegt. */
  readonly stickers: readonly number[]
}

const permutations = new Map<string, readonly number[]>()

/** target[Platz] = Platz, an den der Sticker durch den Zug wandert. */
function permutationOf(size: CubeSize, move: Move): readonly number[] {
  const key = `${size}:${move.face}:${move.from}:${move.to}:${move.turns}`
  const cached = permutations.get(key)
  if (cached) return cached

  const { slots } = geometry(size)
  const index = new Map(slots.map((s, i) => [slotKey(s.position, s.face), i]))
  const { axis, sign } = FACE_AXIS[move.face]

  const target = slots.map((slot, i) => {
    // Schicht 1 liegt bei sign*(n-1), jede weitere zwei Einheiten näher zur Mitte.
    const layer = (size - 1 - sign * slot.position[axis]) / 2 + 1
    if (layer < move.from || layer > move.to) return i
    let position = slot.position
    let normal = normalOf(slot.face)
    for (let q = 0; q < move.turns; q++) {
      position = rotateQuarter(position, axis, sign)
      normal = rotateQuarter(normal, axis, sign)
    }
    const key = slotKey(position, faceOfNormal(normal))
    return index.get(key)!
  })

  permutations.set(key, target)
  return target
}

export function solvedCube(size: CubeSize): Cube {
  return { size, stickers: geometry(size).slots.map((_, i) => i) }
}

export function applyMove(cube: Cube, move: Move): Cube {
  const target = permutationOf(cube.size, move)
  const stickers = new Array<number>(cube.stickers.length)
  for (let i = 0; i < cube.stickers.length; i++) stickers[target[i]!] = cube.stickers[i]!
  return { size: cube.size, stickers }
}

/** Wendet Züge an, als Liste oder in Notation wie "[R U R', D]". */
export function apply(cube: Cube, moves: string | readonly Move[]): Cube {
  const list = typeof moves === 'string' ? parseMoves(cube.size, moves) : moves
  return list.reduce(applyMove, cube)
}

/** Farbe eines Platzes, benannt nach der Seite, auf der sie im gelösten Würfel liegt. */
export function colorAt(cube: Cube, slot: number): Face {
  return geometry(cube.size).slots[cube.stickers[slot]!]!.face
}

/** Alle Seiten als Raster [Zeile][Spalte], wie im aufgeklappten Würfelnetz. */
export function facelets(cube: Cube): Record<Face, Face[][]> {
  const { grid } = geometry(cube.size)
  const result = {} as Record<Face, Face[][]>
  for (const face of FACES) {
    result[face] = grid[face].map((row) => row.map((slot) => colorAt(cube, slot)))
  }
  return result
}

/** Gelöst heißt: jede Seite einfarbig, egal wie der Würfel gehalten wird. */
export function isSolved(cube: Cube): boolean {
  const { grid } = geometry(cube.size)
  return FACES.every((face) => {
    const colors = grid[face].flat().map((slot) => colorAt(cube, slot))
    return colors.every((c) => c === colors[0])
  })
}
