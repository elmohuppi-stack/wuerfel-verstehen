<script setup lang="ts">
/** Der große Würfel der Startseite: dreht sich von selbst und lässt sich anfassen. */
import { onMounted, onUnmounted, ref } from 'vue'
import { applyMove, invertMoves, parseMoves, solvedCube } from '../../engine'
import { CubeView } from '../../view/CubeView'
import MiniCube from './MiniCube.vue'

const host = ref<HTMLElement>()
const failed = ref(false)
let view: CubeView | null = null
let timer = 0

// Erst verdrehen, dann rückwärts wieder lösen, immer im Kreis.
const mix = parseMoves(3, "R U F' L D' B R' U2 F L'")
const loop = [...mix, ...invertMoves(mix)]
const plain = { highlight: null, selected: null }

onMounted(() => {
  try {
    view = new CubeView(host.value!, () => {})
  } catch {
    failed.value = true
    return
  }
  let cube = solvedCube(3)
  let step = 0
  view.show(cube, plain)
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  timer = window.setInterval(() => {
    const move = loop[step++ % loop.length]!
    cube = applyMove(cube, move)
    view?.play(move, plain)
  }, 750)
})
onUnmounted(() => {
  window.clearInterval(timer)
  view?.dispose()
})
</script>

<template>
  <MiniCube v-if="failed" :picture="4" class="hero-cube" />
  <div v-show="!failed" ref="host" class="hero-cube" role="img" aria-label="Ein Zauberwürfel, der sich dreht" />
</template>
