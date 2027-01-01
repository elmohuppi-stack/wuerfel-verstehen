<script setup lang="ts">
import { computed } from 'vue'
import { changedPieces, parseMoves, solvedCube, type CubeSize } from '../../../engine'
import { usePlayer } from '../../player'
import CubeStage from '../CubeStage.vue'
import Playback from '../Playback.vue'

const props = defineProps<{ size: CubeSize; moves: string; caption: string }>()
const player = usePlayer()
player.load(solvedCube(props.size), parseMoves(props.size, props.moves), 0)

const highlight = computed(() => {
  const ids = changedPieces(player.cube.value).map((p) => p.id)
  return player.step.value === player.moves.value.length && ids.length ? new Set(ids) : null
})
</script>

<template>
  <section class="card main">
    <p><strong class="mono">{{ moves }}</strong> {{ caption }}</p>
    <CubeStage :cube="player.cube.value" :move="player.lastMove.value" :highlight="highlight" />
    <Playback :player="player" />
  </section>
</template>
