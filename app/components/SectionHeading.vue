<script setup>
defineProps({
  id: { type: String, required: true },
  index: { type: String, required: true },
  title: { type: String, required: true },
});
</script>

<template>
  <div style="display: flex; justify-content: space-between; align-items: flex-end; gap: 1.5rem; margin-bottom: 2.5rem; border-bottom: 1px solid var(--border-dim); padding-bottom: 1.25rem;">
    <div>
      <p class="label" style="opacity: 0.5; margin-bottom: 0.35rem;">{{ index }}</p>
      <h2 :id="id" style="font-size: clamp(1.75rem, 3.5vw, 2.5rem); font-weight: 500; letter-spacing: -0.025em; line-height: 1.1;">
        {{ title }}
      </h2>
    </div>
  </div>
</template>
