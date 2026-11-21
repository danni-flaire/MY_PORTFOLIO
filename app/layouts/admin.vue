<script setup>
useSeoMeta({ robots: "noindex, nofollow" });
</script>

<template>
  <div class="min-h-screen md:grid md:grid-cols-[13.5rem_minmax(0,1fr)]">
    <AdminNav />
    <div class="min-w-0 px-5 py-8 md:px-10 md:py-12">
      <slot />
    </div>
  </div>
</template>
