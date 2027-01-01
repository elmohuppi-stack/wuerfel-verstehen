/** Fortschritt: erledigte Aufgaben, gespeichert im Browser. */
import { reactive } from 'vue'

const KEY = 'wuerfel-verstehen.done'

function load(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(value) ? value.filter((v) => typeof v === 'string') : []
  } catch {
    return []
  }
}

const done = reactive(new Set<string>(load()))

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify([...done]))
  } catch {
    // Ohne Speicher gilt der Fortschritt nur bis zum Neuladen.
  }
}

export const progress = {
  has: (id: string) => done.has(id),
  complete(id: string) {
    if (done.has(id)) return
    done.add(id)
    save()
  },
  reset() {
    done.clear()
    save()
  },
}
