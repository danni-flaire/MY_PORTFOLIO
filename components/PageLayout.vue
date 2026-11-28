<script setup>
defineOptions(PageLayout, { inheritAttrs: false })
</script>

<template>
  <div class="page">
    <site-nav :current-section="$route.params.section ?? 'home'" />
    <main>
      <slot />
    </main>
    <site-footer />
  </div>
</template>