<script setup lang="ts">
/**
 * Vorführung zu einem Werkzeug: wahlweise nur das Werkzeug oder mit Holen und Zurück.
 * Die betroffenen Teile bleiben hell, auch während sie wandern.
 */
import { computed, ref, watch } from 'vue'
import { apply, changedPieces, formatMove, invertMoves, locatePiece, parseMoves, solvedCube } from '../../engine'
import { usePlayer } from '../player'
import CubeStage from './CubeStage.vue'

const props = defineProps<{ tool: string; moves: string; story: string }>()

const tool = parseMoves(3, props.tool)
const full = parseMoves(3, props.moves)
/** Anzahl der Züge zum Holen; `moves` ist [Holen: Werkzeug]. */
const setup = (full.length - tool.length) / 2

const player = usePlayer()
const withSetup = ref(false)
const ids = ref<number[]>([])

watch(
  withSetup,
  (on) => {
    const list = on ? full : tool
    const start = apply(solvedCube(3), invertMoves(list))
    ids.value = changedPieces(start).map((p) => p.id)
    player.load(start, list, 0)
  },
  { immediate: true },
)

const highlight = computed(() => new Set(ids.value.map((id) => locatePiece(player.cube.value, id).id)))

const groups = computed(() => {
  const n = withSetup.value ? setup : 0
  const chips = player.moves.value.map((m, i) => ({ text: formatMove(m), at: i + 1 }))
  return [
    { label: 'Holen', chips: chips.slice(0, n) },
    { label: 'Werkzeug', chips: chips.slice(n, chips.length - n) },
    { label: 'Zurück', chips: chips.slice(chips.length - n) },
  ].filter((g) => g.chips.length)
})

const now = computed(() => {
  const step = player.step.value
  const total = player.moves.value.length
  const n = withSetup.value ? setup : 0
  if (step === 0) return `Vorher: Die ${ids.value.length} hellen Teile sind falsch, der Rest stimmt.`
  if (step === total) return 'Nachher: Alles stimmt.'
  if (step <= n) return 'Holen: Das fehlende Teil kommt auf seinen Werkzeugplatz.'
  if (step <= total - n) return 'Werkzeug läuft.'
  return 'Zurück: Das Holen wird rückgängig gemacht.'
})
</script>

<template>
  <section class="card main">
    <h2>Zum Anschauen</h2>
    <div class="row">
      <button type="button" :class="{ active: !withSetup }" :aria-pressed="!withSetup" @click="withSetup = false">
        a) Nur das Werkzeug
      </button>
      <button type="button" :class="{ active: withSetup }" :aria-pressed="withSetup" @click="withSetup = true">
        b) Mit Holen und Zurück
      </button>
    </div>
    <p>{{ withSetup ? story : 'Die Teile liegen schon auf den Werkzeugplätzen. Holen ist nicht nötig.' }}</p>

    <div class="tiles">
      <div v-for="g in groups" :key="g.label" class="tile-group">
        <div class="tile-row">
          <button
            v-for="c in g.chips"
            :key="c.at"
            type="button"
            :class="['chip', { done: c.at <= player.step.value }]"
            @click="player.jump(c.at)"
          >
            {{ c.text }}
          </button>
        </div>
        <small class="muted">{{ g.label }}</small>
      </div>
    </div>
    <div class="row">
      <button type="button" @click="player.jump(0)">Anfang</button>
      <button type="button" @click="player.previous()">Zurück</button>
      <button type="button" class="primary" @click="player.next()">Weiter</button>
      <button type="button" @click="player.play()">{{ player.playing.value ? 'Anhalten' : 'Abspielen' }}</button>
    </div>
    <p class="feedback">{{ now }}</p>
    <CubeStage :cube="player.cube.value" :move="player.lastMove.value" :highlight="highlight" net />
  </section>
</template>
