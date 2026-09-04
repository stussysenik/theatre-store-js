<script setup lang="ts">
import { TEMPLATES } from '~/lib/scene/store-data'
import { generateScene } from '~/lib/scene/generate'
import { KIND_LABELS, describeParams, B2B_USE_CASE_MAP } from '~/lib/scene'
import { getVueSnippet, getReactSnippet, getVanillaSnippet, generateStandaloneHtml } from '~/lib/scene/embed'
import type { SceneConfig } from '~/lib/scene/types'

const route = useRoute()

// Resolve a scene by id. Templates come from the store; AI-generated scenes
// are reconstructed deterministically from a seed query param.
function resolve(): SceneConfig {
  const id = route.params.id as string
  const tpl = TEMPLATES.find(t => t.id === id)
  if (tpl) return tpl

  // AI scenes carry their seed in the query so we can rebuild the same config
  const q = typeof route.query.prompt === 'string' ? route.query.prompt : ''
  const seed = Number(route.query.seed) || 0
  if (q) {
    const scene = generateScene({ prompt: q })
    return { ...scene, id, seed: Number.isNaN(seed) ? scene.seed : seed }
  }

  // fallback: a fresh generative placeholder
  return generateScene({ prompt: 'drifting ink, calm paper' })
}

const scene = ref<SceneConfig>(resolve())
const paused = ref(false)
const demoContext = ref<'raw' | 'saas-hero' | 'telemetry-card'>('raw')
const activeCodeTab = ref<'react' | 'vue' | 'html' | 'json'>('react')
const copyFeedback = ref('')

const useCaseInfo = computed(() => {
  if (scene.value.useCase && B2B_USE_CASE_MAP[scene.value.useCase]) {
    return B2B_USE_CASE_MAP[scene.value.useCase]
  }
  return null
})

const currentSnippet = computed(() => {
  switch (activeCodeTab.value) {
    case 'react':
      return getReactSnippet(scene.value)
    case 'vue':
      return getVueSnippet(scene.value)
    case 'html':
      return getVanillaSnippet(scene.value)
    case 'json':
      return JSON.stringify(scene.value, null, 2)
    default:
      return ''
  }
})

function copySnippet() {
  navigator.clipboard?.writeText(currentSnippet.value)
  copyFeedback.value = 'Copied to clipboard!'
  setTimeout(() => {
    copyFeedback.value = ''
  }, 2000)
}

function copyLink() {
  navigator.clipboard?.writeText(window.location.href)
  copyFeedback.value = 'Link copied!'
  setTimeout(() => {
    copyFeedback.value = ''
  }, 2000)
}

