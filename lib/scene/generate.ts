/**
 * Prompt → SceneConfig.
 *
 * A small, dependency-free "AI" layer: it reads a natural-language prompt,
 * extracts intent (mood, motion, color, subject), and deterministically builds
 * a SceneConfig. Same prompt → same scene. This keeps the bundle tiny and the
 * build offline-friendly; swap in a real LLM call here later without touching
 * the renderer or the store.
 */

import { Rng, hashString } from './random'
import { PALETTES, type Palette } from './palettes'
import type { SceneConfig, SceneKind } from './types'
import { SCENE_KINDS, KIND_DEFAULTS } from './types'

/** A guaranteed-valid palette, used as an exhaustive fallback. */
const DEFAULT_PALETTE: Palette = PALETTES[0]!

/** Keyword → scene kind hints. A prompt scores each kind; highest wins. */
const KIND_HINTS: Record<SceneKind, string[]> = {
  flowfield: [
    'flow', 'flowfield', 'flow field', 'fluid', 'wind', 'current', 'drift',
    'smoke', 'ink', 'river', 'stream', 'organic', 'tentacle', 'hair',
  ],
  particles: [
    'particle', 'particles', 'dust', 'spark', 'star', 'stars', 'galaxy',
    'swarm', 'firefly', 'fireflies', 'cloud', 'bubble', 'bubbles', 'confetti',
  ],
  waves: [
    'wave', 'waves', 'wave interference', 'ocean', 'sea', 'water', 'sound',
    'audio', 'frequency', 'signal', 'pulse', 'ripple', 'radar', 'sonar',
  ],
  tiling: [
    'tile', 'tiles', 'tiling', 'grid', 'geometric', 'geometry', 'mosaic',
    'pattern', 'tessellation', 'crystal', 'kaleidoscope', 'symmetric',
  ],
  orbit: [
    'orbit', 'orbital', 'planet', 'planets', 'solar', 'system', 'gravity',
    'moon', 'saturn', 'ring', 'rings', 'cosmos', 'space', 'revolve',
  ],
  noise: [
    'noise', 'terrain', 'landscape', 'mountain', 'topo', 'topographic',
    'flow field terrain', 'plasma', 'clouds', 'fog', 'heatmap', 'warp',
  ],
}

/** Mood words that nudge palette + speed. */
const MOOD_FAST = ['fast', 'energetic', 'chaotic', 'frenetic', 'electric', 'urgent', 'wild']
const MOOD_SLOW = ['slow', 'calm', 'gentle', 'peaceful', 'meditative', 'floating', 'soft', 'zen']
const MOOD_DARK = ['dark', 'night', 'nocturnal', 'shadow', 'void', 'deep', 'space']
const MOOD_BRIGHT = ['bright', 'light', 'sunny', 'vivid', 'neon', 'glow', 'luminous']

function scoreKind(prompt: string): SceneKind {
  const lower = prompt.toLowerCase()
  let best: SceneKind = 'flowfield'
  let bestScore = -1

  for (const kind of SCENE_KINDS) {
    let score = 0
    for (const hint of KIND_HINTS[kind]) {
      if (lower.includes(hint)) {
        // longer (more specific) hints score higher
        score += hint.length
      }
    }
    if (score > bestScore) {
      bestScore = score
      best = kind
    }
  }

  // tie-break / no-match: derive from prompt hash so it's stable
  if (bestScore === 0) {
    return SCENE_KINDS[hashString(prompt) % SCENE_KINDS.length] as SceneKind
  }
  return best
}

