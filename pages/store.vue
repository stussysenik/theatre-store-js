<script setup lang="ts">
import { TEMPLATES } from '~/lib/scene/store-data'
import { SCENE_KINDS, KIND_LABELS, B2B_USE_CASES, type SceneKind, type B2BUseCase, type SceneConfig } from '~/lib/scene/types'

const activeUseCase = ref<B2BUseCase | 'all'>('all')
const activeKind = ref<SceneKind | 'all'>('all')
const viewMode = ref<'grid' | 'b2b-demo'>('grid')
const selectedDemoScene = ref<SceneConfig>(TEMPLATES[0]!)

const filtered = computed(() => {
  return TEMPLATES.filter((t) => {
    const matchUseCase = activeUseCase.value === 'all' || t.useCase === activeUseCase.value
    const matchKind = activeKind.value === 'all' || t.kind === activeKind.value
    return matchUseCase && matchKind
  })
})

const useCaseCounts = computed(() => {
  const m: Record<string, number> = { all: TEMPLATES.length }
  for (const u of B2B_USE_CASES) {
    m[u.id] = TEMPLATES.filter(t => t.useCase === u.id).length
  }
  return m
})

const kindCounts = computed(() => {
  const m: Record<string, number> = { all: TEMPLATES.length }
  for (const k of SCENE_KINDS) {
    m[k] = TEMPLATES.filter(t => t.kind === k).length
  }
  return m
})

function selectDemo(scene: SceneConfig) {
  selectedDemoScene.value = scene
}
</script>

