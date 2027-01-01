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
    return { ...stage, done, current }
  })
})

/** Die erste offene Stufe, für den großen Startknopf. */
const next = computed(() => stages.value.find((s) => s.current))
const started = computed(() => stages.value.some((s) => s.done > 0))

const PLACES = [
  { to: '/loesen', title: 'Lösen', text: 'Der Weg Schritt für Schritt: was du drehst, um welches Ziel zu erreichen.' },
  { to: '/lernpfad', title: 'Lernpfad', text: 'Neun Stufen mit Erklärungen und Aufgaben, vom ersten Zug bis zum 5×5.' },
  { to: '/notation', title: 'Notation', text: 'Was R, U\u2019, F2 und die anderen Zeichen bedeuten. Mit Trainer zum Ansehen und Erraten.' },
  { to: '/werkbank', title: 'Werkbank', text: 'Baue eigene Zugfolgen aus zwei Bausteinen A und B und sieh, welche Teile sich ändern.' },
  { to: '/labor', title: 'Labor', text: 'Alle Würfel von 2×2 bis 5×5 frei drehen, verwürfeln und einzelne Teile verfolgen.' },
]
</script>

<template>
  <div class="stack home">
    <section class="card intro">
      <h1>Den Zauberwürfel verstehen</h1>
      <p>
        Hier lernst du, Würfel von 2×2 bis 5×5 zu lösen, ohne lange Zugfolgen auswendig zu lernen.
        Du verstehst, was eine Folge bewirkt, und baust dir deine Folgen selbst. Vorwissen brauchst du keines.
      </p>
      <p>
        <strong>So geht es:</strong> Die Seite <RouterLink to="/loesen">Lösen</RouterLink> zeigt den ganzen Weg in
        fünf Schritten. Im <RouterLink to="/lernpfad">Lernpfad</RouterLink> übst du die Ideen dahinter mit Aufgaben.
        Die Buchstaben der Züge erklärt die Seite <RouterLink to="/notation">Notation</RouterLink>.
      </p>
      <div class="row">
        <RouterLink to="/loesen" class="button primary">So löst du den Würfel</RouterLink>
        <RouterLink v-if="next" :to="`/stufe/${next.id}`" class="button">
          {{ started ? `Üben: weiter mit Stufe ${next.id}` : 'Üben ab Stufe 1' }}
        </RouterLink>
      </div>
    </section>

    <nav class="places" aria-label="Was du wo findest">
      <RouterLink v-for="p in PLACES" :key="p.to" :to="p.to" class="place">
        <strong>{{ p.title }} →</strong>
        <span class="muted">{{ p.text }}</span>
      </RouterLink>
    </nav>
  </div>
</template>
