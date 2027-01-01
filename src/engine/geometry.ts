/**
 * Sticker-Geometrie eines N×N-Würfels.
 *
 * Koordinaten: x nach rechts, y nach oben, z nach vorne. Auf jeder Achse liegen
 * die Schichten bei -(n-1), -(n-3), …, n-1.
 */

export const FACES = ['U', 'R', 'F', 'D', 'L', 'B'] as const
export type Face = (typeof FACES)[number]

export type CubeSize = 2 | 3 | 4 | 5

export type Vec = readonly [number, number, number]
export type Axis = 0 | 1 | 2
export type Sign = 1 | -1

export const FACE_AXIS: Record<Face, { axis: Axis; sign: Sign }> = {
  R: { axis: 0, sign: 1 },
  L: { axis: 0, sign: -1 },
  U: { axis: 1, sign: 1 },
  D: { axis: 1, sign: -1 },
  F: { axis: 2, sign: 1 },
  B: { axis: 2, sign: -1 },
}

export interface Slot {
  /** Position des Teils, zu dem der Sticker gehört. */
  readonly position: Vec
  /** Richtung, in die der Sticker zeigt. */
  readonly face: Face
}

export type PieceKind = 'corner' | 'midge' | 'wing' | 'fixedCenter' | 'xCenter' | 'plusCenter'

export interface Piece {
  readonly id: number
  readonly kind: PieceKind
  readonly position: Vec
  /** Indizes der Sticker-Plätze dieses Teils. */
  readonly slots: readonly number[]
}

export interface Geometry {
  readonly size: CubeSize
  readonly slots: readonly Slot[]
  readonly pieces: readonly Piece[]
  /** Teil-Id je Sticker-Platz. */
  readonly pieceOfSlot: readonly number[]
  /** Pro Seite die Sticker-Plätze als Raster [Zeile][Spalte], von außen gesehen. */
  readonly grid: Readonly<Record<Face, readonly (readonly number[])[]>>
}

/** Vierteldrehung im Uhrzeigersinn, von der Seite (axis, sign) aus gesehen. */
export function rotateQuarter(v: Vec, axis: Axis, sign: Sign): Vec {
  const i = (axis + 1) % 3
  const j = (axis + 2) % 3
  const w: [number, number, number] = [v[0], v[1], v[2]]
  w[i] = sign * v[j]!
  w[j] = -sign * v[i]!
  return w
}

export function normalOf(face: Face): Vec {
  const { axis, sign } = FACE_AXIS[face]
  const v: [number, number, number] = [0, 0, 0]
  v[axis] = sign
  return v
}

export function faceOfNormal(normal: Vec): Face {
  const face = FACES.find((f) => normalOf(f).every((x, i) => x === normal[i]))
  if (!face) throw new Error(`Keine Seite mit Richtung ${normal.join(',')}`)
  return face
}

export function slotKey(position: Vec, face: Face): string {
  return `${position.join(',')}|${face}`
}

function pieceKind(n: number, position: Vec): PieceKind {
  const onSurface = position.filter((x) => Math.abs(x) === n - 1).length
  const inMiddle = position.filter((x) => x === 0).length
  if (onSurface === 3) return 'corner'
  if (onSurface === 2) return inMiddle > 0 ? 'midge' : 'wing'
  if (inMiddle === 2) return 'fixedCenter'
  if (inMiddle === 1) return 'plusCenter'
  return 'xCenter'
}

/** Platzierung der Rasterfelder: Zeile 0 oben, Spalte 0 links, wie im Würfelnetz. */
function gridPosition(n: number, face: Face, row: number, col: number): Vec {
  const c = (i: number) => -(n - 1) + 2 * i
  const e = n - 1
  switch (face) {
    case 'U':
      return [c(col), e, c(row)]
    case 'F':
      return [c(col), -c(row), e]
    case 'R':
      return [e, -c(row), -c(col)]
    case 'L':
      return [-e, -c(row), c(col)]
    case 'B':
      return [-c(col), -c(row), -e]
    case 'D':
      return [c(col), -e, -c(row)]
  }
}

const cache = new Map<CubeSize, Geometry>()

export function geometry(size: CubeSize): Geometry {
  const cached = cache.get(size)
  if (cached) return cached

  const slots: Slot[] = []
  const slotIndex = new Map<string, number>()
  const grid = {} as Record<Face, number[][]>

  for (const face of FACES) {
    grid[face] = []
    for (let row = 0; row < size; row++) {
      const line: number[] = []
      for (let col = 0; col < size; col++) {
        const position = gridPosition(size, face, row, col)
        slotIndex.set(slotKey(position, face), slots.length)
        line.push(slots.length)
        slots.push({ position, face })
      }
      grid[face].push(line)
    }
  }

  const pieces: { id: number; kind: PieceKind; position: Vec; slots: number[] }[] = []
  const byPosition = new Map<string, number>()
  const pieceOfSlot = slots.map((slot, index) => {
    const key = slot.position.join(',')
    let id = byPosition.get(key)
    if (id === undefined) {
      id = pieces.length
      byPosition.set(key, id)
      pieces.push({ id, kind: pieceKind(size, slot.position), position: slot.position, slots: [] })
    }
    pieces[id]!.slots.push(index)
    return id
  })

  const result: Geometry = { size, slots, pieces, pieceOfSlot, grid }
  cache.set(size, result)
  return result
}