<template>
  <div class="container store">
    <!-- Store Header -->
    <header class="head">
      <div class="head-copy">
        <div class="badge-row">
          <span class="chip chip--accent">B2B Motion Library</span>
          <span class="chip">Zero Dependencies · &lt; 3 kB</span>
          <span class="chip chip--ok">Commercial License Included</span>
        </div>
        <h1>Enterprise Motion Canvases</h1>
        <p class="head-sub">
          Production-ready, hardware-accelerated generative motion for SaaS heroes, fintech telemetry, AI infrastructure, and enterprise dashboards.
          Get instant copy-paste components for React, Vue, and Vanilla JS with full commercial rights.
        </p>
      </div>
      <div class="head-actions">
        <NuxtLink
          to="/generate"
          class="btn btn--accent"
        >Generate custom scene</NuxtLink>
      </div>
    </header>

    <!-- Commercial Guarantee / Deliverables Bar -->
    <section class="deliverables-bar">
      <div class="deliverable-item">
        <span class="icon">⚡</span>
        <div>
          <strong>&lt; 3 kB Zero-Dep Engine</strong>
          <p>Pure native 2D Canvas. No Three.js or WebGL bloat.</p>
        </div>
      </div>
      <div class="deliverable-item">
        <span class="icon">🏢</span>
        <div>
          <strong>Full Commercial Rights</strong>
          <p>Unlimited SaaS apps, client projects &amp; products.</p>
        </div>
      </div>
      <div class="deliverable-item">
        <span class="icon">⚛️</span>
        <div>
          <strong>React · Vue · HTML</strong>
          <p>Instant copy-paste snippets ready for production.</p>
        </div>
      </div>
      <div class="deliverable-item">
        <span class="icon">🎯</span>
        <div>
          <strong>60 FPS &amp; Retina Ready</strong>
          <p>High-DPI scaling &amp; reduced-motion safety built in.</p>
        </div>
      </div>
    </section>

    <!-- View Mode Switcher -->
    <div class="view-controls">
      <div class="mode-toggle">
        <button
          class="mode-btn"
          :class="{ active: viewMode === 'grid' }"
          @click="viewMode = 'grid'"
        >
          <span>⊞</span> Store Catalog
        </button>
        <button
          class="mode-btn"
          :class="{ active: viewMode === 'b2b-demo' }"
          @click="viewMode = 'b2b-demo'"
        >
          <span>🖥️</span> Interactive B2B Demo Sandbox
        </button>
      </div>
      <div class="result-count mono">
        Showing {{ filtered.length }} commercial scene{{ filtered.length === 1 ? '' : 's' }}
      </div>
    </div>

    <!-- Interactive B2B Demo Sandbox -->
    <section
      v-if="viewMode === 'b2b-demo'"
      class="b2b-sandbox surface"
    >
      <div class="sandbox-header">
        <div class="sandbox-title">
          <span class="chip chip--accent">Live Product Demo Preview</span>
          <h3>{{ selectedDemoScene.title }} in Real B2B Context</h3>
          <p class="muted">
            See how this scene elevates high-conversion landing heroes, real-time telemetry panels, and enterprise software.
          </p>
        </div>
        <NuxtLink
          :to="`/scene/${selectedDemoScene.id}`"
          class="btn btn--primary btn--sm"
        >
          Get Code &amp; License →
        </NuxtLink>
      </div>

      <!-- Live Mockup Container -->
      <div
        class="mockup-frame"
        :style="{ background: selectedDemoScene.background }"
      >
        <div class="canvas-bg">
          <SceneCanvas :config="selectedDemoScene" />
        </div>
        <div class="mockup-content">
          <div class="mockup-pill">
            <span class="dot-pulse" />
            <span>{{ selectedDemoScene.useCase?.toUpperCase().replace('-', ' ') || 'ENTERPRISE READY' }}</span>
          </div>
          <h2 class="mockup-headline">
            {{ selectedDemoScene.headlineDemo || 'The modern cloud infrastructure platform for global teams' }}
          </h2>
          <p class="mockup-sub">
            Sub-millisecond latency, zero-dependency canvas acceleration, and automated enterprise governance.
          </p>
          <div class="mockup-actions">
            <button class="mockup-btn mockup-btn--primary">
              Start Enterprise Trial
            </button>
            <button class="mockup-btn mockup-btn--ghost">
              Book Live Architecture Demo →
            </button>
          </div>
          <div class="mockup-metrics">
            <div class="metric-card">
              <span class="mono">BUNDLE IMPACT</span>
              <strong>{{ selectedDemoScene.bundleKb || 2.4 }} kB gzipped</strong>
            </div>
            <div class="metric-card">
              <span class="mono">FRAME RATE</span>
              <strong>{{ selectedDemoScene.fps || 60 }} FPS solid</strong>
            </div>
            <div class="metric-card">
              <span class="mono">COMMERCIAL TIER</span>
              <strong>Perpetual License</strong>
            </div>
          </div>
        </div>
      </div>

      <!-- Scene selector thumbnails inside sandbox -->
      <div class="sandbox-selector">
        <span class="mono">Switch B2B Demo Scene:</span>
        <div class="sandbox-thumbs">
          <button
            v-for="s in TEMPLATES"
            :key="s.id"
            class="sandbox-thumb-btn"
            :class="{ active: s.id === selectedDemoScene.id }"
            @click="selectDemo(s)"
          >
            <div
              class="thumb-mini"
              :style="{ background: s.background }"
            >
              <SceneCanvas
                :config="s"
                :still="true"
              />
            </div>
            <span class="thumb-title truncate">{{ s.title }}</span>
          </button>
        </div>
      </div>
    </section>

    <!-- Filters Section -->
    <div class="filter-section">
      <div class="filter-group">
        <span class="mono filter-label">B2B Use Case:</span>
        <div class="filters">
          <button
            class="filter"
            :class="{ active: activeUseCase === 'all' }"
            @click="activeUseCase = 'all'"
          >
            All Use Cases <span class="count">{{ useCaseCounts.all }}</span>
          </button>
          <button
            v-for="u in B2B_USE_CASES"
            :key="u.id"
            class="filter"
            :class="{ active: activeUseCase === u.id }"
            @click="activeUseCase = u.id"
          >
            <span>{{ u.icon }}</span> {{ u.label }} <span class="count">{{ useCaseCounts[u.id] || 0 }}</span>
          </button>
        </div>
      </div>

      <div class="filter-group">
        <span class="mono filter-label">Motion Engine:</span>
        <div class="filters">
          <button
            class="filter filter--sub"
            :class="{ active: activeKind === 'all' }"
            @click="activeKind = 'all'"
          >
            all engines <span class="count">{{ kindCounts.all }}</span>
          </button>
          <button
            v-for="k in SCENE_KINDS"
            :key="k"
            class="filter filter--sub"
            :class="{ active: activeKind === k }"
            @click="activeKind = k"
          >
            {{ KIND_LABELS[k] }} <span class="count">{{ kindCounts[k] || 0 }}</span>
          </button>
        </div>
      </div>
    </div>

    <!-- Store Grid -->
    <div
      v-if="filtered.length"
      class="grid"
    >
      <SceneCard
        v-for="t in filtered"
        :key="t.id"
        :config="t"
        @open="navigateTo(`/scene/${t.id}`)"
      />
    </div>
    <div
      v-else
      class="empty surface"
    >
      <h3>No scenes match these filters</h3>
      <p class="muted">
        Try resetting your filters or generate a custom scene tailored to your brand.
      </p>
      <div class="row">
        <button
          class="btn btn--ghost"
          @click="activeUseCase = 'all'; activeKind = 'all'"
        >
          Reset filters
        </button>
        <NuxtLink
          to="/generate"
          class="btn btn--accent"
        >Generate scene</NuxtLink>
      </div>
    </div>

    <!-- What's in the Box / Purchase Transparency -->
    <section class="purchase-clarity surface">
      <div class="clarity-head">
        <span class="chip chip--accent">What You Are Buying</span>
        <h2>Everything Included With Every Scene License</h2>
        <p class="muted">
          Clean, enterprise-grade creative coding without bloat, subscriptions, or licensing headaches.
        </p>
      </div>

      <div class="clarity-grid">
        <div class="clarity-card">
          <div class="clarity-icon">
            📜
          </div>
          <h4>Full Commercial License</h4>
          <p>Perpetual, royalty-free usage rights. Embed in unlimited commercial SaaS platforms, client deliverables, marketing sites, and digital products.</p>
        </div>

        <div class="clarity-card">
          <div class="clarity-icon">
            ⚡
          </div>
          <h4>Zero Dependencies (&lt; 3 kB)</h4>
          <p>Built directly on the native HTML5 2D Canvas API. No 600 kB Three.js bundles, no WebGL compatibility bugs, and zero npm supply-chain dependencies.</p>
        </div>

        <div class="clarity-card">
          <div class="clarity-icon">
            🧩
          </div>
          <h4>Ready-to-Ship Code Snippets</h4>
          <p>Copy-paste components for React (Next.js), Vue 3 (Nuxt), Svelte 5, or standalone ESM HTML. Plug into your design system in under 2 minutes.</p>
        </div>

        <div class="clarity-card">
          <div class="clarity-icon">
            🎛️
          </div>
          <h4>Parametric &amp; Seed Deterministic</h4>
          <p>Every scene produces identical frames from its seed. Easily bind speed, particle density, and palettes to CSS variables or dynamic app state.</p>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.store {
  display: flex;
  flex-direction: column;
  gap: var(--s-6);
}

