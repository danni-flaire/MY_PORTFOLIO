<script setup>
defineOptions(Contact, { inheritAttrs: false })
</script>

<template>
  <section class="contact" aria-label="Contact Danni Flaire">
    <div class="container">
      <div class="section">
        <p class="section__label">Contact</p>
        <h2 class="section__title">Get in Touch</h2>
      </div>
      
      <div class="contact-links">
        <a 
          class="contact-link"
          href="mailto:akinlabidaniel2009@gmail.com"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>Email</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
            <polyline points="22 6 12 13 2 6" />
          </svg>
        </a>
        
        <a 
          class="contact-link"
          href="https://github.com/danni-flaire" 
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>GitHub</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 19c-5 1-5-2-7-3a18.5 18.5 0 0 0-1 3.717" />
            <path d="M15 19c5 1-5-2-7-3a18.5 18.5 0 0 0 1 3.717" />
            <path d="M10 8L12 5l3 3" />
            <path d="M9 22l-2.5-6.1L22 9l-3.5 1.1" />
            <path d="M1 12s1-1 1-2 1-4 1-4" />
            <circle cx="4" cy="4" r="1" />
            <path d="M16 16s1 1 1 2-1 2-1-2" />
            <path d="M1 9s1 1 1 2 1 4 1 4" />
            <path d="M21 9s1 1 1 2 1 4 1 4" />
            <circle cx="20" cy="4" r="1" />
            <path d="M23 9s1 1 1 2 1 4 1 4" />
            <circle cx="2" cy="4" r="1" />
          </svg>
        </a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.contact {
  padding: var(--space-2xl) 0;
}

.contact-links {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-lg);
  padding-top: var(--space-md);
  border-top: 1px solid var(--border);
}

.contact-link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-family: 'JetBrains Mono', ui-monospace, 'SF Mono', monospace;
  font-size: 0.8125rem;
  letter-spacing: 0.04em;
  color: var(--text-secondary);
  transition: opacity var(--transition);
}
.contact-link:hover {
  opacity: 0.6;
}
</style>