function downloadStandalone() {
  const html = generateStandaloneHtml(scene.value)
  const blob = new Blob([html], { type: 'text/html' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${scene.value.id}.html`
  a.click()
  URL.revokeObjectURL(url)
}

function downloadJson() {
  const blob = new Blob([JSON.stringify(scene.value, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${scene.value.id}.json`
  a.click()
  URL.revokeObjectURL(url)
}

function reroll() {
  const q = scene.value.prompt || scene.value.title
  scene.value = generateScene({ prompt: q + ', variant' })
}
</script>

<template>
  <div class="scene-page">
    <!-- Demo Context Switcher Bar -->
    <div class="container demo-control-bar">
      <div class="demo-controls-left">
        <NuxtLink
          to="/store"
          class="mono link"
        >← back to store</NuxtLink>
        <span class="divider-dot">·</span>
        <span class="mono">Preview Context:</span>
        <div class="context-pills">
          <button
            class="context-pill"
            :class="{ active: demoContext === 'raw' }"
            @click="demoContext = 'raw'"
          >
            🖼️ Raw Canvas
          </button>
          <button
            class="context-pill"
            :class="{ active: demoContext === 'saas-hero' }"
            @click="demoContext = 'saas-hero'"
          >
            ⚡ SaaS Hero
          </button>
          <button
            class="context-pill"
            :class="{ active: demoContext === 'telemetry-card' }"
            @click="demoContext = 'telemetry-card'"
          >
            📈 Telemetry Card
          </button>
        </div>
      </div>

      <div class="demo-controls-right">
        <button
          class="btn btn--ghost btn--sm"
          @click="paused = !paused"
        >
          {{ paused ? '▶ Play' : '❚❚ Pause' }}
        </button>
        <button
          class="btn btn--ghost btn--sm"
          @click="reroll"
        >
          ↻ Reroll
        </button>
        <button
          class="btn btn--ghost btn--sm"
          @click="copyLink"
        >
          ⎘ Share
        </button>
      </div>
    </div>

    <!-- Stage Frame with contextual overlays -->
    <div
      class="stage-frame"
      :style="{ background: scene.background }"
    >
      <SceneCanvas
        :config="scene"
        :paused="paused"
      />

      <!-- SaaS Hero Overlay -->
      <div
        v-if="demoContext === 'saas-hero'"
        class="overlay-container"
      >
        <div class="demo-saas-card">
          <div class="saas-badge">
            <span class="live-dot" />
            <span>{{ useCaseInfo ? useCaseInfo.label : 'Enterprise SaaS' }}</span>
          </div>
          <h2 class="saas-headline">
            {{ scene.headlineDemo || 'The intelligent data platform built for real-time scale' }}
          </h2>
          <p class="saas-sub">
            Continuous state synchronization, instant sub-millisecond telemetry, and hardware-accelerated rendering.
          </p>
          <div class="saas-actions">
            <button class="btn btn--accent">
              Start Free Trial
            </button>
            <button class="btn btn--ghost btn--light">
              Schedule Live Architecture Demo →
            </button>
          </div>
        </div>
      </div>

      <!-- Telemetry Card Overlay -->
      <div
        v-if="demoContext === 'telemetry-card'"
        class="overlay-container"
      >
        <div class="demo-telemetry-panel">
          <div class="telemetry-header">
            <div class="telemetry-title">
              <span class="live-dot" />
              <strong>Global Cluster Telemetry</strong>
            </div>
            <span class="telemetry-stat">99.999% SLA</span>
          </div>
          <div class="telemetry-grid">
            <div class="telemetry-kpi">
              <span class="mono">INGESTION RATE</span>
              <strong>1.48M events/s</strong>
            </div>
            <div class="telemetry-kpi">
              <span class="mono">CANVAS RENDER</span>
              <strong>{{ scene.fps || 60 }} FPS (GPU)</strong>
            </div>
            <div class="telemetry-kpi">
              <span class="mono">PAYLOAD SIZE</span>
              <strong>{{ scene.bundleKb || 2.4 }} kB</strong>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Details and Code Integration Section -->
    <div class="container scene-details">
      <!-- Title and Action Bar -->
      <div class="header-card surface">
        <div class="header-left">
          <div class="title-row">
            <h1>{{ scene.title }}</h1>
            <span class="chip chip--accent">{{ KIND_LABELS[scene.kind] }}</span>
            <span
              v-if="useCaseInfo"
              class="chip chip--usecase"
            >
              {{ useCaseInfo.icon }} {{ useCaseInfo.label }}
            </span>
          </div>
          <p class="desc-text">
            {{ scene.description }}
          </p>
          <div
            v-if="scene.recommendedPlacement"
            class="placement-banner"
          >
            <strong>Recommended Placement:</strong> {{ scene.recommendedPlacement }}
          </div>
        </div>

        <div class="header-right">
          <div class="price-box">
            <span class="price-val">$29</span>
            <span class="price-sub">One-time · Unlimited Commercial License</span>
          </div>
          <div class="action-buttons">
            <button
              class="btn btn--accent"
              @click="downloadStandalone"
            >
              📥 Download HTML Bundle
            </button>
            <button
              class="btn btn--primary"
              @click="copySnippet"
            >
              📋 Copy {{ activeCodeTab.toUpperCase() }} Code
            </button>
          </div>
          <span
            v-if="copyFeedback"
            class="copy-feedback-msg"
          >{{ copyFeedback }}</span>
        </div>
      </div>

      <!-- Specs and Parameter Grid -->
      <div class="specs-grid">
        <div class="spec-card surface">
          <span class="mono">COMMERCIAL LICENSE</span>
          <p class="spec-val ok">
            ✓ Unlimited SaaS &amp; Client Projects
          </p>
          <span class="spec-hint">Royalty-free, perpetual rights included</span>
        </div>

        <div class="spec-card surface">
          <span class="mono">PERFORMANCE FOOTPRINT</span>
          <p class="spec-val">
            {{ scene.bundleKb || 2.4 }} kB · {{ scene.fps || 60 }} FPS
          </p>
          <span class="spec-hint">Zero dependencies (native HTML5 Canvas)</span>
        </div>

        <div class="spec-card surface">
          <span class="mono">DETERMINISTIC SEED</span>
          <p class="spec-val mono">
            #{{ scene.seed }}
          </p>
          <span class="spec-hint">Exact mathematical reproducibility</span>
        </div>

        <div class="spec-card surface">
          <span class="mono">COLOR PALETTE</span>
          <div class="palette-swatches">
            <span
              v-for="(c, i) in scene.palette"
              :key="i"
              class="swatch"
              :style="{ background: c }"
              :title="c"
            >
              <span class="swatch-tooltip">{{ c }}</span>
            </span>
          </div>
          <span class="spec-hint mono">{{ scene.params ? describeParams(scene) : 'Pure canvas' }}</span>
        </div>
      </div>

      <!-- Code Export Tabs -->
      <div class="code-export surface">
        <div class="code-export-head">
          <div class="tab-group">
            <button
              class="tab-btn"
              :class="{ active: activeCodeTab === 'react' }"
              @click="activeCodeTab = 'react'"
            >
              React / Next.js
            </button>
            <button
              class="tab-btn"
              :class="{ active: activeCodeTab === 'vue' }"
              @click="activeCodeTab = 'vue'"
            >
              Vue 3 / Nuxt
            </button>
            <button
              class="tab-btn"
              :class="{ active: activeCodeTab === 'html' }"
              @click="activeCodeTab = 'html'"
            >
              Vanilla HTML / JS
            </button>
            <button
              class="tab-btn"
              :class="{ active: activeCodeTab === 'json' }"
              @click="activeCodeTab = 'json'"
            >
              JSON Config
            </button>
          </div>

          <div class="export-actions">
            <button
              class="btn btn--sm btn--ghost"
              @click="downloadJson"
            >
              Export .json
            </button>
            <button
              class="btn btn--sm btn--primary"
              @click="copySnippet"
            >
              {{ copyFeedback || 'Copy Code' }}
            </button>
          </div>
        </div>

        <div class="code-block-container">
          <pre class="code-pre"><code>{{ currentSnippet }}</code></pre>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.scene-page {
  display: flex;
  flex-direction: column;
  gap: var(--s-4);
  min-height: calc(100dvh - 56px);
}

.demo-control-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--s-4);
  flex-wrap: wrap;
  padding-block: var(--s-2);
}

