/** Zufällige Übungszustände aus Bausteinen mit Vorbereitung: [S: Baustein]. */
import {
  apply,
  invertMoves,
  misplacedPieces,
  parseMoves,
  scramble,
  solvedCube,
  type Cube,
  type CubeSize,
} from '../../engine'
import type { RestoreTask, SolveTask } from './types'

const SETUPS = ['', 'F', "R'", 'U2', 'D F', "L' U", 'B2', "F' D"]

export interface Exercise {
  start: Cube
  /** Eine mögliche Lösung; bei freiem Verwürfeln unbekannt. */
  solution: string | null
  setup: string
  formula: string
}

function pick<T>(list: readonly T[], random: () => number): T {
  return list[Math.floor(random() * list.length)]!
}

function solutionFor(size: CubeSize, formulas: readonly string[], random: () => number) {
  const base = pick(formulas, random)
  const inverted = random() < 0.5
  const setup = pick(SETUPS, random)
  const core = inverted ? invertMoves(parseMoves(size, base)) : parseMoves(size, base)
  const formula = inverted ? inverseNotation(base) : base
  const before = parseMoves(size, setup)
  return {
    moves: [...before, ...core, ...invertMoves(before)],
    solution: setup ? `[${setup}: ${formula}]` : formula,
    setup,
    formula,
  }
}

/** [A, B] wird zu [B, A]; andere Folgen bekommen ein ' in einer Klammer ohne Vorbereitung. */
export function inverseNotation(formula: string): string {
  const commutator = /^\[(.+), ([^\[\]]+)\]$/.exec(formula)
  return commutator ? `[${commutator[2]}, ${commutator[1]}]` : `[: ${formula}]'`
}

export function restoreExercise(task: RestoreTask, random: () => number = Math.random): Exercise {
  for (;;) {
    const found = solutionFor(task.size, task.formulas, random)
    const start = apply(solvedCube(task.size), invertMoves(found.moves))
    // Bei gleichfarbigen Zentren kann ein Zyklus unsichtbar bleiben.
    if (misplacedPieces(start).length >= 2) {
      return { start, solution: found.solution, setup: found.setup, formula: found.formula }
    }
  }
}

export function solveExercise(task: SolveTask, random: () => number = Math.random): Exercise {
  const none = { solution: null, setup: '', formula: '' }
  if (!task.cycles) {
    return { start: apply(solvedCube(task.size), scramble(task.size, undefined, random)), ...none }
  }
  for (;;) {
    const parts = task.cycles.map((formulas) => solutionFor(task.size, formulas, random))
    const moves = parts.flatMap((p) => p.moves)
    const start = apply(solvedCube(task.size), invertMoves(moves))
    if (misplacedPieces(start).length >= 2) {
      return { ...none, start, solution: parts.map((p) => p.solution).join(' ') }
    }
  }
}
