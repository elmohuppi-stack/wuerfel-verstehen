<script setup lang="ts">
/** Der Lösungsweg: eine bunte Übersicht, dann ein Schritt nach dem anderen. */
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { STICKER_COLORS } from '../../view/colors'
import MiniCube from '../components/MiniCube.vue'
import MoveTiles from '../components/MoveTiles.vue'
import PieceDiagram from '../components/PieceDiagram.vue'
import DemoView from '../components/tasks/DemoView.vue'
import ToolDemo from '../components/ToolDemo.vue'
import ToolDiagram from '../components/ToolDiagram.vue'
import { CHAIN_EXAMPLE, PLACE_NAMES, STEPS } from '../lessons/guide'

const route = useRoute()
const router = useRouter()
/** -1 ist die Übersicht. */
const index = computed(() => STEPS.findIndex((s) => s.id === route.query.schritt))
const step = computed(() => STEPS[index.value])
/** Die Plätze des Werkzeugs, für das Diagramm. */
const places = computed(() => step.value?.tools[0]?.places)

/** Das Bild vor der Etappe ist das Bild nach der vorigen. */
const pictureBefore = computed(() => STEPS[index.value - 1]?.picture ?? 0)
/** "UFR" → die Farben dieser drei Seiten. */
const colors = (faces: string) => [...faces].map((f) => STICKER_COLORS[f as keyof typeof STICKER_COLORS])
const go = (i: number) => router.replace({ query: STEPS[i] ? { schritt: STEPS[i].id } : {} })

const HOLD = [
  ['U', 'oben'],
  ['F', 'vorne'],
  ['R', 'rechts'],
  ['L', 'links'],
  ['B', 'hinten'],
  ['D', 'unten'],
] as const
</script>

