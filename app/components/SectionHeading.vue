<script setup>
defineProps({
  id: { type: String, required: true },
  index: { type: String, required: true },
  title: { type: String, required: true },
});
</script>

<template>
  <div class="mb-12 flex items-end justify-between gap-6">
    <h2 :id="id" class="font-serif text-4xl tracking-tight md:text-6xl">{{ title }}</h2>
    <p class="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-mute">{{ index }}</p>
  </div>
</template>
