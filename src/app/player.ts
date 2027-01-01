/** Eine Zugfolge, durch die man vor- und zurückgehen kann. */
import { computed, onUnmounted, ref, shallowRef, watch } from 'vue'
import { apply, invertMoves, solvedCube, type Cube, type CubeSize, type Move } from '../engine'

export function usePlayer(initial: Cube = solvedCube(3)) {
  const start = shallowRef<Cube>(initial)
  const moves = shallowRef<readonly Move[]>([])
  const step = ref(0)
  /** Der Zug, der zum aktuellen Zustand geführt hat, für die Animation. */
  const lastMove = shallowRef<Move | null>(null)
  const playing = ref(false)
  let timer = 0

  const cube = computed(() => apply(start.value, moves.value.slice(0, step.value)))

  function pause() {
    playing.value = false
    window.clearInterval(timer)
  }

  /** Neuer Ausgangszustand und neue Folge; `at` ist die gezeigte Stelle. */
  function load(next: Cube, list: readonly Move[] = [], at = list.length) {
    pause()
    lastMove.value = null
    start.value = next
    moves.value = list
    step.value = at
  }

  function next() {
    const move = moves.value[step.value]
    if (!move) return pause()
    lastMove.value = move
    step.value++
  }

  function previous() {
    pause()
    const move = moves.value[step.value - 1]
    if (!move) return
    lastMove.value = invertMoves([move])[0]!
    step.value--
  }

  /** Hängt Züge an der aktuellen Stelle an. Ein einzelner Zug wird animiert. */
  function push(list: readonly Move[]) {
    pause()
    moves.value = [...moves.value.slice(0, step.value), ...list]
    lastMove.value = list.length === 1 ? list[0]! : null
    step.value = moves.value.length
  }

  function undo() {
    previous()
    moves.value = moves.value.slice(0, step.value)
  }

  function jump(at: number) {
    pause()
    lastMove.value = null
    step.value = at
  }

  function play() {
    if (playing.value) return pause()
    if (step.value >= moves.value.length) jump(0)
    playing.value = true
    timer = window.setInterval(next, 450)
  }

  watch(step, (value) => {
    if (value >= moves.value.length) pause()
  })
  onUnmounted(pause)

  return { start, moves, step, cube, lastMove, playing, load, next, previous, push, undo, jump, play, pause }
}

export type Player = ReturnType<typeof usePlayer>

export const emptyCube = (size: CubeSize) => solvedCube(size)
