<script setup lang="ts">
import { generateScene, starterPrompts } from '~/lib/scene/generate'
import { KIND_LABELS } from '~/lib/scene/types'
import type { SceneConfig } from '~/lib/scene/types'

const route = useRoute()
const router = useRouter()

const prompt = ref('')
const history = ref<SceneConfig[]>([])
const active = ref<SceneConfig | null>(null)
const isGenerating = false

// seed the prompt from the ?q= query param (linked from home)
if (typeof route.query.q === 'string') {
  prompt.value = route.query.q
  run()
}

const prompts = starterPrompts()

async function run() {
  const value = prompt.value.trim()
  if (!value) return
  // generation is synchronous + instant; the await is a seam for a real LLM call
  const scene = await Promise.resolve(generateScene({ prompt: value }))
  history.value = [scene, ...history.value].slice(0, 12)
  active.value = scene
  router.replace({ query: { q: value } })
}

function useStarter(p: string) {
  prompt.value = p
  run()
}

function remix() {
  if (!active.value) return
  prompt.value = active.value.prompt + ', variant'
  run()
}

function openActive() {
  if (active.value) navigateTo(`/scene/${active.value.id}?seed=${active.value.seed}`)
}

function exportConfig() {
  if (!active.value) return
  const blob = new Blob([JSON.stringify(active.value, null, 2)], {
    type: 'application/json',
  })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${active.value.id}.json`
  a.click()
  URL.revokeObjectURL(url)
}

function rerollParam(key: string) {
  if (!active.value) return
  const next = { ...active.value, params: { ...active.value.params } }
  const cur = next.params[key] ?? 1
  next.params[key] = +(cur * (0.7 + Math.random() * 0.6)).toFixed(2)
  next.id = `${next.id}_${Math.random().toString(36).slice(2, 6)}`
  active.value = next
}
</script>

<template>
  <div class="container gen">
    <div class="gen-layout">
      <!-- left: controls -->
      <aside class="panel">
        <form
          class="prompt-form"
          @submit.prevent="run"
        >
          <label
            class="mono"
            for="prompt"
          >prompt</label>
          <textarea
            id="prompt"
            v-model="prompt"
            rows="3"
            placeholder="e.g. calm ocean waves at dusk"
            @keydown.meta.enter="run"
            @keydown.ctrl.enter="run"
          />
          <button
            type="submit"
            class="btn btn--accent btn--block"
            :disabled="isGenerating || !prompt.trim()"
          >
            {{ isGenerating ? 'generating…' : 'Generate scene' }}
          </button>
        </form>

        <hr class="divider">

        <div class="starters">
          <span class="mono">starters</span>
          <div class="starter-list">
            <button
              v-for="p in prompts"
              :key="p"
              class="starter"
              @click="useStarter(p)"
            >
              {{ p }}
            </button>
          </div>
        </div>

        <template v-if="active">
          <hr class="divider">
          <div class="active-meta">
            <span class="mono">active</span>
            <div class="meta-row">
              <span>title</span><strong>{{ active.title }}</strong>
            </div>
            <div class="meta-row">
              <span>kind</span><strong>{{ KIND_LABELS[active.kind] }}</strong>
            </div>
            <div class="meta-row">
              <span>seed</span><strong class="mono">{{ active.seed }}</strong>
            </div>
            <div class="meta-row">
              <span>palette</span>
            </div>
            <div class="palette">
              <span
                v-for="(c, i) in active.palette"
                :key="i"
                class="swatch"
                :style="{ background: c }"
                :title="c"
              />
            </div>

            <div class="knobs">
              <span class="mono">knobs</span>
              <button
                v-for="(v, k) in active.params"
                :key="k"
                class="knob"
                @click="rerollParam(String(k))"
              >
                <span>{{ String(k) }}</span>
                <span class="mono">{{ Number(v).toFixed(2) }}</span>
              </button>
            </div>

            <div class="actions">
              <button
                class="btn btn--primary btn--block"
                @click="openActive"
              >
                Open live →
              </button>
              <div class="row">
                <button
                  class="btn btn--ghost grow"
                  @click="remix"
                >
                  Remix
                </button>
                <button
                  class="btn btn--ghost grow"
                  @click="exportConfig"
                >
                  Export
                </button>
              </div>
            </div>
          </div>
        </template>
      </aside>

      <!-- right: stage -->
      <section class="stage">
        <div
          class="stage-frame"
          :style="{ background: active?.background ?? '#1a1530' }"
        >
          <SceneCanvas
            v-if="active"
            :config="active"
          />
          <div
            v-else
            class="stage-empty"
          >
            <div
              class="empty-art"
              aria-hidden="true"
            >
              <span class="ring" />
              <span class="ring r2" />
              <span class="ring r3" />
            </div>
            <p class="muted">
              Describe a scene and hit generate.
            </p>
          </div>
        </div>

        <!-- history strip -->
        <div
          v-if="history.length > 1"
          class="history"
        >
          <span class="mono">history</span>
          <div class="history-strip">
            <button
              v-for="h in history"
              :key="h.id"
              class="hitem"
              :class="{ active: h.id === active?.id }"
              @click="active = h"
            >
              <span
                class="hthumb"
                :style="{ background: h.background }"
              >
                <SceneCanvas
                  :config="h"
                  :still="true"
                />
              </span>
              <span class="htitle truncate">{{ h.title }}</span>
            </button>
          </div>
        </div>
      </section>
    </div>
  </div>
</template>

<style scoped>
.gen {
  /* let the generator breathe — wider than default */
  max-width: 1320px;
}

.gen-layout {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: var(--s-5);
  align-items: start;
}

.panel {
  position: sticky;
  top: 72px;
  display: flex;
  flex-direction: column;
  gap: var(--s-4);
  padding: var(--s-4);
  background: var(--bg-raised);
  border: 1px solid var(--line);
  border-radius: var(--radius);
}

.prompt-form {
  display: flex;
  flex-direction: column;
  gap: var(--s-2);
}

textarea {
  width: 100%;
  resize: vertical;
  padding: var(--s-2) var(--s-3);
  border-radius: var(--radius-sm);
  border: 1px solid var(--line-strong);
  background: var(--bg);
  color: var(--ink);
  font-family: var(--font-sans);
  font-size: 14px;
  line-height: 1.5;
}

textarea:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 1px;
}

.btn--block {
  width: 100%;
}

.starters {
  display: flex;
  flex-direction: column;
  gap: var(--s-2);
}

.starter-list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s-1);
}

.starter {
  padding: 3px var(--s-2);
  border-radius: 999px;
  font-family: var(--font-mono);
  font-size: 11.5px;
  color: var(--ink-soft);
  background: var(--bg-sunken);
  border: 1px solid var(--line);
  transition: all var(--t-fast) var(--ease);
}

.starter:hover {
  color: var(--accent);
  border-color: var(--accent);
  background: var(--accent-soft);
}

.active-meta {
  display: flex;
  flex-direction: column;
  gap: var(--s-2);
}

.meta-row {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
}

.meta-row span {
  color: var(--ink-faint);
}

.palette {
  display: flex;
  gap: 4px;
}

.swatch {
  width: 18px;
  height: 18px;
  border-radius: 4px;
  border: 1px solid rgba(0, 0, 0, 0.08);
}

.knobs {
  display: flex;
  flex-direction: column;
  gap: var(--s-2);
}

.knob {
  display: flex;
  justify-content: space-between;
  padding: var(--s-1) var(--s-2);
  border-radius: var(--radius-sm);
  background: var(--bg-sunken);
  border: 1px solid var(--line);
  font-size: 12px;
  text-transform: capitalize;
  transition: border-color var(--t-fast) var(--ease);
}

.knob:hover {
  border-color: var(--accent);
}

.actions {
  display: flex;
  flex-direction: column;
  gap: var(--s-2);
  margin-top: var(--s-1);
}

/* ---- stage ---- */
.stage {
  display: flex;
  flex-direction: column;
  gap: var(--s-3);
}

.stage-frame {
  position: relative;
  aspect-ratio: 16 / 10;
  border-radius: var(--radius-lg);
  overflow: hidden;
  border: 1px solid var(--line);
  box-shadow: var(--shadow-lg);
}

.stage-empty {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  text-align: center;
  color: rgba(255, 255, 255, 0.7);
}

.empty-art {
  position: relative;
  width: 80px;
  height: 80px;
  margin-bottom: var(--s-3);
}

.ring {
  position: absolute;
  inset: 0;
  border: 2px solid rgba(255, 255, 255, 0.25);
  border-radius: 50%;
  border-top-color: rgba(255, 255, 255, 0.7);
  animation: spin 4s linear infinite;
}

.r2 {
  inset: 14px;
  animation-duration: 3s;
  animation-direction: reverse;
}

.r3 {
  inset: 28px;
  animation-duration: 2.2s;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.history {
  display: flex;
  flex-direction: column;
  gap: var(--s-2);
}

.history-strip {
  display: flex;
  gap: var(--s-2);
  overflow-x: auto;
  padding-bottom: var(--s-1);
}

.hitem {
  display: flex;
  flex-direction: column;
  gap: var(--s-1);
  flex: 0 0 auto;
  width: 96px;
  padding: 0;
}

.hthumb {
  aspect-ratio: 16 / 10;
  border-radius: var(--radius-sm);
  overflow: hidden;
  border: 1px solid var(--line);
  transition: border-color var(--t-fast) var(--ease);
}

.hitem.active .hthumb {
  border-color: var(--accent);
  box-shadow: 0 0 0 2px var(--accent-soft);
}

.htitle {
  font-size: 11px;
  color: var(--ink-faint);
  text-align: left;
}

@media (max-width: 980px) {
  .gen-layout {
    grid-template-columns: 1fr;
  }
  .panel {
    position: static;
  }
}
</style>
