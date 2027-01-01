<script setup lang="ts">
import { formatMove } from '../../engine'
import type { Player } from '../player'

defineProps<{ player: Player }>()
</script>

<template>
  <div v-if="player.moves.value.length" class="playback">
    <strong>Zug {{ player.step.value }} von {{ player.moves.value.length }}</strong>
    <div class="chips">
      <button
        v-for="(m, i) in player.moves.value"
        :key="i"
        type="button"
        :class="['chip', { done: i < player.step.value }]"
        @click="player.jump(i + 1)"
      >
        {{ formatMove(m) }}
      </button>
    </div>
    <div class="row">
      <button type="button" @click="player.jump(0)">Anfang</button>
      <button type="button" @click="player.previous()">Zurück</button>
      <button type="button" class="primary" @click="player.next()">Weiter</button>
      <button type="button" @click="player.play()">{{ player.playing.value ? 'Anhalten' : 'Abspielen' }}</button>
    </div>
  </div>
</template>
