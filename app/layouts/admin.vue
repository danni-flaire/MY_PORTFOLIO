<script setup>
useSeoMeta({ robots: "noindex, nofollow" });
</script>

<template>
  <div class="admin-layout">
    <AdminNav />
    <main class="admin-main">
      <slot />
    </main>
  </div>
</template>
