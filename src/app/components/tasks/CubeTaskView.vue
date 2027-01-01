<script setup lang="ts">
/** Aufgaben, bei denen man Züge am Würfel ausführt: moves, restore und solve. */
import { computed, ref, shallowRef, watch } from 'vue'
import {
  apply,
  changedPieces,
  countByKind,
  formatMoves,
  geometry,
  isSolved,
  locatePiece,
  misplacedPieces,
  oddParity,
  parseMoves,
  type Cube,
  type PieceKind,
} from '../../../engine'
import { KIND_NAMES, describeCounts } from '../../describe'
import { pieceAt, solved } from '../../lessons/check'
import { restoreExercise, solveExercise, type Exercise } from '../../lessons/generate'
import type { MovesTask, RestoreTask, SolveTask } from '../../lessons/types'
import { usePlayer } from '../../player'
import { progress } from '../../progress'
import { clearSaved, loadSaved, save } from '../../saved'
import CubeStage from '../CubeStage.vue'
import MovePad from '../MovePad.vue'
import Hints from './Hints.vue'

const props = defineProps<{ task: MovesTask | RestoreTask | SolveTask }>()
const size = props.task.size
const player = usePlayer()
const exercise = shallowRef<Exercise | null>(null)
const round = ref(0)
const showWrong = ref(props.task.type === 'moves' ? props.task.highlight === 'wrong' : props.task.type === 'restore')

function fresh() {
  const task = props.task
  clearSaved(task.id)
  if (task.type === 'moves') {
    exercise.value = null
    player.load(apply(emptyStart, task.start))
  } else {
    exercise.value = task.type === 'restore' ? restoreExercise(task) : solveExercise(task)
    player.load(exercise.value.start)
  }
  round.value++
}

const emptyStart: Cube = { size, stickers: geometry(size).slots.map((_, i) => i) }

// Lange Lösungen gehen beim Verlassen der Seite nicht verloren.
const stored = props.task.type === 'solve' ? loadSaved(props.task.id, size) : null
if (stored) {
  exercise.value = stored.exercise
  player.load(stored.exercise.start, stored.moves)
} else fresh()

watch(player.cube, () => {
  if (props.task.type === 'solve' && exercise.value) {
    save(props.task.id, exercise.value, formatMoves(player.moves.value.slice(0, player.step.value)))
  }
})

const moves = computed(() => player.moves.value.slice(0, player.step.value))
const verdict = computed(() => {
  const goal = props.task.type === 'moves' ? props.task.goal : solved
  return goal(player.cube.value, moves.value, player.start.value)
})
const done = computed(() => moves.value.length > 0 && verdict.value.ok)
watch(done, (ok) => ok && progress.complete(props.task.id), { immediate: true })

const selected = computed(() =>
  props.task.type === 'moves' && props.task.mark
    ? locatePiece(player.cube.value, pieceAt(size, props.task.mark).id).id
    : null,
)
const highlight = computed(() => {
  let pieces = showWrong.value ? misplacedPieces(player.cube.value) : []
  if (props.task.type === 'moves' && props.task.highlight === 'changed') {
    pieces = changedPieces(player.cube.value, player.start.value)
  }
  return pieces.length ? new Set(pieces.map((p) => p.id)) : null
})

/** Gestufte Hinweise: erst die Idee, dann der Ansatz, zuletzt die Züge. */
const hints = computed<string[]>(() => {
  const task = props.task
  if (task.type === 'moves') return task.hints ?? []
  if (task.type === 'solve') {
    return [
      'Reihenfolge: Parität, Ecken, Kanten, Zentren.',
      'Nimm immer einen Dreierzyklus: Wähle drei falsche Teile und bringe sie mit [S: …] an die Plätze, die dein Baustein tauscht.',
      'Die Bausteine: Ecken [R U R\u2019, D], Mittelkanten [U R U\u2019, M], Flügel [R U R\u2019, 2D], X-Zentren [R, [2U: 2R]], Plus-Zentren [R, [2U: 3R]].',
    ]
  }
  const e = exercise.value!
  return [
    `Betroffen: ${describeCounts(countByKind(misplacedPieces(player.start.value)))}. Ein Baustein, vielleicht mit Vorbereitung: [S: Baustein].`,
    `Baustein: ${e.formula}`,
    e.setup ? `Vorbereitung S = ${e.setup}` : 'Hier braucht es keine Vorbereitung.',
    `Eine Lösung: ${e.solution}`,
  ]
})

const checklist = computed(() => {
  if (props.task.type !== 'solve') return []
  const wrong = countByKind(misplacedPieces(player.cube.value))
  const parityOk = !Object.values(oddParity(player.cube.value)).some(Boolean)
  const kinds = [...new Set(geometry(size).pieces.map((p) => p.kind))].filter((k) => k !== 'fixedCenter') as PieceKind[]
  return [
    { label: 'Parität gerade', ok: parityOk, detail: '' },
    ...kinds.map((k) => ({ label: KIND_NAMES[k][1], ok: !wrong[k], detail: wrong[k] ? `${wrong[k]} falsch` : '' })),
  ]
})

function enter(list: ReturnType<typeof parseMoves>) {
  player.push(list)
}
</script>

<template>
  <div class="columns">
    <section class="card side">
      <h2>{{ task.title }}</h2>
      <p>{{ task.text }}</p>
      <p :class="['feedback', { ok: done || isSolved(player.cube.value) && task.type !== 'moves' }]" aria-live="polite">
        {{ moves.length ? verdict.message : 'Mach den ersten Zug.' }}
      </p>
      <ul v-if="checklist.length" class="checklist">
        <li v-for="c in checklist" :key="c.label" :class="{ ok: c.ok }">{{ c.ok ? '✓' : '○' }} {{ c.label }} <span class="muted">{{ c.detail }}</span></li>
      </ul>
      <label class="check"><input v-model="showWrong" type="checkbox" /> Falsch liegende Teile hervorheben</label>
      <div class="row">
        <button type="button" @click="player.load(player.start.value)">Neu beginnen</button>
        <button v-if="task.type !== 'moves'" type="button" @click="fresh">Anderer Zustand</button>
      </div>
      <Hints :key="round" :hints="hints" />
      <p v-if="moves.length" class="muted mono">{{ moves.length }} Züge: {{ formatMoves(moves.slice(-24)) }}</p>
    </section>
    <section class="card main">
      <CubeStage :cube="player.cube.value" :move="player.lastMove.value" :highlight="highlight" :selected="selected" />
    </section>
    <section class="card pad">
      <MovePad :size="size" @moves="enter" @undo="player.undo" />
    </section>
  </div>
</template>
