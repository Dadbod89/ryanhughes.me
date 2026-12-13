import { scarves } from './milo.js'
import { prices } from './game.js'
const key = 'milo-on-guard-v1'
export const stats = { best: 0, night: 0, fish: 0, scarf: 0, muted: false }
try {
  const saved = JSON.parse(localStorage.getItem(key))
  if (saved) {
    for (let k of ['best', 'night', 'fish', 'scarf'])
      if (Number.isSafeInteger(saved[k]) && saved[k] >= 0) stats[k] = saved[k]
    if (!(prices[stats.scarf] <= stats.fish)) stats.scarf = 0
    stats.muted = !!saved.muted
  }
} catch {}
export function save() {
  try {
    localStorage.setItem(key, JSON.stringify(stats))
  } catch {}
}
export const scarfColor = () => scarves[stats.scarf].colors[2]
