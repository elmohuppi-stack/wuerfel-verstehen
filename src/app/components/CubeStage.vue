<script setup lang="ts">
/** 3D-Würfel, auf Wunsch mit dem Netz daneben. */
import { onMounted, onUnmounted, ref, shallowRef, watch } from 'vue'
import { applyMove, type Cube, type Move } from '../../engine'
import { CubeView } from '../../view/CubeView'
import CubeNet from './CubeNet.vue'

const props = withDefaults(
  defineProps<{
    cube: Cube
    move?: Move | null
    highlight?: ReadonlySet<number> | null
    selected?: number | null
    net?: boolean
  }>(),
  { move: null, highlight: null, selected: null, net: false },
)
const emit = defineEmits<{ pick: [slot: number] }>()

const host = ref<HTMLElement>()
const failed = ref(false)
let view: CubeView | null = null
const shown = shallowRef<Cube>(props.cube)
const showNet = ref(props.net)

const marks = () => ({ highlight: props.highlight, selected: props.selected })

onMounted(() => {
  try {
    view = new CubeView(host.value!, (slot) => emit('pick', slot))
    view.show(props.cube, marks())
  } catch {
    failed.value = true
    showNet.value = true
  }
})
onUnmounted(() => view?.dispose())

watch(
  () => [props.cube, props.highlight, props.selected] as const,
  ([cube]) => {
    const before = shown.value
    shown.value = cube
    const move = props.move
    // Animiert wird nur, wenn der Zug wirklich vom gezeigten zum neuen Zustand führt.
    const animate =
      move &&
      before !== cube &&
      before.size === cube.size &&
      applyMove(before, move).stickers.every((s, i) => s === cube.stickers[i])
    if (animate) view?.play(move, marks())
    else view?.show(cube, marks())
  },
)
</script>

<template>
  <div class="stage">
    <p v-if="failed" class="feedback">Die 3D-Ansicht braucht WebGL. Das Netz unten zeigt alle Seiten.</p>
    <div class="stage-view">
      <div v-show="!failed" ref="host" class="stage-3d" role="img" aria-label="3D-Würfel, mit der Maus oder dem Finger drehbar" />
      <div class="stage-tools">
        <button type="button" @click="view?.resetCamera()">Ansicht zurücksetzen</button>
        <label class="check"><input v-model="showNet" type="checkbox" /> Alle Seiten zeigen</label>
      </div>
    </div>
    <CubeNet v-if="showNet" :cube="cube" :highlight="highlight" :selected="selected" @pick="emit('pick', $event)" />
  </div>
</template>
