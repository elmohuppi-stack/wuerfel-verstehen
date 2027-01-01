/** Deutsche Bezeichnungen für Teile und Plätze. */
import { geometry, type CubeSize, type Piece, type PieceKind } from '../engine'

export const KIND_NAMES: Record<PieceKind, [string, string]> = {
  corner: ['Ecke', 'Ecken'],
  midge: ['Mittelkante', 'Mittelkanten'],
  wing: ['Flügelkante', 'Flügelkanten'],
  fixedCenter: ['festes Zentrum', 'feste Zentren'],
  xCenter: ['X-Zentrum', 'X-Zentren'],
  plusCenter: ['Plus-Zentrum', 'Plus-Zentren'],
}

export function describeCounts(count: Partial<Record<PieceKind, number>>): string {
  return (Object.entries(count) as [PieceKind, number][])
    .map(([kind, n]) => `${n} ${KIND_NAMES[kind][n === 1 ? 0 : 1]}`)
    .join(', ')
}

/** Ein Platz, benannt nach den Seiten, an denen er liegt, z. B. "UFR". */
export function describePosition(size: CubeSize, piece: Piece): string {
  const { slots } = geometry(size)
  const order = 'UDFBRL'
  return piece.slots
    .map((s) => slots[s]!.face)
    .sort((x, y) => order.indexOf(x) - order.indexOf(y))
    .join('')
}
