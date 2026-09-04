/**
 * Curated palettes for generated scenes.
 * Each entry: [background, ...swatches]. Index 0 is the canvas background.
 */

export interface Palette {
  name: string
  colors: string[]
}

export const PALETTES: Palette[] = [
  { name: 'paper & amber', colors: ['#f4f1ea', '#14110d', '#d95700', '#8a8272', '#c4bbab'] },
  { name: 'oceanic', colors: ['#eef3f6', '#0b3d4d', '#1f8aaa', '#7bb8c9', '#cfe4ec'] },
  { name: 'dusk', colors: ['#1a1530', '#f0e6ff', '#ff6b6b', '#c56cf0', '#ffd93d'] },
  { name: 'moss', colors: ['#edf2e8', '#14331a', '#3a7d2c', '#88b04b', '#c4d8a0'] },
  { name: 'coral', colors: ['#fff5f0', '#3d0f0f', '#ff5c3a', '#ff9f1c', '#ffd6c0'] },
  { name: 'mono ink', colors: ['#fbfaf6', '#14110d', '#4a443a', '#8a8272', '#c4bbab'] },
  { name: 'indigo', colors: ['#f0f0ff', '#1b1b4b', '#4b4bd9', '#8b8bf0', '#c4c4ff'] },
  { name: 'ember', colors: ['#1c1208', '#ffe8c2', '#ff8a00', '#d95700', '#7a2d00'] },
  { name: 'slate', colors: ['#f2f4f6', '#1e2730', '#4a6578', '#8aa0b0', '#c4d2dc'] },
  { name: 'flora', colors: ['#f4f6ef', '#223d1a', '#e04254', '#f2a73b', '#6fae5f'] },
]

/** Parse a hex color into an [r, g, b] tuple. */
export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  const full = h.length === 3 ? h.split('').map(c => c + c).join('') : h
  const n = parseInt(full, 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

/** Linearly interpolate between two hex colors. */
export function mix(a: string, b: string, t: number): string {
  const [ar, ag, ab] = hexToRgb(a)
  const [br, bg, bb] = hexToRgb(b)
  const r = Math.round(ar + (br - ar) * t)
  const g = Math.round(ag + (bg - ag) * t)
  const bl = Math.round(ab + (bb - ab) * t)
  return `rgb(${r}, ${g}, ${bl})`
}

/** Convert rgb tuple + alpha to a css color string. */
export function rgba(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}
