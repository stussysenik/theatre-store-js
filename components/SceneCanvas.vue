<script setup lang="ts">
import type { SceneConfig } from '~/lib/scene/types'
import { renderFrame } from '~/lib/scene/render'

const props = withDefaults(
  defineProps<{
    config: SceneConfig
    /** render a single static frame instead of animating */
    still?: boolean
    /** pause the animation loop */
    paused?: boolean
    autoplay?: boolean
  }>(),
  { still: false, paused: false, autoplay: true },
)

const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
const width = ref(0)
const height = ref(0)

const reducedMotion = ref(false)
if (import.meta.client) {
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
  reducedMotion.value = mq.matches
}

let ro: ResizeObserver | null = null
function measure() {
  const el = canvas.value
  if (!el) return
  const r = el.getBoundingClientRect()
  width.value = Math.max(1, Math.floor(r.width))
  height.value = Math.max(1, Math.floor(r.height))
}

onMounted(() => {
  measure()
  if (canvas.value && 'ResizeObserver' in window) {
    ro = new ResizeObserver(measure)
    ro.observe(canvas.value)
  }
})

onBeforeUnmount(() => {
  ro?.disconnect()
})

let raf = 0
let start = 0
let ctx: CanvasRenderingContext2D | null = null
let dpr = 1

function setupCanvas() {
  const el = canvas.value
  if (!el) return
  dpr = Math.min(window.devicePixelRatio || 1, 2)
  el.width = Math.floor(width.value * dpr)
  el.height = Math.floor(height.value * dpr)
  ctx = el.getContext('2d')
  if (ctx) ctx.scale(dpr, dpr)
}

function frame(now: number) {
  if (!ctx || !canvas.value) return
  if (!start) start = now
  const t = (now - start) / 1000
  ctx.save()
  renderFrame({
    ctx,
    width: width.value,
    height: height.value,
    t,
    config: props.config,
  })
  ctx.restore()
  raf = requestAnimationFrame(frame)
}

function drawStill() {
  setupCanvas()
  if (!ctx) return
  ctx.save()
  renderFrame({
    ctx,
    width: width.value,
    height: height.value,
    t: 0,
    config: props.config,
  })
  ctx.restore()
}

onMounted(() => {
  if (props.still || reducedMotion.value) {
    setupCanvas()
    drawStill()
    return
  }
  setupCanvas()
  if (!props.paused && props.autoplay) {
    raf = requestAnimationFrame(frame)
  }
})

onBeforeUnmount(() => {
  cancelAnimationFrame(raf)
})

watch([width, height], () => {
  if (props.still) {
    setupCanvas()
    drawStill()
  }
  else {
    setupCanvas()
  }
})

// pause/resume
watch(
  () => props.paused,
  (p) => {
    if (props.still) return
    if (p) cancelAnimationFrame(raf)
    else raf = requestAnimationFrame(frame)
  },
)

// re-seed when config changes
watch(
  () => props.config.id,
  () => {
    start = 0
    if (props.still) {
      setupCanvas()
      drawStill()
    }
    else {
      cancelAnimationFrame(raf)
      setupCanvas()
      if (!props.paused) raf = requestAnimationFrame(frame)
    }
  },
)
</script>

<template>
  <canvas
    ref="canvas"
    class="scene-canvas"
  />
</template>

<style scoped>
.scene-canvas {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: inherit;
}
</style>
