<script setup lang="ts">
/** Freies Experimentieren mit allen vier Würfeln. */
import { computed, ref, watch } from 'vue'
import {
  apply,
  changedPieces,
  countByKind,
  formatMoves,
  geometry,
  isSolved,
  locatePiece,
  misplacedPieces,
  oddParity,
  scramble,
  solvedCube,
  type CubeSize,
} from '../../engine'
import CubeStage from '../components/CubeStage.vue'
import Explainer from '../components/Explainer.vue'
import MovePad from '../components/MovePad.vue'
import SizePicker from '../components/SizePicker.vue'
import { KIND_NAMES, describeCounts, describePosition } from '../describe'
import { usePlayer } from '../player'

const size = ref<CubeSize>(3)
const player = usePlayer()
const mode = ref<'none' | 'changed' | 'wrong'>('none')
const tracked = ref<number | null>(null)

watch(size, (s) => {
  player.load(solvedCube(s))
  tracked.value = null
})

const highlight = computed(() => {
  if (mode.value === 'none') return null
  const list = mode.value === 'wrong' ? misplacedPieces(player.cube.value) : changedPieces(player.cube.value, player.start.value)
  return list.length ? new Set(list.map((p) => p.id)) : null
})
const selected = computed(() => (tracked.value === null ? null : locatePiece(player.cube.value, tracked.value).id))
const parity = computed(() =>
  Object.entries(oddParity(player.cube.value))
    .map(([kind, odd]) => `${KIND_NAMES[kind as keyof typeof KIND_NAMES][1]}: ${odd ? 'ungerade' : 'gerade'}`)
    .join(' · '),
)

function pick(slot: number) {
  const id = geometry(size.value).pieceOfSlot[player.cube.value.stickers[slot]!]!
  tracked.value = tracked.value === id ? null : id
}

function mix() {
  player.load(apply(solvedCube(size.value), scramble(size.value)))
}
</script>

<template>
  <div class="columns">
    <Explainer id="labor" title="Was mache ich hier?">
      <p>
        Das Labor ist dein freier Übungswürfel. Es gibt keine Aufgabe und nichts kann kaputtgehen. Du drehst mit den
        Knöpfen neben dem Würfel, mit den Tasten R L U D F B oder indem du eine Zugfolge eintippst.
      </p>
      <p><strong>Dafür ist es gut:</strong></p>
      <ol>
        <li><strong>Einen Zug ausprobieren:</strong> Stelle „Hervorheben“ auf „seit dem Start verändert“ und drehe.</li>
        <li><strong>Ein Teil verfolgen:</strong> Klicke es an und drehe weiter.</li>
        <li>
          <strong>Das Lösen üben:</strong> „Verwürfeln“, dann den Schritten unter
          <RouterLink to="/loesen">Lösen</RouterLink> folgen. Werkzeuge kannst du so eintippen, wie sie dort stehen,
          auch mit Vorbereitung wie [L': [R U R', D]].
        </li>
      </ol>
    </Explainer>
    <section class="card side">
      <h1>Würfellabor</h1>
      <SizePicker v-model="size" />
      <div class="row">
        <button type="button" @click="mix">Verwürfeln</button>
        <button type="button" @click="player.load(solvedCube(size))">Zurücksetzen</button>
      </div>
      <label class="field">Hervorheben
        <select v-model="mode">
          <option value="none">nichts</option>
          <option value="changed">seit dem Start verändert</option>
          <option value="wrong">falsch liegende Teile</option>
        </select>
      </label>
      <p class="feedback">{{ isSolved(player.cube.value) ? 'Gelöst.' : 'Falsch liegend: ' + describeCounts(countByKind(misplacedPieces(player.cube.value))) }}</p>
      <p class="muted">Parität: {{ parity }}</p>
      <p v-if="selected !== null" class="muted">Gewähltes Teil liegt auf {{ describePosition(size, geometry(size).pieces[selected]!) }}.</p>
      <p v-if="player.moves.value.length" class="muted mono">{{ formatMoves(player.moves.value.slice(-30)) }}</p>
    </section>
    <section class="card main">
      <CubeStage :cube="player.cube.value" :move="player.lastMove.value" :highlight="highlight" :selected="selected" @pick="pick" />
    </section>
    <section class="card pad">
      <MovePad :size="size" @moves="player.push" @undo="player.undo" />
    </section>
  </div>
</template>
