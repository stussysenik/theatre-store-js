<script setup lang="ts">
import { TEMPLATES } from '~/lib/scene/store-data'
import { starterPrompts } from '~/lib/scene/generate'

const prompts = starterPrompts()

function goToGenerate(prompt: string) {
  navigateTo({ path: '/generate', query: { q: prompt } })
}
</script>

<template>
  <div class="container home">
    <!-- hero -->
    <section class="hero">
      <div class="hero-copy">
        <span class="chip chip--accent">B2B Motion · Prompt → Canvas</span>
        <h1 class="hero-title">
          Motion, from a sentence.
        </h1>
        <p class="hero-sub">
          theatre is an enterprise creative-coding scene store. Describe your product vibe — high-velocity fintech waves, neural AI swarms, or subtle SaaS hero flows — and get production-ready, zero-dependency canvas code with full commercial rights.
        </p>
        <div class="hero-actions">
          <NuxtLink
            to="/store"
            class="btn btn--accent btn--lg"
          >
            Explore B2B Store
          </NuxtLink>
          <NuxtLink
            to="/generate"
            class="btn btn--lg"
          >Prompt Generator</NuxtLink>
        </div>
      </div>

      <div class="hero-canvas">
        <SceneCanvas
          v-if="TEMPLATES[2]"
          :config="TEMPLATES[2]"
        />
      </div>
    </section>

    <!-- starter prompts -->
    <section class="section">
      <div class="section-head">
        <h2>Try a prompt</h2>
        <NuxtLink
          to="/generate"
          class="mono link"
        >open generator →</NuxtLink>
      </div>
      <div class="prompts">
        <button
          v-for="p in prompts"
          :key="p"
          class="prompt-chip"
          @click="goToGenerate(p)"
        >
          {{ p }}
        </button>
      </div>
    </section>

    <!-- featured -->
    <section class="section">
      <div class="section-head">
        <h2>Featured scenes</h2>
        <NuxtLink
          to="/store"
          class="mono link"
        >view all →</NuxtLink>
      </div>
      <div class="grid">
        <SceneCard
          v-for="t in TEMPLATES"
          :key="t.id"
          :config="t"
          @open="navigateTo(`/scene/${t.id}`)"
        />
      </div>
    </section>
  </div>
</template>

<style scoped>
.home {
  display: flex;
  flex-direction: column;
  gap: var(--s-8);
}

.hero {
  display: grid;
  grid-template-columns: 1.1fr 1fr;
  gap: var(--s-7);
  align-items: center;
}

.hero-copy {
  display: flex;
  flex-direction: column;
  gap: var(--s-4);
  align-items: flex-start;
}

.hero-title {
  font-size: clamp(36px, 5vw, 58px);
  line-height: 1.05;
  letter-spacing: -0.03em;
  max-width: 16ch;
}

.hero-sub {
  font-size: 17px;
  color: var(--ink-soft);
  max-width: 48ch;
}

.hero-actions {
  display: flex;
  gap: var(--s-3);
  margin-top: var(--s-2);
}

.hero-canvas {
  aspect-ratio: 16 / 11;
  border-radius: var(--radius-lg);
  overflow: hidden;
  border: 1px solid var(--line);
  box-shadow: var(--shadow-lg);
  background: #1a1530;
}

.section {
  display: flex;
  flex-direction: column;
  gap: var(--s-4);
}

.section-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
}

.section-head h2 {
  font-size: 22px;
}

.link {
  color: var(--ink-soft);
  transition: color var(--t-fast) var(--ease);
}

.link:hover {
  color: var(--accent);
}

.prompts {
  display: flex;
  flex-wrap: wrap;
  gap: var(--s-2);
}

.prompt-chip {
  padding: var(--s-2) var(--s-3);
  border-radius: 999px;
  background: var(--bg-raised);
  border: 1px solid var(--line);
  font-family: var(--font-mono);
  font-size: 13px;
  color: var(--ink-soft);
  transition: all var(--t-fast) var(--ease);
}

.prompt-chip:hover {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-soft);
}

.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--s-4);
}

.btn--lg {
  height: 44px;
  padding-inline: var(--s-5);
  font-size: 15px;
}

@media (max-width: 860px) {
  .hero {
    grid-template-columns: 1fr;
  }
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 540px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
</style>
