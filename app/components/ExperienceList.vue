<script setup>
import { PhArrowUpRight } from "@phosphor-icons/vue";
import { paragraphs } from "#shared/text.js";

defineProps({
  experiences: {
    type: Array,
    default: () => [],
  },
});
</script>

<template>
  <div class="experience-list" role="list">
    <div
      v-if="!experiences || experiences.length === 0"
      class="experience-empty"
    >
      <p class="label" style="opacity: 0.5;">No professional experience entries recorded yet.</p>
    </div>

    <article
      v-for="item in experiences"
      :key="item.id || item.company + item.role"
      class="experience-item"
      role="listitem"
    >
      <!-- Meta Column (Dates, Location, Status) -->
      <div class="experience-item__meta">
        <div class="experience-item__period">
          {{ item.period }}
        </div>
        <div v-if="item.location" class="experience-item__location">
          {{ item.location }}
        </div>
        <div v-if="item.current" class="experience-item__badge-wrap">
          <span class="badge" style="border-color: var(--fg); font-weight: 500;">
            <span class="status-dot"></span>
            <span>CURRENT</span>
          </span>
        </div>
      </div>

      <!-- Content Column (Role, Company, Description, Tech Stack) -->
      <div class="experience-item__content">
        <header class="experience-item__header">
          <h3 class="experience-item__role">
            {{ item.role }}
          </h3>
          <div class="experience-item__company">
            <span class="experience-item__at">@</span>
            <a
              v-if="item.websiteUrl"
              :href="item.websiteUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="experience-item__company-link link"
            >
              <span>{{ item.company }}</span>
              <PhArrowUpRight :size="14" aria-hidden="true" style="display: inline-block; vertical-align: middle; margin-left: 2px;" />
            </a>
            <span v-else class="experience-item__company-name">
              {{ item.company }}
            </span>
          </div>
        </header>

        <div class="experience-item__desc">
          <p
            v-for="(para, idx) in paragraphs(item.description)"
            :key="idx"
            class="experience-item__paragraph"
          >
            {{ para }}
          </p>
        </div>

        <div
          v-if="item.technologies && (Array.isArray(item.technologies) ? item.technologies.length : item.technologies.length > 0)"
          class="experience-item__tech-list"
          aria-label="Technologies used"
        >
          <span
            v-for="tech in (Array.isArray(item.technologies) ? item.technologies : String(item.technologies).split(',').map(t => t.trim()).filter(Boolean))"
            :key="tech"
            class="experience-item__tech-pill"
          >
            {{ tech }}
          </span>
        </div>
      </div>
    </article>
  </div>
</template>

<style scoped>
.experience-list {
  display: flex;
  flex-direction: column;
  border-top: 1px solid var(--border-dim);
}

.experience-empty {
  padding: 3rem 0;
  text-align: center;
  border-bottom: 1px solid var(--border-dim);
}

.experience-item {
  display: grid;
  grid-template-columns: 1fr;
  gap: 1.5rem;
  padding: 2.25rem 0;
  border-bottom: 1px solid var(--border-dim);
  transition: background 150ms ease;
}

@media (min-width: 768px) {
  .experience-item {
    grid-template-columns: 16rem 1fr;
    gap: 2.5rem;
  }
}

.experience-item__meta {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.experience-item__period {
  font-family: var(--font-mono);
  font-size: 0.8125rem;
  letter-spacing: 0.04em;
  opacity: 0.85;
}

.experience-item__location {
  font-family: var(--font-mono);
  font-size: 0.6875rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  opacity: 0.45;
}

.experience-item__badge-wrap {
  margin-top: 0.35rem;
}

.experience-item__content {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.experience-item__header {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.5rem 0.75rem;
}

.experience-item__role {
  font-size: 1.25rem;
  font-weight: 500;
  letter-spacing: -0.01em;
  line-height: 1.3;
}

.experience-item__company {
  display: inline-flex;
  align-items: baseline;
  gap: 0.35rem;
  font-size: 1.125rem;
  letter-spacing: -0.01em;
  opacity: 0.8;
}

.experience-item__at {
  font-family: var(--font-mono);
  font-size: 0.875rem;
  opacity: 0.4;
}

.experience-item__company-link {
  font-weight: 500;
  color: var(--fg);
}

.experience-item__company-name {
  font-weight: 500;
}

.experience-item__desc {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  max-width: 46rem;
}

.experience-item__paragraph {
  font-size: 0.9375rem;
  line-height: 1.65;
  opacity: 0.65;
}

.experience-item__tech-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.5rem;
}

.experience-item__tech-pill {
  font-family: var(--font-mono);
  font-size: 0.6875rem;
  letter-spacing: 0.02em;
  padding: 0.2rem 0.55rem;
  border: 1px solid var(--border-dim);
  opacity: 0.8;
  white-space: nowrap;
}
</style>
