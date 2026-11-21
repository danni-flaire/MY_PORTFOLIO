<script setup>
defineProps({
  name: { type: String, default: "Danni Flaire" },
});
</script>

<template>
  <div class="min-h-screen">
    <SiteHeader :name="name" />
    <main id="content">
      <slot />
    </main>
    <SiteFooter :name="name" />
  </div>
</template>
