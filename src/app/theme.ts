/** Hell oder dunkel. Ohne eigene Wahl gilt die Einstellung des Systems. */
import { ref } from 'vue'

export type Theme = 'system' | 'light' | 'dark'

// Derselbe Schlüssel steht im Skript in index.html.
const KEY = 'wuerfel-verstehen.theme'

function load(): Theme {
  try {
    const value = localStorage.getItem(KEY)
    return value === 'light' || value === 'dark' ? value : 'system'
  } catch {
    return 'system'
  }
}

export const theme = ref<Theme>(load())

export function setTheme(next: Theme): void {
  theme.value = next
  // Ohne data-theme entscheidet die Media Query in style.css.
  if (next === 'system') delete document.documentElement.dataset.theme
  else document.documentElement.dataset.theme = next
  try {
    if (next === 'system') localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, next)
  } catch {
    // Ohne Speicher gilt die Wahl nur bis zum Neuladen.
  }
}
