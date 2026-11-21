<script setup>
import { formatDate, isoDate } from "#shared/format.js";
import { paragraphs } from "#shared/text.js";

defineProps({
  project: { type: Object, required: true },
  related: { type: Array, default: () => [] },
});
</script>

<template>
  <article class="mx-auto max-w-[72rem] px-5 pb-24 pt-12 md:px-8 md:pt-20">
    <nav class="text-sm text-mute" aria-label="Breadcrumb">
      <NuxtLink class="link" to="/">Home</NuxtLink>
      <span aria-hidden="true"> / </span>
      <NuxtLink class="link" to="/projects">Projects</NuxtLink>
      <span aria-hidden="true"> / </span>
      <span class="text-white">{{ project.name }}</span>
    </nav>
    <header class="mt-10 max-w-4xl" data-reveal>
      <p class="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-mute">{{ project.statusLabel }}</p>
      <h1 class="mt-4 font-serif text-5xl leading-[0.95] tracking-tight md:text-7xl">{{ project.name }}</h1>
      <p class="mt-6 max-w-2xl text-lg text-mute">{{ project.shortDescription }}</p>
    </header>
    <dl class="mt-10 grid gap-6 border-y border-line py-6 text-sm md:grid-cols-3" data-reveal>
      <div>
        <dt class="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-mute">Status</dt>
        <dd class="mt-2">{{ project.statusLabel }}</dd>
      </div>
      <div>
        <dt class="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-mute">Created</dt>
        <dd class="mt-2"><time :datetime="isoDate(project.createdAt)">{{ formatDate(project.createdAt) }}</time></dd>
      </div>
      <div>
        <dt class="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-mute">Updated</dt>
        <dd class="mt-2"><time :datetime="isoDate(project.updatedAt)">{{ formatDate(project.updatedAt) }}</time></dd>
      </div>
    </dl>
    <div class="mt-12 max-w-2xl space-y-6 text-lg leading-relaxed" data-reveal>
      <p v-for="(paragraph, index) in paragraphs(project.detailedDescription)" :key="index" class="whitespace-pre-line">
        {{ paragraph }}
      </p>
    </div>
    <div v-if="project.technologies?.length" class="mt-12" data-reveal>
      <h2 class="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-mute">Technologies</h2>
      <ul class="mt-4 flex flex-wrap gap-x-5 gap-y-2">
        <li v-for="technology in project.technologies" :key="technology">{{ technology }}</li>
      </ul>
    </div>
    <div class="mt-10 flex flex-wrap gap-6" data-reveal>
      <a v-if="project.liveUrl" class="link" :href="project.liveUrl" target="_blank" rel="noopener noreferrer">Live project</a>
      <a v-if="project.githubUrl" class="link" :href="project.githubUrl" target="_blank" rel="noopener noreferrer">GitHub repository</a>
    </div>
    <aside v-if="related.length" class="mt-20 border-t border-line pt-10" data-reveal-scroll>
      <h2 class="font-serif text-3xl tracking-tight">Related projects</h2>
      <ul class="mt-6 space-y-4">
        <li v-for="item in related" :key="item.slug">
          <NuxtLink class="link font-serif text-2xl" :to="`/projects/${item.slug}`">{{ item.name }}</NuxtLink>
          <p class="mt-1 text-sm text-mute">{{ item.shortDescription }}</p>
        </li>
      </ul>
    </aside>
  </article>
</template>
