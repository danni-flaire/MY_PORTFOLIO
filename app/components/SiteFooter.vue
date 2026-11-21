<script setup>
defineProps({
  name: { type: String, default: "Danni Flaire" },
});

const year = new Date().getUTCFullYear();
</script>

<template>
  <footer class="border-t border-line">
    <div class="mx-auto flex max-w-[72rem] flex-wrap items-center justify-between gap-4 px-5 py-8 text-sm text-mute md:px-8">
      <p>{{ name }}</p>
      <p>{{ year }}</p>
    </div>
  </footer>
</template>
