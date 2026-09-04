/**
 * Scene renderer.
 *
 * Pure-ish: given a SceneConfig, a canvas 2d context, dimensions, and a time t,
 * draw one frame. All randomness is seeded from config.seed so frames are
 * reproducible. Each kind is a small generative system — the kind of thing a
 * creative coder would sketch in p5 and we ship as a template.
 */

import { Rng } from './random'
import { rgba, mix } from './palettes'
import type { SceneConfig, SceneKind } from './types'
import { KIND_DEFAULTS } from './types'

export interface FrameCtx {
  ctx: CanvasRenderingContext2D
  width: number
  height: number
  /** seconds since start, monotonic */
  t: number
  config: SceneConfig
}

function params(kind: SceneKind, config: SceneConfig): Record<string, number> {
  return { ...KIND_DEFAULTS[kind], ...config.params }
}

/** Read a numeric param, falling back to the kind default. Always a number. */
function num(p: Record<string, number>, key: string, fallback = 1): number {
  const v = p[key]
  return typeof v === 'number' ? v : fallback
}

/** Read a palette swatch by index, clamped to a valid entry. */
function swatch(pal: string[], i: number): string {
  if (pal.length === 0) return '#000000'
  const clamped = Math.min(Math.max(i, 0), pal.length - 1)
  return pal[clamped] ?? pal[0] ?? '#000000'
}

function clear(c: FrameCtx) {
  c.ctx.fillStyle = c.config.background
  c.ctx.fillRect(0, 0, c.width, c.height)
}

/* ------------------------------------------------------------------ */
/* flow field — particles drifting through a curl-ish noise field       */
/* ------------------------------------------------------------------ */

function renderFlowfield(c: FrameCtx) {
  const p = params('flowfield', c.config)
  const rng = new Rng(c.config.seed)
  const count = Math.round(num(p, 'count', 1200))
  const scale = num(p, 'scale', 22)
  const speed = num(p, 'speed', 1)
  const curl = num(p, 'curl', 1)
  const pal = c.config.palette

  // pre-spawn particles
  const pts = Array.from({ length: count }, () => ({
    x: rng.float() * c.width,
    y: rng.float() * c.height,
    life: rng.float(),
    c: rng.pick(pal.slice(1)),
  }))

  // fade trail
  c.ctx.fillStyle = rgba(c.config.background, 0.08)
  c.ctx.fillRect(0, 0, c.width, c.height)

  c.ctx.lineWidth = 1
  const steps = 14
  for (const pt of pts) {
    c.ctx.strokeStyle = rgba(pt.c, 0.5)
    c.ctx.beginPath()
    c.ctx.moveTo(pt.x, pt.y)
    for (let s = 0; s < steps; s++) {
      const nx = pt.x / scale
      const ny = pt.y / scale
      const a
        = (Math.sin(nx + c.t * speed * 0.5)
          + Math.cos(ny * curl + c.t * speed * 0.3)
          + Math.sin((nx + ny) * 0.5 + c.t * 0.2))
        * Math.PI
      pt.x += Math.cos(a) * 1.6
      pt.y += Math.sin(a) * 1.6
      c.ctx.lineTo(pt.x, pt.y)
    }
    c.ctx.stroke()

    // wrap
    pt.life += 0.01
    if (
      pt.x < 0
      || pt.x > c.width
      || pt.y < 0
      || pt.y > c.height
      || pt.life > 1
    ) {
      pt.x = rng.float() * c.width
      pt.y = rng.float() * c.height
      pt.life = 0
      pt.c = pal.length > 1 ? rng.pick(pal.slice(1)) : (pal[0] ?? '#14110d')
    }
  }
}

/* ------------------------------------------------------------------ */
/* particle system — swirling attractor cloud                          */
/* ------------------------------------------------------------------ */

