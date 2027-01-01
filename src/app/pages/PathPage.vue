<script setup lang="ts">
import { computed } from 'vue'
import { STAGES } from '../lessons/stages'
import { progress } from '../progress'

const stages = computed(() => {
  let open = true
  return STAGES.map((stage) => {
    const done = stage.tasks.filter((t) => progress.has(t.id)).length
    const complete = done === stage.tasks.length
    const current = !complete && open
    if (!complete) open = false
    return { ...stage, done, complete, current }
  })
})

function reset() {
  if (window.confirm('Den gesamten Fortschritt löschen?')) progress.reset()
}
</script>

<template>
  <div class="columns">
    <section class="path">
      <h1>Dein Lernpfad</h1>
      <RouterLink v-for="s in stages" :key="s.id" :to="`/stufe/${s.id}`" :class="['stage-link', { current: s.current }]">
        <span class="number">{{ s.id }}</span>
        <span class="grow"><strong>{{ s.title }}</strong><br /><span class="muted">{{ s.aim }}</span></span>
        <span :class="['badge', { done: s.complete, current: s.current }]">
          {{ s.complete ? 'Geschafft' : `${s.done} von ${s.tasks.length}` }}
        </span>
      </RouterLink>
    </section>
    <aside class="card side">
      <h2>Vier Ideen</h2>
      <ol>
        <li><strong>Teile statt Farben:</strong> Eine Ecke bleibt eine Ecke.</li>
        <li><strong>Konjugation:</strong> vorbereiten, handeln, zurück.</li>
        <li><strong>Kommutator:</strong> nur drei Teile tauschen.</li>
        <li><strong>Parität:</strong> gerade oder ungerade.</li>
      </ol>
      <p class="muted">Alle Stufen sind frei zugänglich. Der Fortschritt bleibt in diesem Browser.</p>
      <button type="button" @click="reset">Fortschritt löschen</button>
    </aside>
  </div>
</template>
