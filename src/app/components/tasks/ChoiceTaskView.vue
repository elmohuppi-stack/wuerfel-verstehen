<script setup lang="ts">
import { ref } from 'vue'
import type { ChoiceTask } from '../../lessons/types'
import { progress } from '../../progress'

const props = defineProps<{ task: ChoiceTask }>()
const chosen = ref<number | null>(null)

function choose(i: number) {
  chosen.value = i
  if (i === props.task.answer) progress.complete(props.task.id)
}
</script>

<template>
  <section class="card text">
    <h2>{{ task.title }}</h2>
    <p>{{ task.text }}</p>
    <div class="stack">
      <button v-for="(o, i) in task.options" :key="o" type="button" :class="{ active: chosen === i }" @click="choose(i)">{{ o }}</button>
    </div>
    <p v-if="chosen !== null" :class="['feedback', chosen === task.answer ? 'ok' : 'bad']" aria-live="polite">
      {{ chosen === task.answer ? 'Richtig. ' + task.explanation : 'Noch nicht. Überlege noch einmal.' }}
    </p>
  </section>
</template>
