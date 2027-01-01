/** Three.js-Darstellung eines Würfels. Rechnet nichts selbst, zeigt nur Zustände der Engine. */
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import {
  FACE_AXIS,
  applyMove,
  colorAt,
  geometry,
  normalOf,
  type Cube,
  type CubeSize,
  type Move,
} from '../engine'
import { STICKER_COLORS } from './colors'

export interface Marks {
  /** Teile, die hell bleiben; alle anderen werden abgedunkelt. null = alles hell. */
  highlight: ReadonlySet<number> | null
  /** Teil mit Umrandung. */
  selected: number | null
}

const DIM = new THREE.Color('#2a2c31')

function roundedSquare(size: number, radius: number): THREE.ShapeGeometry {
  const h = size / 2
  const shape = new THREE.Shape()
  shape.moveTo(-h + radius, -h)
  shape.lineTo(h - radius, -h)
  shape.quadraticCurveTo(h, -h, h, -h + radius)
  shape.lineTo(h, h - radius)
  shape.quadraticCurveTo(h, h, h - radius, h)
  shape.lineTo(-h + radius, h)
  shape.quadraticCurveTo(-h, h, -h, h - radius)
  shape.lineTo(-h, -h + radius)
  shape.quadraticCurveTo(-h, -h, -h + radius, -h)
  return new THREE.ShapeGeometry(shape)
}

