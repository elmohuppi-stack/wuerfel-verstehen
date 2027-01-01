import { describe, expect, it } from 'vitest'
import {
  FACES,
  apply,
  changedInLayer,
  changedPieces,
  countByKind,
  facelets,
  formatMoves,
  geometry,
  invertMoves,
  isSolved,
  locatePiece,
  oddParity,
  parseMoves,
  scramble,
  solvedCube,
  type CubeSize,
} from '../src/engine'

const SIZES: CubeSize[] = [2, 3, 4, 5]
const changed = (size: CubeSize, moves: string) =>
  countByKind(changedPieces(apply(solvedCube(size), moves)))

/** Wie oft muss die Folge wiederholt werden, bis jeder Sticker wieder zu Hause ist? */
function order(size: CubeSize, moves: string): number {
  const solved = solvedCube(size).stickers.join()
  let cube = apply(solvedCube(size), moves)
  let count = 1
  while (cube.stickers.join() !== solved) {
    cube = apply(cube, moves)
    count++
  }
  return count
}

/** Reproduzierbarer Zufall. */
function seeded(seed: number): () => number {
  return () => (seed = (seed * 48271) % 2147483647) / 2147483647
}

describe('Teile', () => {
  it.each([
    [2, { corner: 8 }],
    [3, { corner: 8, midge: 12, fixedCenter: 6 }],
    [4, { corner: 8, wing: 24, xCenter: 24 }],
    [5, { corner: 8, midge: 12, wing: 24, fixedCenter: 6, xCenter: 24, plusCenter: 24 }],
  ] as const)('%i×%i hat die richtigen Teilearten', (size, expected) => {
    expect(countByKind(geometry(size).pieces)).toEqual(expected)
  })
})

describe('Drehrichtungen', () => {
  // Welche Farbe nach dem Zug am genannten Feld liegt.
  it.each([
    ['R', 'U', 1, 2, 'F'],
    ['L', 'F', 1, 0, 'U'],
    ['U', 'L', 0, 1, 'F'],
    ['D', 'R', 2, 1, 'F'],
    ['F', 'R', 1, 0, 'U'],
    ['B', 'L', 1, 0, 'U'],
    ['M', 'F', 1, 1, 'U'],
    ['E', 'R', 1, 1, 'F'],
    ['S', 'R', 1, 1, 'U'],
    ['x', 'U', 1, 1, 'F'],
    ['y', 'L', 1, 1, 'F'],
    ['z', 'R', 1, 1, 'U'],
  ] as const)('%s', (move, face, row, col, color) => {
    expect(facelets(apply(solvedCube(3), move))[face][row]![col]).toBe(color)
  })
})

describe('Gruppengesetze', () => {
  it.each(SIZES)('vier gleiche Züge heben sich auf (%i×%i)', (size) => {
    for (const face of FACES) expect(order(size, face)).toBe(4)
  })

  it('bekannte Ordnungen am 3×3', () => {
    expect(order(3, "R U R' U'")).toBe(6)
    expect(order(3, 'R U')).toBe(105)
  })

  it.each(SIZES)('Verwürfeln und Umkehren ergibt den Ausgangszustand (%i×%i)', (size) => {
    const moves = scramble(size, 50, seeded(size))
    const mixed = apply(solvedCube(size), moves)
    expect(isSolved(mixed)).toBe(false)
    expect(apply(mixed, invertMoves(moves))).toEqual(solvedCube(size))
  })

  it('M entspricht Rw und R zusammen', () => {
    expect(apply(solvedCube(3), 'M')).toEqual(apply(solvedCube(3), "Rw' R"))
  })

  it('gedrehter Würfel gilt weiter als gelöst', () => {
    for (const size of SIZES) expect(isSolved(apply(solvedCube(size), "x y' z2"))).toBe(true)
  })
})

describe('Notation', () => {
  it('liest Kommutator, Konjugation und Verschachtelung', () => {
    expect(formatMoves(parseMoves(3, "[R U R', D]"))).toBe("R U R' D R U' R' D'")
    expect(formatMoves(parseMoves(3, '[R: U]'))).toBe("R U R'")
    expect(formatMoves(parseMoves(4, "[R, [2U: 2R]]"))).toBe("R 2U 2R 2U' R' 2U 2R' 2U'")
    expect(formatMoves(parseMoves(3, "[R: U]'"))).toBe("R U' R'")
    expect(formatMoves(parseMoves(3, '[R: U]2'))).toBe("R U R' R U R'")
  })

  it('liest breite Züge in beiden Schreibweisen', () => {
    expect(formatMoves(parseMoves(5, "r 3Rw2 Uw'"))).toBe("Rw 3Rw2 Uw'")
  })

  it.each([
    [2, '2R'],
    [3, '3R'],
    [4, 'M'],
    [2, 'Rw'],
    [3, 'Q'],
    [3, '[R U]'],
    [3, '[R, U'],
    [3, 'R ]'],
  ] as const)('%i×%i lehnt "%s" ab', (size, source) => {
    expect(() => parseMoves(size as CubeSize, source)).toThrow()
  })
})

describe('Beispiele aus KONZEPT.md', () => {
  it.each(SIZES)('drei Ecken (%i×%i)', (size) => {
    expect(changed(size, "[R U R', D]")).toEqual({ corner: 3 })
  })

  it.each([
    [3, "[U R U', M]", { midge: 3 }],
    [4, "[R U R', 2D]", { wing: 3 }],
    [5, "[R U R', 2D]", { wing: 3 }],
    [4, "[R, [2U: 2R]]", { xCenter: 3 }],
    [5, "[R, [2U: 2R]]", { xCenter: 3 }],
    [5, "[R, [2U: 3R]]", { plusCenter: 3 }],
  ] as const)('%i×%i: %s', (size, moves, expected) => {
    expect(changed(size, moves)).toEqual(expected)
  })
})

describe('Analyse', () => {
  it('findet die Überschneidung eines Kommutators', () => {
    const overlap = changedInLayer(3, "R U R'", 'D')
    expect(countByKind(overlap)).toEqual({ corner: 1 })
  })

  it('verfolgt ein Teil und zurück', () => {
    const corner = geometry(3).pieces.find((p) => p.position.join() === '2,2,2')!
    const moved = apply(solvedCube(3), 'R')
    expect(locatePiece(moved, corner.id).position.join()).toBe('2,2,-2')
    expect(locatePiece(apply(moved, "R'"), corner.id).id).toBe(corner.id)
  })

  it.each([
    [2, 'R', { corner: true }],
    [3, 'R', { corner: true, midge: true }],
    [3, 'M', { corner: false, midge: true }],
    [4, 'R', { corner: true, wing: false }],
    [4, '2R', { corner: false, wing: true }],
    [5, 'R', { corner: true, midge: true, wing: false }],
    [5, '2R', { corner: false, midge: false, wing: true }],
  ] as const)('Parität %i×%i nach %s', (size, move, expected) => {
    expect(oddParity(apply(solvedCube(size), move))).toEqual(expected)
  })
})
