<script setup lang="ts">
const route = useRoute()
</script>

<template>
  <header class="header">
    <div class="container header-inner">
      <NuxtLink
        to="/"
        class="brand"
      >
        <span
          class="brand-mark"
          aria-hidden="true"
        >
          <span class="dot" />
        </span>
        <span class="brand-name">theatre</span>
      </NuxtLink>

      <nav class="nav">
        <NuxtLink
          to="/store"
          class="nav-link"
          :class="{ active: route.path.startsWith('/store') || route.path.startsWith('/scene') }"
        >
          B2B Store
        </NuxtLink>
        <NuxtLink
          to="/generate"
          class="nav-link"
          :class="{ active: route.path === '/generate' }"
        >
          Generator
        </NuxtLink>
      </nav>

      <div class="grow" />

      <a
        href="https://github.com"
        target="_blank"
        rel="noopener noreferrer"
        class="btn btn--ghost btn--sm"
      >
        GitHub
      </a>
    </div>
    <hr class="divider">
  </header>
</template>

<style scoped>
.header {
  position: sticky;
  top: 0;
  z-index: 20;
  background: rgba(244, 241, 234, 0.82);
  backdrop-filter: saturate(1.4) blur(10px);
}

.header-inner {
  display: flex;
  align-items: center;
  gap: var(--s-5);
  height: 56px;
}

.brand {
  display: flex;
  align-items: center;
  gap: var(--s-2);
}

.brand-mark {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  border-radius: 7px;
  background: var(--ink);
}

.dot {
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--accent);
}

.brand-name {
  font-weight: 700;
  font-size: 17px;
  letter-spacing: -0.02em;
}

.nav {
  display: flex;
  gap: var(--s-1);
}

.nav-link {
  padding: var(--s-1) var(--s-3);
  border-radius: var(--radius-sm);
  font-size: 14px;
  font-weight: 500;
  color: var(--ink-soft);
  transition: color var(--t-fast) var(--ease), background var(--t-fast) var(--ease);
}

.nav-link:hover {
  color: var(--ink);
}

.nav-link.active {
  color: var(--ink);
  background: var(--bg-sunken);
}

.btn--sm {
  height: 32px;
  font-size: 13px;
}
</style>
