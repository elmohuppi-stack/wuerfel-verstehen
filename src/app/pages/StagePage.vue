<script setup lang="ts">
import { computed, ref } from 'vue'
import { useRoute } from 'vue-router'
import ChoiceTaskView from '../components/tasks/ChoiceTaskView.vue'
import CommutatorTaskView from '../components/tasks/CommutatorTaskView.vue'
import CubeTaskView from '../components/tasks/CubeTaskView.vue'
import DemoView from '../components/tasks/DemoView.vue'
import LocateTaskView from '../components/tasks/LocateTaskView.vue'
import { STAGES } from '../lessons/stages'
import { progress } from '../progress'

const route = useRoute()
const stage = computed(() => STAGES.find((s) => s.id === Number(route.params.id)))
const firstOpen = stage.value?.tasks.findIndex((t) => !progress.has(t.id)) ?? 0
/** -1 zeigt die Einführung. */
const index = ref(firstOpen > 0 ? firstOpen : -1)
const task = computed(() => stage.value?.tasks[index.value])
</script>

<template>
  <div v-if="!stage" class="card">Diese Stufe gibt es nicht. <RouterLink to="/lernpfad">Zum Lernpfad</RouterLink></div>
  <div v-else class="stack">
    <div class="row stage-head">
      <h1>{{ stage.title }}</h1>
      <p class="muted">Stufe {{ stage.id }} von {{ STAGES.length }}</p>
    </div>
    <div class="row" role="tablist">
      <button type="button" :class="{ active: index === -1 }" @click="index = -1">Einführung</button>
      <button v-for="(t, i) in stage.tasks" :key="t.id" type="button" :class="{ active: index === i, solved: progress.has(t.id) }" @click="index = i">
        {{ progress.has(t.id) ? '✓ ' : '' }}{{ t.title }}
      </button>
    </div>

    <div v-if="!task" class="columns">
      <section class="card text">
        <p v-for="p in stage.intro" :key="p">{{ p }}</p>
        <button type="button" class="primary" @click="index = 0">Zur ersten Aufgabe</button>
      </section>
      <DemoView v-if="stage.demo" v-bind="stage.demo" />
    </div>

    <template v-else>
      <LocateTaskView v-if="task.type === 'locate'" :key="task.id" :task="task" />
      <CommutatorTaskView v-else-if="task.type === 'commutator'" :key="task.id" :task="task" />
      <ChoiceTaskView v-else-if="task.type === 'choice'" :key="task.id" :task="task" />
      <section v-else-if="task.type === 'trainer'" :key="task.id" class="card text">
        <h2>{{ task.title }}</h2>
        <p>{{ task.text }}</p>
        <p v-if="progress.has(task.id)" class="feedback ok">Geschafft.</p>
        <RouterLink class="button primary" to="/notation">Zum Notations-Trainer</RouterLink>
      </section>
      <CubeTaskView v-else :key="task.id" :task="task" />
    </template>

    <div class="row">
      <button v-if="index >= 0" type="button" @click="index--">Zurück</button>
      <button v-if="index < stage.tasks.length - 1" type="button" @click="index++">Nächste Aufgabe</button>
      <RouterLink v-else-if="stage.id < STAGES.length" class="button" :to="`/stufe/${stage.id + 1}`">Zur nächsten Stufe</RouterLink>
    </div>
  </div>
</template>