export class CubeView {
  private readonly renderer: THREE.WebGLRenderer
  private readonly scene = new THREE.Scene()
  private readonly camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100)
  private readonly controls: OrbitControls
  private readonly observer: ResizeObserver
  private readonly raycaster = new THREE.Raycaster()

  private size: CubeSize = 3
  private cubies: THREE.Group[] = []
  private stickers: THREE.Mesh<THREE.ShapeGeometry, THREE.MeshBasicMaterial>[] = []
  private outlines: THREE.Mesh[] = []
  private cube: Cube | null = null
  private marks: Marks = { highlight: null, selected: null }
  private frame = 0
  private finishAnimation: (() => void) | null = null

  /** Dauer einer Vierteldrehung in Millisekunden. */
  duration = 320

  constructor(
    private readonly host: HTMLElement,
    onPick: (slot: number) => void,
  ) {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    host.appendChild(this.renderer.domElement)
    this.renderer.domElement.style.touchAction = 'none'

    this.controls = new OrbitControls(this.camera, this.renderer.domElement)
    this.controls.enablePan = false
    this.controls.enableZoom = false
    this.controls.addEventListener('change', () => this.render())

    // Nur ein Klick ohne Ziehen wählt ein Feld aus.
    let down = { x: 0, y: 0 }
    this.renderer.domElement.addEventListener('pointerdown', (e) => (down = { x: e.clientX, y: e.clientY }))
    this.renderer.domElement.addEventListener('pointerup', (e) => {
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return
      const rect = this.renderer.domElement.getBoundingClientRect()
      const pointer = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1,
      )
      this.raycaster.setFromCamera(pointer, this.camera)
      const hit = this.raycaster.intersectObjects(this.cubies, true)[0]
      const slot = hit?.object.userData.slot as number | undefined
      if (slot !== undefined) onPick(slot)
    })

    this.observer = new ResizeObserver(() => this.resize())
    this.observer.observe(host)
    this.resize()
  }

  resetCamera(): void {
    // Die Raumdiagonale des Würfels muss ins Bild passen, auch in schmalen Rahmen.
    const distance = this.size * 3.25 * Math.max(1, 1 / this.camera.aspect)
    this.camera.position.set(0.55, 0.5, 0.68).normalize().multiplyScalar(distance)
    this.controls.target.set(0, 0, 0)
    this.controls.update()
    this.render()
  }

  /** Zeigt einen Zustand sofort. */
  show(cube: Cube, marks: Marks): void {
    this.finishAnimation?.()
    if (cube.size !== this.size || this.cubies.length === 0) this.build(cube.size)
    this.cube = cube
    this.marks = marks
    this.paint()
  }

  /** Dreht vom gezeigten Zustand aus um `move` und zeigt danach das Ergebnis. */
  play(move: Move, marks: Marks): void {
    this.finishAnimation?.()
    if (!this.cube) return
    const next = applyMove(this.cube, move)
    const { axis, sign } = FACE_AXIS[move.face]
    const pivot = new THREE.Group()
    this.scene.add(pivot)
    const moving = this.cubies.filter((cubie) => {
      const coordinate = (cubie.userData.position as number[])[axis]!
      const layer = (this.size - 1 - sign * coordinate) / 2 + 1
      return layer >= move.from && layer <= move.to
    })
    moving.forEach((cubie) => pivot.add(cubie))

    const quarter = move.turns === 3 ? -1 : move.turns
    const angle = -sign * quarter * (Math.PI / 2)
    const axisName = (['x', 'y', 'z'] as const)[axis]
    const duration = this.duration * Math.abs(quarter)
    const start = performance.now()
    let handle = 0

    const finish = () => {
      cancelAnimationFrame(handle)
      this.finishAnimation = null
      moving.forEach((cubie) => this.scene.add(cubie))
      this.scene.remove(pivot)
      this.cube = next
      this.marks = marks
      this.paint()
    }
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      pivot.rotation[axisName] = angle * (t * t * (3 - 2 * t))
      this.render()
      if (t < 1) handle = requestAnimationFrame(step)
      else finish()
    }
    this.finishAnimation = finish
    handle = requestAnimationFrame(step)
  }

  dispose(): void {
    this.finishAnimation?.()
    cancelAnimationFrame(this.frame)
    this.observer.disconnect()
    this.controls.dispose()
    this.clear()
    this.renderer.dispose()
    this.renderer.forceContextLoss()
    this.renderer.domElement.remove()
  }

  private clear(): void {
    const disposed = new Set<{ dispose(): void }>()
    for (const cubie of this.cubies) {
      cubie.traverse((object) => {
        if (!(object instanceof THREE.Mesh)) return
        disposed.add(object.geometry)
        disposed.add(object.material as THREE.Material)
      })
      this.scene.remove(cubie)
    }
    disposed.forEach((d) => d.dispose())
    this.cubies = []
    this.stickers = []
    this.outlines = []
  }

  private build(size: CubeSize): void {
    this.clear()
    this.size = size
    const { pieces, slots } = geometry(size)
    const body = new THREE.BoxGeometry(0.98, 0.98, 0.98)
    const black = new THREE.MeshBasicMaterial({ color: '#15161a' })
    const face = roundedSquare(0.86, 0.12)
    const ring = roundedSquare(0.99, 0.16)
    const ringColor = new THREE.MeshBasicMaterial({ color: '#ff2bd6' })

    for (const piece of pieces) {
      const cubie = new THREE.Group()
      cubie.userData.position = piece.position
      const center = new THREE.Vector3(...piece.position).multiplyScalar(0.5)
      const box = new THREE.Mesh(body, black)
      box.position.copy(center)
      cubie.add(box)

      for (const slot of piece.slots) {
        const normal = new THREE.Vector3(...normalOf(slots[slot]!.face))
        const turn = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), normal)

        const sticker = new THREE.Mesh(face, new THREE.MeshBasicMaterial())
        sticker.position.copy(center).addScaledVector(normal, 0.502)
        sticker.quaternion.copy(turn)
        sticker.userData.slot = slot
        cubie.add(sticker)
        this.stickers[slot] = sticker

        const outline = new THREE.Mesh(ring, ringColor)
        outline.position.copy(center).addScaledVector(normal, 0.497)
        outline.quaternion.copy(turn)
        outline.visible = false
        cubie.add(outline)
        this.outlines[slot] = outline
      }
      this.cubies.push(cubie)
      this.scene.add(cubie)
    }
    this.resetCamera()
  }

  private paint(): void {
    const cube = this.cube
    if (!cube) return
    const { pieceOfSlot } = geometry(cube.size)
    const { highlight, selected } = this.marks
    this.stickers.forEach((sticker, slot) => {
      const piece = pieceOfSlot[slot]!
      const color = sticker.material.color.set(STICKER_COLORS[colorAt(cube, slot)])
      if (highlight && !highlight.has(piece)) color.lerp(DIM, 0.82)
      this.outlines[slot]!.visible = piece === selected
    })
    this.render()
  }

  private resize(): void {
    const { clientWidth: width, clientHeight: height } = this.host
    if (!width || !height) return
    this.renderer.setSize(width, height, false)
    this.renderer.domElement.style.width = '100%'
    this.renderer.domElement.style.height = '100%'
    this.camera.aspect = width / height
    this.camera.updateProjectionMatrix()
    this.render()
  }

  private render(): void {
    cancelAnimationFrame(this.frame)
    this.frame = requestAnimationFrame(() => this.renderer.render(this.scene, this.camera))
  }
}
