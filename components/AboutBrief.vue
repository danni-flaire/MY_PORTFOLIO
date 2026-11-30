<script setup>
import { PhArrowRight } from "@phosphor-icons/vue";

defineProps({
  profile: {
    type: Object,
    default: () => ({}),
  },
  showFullLink: {
    type: Boolean,
    default: true,
  },
});
</script>

<template>
  <section v-if="profile.about || profile.shortBio" class="about-brief-section">
    <div class="container-editorial">
      <div class="editorial-header">
        <span class="section-eyebrow">Identity & Philosophy</span>
        <h2 class="editorial-title">{{ profile.heroName || 'Danni Flaire' }}</h2>
      </div>

      <div class="editorial-body">
        <p v-if="profile.shortBio" class="lead-text">{{ profile.shortBio }}</p>

        <p v-if="profile.about" class="body-text">{{ profile.about }}</p>

        <div v-if="showFullLink" class="editorial-actions">
          <NuxtLink to="/about" class="btn btn-secondary">
            <span>Read Full Biography & Background</span>
            <PhArrowRight :size="14" />
          </NuxtLink>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.about-brief-section {
  padding: 6rem 0;
  border-bottom: 1px solid var(--border-subtle);
}

.editorial-header {
  margin-bottom: 2.5rem;
}

.section-eyebrow {
  font-family: var(--font-sans);
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--text-muted);
  display: block;
  margin-bottom: 0.5rem;
}

.editorial-title {
  font-family: var(--font-display);
  font-size: clamp(2rem, 3.5vw, 2.75rem);
  font-weight: 400;
  letter-spacing: -0.03em;
  line-height: 1.15;
  color: var(--text-primary);
}

.editorial-body {
  display: flex;
  flex-direction: column;
  gap: 1.75rem;
}

.lead-text {
  font-size: clamp(1.15rem, 2vw, 1.35rem);
  color: var(--text-primary);
  line-height: 1.5;
  font-weight: 400;
}

.body-text {
  font-size: 1.05rem;
  color: var(--text-secondary);
  line-height: 1.7;
}

.editorial-actions {
  margin-top: 1rem;
}

@media (max-width: 640px) {
  .about-brief-section {
    padding: 4rem 0;
  }

  .editorial-header {
    margin-bottom: 1.75rem;
  }

  .editorial-actions .btn {
    width: 100%;
    justify-content: center;
    font-size: 0.82rem;
  }
}
</style>