.demo-controls-left {
  display: flex;
  align-items: center;
  gap: var(--s-3);
  flex-wrap: wrap;
}

.divider-dot {
  color: var(--line-strong);
}

.context-pills {
  display: flex;
  background: var(--bg-sunken);
  padding: 2px;
  border-radius: var(--radius-sm);
  gap: 2px;
  border: 1px solid var(--line);
}

.context-pill {
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 500;
  border-radius: 4px;
  color: var(--ink-soft);
  transition: all var(--t-fast) var(--ease);
}

.context-pill.active {
  background: var(--bg-raised);
  color: var(--ink);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.08);
}

.demo-controls-right {
  display: flex;
  gap: var(--s-2);
}

.stage-frame {
  position: relative;
  width: 100%;
  height: 65vh;
  min-height: 440px;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: center;
}

.overlay-container {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--s-4);
  pointer-events: none;
}

.demo-saas-card {
  pointer-events: auto;
  max-width: 680px;
  background: rgba(15, 12, 10, 0.72);
  backdrop-filter: saturate(1.8) blur(16px);
  border-radius: var(--radius-lg);
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: var(--s-6);
  color: #fff;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: var(--s-4);
  box-shadow: var(--shadow-lg);
}

.saas-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 3px 10px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.12);
  font-family: var(--font-mono);
  font-size: 11px;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.live-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #34d399;
  box-shadow: 0 0 6px #34d399;
}

.saas-headline {
  font-size: clamp(22px, 3.5vw, 32px);
  line-height: 1.2;
}

.saas-sub {
  font-size: 14.5px;
  color: rgba(255, 255, 255, 0.8);
  max-width: 48ch;
}

.saas-actions {
  display: flex;
  gap: var(--s-3);
  flex-wrap: wrap;
  justify-content: center;
}

.btn--light {
  color: #fff;
  border-color: rgba(255, 255, 255, 0.25);
}

.btn--light:hover {
  background: rgba(255, 255, 255, 0.15);
}

.demo-telemetry-panel {
  pointer-events: auto;
  width: 100%;
  max-width: 560px;
  background: rgba(15, 12, 10, 0.8);
  backdrop-filter: blur(16px);
  border-radius: var(--radius);
  border: 1px solid rgba(255, 255, 255, 0.18);
  padding: var(--s-5);
  color: #fff;
  display: flex;
  flex-direction: column;
  gap: var(--s-4);
  box-shadow: var(--shadow-lg);
}