function renderParticles(c: FrameCtx) {
  const p = params('particles', c.config)
  const rng = new Rng(c.config.seed)
  const count = Math.round(num(p, 'count', 600))
  const size = num(p, 'size', 1.4)
  const speed = num(p, 'speed', 1)
  const swirl = num(p, 'swirl', 0.6)
  const pal = c.config.palette
  const cx = c.width / 2
  const cy = c.height / 2

  c.ctx.fillStyle = rgba(c.config.background, 0.12)
  c.ctx.fillRect(0, 0, c.width, c.height)

  for (let i = 0; i < count; i++) {
    const seedAngle = (i / count) * Math.PI * 2 + rng.float() * 0.4
    const seedR = rng.float() * Math.min(c.width, c.height) * 0.45
    const orbit = 0.3 + rng.float() * 0.7
    const a = seedAngle + c.t * speed * orbit * swirl
    const r
      = seedR
        + Math.sin(c.t * speed * orbit + i) * 30
        + Math.cos(c.t * 0.5 + seedAngle) * 20
    const x = cx + Math.cos(a) * r
    const y = cy + Math.sin(a) * r
    const shade = 0.3 + 0.7 * Math.abs(Math.sin(c.t * 0.5 + i))
    c.ctx.fillStyle = rgba(swatch(pal, (i % (pal.length - 1)) + 1), shade * 0.8)
    c.ctx.beginPath()
    c.ctx.arc(x, y, size * (0.6 + shade), 0, Math.PI * 2)
    c.ctx.fill()
  }
}

/* ------------------------------------------------------------------ */
/* wave interference — layered sine curves                             */
/* ------------------------------------------------------------------ */

function renderWaves(c: FrameCtx) {
  const p = params('waves', c.config)
  const layers = Math.round(num(p, 'layers', 5))
  const amp = num(p, 'amplitude', 40)
  const freq = num(p, 'frequency', 1)
  const speed = num(p, 'speed', 1)
  const pal = c.config.palette

  clear(c)

  for (let l = 0; l < layers; l++) {
    const phase = (l / layers) * Math.PI * 2
    const yBase = (c.height / (layers + 1)) * (l + 1)
    c.ctx.strokeStyle = rgba(swatch(pal, (l % (pal.length - 1)) + 1), 0.55)
    c.ctx.lineWidth = 1.5
    c.ctx.beginPath()
    for (let x = 0; x <= c.width; x += 4) {
      const u = x / c.width
      const y
        = yBase
          + Math.sin(u * Math.PI * 2 * freq + c.t * speed + phase) * amp
          + Math.sin(u * Math.PI * 4 * freq - c.t * speed * 0.7 + phase) * amp * 0.3
      if (x === 0) c.ctx.moveTo(x, y)
      else c.ctx.lineTo(x, y)
    }
    c.ctx.stroke()
  }
}

/* ------------------------------------------------------------------ */
/* geometric tiling — rotating recursive squares                       */
/* ------------------------------------------------------------------ */

function renderTiling(c: FrameCtx) {
  const p = params('tiling', c.config)
  const divs = Math.round(num(p, 'divisions', 8))
  const complexity = Math.round(num(p, 'complexity', 3))
  const rot = num(p, 'rotation', 0.25)
  const speed = num(p, 'speed', 0.4)
  const pal = c.config.palette

  clear(c)
  c.ctx.lineWidth = 1

  const cellW = c.width / divs
  const cellH = c.height / divs

  for (let i = 0; i < divs; i++) {
    for (let j = 0; j < divs; j++) {
      const cx = i * cellW + cellW / 2
      const cy = j * cellH + cellH / 2
      c.ctx.strokeStyle = rgba(swatch(pal, ((i + j) % (pal.length - 1)) + 1), 0.5)

      for (let k = 0; k < complexity; k++) {
        const s = (Math.min(cellW, cellH) / 2) * (1 - k / complexity)
        const angle
          = rot * Math.sin(c.t * speed + i * 0.4 + j * 0.3) + (k * Math.PI) / 12
        c.ctx.save()
        c.ctx.translate(cx, cy)
        c.ctx.rotate(angle)
        c.ctx.strokeRect(-s, -s, s * 2, s * 2)
        c.ctx.restore()
      }
    }
  }
}

/* ------------------------------------------------------------------ */
/* orbital bodies — nested ellipses with trails                        */
/* ------------------------------------------------------------------ */

