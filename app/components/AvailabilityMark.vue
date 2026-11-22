<script setup>
defineProps({
  available: { type: Boolean, default: false },
  label: { type: String, default: "" },
});
</script>

<template>
  <p class="label" style="display: inline-flex; align-items: center; gap: 0.5rem;">
    <span
      class="status-dot"
      :class="{ 'status-dot--hollow': !available }"
      aria-hidden="true"
    ></span>
    <span>{{ label }}</span>
  </p>
</template>
