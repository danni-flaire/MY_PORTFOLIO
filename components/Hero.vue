<script setup>
import StepRow from './StepRow.vue'

function scrollToProjects() {
  document.getElementById('projects') && scrollIntoView({ behavior: 'smooth' })
}
</script>

<template>
  <section id="home" class="hero" aria-labelledby="hero-name">
    <div class="hero__content container">
      <div class="hero__identity">
        <h1 id="hero-name" class="hero__name">Danni Flaire</h1>
        <p class="hero__title">Software Engineer <span aria-hidden="true">·</span> AI/ML Engineer</p>
        <p class="hero__tagline">Software Engineering as an Exact Craft</p>
      </div>

      <div class="hero__navigation">
        <p class="label">Navigate the work</p>
        <StepRow />
      </div>

      <div class="hero__explore">
        <a class="btn btn-large hero__action" href="#projects" @click.prevent="scrollToProjects">
          Explore projects
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M3 8h10M8 3l5 5-5 5" stroke="currentColor" stroke-width="1.5" />
          </svg>
        </a>
      </div>

      <div class="hero__meta">
        <span class="hero__availability"><span class="status-dot" aria-hidden="true"></span>Available for engineering roles &amp; select contracts</span>
        <a class="link" href="mailto:akinlabidaniel2009@gmail.com">akinlabidaniel2009@gmail.com</a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  min-height: min(100svh, 68rem);
  display: flex;
  align-items: center;
  padding: clamp(3rem, 8vh, 6rem) 0;
  border-bottom: 1px solid var(--border);
}

.hero__content {
  display: flex;
  flex-direction: column;
  gap: clamp(1.5rem, 4vh, 3rem);
}

.hero__name {
  max-width: 100%;
  font-size: clamp(3.75rem, 8vw, 8rem);
  font-weight: 700;
  letter-spacing: -0.055em;
  line-height: 0.95;
  color: var(--text-primary);
  text-wrap: balance;
}

.hero__title {
  margin-top: var(--space-md);
  font-size: clamp(1.25rem, 2.6vw, 2rem);
  font-weight: 500;
  line-height: 1.25;
  color: var(--text-secondary);
}

.hero__tagline {
  margin-top: var(--space-lg);
  color: var(--text-primary);
  font-family: 'JetBrains Mono', ui-monospace, 'SF Mono', monospace;
  font-size: clamp(0.8rem, 1.2vw, 0.875rem);
  letter-spacing: 0.015em;
}

.hero__navigation,
.hero__explore {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-sm);
}

.hero__action {
  min-height: 3.25rem;
}

.hero__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-sm) var(--space-lg);
  padding-top: var(--space-lg);
  border-top: 1px solid var(--border);
  color: var(--text-secondary);
  font-size: 0.875rem;
}

.hero__availability {
  display: inline-flex;
  align-items: center;
  gap: 0.625rem;
}

@media (max-width: 36rem) {
  .hero {
    min-height: auto;
    padding: 4rem 0 2.5rem;
  }

  .hero__content {
    gap: 2rem;
  }

  .hero__name {
    font-size: clamp(3.25rem, 14vw, 4.5rem);
  }

  .hero__meta {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>