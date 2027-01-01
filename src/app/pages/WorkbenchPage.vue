<script setup lang="ts">
/** Kommutator-Werkbank: A und B wählen und sehen, was sich ändert. */
import { computed, ref, watch } from 'vue'
import {
  apply,
  changedInLayer,
  changedPieces,
  countByKind,
  invertMoves,
  locatePiece,
  geometry,
  parseMoves,
  solvedCube,
  type CubeSize,
  type Move,
  type Piece,
} from '../../engine'
import CubeStage from '../components/CubeStage.vue'
import Explainer from '../components/Explainer.vue'
import Playback from '../components/Playback.vue'
import SizePicker from '../components/SizePicker.vue'
import { describeCounts, describePosition } from '../describe'
import { usePlayer } from '../player'

const PRESETS: { label: string; a: string; b: string; sizes: CubeSize[] }[] = [
  { label: '3 Ecken', a: "R U R'", b: 'D', sizes: [2, 3, 4, 5] },
  { label: '3 Mittelkanten', a: "U R U'", b: 'M', sizes: [3, 5] },
  { label: '3 Flügel', a: "R U R'", b: '2D', sizes: [4, 5] },
  { label: '3 X-Zentren', a: 'R', b: "2U 2R 2U'", sizes: [4, 5] },
  { label: '3 Plus-Zentren', a: 'R', b: "2U 3R 2U'", sizes: [5] },
  { label: '2 Ecken verdrehen', a: "R' D R D' R' D R D'", b: 'U', sizes: [2, 3, 4, 5] },
  { label: '2 Kanten kippen', a: "M' U M' U M'", b: 'U2', sizes: [3] },
]

const size = ref<CubeSize>(3)
const a = ref("R U R'")
const b = ref('D')
const highlight = ref(true)
const tracked = ref<number | null>(null)
const player = usePlayer()

const parsed = computed(() => {
  try {
    const first = parseMoves(size.value, a.value)
    const second = parseMoves(size.value, b.value)
    const full: Move[] = [...first, ...second, ...invertMoves(first), ...invertMoves(second)]
    return { first, second, full, error: '' }
  } catch (e) {
    return { first: [], second: [], full: [] as Move[], error: (e as Error).message }
  }
})

watch(
  () => parsed.value,
  ({ full }) => {
    player.load(solvedCube(size.value), full)
    tracked.value = null
  },
  { immediate: true },
)

const total = computed<Piece[]>(() => changedPieces(apply(solvedCube(size.value), parsed.value.full)))
const shownChanged = computed(() => {
  const ids = changedPieces(player.cube.value).map((p) => p.id)
  return highlight.value && ids.length ? new Set(ids) : null
})
const selected = computed(() =>
  tracked.value === null ? null : locatePiece(player.cube.value, tracked.value).id,
)

const overlap = computed(() => {
  const { first, second } = parsed.value
  const rule = (single: string, other: Move[], singleName: string, otherName: string) => {
    const moves = parseMoves(size.value, single)
    if (moves.length !== 1 || !other.length) return null
    const pieces = changedInLayer(size.value, other, single)
    const what = pieces.length === 1 ? 'genau 1 Teil' : `${pieces.length} Teile (${describeCounts(countByKind(pieces))})`
    return `In der Schicht von ${singleName} ändert ${otherName} ${what}.`
  }
  if (!first.length || !second.length) return ''
  return rule(b.value, first, 'B', 'A') ?? rule(a.value, second, 'A', 'B') ?? 'A und B sind beide mehrzügig. Prüfe selbst, in welchen Teilen sie sich treffen.'
})

const path = computed(() => {
  if (tracked.value === null) return []
  let cube = solvedCube(size.value)
  const places = [describePosition(size.value, geometry(size.value).pieces[tracked.value]!)]
  for (const move of parsed.value.full) {
    cube = apply(cube, [move])
    const place = describePosition(size.value, locatePiece(cube, tracked.value))
    if (place !== places.at(-1)) places.push(place)
  }
  return places
})

function pick(slot: number) {
  const { pieceOfSlot, slots } = geometry(size.value)
  // Gewählt wird das Teil, das gerade dort liegt.
  const id = pieceOfSlot[player.cube.value.stickers[slot]!]!
  tracked.value = tracked.value === id || !slots[slot] ? null : id
}

function preset(p: (typeof PRESETS)[number]) {
  a.value = p.a
  b.value = p.b
}

function setSize(next: CubeSize) {
  const current = PRESETS.find((p) => p.a === a.value && p.b === b.value)
  if (!current?.sizes.includes(next)) preset(PRESETS.find((p) => p.sizes.includes(next))!)
  size.value = next
}
</script>

<template>
  <div class="columns">
    <Explainer id="werkbank" title="Was mache ich hier?">
      <p>
        Die Werkbank ist die Werkstatt für <strong>Werkzeuge</strong>: kurze Zugfolgen, die nur wenige Teile bewegen.
        Genau solche Folgen brauchst du beim <RouterLink to="/loesen">Lösen</RouterLink>. Hier siehst du, warum sie
        wirken, und kannst eigene erfinden. Zum Lösen selbst musst du nichts davon tun.
      </p>
      <p><strong>Probiere es so:</strong></p>
      <ol>
        <li>Wähle „3 Ecken“. Drücke „Anfang“, dann „Abspielen“.</li>
        <li>Am Ende sind nur die hell gezeigten Teile verändert, alles Dunkle ist wie vorher.</li>
        <li>Klicke ein helles Teil an und lies rechts, welchen Weg es nimmt.</li>
        <li>Ändere B von D in D' oder D2, drücke die Eingabetaste und vergleiche.</li>
      </ol>
      <p>
        <strong>Die Regel dahinter:</strong> Gerechnet wird A B A' B' (erst A, dann B, dann beides zurück). Wenn A in
        der Schicht, die B dreht, genau ein Teil austauscht, bewegen sich am Ende genau drei Teile.
      </p>
    </Explainer>
    <section class="card side">
      <h1>Kommutator-Werkbank</h1>
      <SizePicker :model-value="size" @update:model-value="setSize" />
      <div class="row">
        <button v-for="p in PRESETS.filter((x) => x.sizes.includes(size))" :key="p.label" type="button" @click="preset(p)">
          {{ p.label }}
        </button>
      </div>
      <label class="field">A (vorbereiten)<input v-model.lazy="a" class="mono big" spellcheck="false" /></label>
      <label class="field">B (tauschen)<input v-model.lazy="b" class="mono big" spellcheck="false" /></label>
      <p v-if="parsed.error" class="error" role="alert">{{ parsed.error }}</p>
      <p class="muted">Nach dem Tippen die Eingabetaste drücken. Klicke ein Feld an, um ein Teil zu verfolgen.</p>
    </section>

    <section class="card main">
      <CubeStage :cube="player.cube.value" :move="player.lastMove.value" :highlight="shownChanged" :selected="selected" @pick="pick" />
      <label class="check"><input v-model="highlight" type="checkbox" /> Nur veränderte Teile hervorheben</label>
    </section>

    <section class="card side">
      <div>
        <p class="muted">Ergebnis von A B A' B'</p>
        <p class="result">{{ total.length ? describeCounts(countByKind(total)) + ' ändern sich' : 'Nichts ändert sich' }}</p>
      </div>
      <p v-if="overlap" class="feedback">{{ overlap }}</p>
      <p v-if="path.length" class="feedback">Weg des gewählten Teils: {{ path.join(' → ') }}</p>
      <Playback :player="player" />
    </section>
  </div>
</template>
