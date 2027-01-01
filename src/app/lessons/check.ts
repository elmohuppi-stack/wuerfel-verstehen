/** Ziele, die Aufgaben prüfen. Es zählt immer das Ergebnis, nie eine bestimmte Zugfolge. */
import {
  apply,
  changedInLayer,
  changedPieces,
  countByKind,
  geometry,
  isSolved,
  locatePiece,
  misplacedPieces,
  oddParity,
  solvedCube,
  type Cube,
  type CubeSize,
  type Piece,
  type PieceKind,
} from '../../engine'
import { describeCounts, describePosition } from '../describe'
import type { CommutatorTask, MovesTask } from './types'

export function pieceAt(size: CubeSize, place: string): Piece {
  const sorted = [...place].sort().join('')
  const piece = geometry(size).pieces.find((p) => [...describePosition(size, p)].sort().join('') === sorted)
  if (!piece) throw new Error(`Kein Teil an ${place}`)
  return piece
}

export const solved: MovesTask['goal'] = (cube) =>
  isSolved(cube)
    ? { ok: true, message: 'Gelöst.' }
    : { ok: false, message: `Noch falsch: ${describeCounts(countByKind(misplacedPieces(cube)))}.` }

export function pieceTo(from: string, to: string): MovesTask['goal'] {
  return (cube) => {
    const now = describePosition(cube.size, locatePiece(cube, pieceAt(cube.size, from).id))
    return now === describePosition(cube.size, pieceAt(cube.size, to))
      ? { ok: true, message: 'Das Teil ist angekommen.' }
      : { ok: false, message: `Das Teil liegt auf ${now}, Ziel ist ${to}.` }
  }
}

/** In der Schicht `layer` ändert die Folge genau ein Teil der Art `kind`. */
export function oneInLayer(layer: string, kind: PieceKind): MovesTask['goal'] {
  return (cube, moves) => {
    const pieces = changedInLayer(cube.size, moves, layer)
    return pieces.length === 1 && pieces[0]!.kind === kind
      ? { ok: true, message: 'Genau ein Teil in der Schicht geändert.' }
      : { ok: false, message: `In der Schicht ${layer} geändert: ${pieces.length}. Ziel: genau 1.` }
  }
}

export function evenParityWithOneMove(): MovesTask['goal'] {
  return (cube, moves) => {
    if (moves.length !== 1) return { ok: false, message: 'Genau ein Zug ist erlaubt.' }
    const odd = Object.values(oddParity(cube)).some(Boolean)
    return odd
      ? { ok: false, message: 'Mindestens eine Teileart ist noch ungerade.' }
      : { ok: true, message: 'Jetzt ist alles gerade, Kommutatoren reichen aus.' }
  }
}

export function changes(kind: PieceKind, count: number, fixedB?: string): CommutatorTask['goal'] {
  return (_a, b, cube) => {
    if (fixedB && b.trim() !== fixedB) return { ok: false, message: `B soll ${fixedB} bleiben.` }
    const found = countByKind(changedPieces(cube))
    const ok = Object.keys(found).length === 1 && found[kind] === count
    const what = describeCounts(found) || 'nichts'
    return { ok, message: ok ? `Treffer: ${what}.` : `Es ändern sich: ${what}.` }
  }
}

export function commutatorCube(size: CubeSize, a: string, b: string): Cube {
  return apply(solvedCube(size), `[${a}, ${b}]`)
}