.telemetry-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.telemetry-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
}

.telemetry-stat {
  font-family: var(--font-mono);
  font-size: 12px;
  color: #34d399;
}

.telemetry-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--s-3);
  padding-top: var(--s-3);
  border-top: 1px solid rgba(255, 255, 255, 0.12);
}

.telemetry-kpi {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.telemetry-kpi span {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.6);
}

.telemetry-kpi strong {
  font-size: 14px;
}

/* Scene Details */
.scene-details {
  display: flex;
  flex-direction: column;
  gap: var(--s-5);
  margin-top: var(--s-2);
}

.header-card {
  padding: var(--s-5);
  display: flex;
  justify-content: space-between;
  gap: var(--s-5);
  flex-wrap: wrap;
}

.header-left {
  display: flex;
  flex-direction: column;
  gap: var(--s-3);
  max-width: 650px;
}

.title-row {
  display: flex;
  align-items: center;
  gap: var(--s-3);
  flex-wrap: wrap;
}

.title-row h1 {
  font-size: 28px;
}

.chip--usecase {
  background: var(--bg-sunken);
  color: var(--ink);
}

.desc-text {
  font-size: 15px;
  color: var(--ink-soft);
}

.placement-banner {
  font-size: 13px;
  background: var(--bg-sunken);
  padding: 6px 12px;
  border-radius: var(--radius-sm);
  border-left: 3px solid var(--accent);
}

.header-right {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: var(--s-3);
}

.price-box {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.price-val {
  font-size: 28px;
  font-weight: 700;
  color: var(--ink);
}

.price-sub {
  font-size: 12px;
  color: var(--ok);
  font-weight: 500;
}

.action-buttons {
  display: flex;
  gap: var(--s-2);
}

.copy-feedback-msg {
  font-size: 12px;
  color: var(--ok);
  font-weight: 600;
  font-family: var(--font-mono);
}

/* Specs Grid */
.specs-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--s-4);
}

.spec-card {
  padding: var(--s-4);
  display: flex;
  flex-direction: column;
  gap: var(--s-1);
}

.spec-val {
  font-size: 15px;
  font-weight: 600;
}

.spec-val.ok {
  color: var(--ok);
}

.spec-hint {
  font-size: 12px;
  color: var(--ink-faint);
}

.palette-swatches {
  display: flex;
  gap: 6px;
  margin-top: 2px;
}

.swatch {
  position: relative;
  width: 24px;
  height: 24px;
  border-radius: 4px;
  border: 1px solid rgba(0, 0, 0, 0.1);
}

.swatch-tooltip {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  font-family: var(--font-mono);
  font-size: 8px;
  color: transparent;
  transition: color var(--t-fast) var(--ease);
}

.swatch:hover .swatch-tooltip {
  color: #fff;
  background: rgba(0, 0, 0, 0.5);
}

/* Code Export */
.code-export {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.code-export-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--s-3) var(--s-4);
  border-bottom: 1px solid var(--line);
  background: var(--bg-sunken);
  flex-wrap: wrap;
  gap: var(--s-3);
}

.tab-group {
  display: flex;
  gap: var(--s-1);
}

.tab-btn {
  padding: 6px 12px;
  border-radius: var(--radius-sm);
  font-size: 13px;
  font-weight: 500;
  color: var(--ink-soft);
  transition: all var(--t-fast) var(--ease);
}

.tab-btn.active {
  background: var(--bg-raised);
  color: var(--ink);
  font-weight: 600;
}

.export-actions {
  display: flex;
  gap: var(--s-2);
}

.code-block-container {
  padding: var(--s-4);
  background: #14110d;
  color: #f4f1ea;
  overflow-x: auto;
  max-height: 480px;
}

.code-pre {
  margin: 0;
  font-family: var(--font-mono);
  font-size: 13px;
  line-height: 1.6;
}

@media (max-width: 900px) {
  .specs-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .header-right {
    align-items: flex-start;
  }
  .price-box {
    align-items: flex-start;
  }
}

@media (max-width: 600px) {
  .specs-grid {
    grid-template-columns: 1fr;
  }
  .action-buttons {
    flex-direction: column;
    width: 100%;
  }
  .action-buttons .btn {
    width: 100%;
  }
}
</style>
