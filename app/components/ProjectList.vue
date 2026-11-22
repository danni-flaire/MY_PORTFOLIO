<script setup>
import { formatDate, isoDate } from "#shared/format.js";

defineProps({
  projects: { type: Array, default: () => [] },
});
</script>

<template>
  <div v-if="!projects.length" style="padding: 3rem 0; opacity: 0.5; font-family: var(--font-mono); font-size: 0.8125rem;">
    No published projects yet.
  </div>
  <div v-else class="project-list" style="border-top: 1px solid var(--border-dim);">
    <article
      v-for="(project, index) in projects"
      :key="project.slug"
      class="project-row"
      data-reveal-scroll
    >
      <!-- Column 1: Index + Name + Short Desc -->
      <div style="min-width: 0;">
        <div style="display: flex; align-items: baseline; gap: 0.75rem; margin-bottom: 0.35rem;">
          <span class="label" style="opacity: 0.4;">{{ String(index + 1).padStart(2, '0') }}</span>
          <h3 class="project-row__name">
            <NuxtLink :to="`/projects/${project.slug}`" class="link">
              {{ project.name }}
            </NuxtLink>
          </h3>
          <span v-if="project.featured" class="badge" style="font-size: 0.5625rem; padding: 0.15rem 0.4rem; vertical-align: middle;">
            Featured
          </span>
        </div>
        <p class="project-row__desc">
          {{ project.shortDescription }}
        </p>
        <div v-if="project.technologies?.length" style="display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.75rem;">
          <span
            v-for="tech in project.technologies"
            :key="tech"
            class="badge"
            style="font-size: 0.5625rem;"
          >
            {{ tech }}
          </span>
        </div>
      </div>

      <!-- Column 2: Status & Date -->
      <div class="project-row__meta" style="flex-direction: column; align-items: flex-start; gap: 0.35rem;">
        <div style="display: flex; align-items: center; gap: 0.5rem;">
          <span
            class="status-dot"
            :class="{ 'status-dot--hollow': project.status !== 'COMPLETED' }"
            aria-hidden="true"
          ></span>
          <span>{{ project.statusLabel }}</span>
        </div>
        <time v-if="project.updatedAt" :datetime="isoDate(project.updatedAt)" style="opacity: 0.6; font-size: 0.5625rem;">
          Updated {{ formatDate(project.updatedAt) }}
        </time>
      </div>

      <!-- Column 3: External Links -->
      <div style="display: flex; gap: 1.25rem; align-items: center; font-family: var(--font-mono); font-size: 0.6875rem;">
        <a
          v-if="project.liveUrl"
          :href="project.liveUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="link"
          style="display: inline-flex; align-items: center; gap: 0.25rem;"
        >
          <span>Live</span>
          <span aria-hidden="true">↗</span>
        </a>
        <a
          v-if="project.githubUrl"
          :href="project.githubUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="link"
          style="display: inline-flex; align-items: center; gap: 0.25rem; opacity: 0.7;"
        >
          <span>Code</span>
          <span aria-hidden="true">↗</span>
        </a>
      </div>
    </article>
  </div>
</template>
