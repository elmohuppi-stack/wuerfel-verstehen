<script setup lang="ts">
/** Notations-Trainer: Züge ansehen oder erraten. */
import { computed, onUnmounted, ref, shallowRef, watch } from 'vue'
import { apply, parseMoves, solvedCube, type CubeSize, type Move } from '../../engine'
import CubeStage from '../components/CubeStage.vue'
import SizePicker from '../components/SizePicker.vue'
import { progress } from '../progress'

const EXPLAIN: Record<string, string> = {
  R: 'Rechte Seite: Vorne geht hoch.',
  L: 'Linke Seite: Vorne geht runter.',
  U: 'Obere Schicht: Vorne geht nach links.',
  D: 'Untere Schicht: Vorne geht nach rechts.',
  F: 'Vordere Seite: Oben geht nach rechts.',
  B: 'Hintere Seite: Oben geht nach links.',
  M: 'Mittlere Schicht: gleiche Richtung wie L.',
  '2R': 'Nur die zweite Schicht von rechts, gleiche Richtung wie R.',
  Rw: 'Zwei rechte Schichten zusammen, gleiche Richtung wie R.',
  x: 'Ganzer Würfel, gleiche Richtung wie R.',
  y: 'Ganzer Würfel, gleiche Richtung wie U.',
}

const size = ref<CubeSize>(3)
const quiz = ref(false)
const current = ref('R')
const guess = ref<string | null>(null)
const streak = ref(0)
const cube = shallowRef(solvedCube(3))
const move = shallowRef<Move | null>(null)
let timer = 0

