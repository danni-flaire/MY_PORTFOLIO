<script setup>
defineProps({
  available: { type: Boolean, default: false },
  label: { type: String, default: "" },
});
</script>

<template>
  <p class="inline-flex items-center gap-3 font-mono text-[0.72rem] uppercase tracking-[0.14em]">
    <span
      class="inline-block h-1.5 w-1.5 rounded-full"
      :class="available ? 'bg-white' : 'border border-white bg-transparent'"
      aria-hidden="true"
    />
    <span>{{ label }}</span>
  </p>
</template>
