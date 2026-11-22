<script setup>
defineProps({
  name: { type: String, default: "Danni Flaire" },
});
const year = new Date().getUTCFullYear();
</script>

<template>
  <footer class="site-footer" data-reveal-scroll>
    <div class="site-footer__inner">
      <span>{{ name }}</span>
      <span>{{ year }}</span>
    </div>
  </footer>
</template>
