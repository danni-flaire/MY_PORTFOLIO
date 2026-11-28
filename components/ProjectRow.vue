<script setup>
defineOptions(ProjectRow, { inheritAttrs: false })

const props = defineProps({
  project: {
    type: Object,
    required: true,
  },
  index: {
    type: Number,
    default: 0,
  },
})

import { ref } from 'vue'
</script>

<template>
  <article class="project-row" :aria-label="`${project.name} project, ${project.status === 'COMPLETED' ? 'completed' : 'in progress'}`">
    <div class="project-row__info">
      <h3 class="project-row__name">
        <a :href="project.liveUrl" target="_blank" rel="noopener noreferrer">
          {{ project.name }}
        </a>
      </h3>
      <p class="project-row__desc">
        {{ project.shortDescription }}
      </p>
      <div class="project-row__meta">
        <span v-for="(tech, tIndex) in project.technologies" :key="tIndex">
          <span
            class="badge"
            :style="getBadgeStyle(tech)"
          >
            {{ tech }}
          </span>
        </span>
        <a :href="project.githubUrl" target="_blank" rel="noopener noreferrer" class="link">
          GitHub
        </a>
      </div>
    </div>
    
    <div class="project-row__status">
      <span 
        class="status-indicator"
        :class="`status-indicator--${project.status.toLowerCase()}`"
      >
        <span class="status-indicator__dot status-indicator__dot--${project.status.toLowerCase()}" />
        {{ project.status }}
      </span>
    </div>
  </article>
</template>

<style scoped>
.project-row {
  display: grid;
  grid-template-columns: 1fr;
  gap: var(--space-sm);
  padding: var(--space-md) 0;
  border-bottom: 1px solid var(--border);
  transition: padding var(--transition);
}
.project-row:hover {
  padding-left: var(--space-sm);
}

@media (min-width: 48rem) {
  .project-row {
    grid-template-columns: minmax(0, 1fr) minmax(0, 20rem) auto;
    align-items: baseline;
    gap: var(--space-lg);
  }
}

.project-row__info {
  display: flex;
  flex-direction: column;
}

.project-row__name {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 1.25rem;
  font-weight: 500;
  letter-spacing: -0.01em;
}
.project-row__name a {
  transition: opacity var(--transition);
}
.project-row__name a:hover {
  opacity: 0.7;
}

.project-row__desc {
  font-size: 0.875rem;
  color: var(--text-secondary);
  line-height: 1.5;
  margin-top: var(--space-xs);
  margin-bottom: var(--space-sm);
}

.project-row__meta {
  display: flex;
  align-items: center;
  gap: var(--space-sm);
  flex-wrap: wrap;
  margin-top: var(--space-xs);
}

.project-row__status {
  align-self: center;
  font-size: 0.75rem;
  color: var(--text-secondary);
}

@media (prefers-reduced-motion: reduce) {
  .project-row {
    transition: padding 0ms !important;
  }
}
</style>