.head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--s-5);
  flex-wrap: wrap;
}

.head-copy {
  display: flex;
  flex-direction: column;
  gap: var(--s-3);
  max-width: 780px;
}

.badge-row {
  display: flex;
  gap: var(--s-2);
  flex-wrap: wrap;
}

.chip--ok {
  background: rgba(31, 122, 77, 0.12);
  color: var(--ok);
  border-color: rgba(31, 122, 77, 0.25);
}

.head h1 {
  font-size: 38px;
  line-height: 1.1;
  letter-spacing: -0.03em;
}

.head-sub {
  font-size: 16.5px;
  color: var(--ink-soft);
  line-height: 1.5;
}

/* Deliverables Bar */
.deliverables-bar {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--s-4);
  padding: var(--s-4);
  background: var(--bg-raised);
  border: 1px solid var(--line);
  border-radius: var(--radius);
}

.deliverable-item {
  display: flex;
  gap: var(--s-3);
  align-items: flex-start;
}

.deliverable-item .icon {
  font-size: 20px;
  line-height: 1;
  padding-top: 2px;
}

.deliverable-item strong {
  display: block;
  font-size: 13.5px;
  margin-bottom: 2px;
}

.deliverable-item p {
  font-size: 12px;
  color: var(--ink-faint);
  line-height: 1.35;
}

/* View Controls */
.view-controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--s-4);
  flex-wrap: wrap;
  padding-bottom: var(--s-2);
  border-bottom: 1px solid var(--line);
}

.mode-toggle {
  display: flex;
  background: var(--bg-sunken);
  padding: 3px;
  border-radius: var(--radius-sm);
  gap: 2px;
  border: 1px solid var(--line);
}

.mode-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 14px;
  border-radius: 4px;
  font-size: 13px;
  font-weight: 500;
  color: var(--ink-soft);
  transition: all var(--t-fast) var(--ease);
}

.mode-btn.active {
  background: var(--bg-raised);
  color: var(--ink);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.result-count {
  font-size: 12px;
  color: var(--ink-faint);
}

/* Interactive B2B Sandbox */
.b2b-sandbox {
  padding: var(--s-5);
  display: flex;
  flex-direction: column;
  gap: var(--s-5);
  border-color: var(--accent-soft);
  box-shadow: var(--shadow);
}

.sandbox-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: var(--s-4);
  flex-wrap: wrap;
}

.sandbox-title {
  display: flex;
  flex-direction: column;
  gap: var(--s-2);
}

.sandbox-title h3 {
  font-size: 22px;
}

.mockup-frame {
  position: relative;
  min-height: 480px;
  border-radius: var(--radius);
  overflow: hidden;
  border: 1px solid rgba(255, 255, 255, 0.15);
  box-shadow: var(--shadow-lg);
  display: flex;
  align-items: center;
  justify-content: center;
}

.canvas-bg {
  position: absolute;
  inset: 0;
  opacity: 0.85;
}

.mockup-content {
  position: relative;
  z-index: 2;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  max-width: 720px;
  padding: var(--s-6);
  background: rgba(15, 12, 10, 0.65);
  backdrop-filter: saturate(1.8) blur(16px);
  border-radius: var(--radius-lg);
  border: 1px solid rgba(255, 255, 255, 0.18);
  color: #fff;
  gap: var(--s-4);
  margin: var(--s-5);
}

