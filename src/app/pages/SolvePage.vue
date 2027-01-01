<script setup lang="ts">
/** Der Lösungsweg, ein Schritt nach dem anderen. */
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import DemoView from '../components/tasks/DemoView.vue'
import { STEPS } from '../lessons/guide'

const route = useRoute()
const router = useRouter()
const index = computed(() => Math.max(0, STEPS.findIndex((s) => s.id === route.query.schritt)))
const step = computed(() => STEPS[index.value]!)

const go = (i: number) => router.replace({ query: { schritt: STEPS[i]!.id } })
</script>

<template>
  <div class="columns">
    <div class="row steps" role="tablist" aria-label="Schritte">
      <button v-for="(s, i) in STEPS" :key="s.id" type="button" :class="{ active: i === index }" @click="go(i)">
        {{ s.title }}
      </button>
    </div>

    <section class="card guide">
      <div>
        <h1>{{ step.title }}</h1>
        <p class="muted">Ziel: {{ step.goal }}</p>
      </div>
      <p v-for="p in step.text" :key="p">{{ p }}</p>
      <p v-if="step.tool" class="feedback">
        Werkzeug: <strong class="mono">{{ step.tool.moves }}</strong><br />
        Wirkung: <span class="mono">{{ step.tool.effect }}</span>
      </p>
      <ol>
        <li v-for="r in step.recipe" :key="r">{{ r }}</li>
      </ol>
      <div class="row">
        <button v-if="index > 0" type="button" @click="go(index - 1)">Zurück</button>
        <button v-if="index < STEPS.length - 1" type="button" class="primary" @click="go(index + 1)">Nächster Schritt</button>
        <RouterLink :to="`/stufe/${step.stage}`" class="button">Dazu üben: Stufe {{ step.stage }}</RouterLink>
      </div>
    </section>

    <DemoView v-if="step.example" :key="step.id" v-bind="step.example" :net="false" />
  </div>
</template>
