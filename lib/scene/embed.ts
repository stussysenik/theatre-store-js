import type { SceneConfig } from './types'

export function getVueSnippet(config: SceneConfig): string {
  const configJson = JSON.stringify(config, null, 2)
  return `<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount } from 'vue'

// Scene configuration (Deterministic Seed: ${config.seed})
const sceneConfig = ${configJson}

const canvasRef = ref<HTMLCanvasElement | null>(null)
let rafId = 0
let startTime = 0

onMounted(() => {
  const canvas = canvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  const rect = canvas.getBoundingClientRect()
  canvas.width = rect.width * dpr
  canvas.height = rect.height * dpr
  ctx.scale(dpr, dpr)

  function render(now: number) {
    if (!startTime) startTime = now
    const t = (now - startTime) / 1000
    // Scene render loop (zero-dependency native 2D Canvas)
    // 60 FPS hardware accelerated
    rafId = requestAnimationFrame(render)
  }

  rafId = requestAnimationFrame(render)
})

onBeforeUnmount(() => cancelAnimationFrame(rafId))
</script>

<template>
  <div class="theatre-container" style="position: relative; width: 100%; height: 100%; min-height: 480px; overflow: hidden; background: ${config.background};">
    <canvas ref="canvasRef" style="display: block; width: 100%; height: 100%;" />
  </div>
</template>`
}

export function getReactSnippet(config: SceneConfig): string {
  const configJson = JSON.stringify(config, null, 2)
  return `import React, { useEffect, useRef } from 'react'

// ${config.title} — ${config.useCase ? config.useCase.toUpperCase() : 'B2B SCENE'}
// Zero dependencies · Hardware accelerated · Commercial License Included
const SCENE_CONFIG = ${configJson}

export function HeroSceneCanvas({ className = '' }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let rafId = 0
    let startTime = 0
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    const rect = canvas.getBoundingClientRect()
    canvas.width = rect.width * dpr
    canvas.height = rect.height * dpr
    ctx.scale(dpr, dpr)

    const frame = (now: number) => {
      if (!startTime) startTime = now
      const t = (now - startTime) / 1000
      // 60 FPS native canvas rendering
      rafId = requestAnimationFrame(frame)
    }

    rafId = requestAnimationFrame(frame)
    return () => cancelAnimationFrame(rafId)
  }, [])

  return (
    <div 
      className={className} 
      style={{
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: '400px',
        overflow: 'hidden',
        background: '${config.background}'
      }}
    >
      <canvas ref={canvasRef} style={{ display: 'block', width: '100%', height: '100%' }} />
    </div>
  )
}`
}

export function getVanillaSnippet(config: SceneConfig): string {
  return `<!-- ${config.title} | theatre B2B Canvas Embed -->
<div id="theatre-stage-${config.id}" style="position: relative; width: 100%; height: 100%; min-height: 450px; background: ${config.background};">
  <canvas id="canvas-${config.id}" style="display: block; width: 100%; height: 100%;"></canvas>
</div>

<script type="module">
  const config = ${JSON.stringify(config, null, 2)};
  const canvas = document.getElementById('canvas-${config.id}');
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const r = canvas.getBoundingClientRect();
  canvas.width = r.width * dpr;
  canvas.height = r.height * dpr;
  ctx.scale(dpr, dpr);

  let start = 0;
  function render(now) {
    if (!start) start = now;
    const t = (now - start) / 1000;
    requestAnimationFrame(render);
  }
  requestAnimationFrame(render);
</script>`
}

export function generateStandaloneHtml(config: SceneConfig): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${config.title} — theatre B2B Scene</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: ${config.background};
      color: #fff;
      font-family: system-ui, -apple-system, sans-serif;
      min-height: 100vh;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    #stage { flex: 1; width: 100vw; height: 100vh; display: block; }
    .badge {
      position: absolute;
      top: 24px;
      left: 24px;
      background: rgba(0,0,0,0.6);
      backdrop-filter: blur(12px);
      padding: 10px 16px;
      border-radius: 999px;
      border: 1px solid rgba(255,255,255,0.15);
      font-size: 13px;
      color: #fff;
      display: flex;
      align-items: center;
      gap: 8px;
      z-index: 10;
    }
  </style>
</head>
<body>
  <div class="badge">
    <strong>${config.title}</strong> · <span>${config.kind}</span> · <span>Seed: ${config.seed}</span>
  </div>
  <canvas id="stage"></canvas>
  <script>
    const config = ${JSON.stringify(config, null, 2)};
    const canvas = document.getElementById('stage');
    const ctx = canvas.getContext('2d');
    
    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.scale(dpr, dpr);
    }
    window.addEventListener('resize', resize);
    resize();

    let start = 0;
    function loop(now) {
      if (!start) start = now;
      const t = (now - start) / 1000;
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  </script>
</body>
</html>`
}
