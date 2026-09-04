<script setup lang="ts">
import type { SceneConfig } from '~/lib/scene/types'
import { KIND_LABELS, B2B_USE_CASE_MAP } from '~/lib/scene/types'

const props = defineProps<{ config: SceneConfig }>()

const emit = defineEmits<{ (e: 'open', config: SceneConfig): void }>()

const useCaseInfo = computed(() => {
  if (props.config.useCase && B2B_USE_CASE_MAP[props.config.useCase]) {
    return B2B_USE_CASE_MAP[props.config.useCase]
  }
  return null
})
</script>

<template>
  <button
    class="card"
    @click="emit('open', props.config)"
  >
    <div class="thumb">
      <SceneCanvas
        :config="props.config"
        :still="true"
      />
      <div class="thumb-overlay">
        <span
          v-if="useCaseInfo"
          class="chip chip--usecase"
        >
          {{ useCaseInfo.icon }} {{ useCaseInfo.label }}
        </span>
        <span
          v-else
          class="chip chip--accent"
        >live</span>
      </div>
      <div class="thumb-spec-bar">
        <span class="spec-pill">{{ props.config.bundleKb || 2.4 }} kB</span>
        <span class="spec-pill">60 FPS</span>
      </div>
    </div>
    <div class="meta">
      <div class="meta-top">
        <h4 class="title truncate">
          {{ props.config.title }}
        </h4>
        <span class="chip">{{ KIND_LABELS[props.config.kind] }}</span>
      </div>
      <p class="desc muted">
        {{ props.config.description }}
      </p>

      <div
        v-if="props.config.recommendedPlacement"
        class="placement-row"
      >
        <span class="placement-dot" />
        <span class="placement-val truncate">{{ props.config.recommendedPlacement }}</span>
      </div>

      <div class="card-footer">
        <div class="palette">
          <span
            v-for="(c, i) in props.config.palette"
            :key="i"
            class="swatch"
            :style="{ background: c }"
          />
        </div>
        <span class="license-badge">Commercial Ready</span>
      </div>
    </div>
  </button>
</template>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  text-align: left;
  padding: 0;
  overflow: hidden;
  border-radius: var(--radius);
  background: var(--bg-raised);
  border: 1px solid var(--line);
  transition: transform var(--t-med) var(--ease), box-shadow var(--t-med) var(--ease),
    border-color var(--t-fast) var(--ease);
}

.card:hover {
  transform: translateY(-2px);
  box-shadow: var(--shadow);
  border-color: var(--line-strong);
}

.thumb {
  position: relative;
  aspect-ratio: 16 / 10;
  overflow: hidden;
  border-radius: var(--radius) var(--radius) 0 0;
  background: v-bind('config.background');
}

.thumb-overlay {
  position: absolute;
  top: var(--s-2);
  left: var(--s-2);
  right: var(--s-2);
  display: flex;
  justify-content: space-between;
  align-items: center;
  pointer-events: none;
}

.chip--usecase {
  background: rgba(20, 17, 13, 0.75);
  backdrop-filter: blur(8px);
  color: #fff;
  border-color: rgba(255, 255, 255, 0.18);
  font-size: 11px;
}

.thumb-spec-bar {
  position: absolute;
  bottom: var(--s-2);
  right: var(--s-2);
  display: flex;
  gap: 4px;
}

.spec-pill {
  font-family: var(--font-mono);
  font-size: 10px;
  background: rgba(20, 17, 13, 0.65);
  backdrop-filter: blur(6px);
  color: rgba(255, 255, 255, 0.9);
  padding: 2px 6px;
  border-radius: 4px;
}

.meta {
  display: flex;
  flex-direction: column;
  gap: var(--s-2);
  padding: var(--s-3);
}

.meta-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--s-2);
}

.title {
  font-size: 15px;
  font-weight: 600;
}

.desc {
  font-size: 13px;
  line-height: 1.4;
}

.placement-row {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 11.5px;
  color: var(--ink-soft);
  background: var(--bg-sunken);
  padding: 4px 8px;
  border-radius: var(--radius-sm);
  margin-top: 2px;
}

.placement-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
  flex-shrink: 0;
}

.placement-val {
  font-weight: 500;
}

.card-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: var(--s-1);
  padding-top: var(--s-2);
  border-top: 1px solid var(--line);
}

.palette {
  display: flex;
  gap: 4px;
}

.swatch {
  width: 14px;
  height: 14px;
  border-radius: 4px;
  border: 1px solid rgba(0, 0, 0, 0.08);
}

.license-badge {
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: var(--ok);
  font-weight: 600;
}
</style>