function renderOrbit(c: FrameCtx) {
  const p = params('orbit', c.config)
  const rng = new Rng(c.config.seed)
  const bodies = Math.round(num(p, 'bodies', 7))
  const size = num(p, 'size', 6)
  const speed = num(p, 'speed', 0.7)
  const trails = num(p, 'trails', 0.85)
  const pal = c.config.palette
  const cx = c.width / 2
  const cy = c.height / 2

  c.ctx.fillStyle = rgba(c.config.background, 1 - trails * 0.12)
  c.ctx.fillRect(0, 0, c.width, c.height)

  for (let i = 0; i < bodies; i++) {
    const color = swatch(pal, (i % (pal.length - 1)) + 1)
    const radius = (Math.min(c.width, c.height) * 0.35 * (i + 1)) / bodies
    const rate = speed * (0.4 + rng.float() * 0.8) * (rng.chance(0.5) ? 1 : -1)
    const phase = rng.float() * Math.PI * 2
    const ecc = 0.1 + rng.float() * 0.4

    c.ctx.fillStyle = rgba(color, 0.7)
    const x = cx + Math.cos(c.t * rate + phase) * radius
    const y = cy + Math.sin(c.t * rate + phase) * radius * (1 - ecc)
    c.ctx.beginPath()
    c.ctx.arc(x, y, size * (0.6 + (i / bodies)), 0, Math.PI * 2)
    c.ctx.fill()

    // faint orbit path
    c.ctx.strokeStyle = rgba(color, 0.12)
    c.ctx.lineWidth = 1
    c.ctx.beginPath()
    c.ctx.ellipse(cx, cy, radius, radius * (1 - ecc), 0, 0, Math.PI * 2)
    c.ctx.stroke()
  }
}

/* ------------------------------------------------------------------ */
/* noise terrain — value-noise-ish flowing stripes                    */
/* ------------------------------------------------------------------ */

function renderNoise(c: FrameCtx) {
  const p = params('noise', c.config)
  const octaves = Math.round(num(p, 'octaves', 5))
  const scale = num(p, 'scale', 3)
  const speed = num(p, 'speed', 0.5)
  const warp = num(p, 'warp', 0.6)
  const pal = c.config.palette

  clear(c)
  const rows = Math.ceil(c.height / 6)

  for (let r = 0; r < rows; r++) {
    const v = r / rows
    c.ctx.fillStyle = rgba(swatch(pal, Math.floor(v * (pal.length - 1)) + 1), 0.6)
    c.ctx.beginPath()
    c.ctx.moveTo(0, r * 6)
    for (let x = 0; x <= c.width; x += 8) {
      let n = 0
      let amp = 1
      let freq = scale * 0.01
      for (let o = 0; o < octaves; o++) {
        n
          += Math.sin(x * freq + c.t * speed + o * 1.7)
            * Math.cos(r * 0.3 * freq + c.t * speed * 0.5)
            * amp
        amp *= 0.5
        freq *= 2
      }
      const warpOff = Math.sin(c.t * speed * 0.3 + r * 0.1) * warp * 30
      c.ctx.lineTo(x + warpOff, r * 6 + n * 2)
    }
    c.ctx.lineTo(c.width, (r + 1) * 6)
    c.ctx.lineTo(0, (r + 1) * 6)
    c.ctx.closePath()
    c.ctx.fill()
  }
}

/* ------------------------------------------------------------------ */
/* dispatch                                                            */
/* ------------------------------------------------------------------ */

const RENDERERS: Record<SceneKind, (c: FrameCtx) => void> = {
  flowfield: renderFlowfield,
  particles: renderParticles,
  waves: renderWaves,
  tiling: renderTiling,
  orbit: renderOrbit,
  noise: renderNoise,
}

/** Draw a single frame of a scene. */
export function renderFrame(c: FrameCtx) {
  RENDERERS[c.config.kind](c)
}

/** A short, human-friendly summary of a config's knobs. */
export function describeParams(config: SceneConfig): string {
  const p = params(config.kind, config)
  const entries = Object.entries(p)
    .map(([k, v]) => `${k} ${v.toFixed(1)}`)
    .join(' · ')
  return entries
}

export { mix, rgba }