const bases = computed(() => {
  const list = ['R', 'L', 'U', 'D', 'F', 'B']
  if (size.value % 2 === 1) list.push('M')
  if (size.value >= 4) list.push('2R')
  if (size.value >= 3) list.push('Rw')
  list.push('x', 'y')
  return list
})
const names = computed(() => bases.value.flatMap((b) => [b, `${b}'`, `${b}2`]))
const explanation = computed(() => {
  const base = current.value.replace(/'$|(?<=[A-Za-z])2$/, '')
  const suffix = current.value.slice(base.length)
  return EXPLAIN[base] + (suffix === "'" ? ' Mit Strich: in die Gegenrichtung.' : suffix === '2' ? ' Mit 2: eine halbe Drehung.' : '')
})
const right = computed(() => guess.value === current.value)

/** Zeigt den gelösten Würfel und dreht dann. */
function show(name: string) {
  current.value = name
  move.value = null
  cube.value = solvedCube(size.value)
  window.clearTimeout(timer)
  timer = window.setTimeout(() => {
    const m = parseMoves(size.value, name)[0]!
    move.value = m
    cube.value = apply(solvedCube(size.value), [m])
  }, 250)
}

function random() {
  const others = names.value.filter((n) => n !== current.value)
  guess.value = null
  show(others[Math.floor(Math.random() * others.length)]!)
}

function press(name: string) {
  if (!quiz.value) return show(name)
  if (guess.value !== null) return
  guess.value = name
  streak.value = name === current.value ? streak.value + 1 : 0
  if (streak.value >= 5) progress.complete('s1-quiz')
}

watch([quiz, size], () => {
  guess.value = null
  streak.value = 0
  if (quiz.value) random()
  else show('R')
}, { immediate: true })
onUnmounted(() => window.clearTimeout(timer))
</script>

<template>
  <div class="columns">
    <details class="card rules">
      <summary><h1>Notation</h1><span class="toggle" /></summary>
      <div class="stack">
        <p>
          <strong>Die Logik ist immer gleich:</strong> Jeder Buchstabe dreht seine eigene Seite um 90 Grad im
          Uhrzeigersinn, aber nur, wenn du genau frontal auf diese eine Seite schaust.
        </p>
        <p>
          Weil die rechte Seite (R) und die linke Seite (L) sich gegenüberliegen, zeigen ihre „Uhren“ in
          entgegengesetzte Richtungen. Deshalb wirkt es von vorne betrachtet so, als würden R und L gegeneinander
          laufen. Dasselbe gilt für U und D sowie für F und B.
        </p>
        <div class="rule-grid">
          <div>
            <h2>Die sechs Seiten</h2>
            <dl>
              <dt>R</dt><dd>rechts (right)</dd>
              <dt>L</dt><dd>links (left)</dd>
              <dt>U</dt><dd>oben (up)</dd>
              <dt>D</dt><dd>unten (down)</dd>
              <dt>F</dt><dd>vorne (front)</dd>
              <dt>B</dt><dd>hinten (back)</dd>
            </dl>
          </div>
          <div>
            <h2>Zusätze</h2>
            <dl>
              <dt>R</dt><dd>Vierteldrehung im Uhrzeigersinn</dd>
              <dt>R'</dt><dd>Vierteldrehung gegen den Uhrzeigersinn</dd>
              <dt>R2</dt><dd>halbe Drehung</dd>
            </dl>
          </div>
          <div>
            <h2>Innere Schichten und ganzer Würfel</h2>
            <dl>
              <dt>M E S</dt><dd>mittlere Schicht (3×3, 5×5), Richtung wie L, D, F</dd>
              <dt>2R</dt><dd>nur die zweite Schicht von rechts (4×4, 5×5)</dd>
              <dt>Rw</dt><dd>zwei rechte Schichten zusammen</dd>
              <dt>x y z</dt><dd>ganzer Würfel, Richtung wie R, U, F</dd>
            </dl>
          </div>
          <div>
            <h2>Klammern</h2>
            <dl>
              <dt>[A: B]</dt><dd>Konjugation: A B A'</dd>
              <dt>[A, B]</dt><dd>Kommutator: A B A' B'</dd>
            </dl>
            <p class="muted">A' heißt: die ganze Folge A rückwärts.</p>
          </div>
        </div>
      </div>
    </details>

    <section class="card side trainer">
      <h2>Notations-Trainer</h2>
      <div class="row">
        <button type="button" :class="{ active: !quiz }" @click="quiz = false">Ansehen</button>
        <button type="button" :class="{ active: quiz }" @click="quiz = true">Erraten</button>
      </div>
      <SizePicker v-model="size" />
      <p><strong>{{ quiz ? 'Welcher Zug wurde gezeigt?' : 'Wähle einen Zug und sieh zu.' }}</strong></p>
      <div class="movepad-keys">
        <button
          v-for="n in names"
          :key="n"
          type="button"
          :class="['key', { picked: !quiz && n === current, right: guess !== null && n === current, wrong: guess === n && !right }]"
          @click="press(n)"
        >
          {{ n }}
        </button>
      </div>
    </section>
    <section class="card main trainer-stage">
      <CubeStage :cube="cube" :move="move" :net="false" />
      <p class="muted center">Haltung: Grün zeigt nach vorne, Weiß nach oben.</p>
      <div :class="['feedback', 'center', { ok: guess !== null && right, bad: guess !== null && !right }]" aria-live="polite">
        <div class="mono huge">{{ quiz && guess === null ? '?' : current }}</div>
        <template v-if="!quiz">{{ explanation }}</template>
        <template v-else-if="guess === null">Welche Schicht bewegt sich, und in welche Richtung?</template>
        <template v-else>{{ right ? 'Richtig.' : `Noch nicht: Du hast ${guess} gewählt.` }} {{ explanation }}</template>
      </div>
      <div class="row center">
        <button type="button" @click="show(current)">Nochmal abspielen</button>
        <button v-if="quiz" type="button" class="primary" @click="random">Nächste Drehung</button>
        <span v-if="quiz" class="muted">Richtig in Folge: {{ streak }}</span>
      </div>
    </section>
  </div>
</template>
