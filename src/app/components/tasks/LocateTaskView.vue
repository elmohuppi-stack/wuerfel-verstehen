<script setup lang="ts">
import { computed, ref } from 'vue'
import { apply, geometry, locatePiece, parseMoves, solvedCube } from '../../../engine'
import { describePosition } from '../../describe'
import { pieceAt } from '../../lessons/check'
import type { LocateTask } from '../../lessons/types'
import { usePlayer } from '../../player'
import { progress } from '../../progress'
import CubeStage from '../CubeStage.vue'
import Playback from '../Playback.vue'
import Hints from './Hints.vue'

const props = defineProps<{ task: LocateTask }>()
const source = pieceAt(props.task.size, props.task.piece)
const target = locatePiece(apply(solvedCube(props.task.size), props.task.moves), source.id)

const player = usePlayer()
player.load(solvedCube(props.task.size))
const answer = ref<{ ok: boolean; place: string } | null>(null)

function pick(slot: number) {
  if (answer.value?.ok) return
  const { pieces, pieceOfSlot } = geometry(props.task.size)
  const piece = pieces[pieceOfSlot[slot]!]!
  answer.value = { ok: piece.id === target.id, place: describePosition(props.task.size, piece) }
  if (answer.value.ok) {
    progress.complete(props.task.id)
    player.load(solvedCube(props.task.size), parseMoves(props.task.size, props.task.moves), 0)
    player.play()
  }
}

const selected = computed(() => locatePiece(player.cube.value, source.id).id)
</script>

<template>
  <div class="columns">
    <section class="card side">
      <h2>{{ task.title }}</h2>
      <p>{{ task.text }}</p>
      <p :class="['feedback', { ok: answer?.ok, bad: answer && !answer.ok }]" aria-live="polite">
        <template v-if="!answer">Klicke auf ein Feld des gesuchten Platzes.</template>
        <template v-else-if="answer.ok">Richtig, {{ answer.place }}. Sieh dir die Drehung an.</template>
        <template v-else>{{ answer.place }} ist es nicht.</template>
      </p>
      <Hints :hints="task.hints ?? []" />
      <Playback :player="player" />
    </section>
    <section class="card main">
      <CubeStage :cube="player.cube.value" :move="player.lastMove.value" :selected="selected" net @pick="pick" />
    </section>
  </div>
</template>
