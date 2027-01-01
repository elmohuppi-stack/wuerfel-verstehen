<script setup lang="ts">
import { computed } from 'vue'
import HeroCube from '../components/HeroCube.vue'
import { STAGES } from '../lessons/stages'
import { progress } from '../progress'

const stages = computed(() => {
  let open = true
  return STAGES.map((stage) => {
    const done = stage.tasks.filter((t) => progress.has(t.id)).length
    const complete = done === stage.tasks.length
    const current = !complete && open
    if (!complete) open = false
    return { ...stage, done, current }
  })
})

/** Die erste offene Stufe, für den großen Startknopf. */
const next = computed(() => stages.value.find((s) => s.current))
const started = computed(() => stages.value.some((s) => s.done > 0))

const PLACES = [
  { to: '/loesen', icon: '🧩', title: 'Lösen', text: 'Der Weg in 5 Etappen' },
  { to: '/lernpfad', icon: '🚀', title: 'Lernpfad', text: 'Üben in 9 Stufen' },
  { to: '/notation', icon: '🔤', title: 'Notation', text: 'Was heißt R U F?' },
  { to: '/werkbank', icon: '🔧', title: 'Werkbank', text: 'Tricks erfinden' },
  { to: '/labor', icon: '🧪', title: 'Labor', text: 'Frei drehen' },
]
</script>

<template>
  <div class="home">
    <section class="hero">
      <div class="hero-text">
        <h1>Dreh ihn.<br />Versteh ihn.<br /><em>Lös ihn.</em></h1>
        <p>Der Zauberwürfel von 2×2 bis 5×5, ohne lange Formeln zu pauken.</p>
        <div class="row">
          <RouterLink to="/loesen" class="button primary big">Los geht's →</RouterLink>
          <RouterLink v-if="next && started" :to="`/stufe/${next.id}`" class="button big">
            Weiter üben: Stufe {{ next.id }}
          </RouterLink>
        </div>
      </div>
      <HeroCube />
    </section>

    <nav class="places" aria-label="Was du wo findest">
      <RouterLink v-for="p in PLACES" :key="p.to" :to="p.to" class="place">
        <span class="icon" aria-hidden="true">{{ p.icon }}</span>
        <strong>{{ p.title }}</strong>
        <span>{{ p.text }}</span>
      </RouterLink>
    </nav>
  </div>
</template>
