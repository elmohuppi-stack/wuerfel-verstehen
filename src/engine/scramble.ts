import { FACES, FACE_AXIS, type CubeSize } from './geometry'
import { parseMoves, type Move } from './notation'

const DEFAULT_LENGTH: Record<CubeSize, number> = { 2: 11, 3: 25, 4: 40, 5: 60 }
const SUFFIXES = ['', "'", '2']

/**
 * Zufällige Zugfolge. Zwei aufeinanderfolgende Züge liegen nie auf derselben
 * Achse, damit sie sich nicht aufheben oder zusammenfassen lassen.
 */
export function scramble(
  size: CubeSize,
  length: number = DEFAULT_LENGTH[size],
  random: () => number = Math.random,
): Move[] {
  const pick = <T>(list: readonly T[]): T => list[Math.floor(random() * list.length)]!
  const layers = size >= 4 ? ['', '2'] : ['']
  const names: string[] = []
  let lastAxis = -1

  while (names.length < length) {
    const face = pick(FACES)
    if (FACE_AXIS[face].axis === lastAxis) continue
    lastAxis = FACE_AXIS[face].axis
    names.push(pick(layers) + face + pick(SUFFIXES))
  }
  return parseMoves(size, names.join(' '))
}
