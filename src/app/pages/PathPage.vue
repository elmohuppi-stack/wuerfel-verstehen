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

/** Die erste offene Stufe, für den großen Startknopf. */
const next = computed(() => stages.value.find((s) => s.current))
const started = computed(() => stages.value.some((s) => s.done > 0))

const PLACES = [
  { to: '/notation', title: 'Notation', text: 'Was R, U\u2019, F2 und die anderen Zeichen bedeuten. Mit Trainer zum Ansehen und Erraten.' },
  { to: '/werkbank', title: 'Werkbank', text: 'Baue eigene Zugfolgen aus zwei Bausteinen A und B und sieh, welche Teile sich ändern.' },
  { to: '/labor', title: 'Labor', text: 'Alle Würfel von 2×2 bis 5×5 frei drehen, verwürfeln und einzelne Teile verfolgen.' },
]

function reset() {
  if (window.confirm('Den gesamten Fortschritt löschen?')) progress.reset()
}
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
        <strong>So geht es:</strong> Arbeite den Lernpfad von oben nach unten durch. Jede Stufe erklärt eine Idee,
        zeigt sie am 3D-Würfel und gibt dir Aufgaben mit Hinweisen. Die Buchstaben der Züge erklärt die Seite
        <RouterLink to="/notation">Notation</RouterLink>.
      </p>
      <div class="row">
        <RouterLink v-if="next" :to="`/stufe/${next.id}`" class="button primary">
          {{ started ? `Weiter mit Stufe ${next.id}` : 'Mit Stufe 1 anfangen' }}
        </RouterLink>
        <RouterLink to="/notation" class="button">Erst die Notation lesen</RouterLink>
      </div>
    </section>

    <nav class="places" aria-label="Was du wo findest">
      <RouterLink v-for="p in PLACES" :key="p.to" :to="p.to" class="place">
        <strong>{{ p.title }} →</strong>
        <span class="muted">{{ p.text }}</span>
      </RouterLink>
    </nav>

    <div class="columns">
      <section class="path">
        <h2>Dein Lernpfad</h2>
        <RouterLink v-for="s in stages" :key="s.id" :to="`/stufe/${s.id}`" :class="['stage-link', { current: s.current }]">
          <span class="number">{{ s.id }}</span>
          <span class="grow"><strong>{{ s.title }}</strong><br /><span class="muted">{{ s.aim }}</span></span>
          <span :class="['badge', { done: s.complete, current: s.current }]">
            {{ s.complete ? 'Geschafft' : `${s.done} von ${s.tasks.length}` }}
          </span>
        </RouterLink>
      </section>
      <aside class="card side">
        <h2>Vier Ideen, die alles tragen</h2>
        <ol>
          <li><strong>Teile statt Farben:</strong> Du bewegst Ecken, Kanten und Zentren. Eine Ecke bleibt immer eine Ecke.</li>
          <li><strong>Konjugation:</strong> vorbereiten, handeln, Vorbereitung zurücknehmen.</li>
          <li><strong>Kommutator:</strong> A, B, A zurück, B zurück. Richtig gewählt tauschen nur drei Teile.</li>
          <li><strong>Parität:</strong> Manche Vertauschungen sind gerade, manche ungerade. Das erklärt scheinbar unlösbare Reste.</li>
        </ol>
        <p class="muted">Alle Stufen sind frei zugänglich. Der Fortschritt bleibt in diesem Browser.</p>
        <button type="button" @click="reset">Fortschritt löschen</button>
      </aside>
    </div>
  </div>
</template>
