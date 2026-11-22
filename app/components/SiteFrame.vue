<script setup>
const props = defineProps({
  name: { type: String, default: "Danni Flaire" },
});
</script>

<template>
  <div style="min-height: 100vh;">
    <SiteHeader :name="props.name" />
    <main id="content">
      <slot />
    </main>
    <SiteFooter :name="props.name" />
  </div>
</template>
