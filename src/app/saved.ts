/** Angefangene Lösungen im Browser aufbewahren. */
import { parseMoves, geometry, type CubeSize, type Move } from '../engine'
import type { Exercise } from './lessons/generate'

const key = (id: string) => `wuerfel-verstehen.solve.${id}`

export function save(id: string, exercise: Exercise, moves: string): void {
  try {
    localStorage.setItem(key(id), JSON.stringify({ exercise, moves }))
  } catch {
    // Ohne Speicher geht der Stand beim Neuladen verloren.
  }
}

export function clearSaved(id: string): void {
  try {
    localStorage.removeItem(key(id))
  } catch {
    // siehe oben
  }
}

export function loadSaved(id: string, size: CubeSize): { exercise: Exercise; moves: Move[] } | null {
  try {
    const value = JSON.parse(localStorage.getItem(key(id)) ?? 'null') as { exercise: Exercise; moves: string } | null
    if (!value || value.exercise.start.size !== size) return null
    if (value.exercise.start.stickers.length !== geometry(size).slots.length) return null
    return { exercise: value.exercise, moves: parseMoves(size, value.moves) }
  } catch {
    return null
  }
}