<template>
  <div class="solve">
    <template v-if="!step">
      <h1>So löst du den Würfel</h1>
      <p>Das Ziel: Aus dem verwürfelten Würfel wird der gelöste, jede Seite einfarbig. In jeder Etappe gehst du gleich vor:</p>

      <div class="trick">
        <div><span class="emoji">🎯</span><strong>1. Holen</strong><span>Teile an feste Plätze.</span></div>
        <div><span class="emoji">🔧</span><strong>2. Werkzeug</strong><span>Feste Zugfolge drehen.</span></div>
        <div><span class="emoji">↩️</span><strong>3. Zurück</strong><span>Das Holen rückwärts.</span></div>
      </div>

      <h2>Dein Weg in fünf Etappen</h2>
      <div class="route">
        <button v-for="(s, i) in STEPS.slice(0, 5)" :key="s.id" type="button" class="stop" @click="go(i)">
          <span class="bubble">{{ i + 1 }}</span>
          <MiniCube :picture="s.picture" />
          <strong>{{ s.title }}</strong>
        </button>
      </div>

      <div class="hold">
        <strong>Halte den Würfel immer so:</strong>
        <span v-for="[face, where] in HOLD" :key="face" class="swatch">
          <i :style="{ background: STICKER_COLORS[face] }" />{{ where }}
        </span>
      </div>
      <div class="row">
        <button type="button" class="primary big" @click="go(0)">Los geht's →</button>
        <button type="button" class="big" @click="go(STEPS.length - 1)">4×4 und 5×5</button>
      </div>
    </template>

    <template v-else>
      <div class="row" role="tablist" aria-label="Schritte">
        <button type="button" @click="go(-1)">🗺️ Übersicht</button>
        <button v-for="(s, i) in STEPS" :key="s.id" type="button" :class="{ active: i === index }" @click="go(i)">
          {{ i < 5 ? `${i + 1} · ` : '' }}{{ s.title }}
        </button>
      </div>

      <div class="columns">
        <section class="card guide">
          <div>
            <h1>{{ step.title }}</h1>
            <p>{{ step.goal }}</p>
          </div>

          <div v-if="step.before" class="before-after">
            <figure>
              <MiniCube :picture="pictureBefore" />
              <figcaption><strong>Vorher</strong>{{ step.before }}</figcaption>
            </figure>
            <span aria-hidden="true">→</span>
            <figure>
              <MiniCube :picture="step.picture" />
              <figcaption><strong>Nachher</strong>{{ step.after }}</figcaption>
            </figure>
          </div>
          <p v-if="step.picture === 1 || step.picture === 2" class="muted">Grau heißt: noch egal.</p>

          <div v-for="tool in step.tools" :key="tool.moves" class="tool">
            <strong>🔧 {{ tool.name ?? 'Werkzeug' }}</strong>
            <template v-if="step.effect">
              <p>{{ step.effect }}</p>
              <ToolDiagram v-if="places" :places="places" :cycle="places.length === 3" />
              <p class="muted">Dafür drehst du immer genau diese Züge:</p>
            </template>
            <MoveTiles class="small" :moves="tool.moves" />
            <p v-if="step.effect" class="muted">
              R = rechte Seite im Uhrzeigersinn, R' = andersherum. <RouterLink to="/notation">Alle Zeichen</RouterLink>
            </p>
          </div>

          <p v-if="step.id === 'parity'">
            Stell dir 8 Leute auf 8 Stühlen vor, die meisten sitzen falsch. Die Leute sind die <strong>Eckteile</strong>
            (je drei Farben), die Stühle sind die <strong>Ecken des Würfels</strong>. Die Mittelfelder zeigen, welche
            Farbe jede Seite bekommt. Ein Teil gehört dorthin, wo sich seine drei Farben treffen.
          </p>

          <template v-if="step.find">
            <h2>Welche drei Teile?</h2>
            <ul class="find">
              <li v-for="line in step.find" :key="line">{{ line }}</li>
            </ul>
          </template>
          <PieceDiagram v-if="step.id === 'big'" />

          <template v-if="step.effect">
            <h2>So gehst du vor</h2>
            <p>
              Das Werkzeug wirkt nur auf die Plätze {{ places?.length === 3 ? '1, 2 und 3' : '1 und 2' }}. Liegen deine Teile woanders, holst du sie zuerst dorthin
              und machst das danach rückgängig. „Nur mit“ nennt die Seiten, die beim Holen die schon geholten Teile nicht
              verschieben.
            </p>
          </template>
          <div class="picture-and-recipe">
            <ol class="recipe">
              <li v-for="r in step.recipe" :key="r.text" :class="{ plain: !r.at }">
                <template v-if="r.at && places">
                  <b :class="['spot', `spot-${r.at}`]">{{ r.at }}</b>
                  <span>{{ r.text }} <strong>{{ PLACE_NAMES[places[r.at - 1]!] }}</strong></span>
                </template>
                <span v-else>{{ r.text }}</span>
                <span v-if="r.faces" class="only">
                  <template v-if="r.at">nur mit</template>
                  <MoveTiles class="small" :moves="r.faces.join(' ')" />
                </span>
              </li>
            </ol>
          </div>
          <p v-if="step.tip" class="feedback">💡 {{ step.tip }}</p>

          <template v-if="step.id === 'parity'">
            <h2>Beispiel für eine Kette</h2>
            <table class="chain-example">
              <thead>
                <tr><th>Du schaust auf</th><th>Dort sitzt</th><th>Das Teil gehört nach</th></tr>
              </thead>
              <tbody>
                <tr v-for="row in CHAIN_EXAMPLE" :key="row.place">
                  <td>{{ PLACE_NAMES[row.place] }}</td>
                  <td><span class="dots"><i v-for="c in colors(row.holds)" :key="c" :style="{ background: c }" /></span></td>
                  <td>{{ PLACE_NAMES[row.holds] }}</td>
                </tr>
              </tbody>
            </table>
            <p>
              Die letzte Zeile führt zurück zum Start (oben vorne rechts): Die Kette ist zu. Sie hat 3 Ecken und zählt 2.
              Ob ein Teil verdreht sitzt, ist hier egal, nur seine drei Farben zählen.
            </p>
          </template>

          <div class="row">
            <button v-if="index < STEPS.length - 1" type="button" class="primary big" @click="go(index + 1)">Weiter →</button>
            <button type="button" class="big" @click="go(index - 1)">Zurück</button>
            <RouterLink :to="`/stufe/${step.stage}`" class="button big">Üben</RouterLink>
          </div>
        </section>

        <ToolDemo
          v-if="step.effect && step.example"
          :key="step.id"
          :tool="step.tools[0]!.moves"
          :moves="step.example.moves"
          :story="step.example.caption"
        />
        <DemoView v-else-if="step.example" :key="step.id" v-bind="step.example" />
      </div>
    </template>
  </div>
</template>
