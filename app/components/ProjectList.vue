<script setup>
import { formatDate, isoDate } from "#shared/format.js";

defineProps({
  projects: { type: Array, default: () => [] },
});
</script>

<template>
  <p v-if="!projects.length" class="border-t border-line py-10 text-mute">
    Published projects will be listed here.
  </p>
  <ol v-else class="border-t border-line">
    <li v-for="(project, index) in projects" :key="project.slug" class="border-b border-line py-8 md:py-10">
      <article class="grid gap-6 md:grid-cols-[4.5rem_minmax(0,1fr)_auto] md:gap-8">
        <p class="font-mono text-xs text-mute">{{ String(index + 1).padStart(2, "0") }}</p>
        <div>
          <h3 class="font-serif text-3xl tracking-tight md:text-4xl">
            <NuxtLink class="link" :to="`/projects/${project.slug}`">{{ project.name }}</NuxtLink>
          </h3>
          <p class="mt-3 max-w-2xl text-mute">{{ project.shortDescription }}</p>
          <ul v-if="project.technologies?.length" class="mt-4 flex flex-wrap gap-x-4 gap-y-2 font-mono text-[0.68rem] uppercase tracking-[0.12em] text-mute">
            <li v-for="technology in project.technologies" :key="technology">{{ technology }}</li>
          </ul>
        </div>
        <div class="flex flex-col items-start gap-3 text-sm md:items-end">
          <p>{{ project.statusLabel }}</p>
          <time v-if="project.updatedAt" class="text-mute" :datetime="isoDate(project.updatedAt)">{{ formatDate(project.updatedAt) }}</time>
          <a
            v-if="project.liveUrl"
            class="link"
            :href="project.liveUrl"
            target="_blank"
            rel="noopener noreferrer"
          >Live project</a>
          <a
            v-if="project.githubUrl"
            class="link"
            :href="project.githubUrl"
            target="_blank"
            rel="noopener noreferrer"
          >GitHub repository</a>
        </div>
      </article>
    </li>
  </ol>
</template>
