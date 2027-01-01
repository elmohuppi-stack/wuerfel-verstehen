<script setup lang="ts">
/** Hinweise einzeln aufdecken: erst die Idee, zuletzt die Züge. */
import { ref } from 'vue'

defineProps<{ hints: string[] }>()
const shown = ref(0)
</script>

<template>
  <div v-if="hints.length" class="hints">
    <button v-if="shown < hints.length" type="button" @click="shown++">Hinweis {{ shown + 1 }} von {{ hints.length }} zeigen</button>
    <p v-for="h in hints.slice(0, shown)" :key="h">{{ h }}</p>
  </div>
</template>
