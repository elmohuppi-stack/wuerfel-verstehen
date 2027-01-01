/** Rechnet den Lösungsweg nach: Wer den Rezepten folgt, löst 2×2 und 3×3. */
import { describe, expect, it } from 'vitest'
import {
  apply, changedPieces, colorAt, geometry, invertMoves, isSolved, locatePiece, parseMoves, solvedCube,
  type Cube, type CubeSize, type Face, type Move, type Piece,
} from '../src/engine'
import { pieceAt } from '../src/app/lessons/check'
import { STEPS, TOOLS, type Tool } from '../src/app/lessons/guide'

const ALL: Face[] = ['U', 'D', 'L', 'R', 'F', 'B']

function seeded(seed: number): () => number {
  return () => (seed = (seed * 48271) % 2147483647) / 2147483647
}

/** Kürzeste Züge der erlaubten Seiten, die das Teil von `from` nach `to` bringen. */
function bring(size: CubeSize, faces: Face[], from: number, to: number): Move[] {
  const queue: Move[][] = [[]]
  const moves = faces.flatMap((f) => [f, `${f}'`, `${f}2`]).map((m) => parseMoves(size, m)[0]!)
  const seen = new Set<number>()
  for (const path of queue) {
    const at = locatePiece(apply(solvedCube(size), path), from).id
    if (at === to) return path
    if (seen.has(at)) continue
    seen.add(at)
    for (const m of moves) queue.push([...path, m])
  }
  throw new Error('Platz nicht erreichbar')
}

/** [Vorbereitung: Werkzeug], die Teile der Plätze `targets` landen auf den Werkzeugplätzen. */
function use(cube: Cube, tool: Tool, targets: number[]): Cube {
  const { size } = cube
  const setup: Move[] = []
  targets.forEach((target, i) => {
    const now = locatePiece(apply(solvedCube(size), setup), target).id
    setup.push(...bring(size, i === 0 ? ALL : tool.safe[i - 1]!, now, pieceAt(size, tool.places[i]!).id))
    targets.slice(0, i + 1).forEach((t, k) => {
      expect(locatePiece(apply(solvedCube(size), setup), t).id).toBe(pieceAt(size, tool.places[k]!).id)
    })
  })
  return apply(cube, [...setup, ...parseMoves(size, tool.moves), ...invertMoves(setup)])
}

const pieces = (size: CubeSize, kind: string) => geometry(size).pieces.filter((p) => p.kind === kind)
/** Wohin gehört das Teil, das jetzt auf `place` liegt? */
const home = (cube: Cube, place: Piece) => {
  const g = geometry(cube.size)
  return g.pieceOfSlot[cube.stickers[place.slots[0]!]!]!
}
const turnedRight = (cube: Cube, place: Piece) =>
  place.slots.every((s) => colorAt(cube, s) === geometry(cube.size).slots[s]!.face)

function odd(cube: Cube): boolean {
  const seen = new Set<number>()
  let sum = 0
  for (const start of pieces(cube.size, 'corner')) {
    for (let id = start.id, n = 0; !seen.has(id); id = home(cube, geometry(cube.size).pieces[id]!), n++) {
      seen.add(id)
      if (n > 0) sum++
    }
  }
  return sum % 2 === 1
}

function place(cube: Cube, kind: string, tool: Tool): Cube {
  for (let round = 0; round < 20; round++) {
    const wrong = pieces(cube.size, kind).filter((p) => home(cube, p) !== p.id)
    if (!wrong.length) return cube
    const a = wrong[0]!.id
    const two = home(cube, wrong[0]!)
    let three = home(cube, geometry(cube.size).pieces[two]!)
    if (three === a) three = wrong.find((p) => p.id !== a && p.id !== two)!.id
    cube = use(cube, tool, [a, two, three])
  }
  throw new Error('Plätze gehen nicht auf')
}

function orient(cube: Cube, kind: string, tool: Tool): Cube {
  for (let round = 0; round < 20; round++) {
    const wrong = pieces(cube.size, kind).filter((p) => !turnedRight(cube, p))
    if (!wrong.length) return cube
    const targets = [wrong[0]!.id, wrong[1]!.id]
    cube = use(cube, tool, targets)
    if (!turnedRight(cube, wrong[0]!)) cube = use(cube, tool, targets)
  }
  throw new Error('Drehungen gehen nicht auf')
}

describe('Lösungsweg', () => {
  for (const size of [2, 3] as const) {
    it(`löst zufällige ${size}×${size}`, () => {
      const random = seeded(size * 7)
      for (let run = 0; run < 40; run++) {
        const mix = Array.from({ length: 30 }, () => `${ALL[Math.floor(random() * 6)]}${['', "'", '2'][Math.floor(random() * 3)]}`)
        let cube = apply(solvedCube(size), mix.join(' '))
        if (odd(cube)) cube = apply(cube, 'U')
        cube = orient(place(cube, 'corner', TOOLS.corners), 'corner', TOOLS.twists)
        if (size === 3) cube = orient(place(cube, 'midge', TOOLS.edges), 'midge', TOOLS.flips)
        expect(isSolved(cube)).toBe(true)
      }
    })
  }

  it('hat Beispiele, die lösen, was sie behaupten', () => {
    for (const { example } of STEPS) {
      if (!example?.solves) continue
      const start = apply(solvedCube(example.size), invertMoves(parseMoves(example.size, example.moves)))
      expect(isSolved(start)).toBe(false)
      expect(isSolved(apply(start, example.moves))).toBe(true)
    }
  })
  it('hat Werkzeuge, die genau ihre Plätze verändern', () => {
    for (const tool of Object.values(TOOLS)) {
      const changed = changedPieces(apply(solvedCube(3), tool.moves)).map((p) => p.id)
      expect(changed.sort()).toEqual(tool.places.map((p) => pieceAt(3, p).id).sort())
    }
  })

  it('holt in den Beispielen das Teil von dort, wo der Text es nennt', () => {
    const from: Record<string, string> = { corners: 'DBL', twists: 'DFL', edges: 'DR', flips: 'DF' }
    for (const step of STEPS) {
      const source = from[step.id]
      if (!source) continue
      const start = apply(solvedCube(3), invertMoves(parseMoves(3, step.example!.moves)))
      const wrong = changedPieces(start).map((p) => p.id)
      expect(wrong).toContain(pieceAt(3, source).id)
    }
  })
})
