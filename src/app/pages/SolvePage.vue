<script setup lang="ts">
/** Der Lösungsweg: eine bunte Übersicht, dann ein Schritt nach dem anderen. */
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { STICKER_COLORS } from '../../view/colors'
import ChainDiagram from '../components/ChainDiagram.vue'
import MiniCube from '../components/MiniCube.vue'
import MoveTiles from '../components/MoveTiles.vue'
import PieceDiagram from '../components/PieceDiagram.vue'
import DemoView from '../components/tasks/DemoView.vue'
import ToolDiagram from '../components/ToolDiagram.vue'
import { PLACE_NAMES, STEPS } from '../lessons/guide'

const route = useRoute()
const router = useRouter()
/** -1 ist die Übersicht. */
const index = computed(() => STEPS.findIndex((s) => s.id === route.query.schritt))
const step = computed(() => STEPS[index.value])
/** Die Plätze des Werkzeugs, für das Diagramm. */
const places = computed(() => step.value?.tools[0]?.places)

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
          <div class="guide-head">
            <MiniCube :picture="step.picture" />
            <div>
              <h1>{{ step.title }}</h1>
              <p class="muted">{{ step.goal }}</p>
            </div>
          </div>

          <div v-for="tool in step.tools" :key="tool.moves" class="tool">
            <strong>🔧 {{ tool.name ?? 'Werkzeug' }}</strong>
            <MoveTiles :class="{ small: step.tools.length > 1 }" :moves="tool.moves" />
          </div>

          <ChainDiagram v-if="step.chain" :labels="step.chain" />
          <PieceDiagram v-if="step.id === 'big'" />

          <div class="picture-and-recipe">
            <ToolDiagram v-if="places" :places="places" :cycle="places.length === 3" />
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

          <div class="row">
            <button v-if="index < STEPS.length - 1" type="button" class="primary big" @click="go(index + 1)">Weiter →</button>
            <button type="button" class="big" @click="go(index - 1)">Zurück</button>
            <RouterLink :to="`/stufe/${step.stage}`" class="button big">Üben</RouterLink>
          </div>
        </section>

        <DemoView v-if="step.example" :key="step.id" v-bind="step.example" />
      </div>
    </template>
  </div>
</template>
