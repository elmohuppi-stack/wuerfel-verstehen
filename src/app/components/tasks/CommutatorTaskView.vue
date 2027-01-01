<script setup lang="ts">
import { computed, ref } from 'vue'
import { changedPieces, parseMoves, solvedCube } from '../../../engine'
import { commutatorCube } from '../../lessons/check'
import type { CommutatorTask } from '../../lessons/types'
import { usePlayer } from '../../player'
import { progress } from '../../progress'
import CubeStage from '../CubeStage.vue'
import Playback from '../Playback.vue'
import Hints from './Hints.vue'

const props = defineProps<{ task: CommutatorTask }>()
const a = ref('')
const b = ref('')
const verdict = ref<{ ok: boolean; message: string } | null>(null)
const player = usePlayer()
player.load(solvedCube(props.task.size))

function check() {
  try {
    const cube = commutatorCube(props.task.size, a.value, b.value)
    player.load(solvedCube(props.task.size), parseMoves(props.task.size, `[${a.value}, ${b.value}]`))
    verdict.value = props.task.goal(a.value, b.value, cube)
    if (verdict.value.ok) progress.complete(props.task.id)
  } catch (e) {
    verdict.value = { ok: false, message: (e as Error).message }
  }
}

const highlight = computed(() => {
  const ids = changedPieces(player.cube.value).map((p) => p.id)
  return ids.length ? new Set(ids) : null
})
</script>

<template>
  <div class="columns">
    <section class="card side">
      <h2>{{ task.title }}</h2>
      <p>{{ task.text }}</p>
      <form class="stack" @submit.prevent="check">
        <label class="field">A<input v-model="a" class="mono big" spellcheck="false" /></label>
        <label class="field">B<input v-model="b" class="mono big" spellcheck="false" /></label>
        <button type="submit" class="primary">A B A' B' ausprobieren</button>
      </form>
      <p v-if="verdict" :class="['feedback', verdict.ok ? 'ok' : 'bad']" aria-live="polite">{{ verdict.message }}</p>
      <Hints :hints="task.hints ?? []" />
    </section>
    <section class="card main">
      <CubeStage :cube="player.cube.value" :move="player.lastMove.value" :highlight="highlight" />
      <Playback :player="player" />
    </section>
  </div>
</template>
