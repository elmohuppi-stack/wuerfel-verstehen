/**
 * Zugnotation.
 *
 *   R U F D L B   äußere Schicht, im Uhrzeigersinn auf diese Seite gesehen
 *   2R            nur die zweite Schicht von rechts
 *   Rw, r, 3Rw    mehrere äußere Schichten zusammen
 *   M E S         mittlere Schicht (nur 3×3 und 5×5), Richtung wie L, D, F
 *   x y z         ganzer Würfel, Richtung wie R, U, F
 *   ' und 2       Gegenrichtung, halbe Drehung
 *   [A, B]        Kommutator  A B A' B'
 *   [A: B]        Konjugation A B A'
 *
 * Klammerausdrücke dürfen verschachtelt sein und selbst ' oder 2 tragen.
 */
import type { CubeSize, Face } from './geometry'

export interface Move {
  /** Schreibweise ohne ' und 2, z. B. "2R" oder "Rw". */
  readonly name: string
  readonly face: Face
  /** Erste und letzte gedrehte Schicht, von `face` aus gezählt (1 = außen). */
  readonly from: number
  readonly to: number
  /** Vierteldrehungen im Uhrzeigersinn. */
  readonly turns: 1 | 2 | 3
}

export class NotationError extends Error {
  override name = 'NotationError'
}

const MOVE = /^(\d+)?([RUFDLB]w?|[rufdlbMESxyz])(2)?(')?/

const SLICE_FACE = { M: 'L', E: 'D', S: 'F' } as const
const ROTATION_FACE = { x: 'R', y: 'U', z: 'F' } as const

function toMove(size: CubeSize, prefix: string | undefined, letter: string, turns: 1 | 2 | 3): Move {
  const fail = (reason: string): never => {
    throw new NotationError(`"${prefix ?? ''}${letter}" ${reason}`)
  }
  const depth = prefix === undefined ? undefined : Number(prefix)

  if (letter === 'M' || letter === 'E' || letter === 'S') {
    if (depth !== undefined) fail('erlaubt keine Zahl davor')
    if (size % 2 === 0) fail(`gibt es beim ${size}×${size} nicht`)
    const layer = (size + 1) / 2
    return { name: letter, face: SLICE_FACE[letter], from: layer, to: layer, turns }
  }

  if (letter === 'x' || letter === 'y' || letter === 'z') {
    if (depth !== undefined) fail('erlaubt keine Zahl davor')
    return { name: letter, face: ROTATION_FACE[letter], from: 1, to: size, turns }
  }

  const face = letter.charAt(0).toUpperCase() as Face
  const wide = letter.endsWith('w') || letter !== letter.toUpperCase()

  if (wide) {
    const to = depth ?? 2
    if (to < 2 || to >= size) fail(`gibt es beim ${size}×${size} nicht`)
    return { name: `${to === 2 ? '' : to}${face}w`, face, from: 1, to, turns }
  }

  const layer = depth ?? 1
  if (layer < 1 || layer >= size) fail(`gibt es beim ${size}×${size} nicht`)
  return { name: `${layer === 1 ? '' : layer}${face}`, face, from: layer, to: layer, turns }
}

export function invertMoves(moves: readonly Move[]): Move[] {
  return [...moves].reverse().map((m) => ({ ...m, turns: (4 - m.turns) as 1 | 2 | 3 }))
}

export function formatMove(move: Move): string {
  return move.name + (move.turns === 2 ? '2' : move.turns === 3 ? "'" : '')
}

export function formatMoves(moves: readonly Move[]): string {
  return moves.map(formatMove).join(' ')
}

/** Löst eine Zugfolge samt Klammerausdrücken in einzelne Züge auf. */
export function parseMoves(size: CubeSize, source: string): Move[] {
  let at = 0

  const skipSpace = () => {
    while (/\s/.test(source.charAt(at))) at++
  }

  const sequence = (): Move[] => {
    const moves: Move[] = []
    for (;;) {
      skipSpace()
      const char = source.charAt(at)
      if (char === '' || char === ',' || char === ':' || char === ']') return moves
      moves.push(...(char === '[' ? bracket() : [single()]))
    }
  }

  const single = (): Move => {
    const match = MOVE.exec(source.slice(at))
    if (!match) throw new NotationError(`Unbekannter Zug ab "${source.slice(at)}"`)
    at += match[0].length
    const [, prefix, letter, half, prime] = match
    return toMove(size, prefix, letter!, half ? 2 : prime ? 3 : 1)
  }

  const bracket = (): Move[] => {
    at++ // "["
    const a = sequence()
    const separator = source.charAt(at)
    if (separator !== ',' && separator !== ':') {
      throw new NotationError('In [ ] fehlt "," oder ":"')
    }
    at++
    const b = sequence()
    if (source.charAt(at) !== ']') throw new NotationError('"]" fehlt')
    at++

    let moves =
      separator === ','
        ? [...a, ...b, ...invertMoves(a), ...invertMoves(b)]
        : [...a, ...b, ...invertMoves(a)]
    if (source.charAt(at) === '2') {
      at++
      moves = [...moves, ...moves]
    }
    if (source.charAt(at) === "'") {
      at++
      moves = invertMoves(moves)
    }
    return moves
  }

  const moves = sequence()
  if (at < source.length) throw new NotationError(`Unerwartetes "${source.charAt(at)}"`)
  return moves
}
