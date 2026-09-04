<script setup lang="ts">
useSeoMeta({
  title: 'theatre — creative coding scenes',
  ogTitle: 'theatre — creative coding scenes',
  description: 'Prompt a scene, browse templates, ship motion. A creative coding scene store.',
  ogDescription: 'Prompt a scene, browse templates, ship motion.',
})
</script>

<template>
  <div class="app">
    <AppHeader />
    <main class="main">
      <NuxtPage />
    </main>
    <AppFooter />
  </div>
</template>

<style scoped>
.app {
  display: flex;
  flex-direction: column;
  min-height: 100dvh;
}

.main {
  flex: 1;
  padding-block: var(--s-7);
}
</style>
