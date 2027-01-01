<script setup lang="ts">
import { computed } from 'vue'
import { apply, changedPieces, invertMoves, parseMoves, solvedCube, type CubeSize } from '../../../engine'
import { usePlayer } from '../../player'
import CubeStage from '../CubeStage.vue'
import Playback from '../Playback.vue'

/** `solves`: Start ist der Zustand, den die Züge lösen. */
const props = withDefaults(
  defineProps<{ size: CubeSize; moves: string; caption: string; solves?: boolean; net?: boolean }>(),
  { solves: false, net: true },
)
const player = usePlayer()
const list = parseMoves(props.size, props.moves)
player.load(props.solves ? apply(solvedCube(props.size), invertMoves(list)) : solvedCube(props.size), list, 0)

const highlight = computed(() => {
  const ids = changedPieces(player.cube.value).map((p) => p.id)
  const show = props.solves ? 0 : player.moves.value.length
  return player.step.value === show && ids.length ? new Set(ids) : null
})
</script>

<template>
  <section class="card main">
    <p><strong class="mono">{{ moves }}</strong> {{ caption }}</p>
    <CubeStage :cube="player.cube.value" :move="player.lastMove.value" :highlight="highlight" :net="net" />
    <Playback :player="player" />
  </section>
</template>
