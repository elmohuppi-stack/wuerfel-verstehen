import { describe, expect, it } from 'vitest'
import { apply, isSolved, locatePiece, parseMoves, solvedCube } from '../src/engine'
import { commutatorCube, pieceAt } from '../src/app/lessons/check'
import { restoreExercise, solveExercise } from '../src/app/lessons/generate'
import { STAGES } from '../src/app/lessons/stages'
import type { Task } from '../src/app/lessons/types'

const tasks = STAGES.flatMap((s) => s.tasks)
const of = <T extends Task['type']>(type: T) =>
  tasks.filter((t): t is Extract<Task, { type: T }> => t.type === type).map((t) => [t.id, t] as const)

function seeded(seed: number): () => number {
  return () => (seed = (seed * 48271) % 2147483647) / 2147483647
}

describe('Aufgaben', () => {
  it('haben eindeutige Kennungen', () => {
    expect(new Set(tasks.map((t) => t.id)).size).toBe(tasks.length)
  })

  it.each(of('moves'))('%s ist lösbar und nicht schon erledigt', (_id, task) => {
    const start = apply(solvedCube(task.size), task.start)
    const moves = parseMoves(task.size, task.solution)
    expect(task.goal(apply(start, moves), moves, start)).toMatchObject({ ok: true })
    expect(task.goal(start, [], start).ok).toBe(false)
  })

  it.each(of('commutator'))('%s ist lösbar', (_id, task) => {
    const [a, b] = task.solution
    expect(task.goal(a, b, commutatorCube(task.size, a, b))).toMatchObject({ ok: true })
    expect(task.goal('R', b, commutatorCube(task.size, 'R', 'R')).ok).toBe(false)
  })

  it.each(of('choice'))('%s hat eine gültige Antwort', (_id, task) => {
    expect(task.options[task.answer]).toBeDefined()
  })

  it.each(of('locate'))('%s: das Teil wandert wirklich', (_id, task) => {
    const id = pieceAt(task.size, task.piece).id
    expect(locatePiece(apply(solvedCube(task.size), task.moves), id).id).not.toBe(id)
  })

  it.each(of('restore'))('%s erzeugt lösbare Zustände', (_id, task) => {
    const random = seeded(7)
    for (let i = 0; i < 40; i++) {
      const exercise = restoreExercise(task, random)
      expect(isSolved(exercise.start)).toBe(false)
      expect(isSolved(apply(exercise.start, exercise.solution!))).toBe(true)
    }
  })

  it.each(of('solve'))('%s erzeugt einen ungelösten Würfel', (_id, task) => {
    const random = seeded(11)
    for (let i = 0; i < 10; i++) {
      const exercise = solveExercise(task, random)
      expect(isSolved(exercise.start)).toBe(false)
      if (exercise.solution) expect(isSolved(apply(exercise.start, exercise.solution))).toBe(true)
    }
  })
})