function pickPalette(prompt: string, kind: SceneKind): Palette {
  const lower = prompt.toLowerCase()
  const isDark = MOOD_DARK.some(w => lower.includes(w))
  const isBright = MOOD_BRIGHT.some(w => lower.includes(w))

  // explicit palette name match
  const named = PALETTES.find(p => lower.includes(p.name))
  if (named) return named

  // kind affinity
  const kindAffinity: Record<SceneKind, string> = {
    flowfield: isDark ? 'mono ink' : 'paper & amber',
    particles: isDark ? 'dusk' : 'indigo',
    waves: 'oceanic',
    tiling: isBright ? 'flora' : 'slate',
    orbit: isBright ? 'indigo' : 'dusk',
    noise: isDark ? 'ember' : 'moss',
  }

  const affinity = PALETTES.find(p => p.name === kindAffinity[kind])
  if (affinity) return affinity

  // mood fallback
  if (isDark) return PALETTES.find(p => p.name === 'dusk') ?? DEFAULT_PALETTE
  if (isBright) return PALETTES.find(p => p.name === 'flora') ?? DEFAULT_PALETTE

  // deterministic from prompt
  return PALETTES[hashString(prompt) % PALETTES.length] ?? DEFAULT_PALETTE
}

function tuneParams(prompt: string, kind: SceneConfig['kind'], rng: Rng) {
  const lower = prompt.toLowerCase()
  const src = KIND_DEFAULTS[kind]
  const get = (key: string, fallback: number): number => src[key] ?? fallback
  const base: Record<string, number> = { ...src }
  const fast = MOOD_FAST.some(w => lower.includes(w))
  const slow = MOOD_SLOW.some(w => lower.includes(w))

  // global speed multiplier
  const speedMul = fast ? 1.8 : slow ? 0.45 : 1
  if ('speed' in base) base.speed = +(get('speed', 1) * speedMul).toFixed(2)

  // kind-specific nudges
  if (kind === 'flowfield') {
    let count = Math.round(get('count', 1200) * rng.range(0.7, 1.4))
    if (lower.includes('dense')) count = Math.round(count * 1.8)
    if (lower.includes('sparse')) count = Math.round(count * 0.5)
    base.count = count
  }
  if (kind === 'particles') {
    let count = Math.round(get('count', 600) * rng.range(0.6, 1.6))
    if (lower.includes('many') || lower.includes('dense')) count = Math.round(count * 1.8)
    base.count = count
  }
  if (kind === 'waves') {
    base.layers = Math.round(rng.range(3, 8))
  }
  if (kind === 'tiling') {
    base.divisions = Math.round(rng.range(5, 12))
  }
  if (kind === 'orbit') {
    base.bodies = Math.round(rng.range(4, 11))
  }
  if (kind === 'noise') {
    base.scale = +(get('scale', 3) * rng.range(0.7, 1.5)).toFixed(1)
  }

  return base
}

/** A compact title generated from the kind + a couple of prompt words. */
function makeTitle(prompt: string, kind: SceneKind): string {
  const words = prompt
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .split(/\s+/)
    .filter(w => w.length > 2)
    .slice(0, 3)
  const head = words.length ? words.map(cap).join(' ') : kind
  return head
}

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export interface GenerateInput {
  prompt: string
  /** optional explicit override */
  kind?: SceneKind
}

/**
 * Generate a SceneConfig from a prompt. Deterministic for a given prompt string.
 */
export function generateScene(input: GenerateInput): SceneConfig {
  const prompt = input.prompt.trim()
  if (!prompt) throw new Error('generateScene: empty prompt')

  const kind = input.kind ?? scoreKind(prompt)
  const seed = hashString(prompt + ':' + (input.kind ?? ''))
  const rng = new Rng(seed)
  const palette = pickPalette(prompt, kind)

  const colors = palette.colors
  const background = colors[0] ?? '#14110d'

  return {
    id: `gen_${seed.toString(36)}`,
    title: makeTitle(prompt, kind),
    kind,
    seed,
    palette: colors,
    background,
    params: tuneParams(prompt, kind, rng),
    prompt,
    description: `Generated from “${prompt}”`,
  }
}

/** Suggest a few starter prompts for the empty state. */
export function starterPrompts(): string[] {
  return [
    'calm ocean waves at dusk',
    'dense swirling galaxy of fireflies',
    'geometric crystal tiling, vivid neon',
    'slow drifting ink flow field',
    'solar system with orbital rings',
    'nocturnal noise terrain, deep voids',
    'electric particle swarm, chaotic',
    'meditative ripple interference',
  ]
}
