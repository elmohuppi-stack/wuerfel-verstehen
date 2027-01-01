import type { Cube, CubeSize, Move, PieceKind } from '../../engine'

export interface Verdict {
  ok: boolean
  message: string
}

interface Base {
  id: string
  title: string
  text: string
  hints?: string[]
}

/** Vorhersagen, wohin ein Teil wandert, ohne den Zug zu sehen. */
export interface LocateTask extends Base {
  type: 'locate'
  size: CubeSize
  moves: string
  /** Platz des gesuchten Teils, z. B. "UFR". */
  piece: string
}

/** Eine Zugfolge eingeben, bis das Ziel erreicht ist. */
export interface MovesTask extends Base {
  type: 'moves'
  size: CubeSize
  /** Züge, die den Ausgangszustand aus dem gelösten Würfel erzeugen. */
  start: string
  /** Teil, das im Würfel markiert wird. */
  mark?: string
  highlight?: 'changed' | 'wrong'
  goal: (cube: Cube, moves: readonly Move[], start: Cube) => Verdict
  solution: string
}

export interface CommutatorTask extends Base {
  type: 'commutator'
  size: CubeSize
  goal: (a: string, b: string, cube: Cube) => Verdict
  solution: [string, string]
}

export interface ChoiceTask extends Base {
  type: 'choice'
  options: string[]
  answer: number
  explanation: string
}

/** Ein zufällig erzeugter Zustand, der sich mit einem Baustein lösen lässt. */
export interface RestoreTask extends Base {
  type: 'restore'
  size: CubeSize
  kind: PieceKind
  formulas: string[]
}

/** Einen verwürfelten Würfel lösen: wenige Zyklen zum Üben oder ganz verwürfelt. */
export interface SolveTask extends Base {
  type: 'solve'
  size: CubeSize
  /** Bausteine, die nacheinander angewendet werden; fehlt die Liste, wird frei verwürfelt. */
  cycles?: string[][]
}

/** Wird im Notations-Trainer erledigt. */
export interface TrainerTask extends Base {
  type: 'trainer'
}

export type Task =
  | LocateTask
  | MovesTask
  | CommutatorTask
  | ChoiceTask
  | RestoreTask
  | SolveTask
  | TrainerTask

export interface Stage {
  id: number
  title: string
  aim: string
  intro: string[]
  /** Beispielzüge zum Ansehen in der Lektion. */
  demo?: { size: CubeSize; moves: string; caption: string }
  tasks: Task[]
}