.mockup-pill {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 4px 12px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.12);
  border: 1px solid rgba(255, 255, 255, 0.2);
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.05em;
}

.dot-pulse {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #34d399;
  box-shadow: 0 0 8px #34d399;
}

.mockup-headline {
  font-size: clamp(24px, 4vw, 36px);
  line-height: 1.15;
  color: #fff;
}

.mockup-sub {
  font-size: 15px;
  color: rgba(255, 255, 255, 0.8);
  max-width: 54ch;
}

.mockup-actions {
  display: flex;
  gap: var(--s-3);
  flex-wrap: wrap;
  justify-content: center;
}

.mockup-btn {
  padding: 10px 20px;
  border-radius: var(--radius-sm);
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all var(--t-fast) var(--ease);
}

.mockup-btn--primary {
  background: #fff;
  color: #14110d;
  border: 1px solid #fff;
}

.mockup-btn--primary:hover {
  background: #f0f0f0;
}

.mockup-btn--ghost {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.25);
}

.mockup-btn--ghost:hover {
  background: rgba(255, 255, 255, 0.2);
}

.mockup-metrics {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--s-3);
  width: 100%;
  margin-top: var(--s-2);
  padding-top: var(--s-4);
  border-top: 1px solid rgba(255, 255, 255, 0.15);
}

.metric-card {
  display: flex;
  flex-direction: column;
  gap: 2px;
  text-align: left;
}

.metric-card span {
  font-size: 10px;
  color: rgba(255, 255, 255, 0.6);
}

.metric-card strong {
  font-size: 13px;
  color: #fff;
}

.sandbox-selector {
  display: flex;
  flex-direction: column;
  gap: var(--s-2);
}

.sandbox-thumbs {
  display: flex;
  gap: var(--s-3);
  overflow-x: auto;
  padding-bottom: var(--s-2);
}

.sandbox-thumb-btn {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
  width: 110px;
  flex-shrink: 0;
  text-align: left;
}

.thumb-mini {
  width: 100%;
  aspect-ratio: 16 / 10;
  border-radius: var(--radius-sm);
  overflow: hidden;
  border: 1px solid var(--line);
  transition: all var(--t-fast) var(--ease);
}

.sandbox-thumb-btn.active .thumb-mini {
  border-color: var(--accent);
  box-shadow: 0 0 0 2px var(--accent-soft);
}

.thumb-title {
  font-size: 11.5px;
  color: var(--ink-soft);
  width: 100%;
}

/* Filters */
.filter-section {
  display: flex;
  flex-direction: column;
  gap: var(--s-3);
}

.filter-group {
  display: flex;
  align-items: center;
  gap: var(--s-3);
  flex-wrap: wrap;
}

.filter-label {
  min-width: 110px;
  font-size: 11px;
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s-2);
}

.filter {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 500;
  color: var(--ink-soft);
  background: var(--bg-raised);
  border: 1px solid var(--line);
  transition: all var(--t-fast) var(--ease);
}

.filter:hover {
  border-color: var(--line-strong);
  color: var(--ink);
}

.filter.active {
  background: var(--ink);
  border-color: var(--ink);
  color: var(--bg);
}

.filter--sub {
  font-size: 12px;
  padding: 4px 10px;
  background: var(--bg-sunken);
  text-transform: capitalize;
}

.count {
  font-family: var(--font-mono);
  font-size: 11px;
  opacity: 0.7;
}

.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--s-4);
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: var(--s-8) var(--s-4);
  text-align: center;
  gap: var(--s-3);
}

/* Purchase Clarity / Value Section */
.purchase-clarity {
  padding: var(--s-7);
  display: flex;
  flex-direction: column;
  gap: var(--s-6);
  background: var(--bg-raised);
  border: 1px solid var(--line);
  border-radius: var(--radius);
}

.clarity-head {
  display: flex;
  flex-direction: column;
  gap: var(--s-2);
  max-width: 700px;
}

.clarity-head h2 {
  font-size: 26px;
}

.clarity-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: var(--s-5);
}

.clarity-card {
  display: flex;
  flex-direction: column;
  gap: var(--s-2);
}

.clarity-icon {
  font-size: 24px;
}

.clarity-card h4 {
  font-size: 15px;
  font-weight: 600;
}

.clarity-card p {
  font-size: 13px;
  color: var(--ink-soft);
  line-height: 1.5;
}

@media (max-width: 1024px) {
  .deliverables-bar {
    grid-template-columns: repeat(2, 1fr);
  }
  .clarity-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 860px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .mockup-metrics {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 580px) {
  .grid {
    grid-template-columns: 1fr;
  }
  .deliverables-bar {
    grid-template-columns: 1fr;
  }
  .clarity-grid {
    grid-template-columns: 1fr;
  }
}
</style>
