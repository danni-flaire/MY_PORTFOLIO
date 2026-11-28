<script setup>
defineOptions(SiteFooter, { inheritAttrs: false })
</script>

<template>
  <footer class="site-footer">
    <div class="site-footer__inner container">
      <p>Built with Nuxt 4 & Vue 3. All rights reserved.</p>
      <div>
        <a class="link" href="https://github.com/danni-flaire" target="_blank" rel="noopener noreferrer">GitHub</a>
        <a class="link" href="https://linkedin.com/in/danniflaire" target="_blank" rel="noopener noreferrer">LinkedIn</a>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  border-top: 1px solid var(--border);
}
.site-footer__inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-sm);
  padding: var(--space-lg) var(--px);
  max-width: var(--max-w);
  margin: 0 auto;
  font-family: 'JetBrains Mono', ui-monospace, 'SF Mono', monospace;
  font-size: 0.6875rem;
  letter-spacing: 0.08em;
  opacity: 0.5;
}
</style>