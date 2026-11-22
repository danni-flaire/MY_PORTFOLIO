<script setup>
import { formatDate, isoDate } from "#shared/format.js";
import { paragraphs } from "#shared/text.js";

defineProps({
  project: { type: Object, required: true },
  related: { type: Array, default: () => [] },
});
</script>

<template>
  <article class="container project-detail">
    <!-- Breadcrumb -->
    <nav class="breadcrumb" aria-label="Breadcrumb">
      <NuxtLink to="/" class="link">Home</NuxtLink>
      <span aria-hidden="true">/</span>
      <NuxtLink to="/projects" class="link">Projects</NuxtLink>
      <span aria-hidden="true">/</span>
      <span class="breadcrumb__current">{{ project.name }}</span>
    </nav>

    <!-- Header -->
    <header style="margin-top: 2.5rem; max-width: 50rem;" data-reveal>
      <div style="display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.75rem;">
        <span class="badge">{{ project.statusLabel }}</span>
        <span v-if="project.featured" class="badge">Featured</span>
      </div>
      <h1 style="font-size: clamp(2.5rem, 6vw, 4.5rem); font-weight: 500; letter-spacing: -0.03em; line-height: 1.05;">
        {{ project.name }}
      </h1>
      <p style="margin-top: 1.5rem; font-size: 1.125rem; line-height: 1.6; opacity: 0.7; max-width: 44rem;">
        {{ project.shortDescription }}
      </p>
    </header>

    <!-- Compact Project Info Panel -->
    <dl class="project-info-panel" data-reveal>
      <div>
        <dt>Status</dt>
        <dd style="display: flex; align-items: center; gap: 0.5rem;">
          <span
            class="status-dot"
            :class="{ 'status-dot--hollow': project.status !== 'COMPLETED' }"
            aria-hidden="true"
          ></span>
          <span>{{ project.statusLabel }}</span>
        </dd>
      </div>
      <div>
        <dt>Created</dt>
        <dd><time :datetime="isoDate(project.createdAt)">{{ formatDate(project.createdAt) }}</time></dd>
      </div>
      <div>
        <dt>Last Updated</dt>
        <dd><time :datetime="isoDate(project.updatedAt)">{{ formatDate(project.updatedAt) }}</time></dd>
      </div>
    </dl>

    <!-- Action Links -->
    <div
      v-if="project.liveUrl || project.githubUrl"
      style="display: flex; flex-wrap: wrap; gap: 1rem; margin: 2rem 0;"
      data-reveal
    >
      <a
        v-if="project.liveUrl"
        :href="project.liveUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="btn"
      >
        <span>Open Live Application</span>
        <span aria-hidden="true">↗</span>
      </a>
      <a
        v-if="project.githubUrl"
        :href="project.githubUrl"
        target="_blank"
        rel="noopener noreferrer"
        class="btn btn-outline"
      >
        <span>View Repository</span>
        <span aria-hidden="true">↗</span>
      </a>
    </div>

    <!-- Technologies -->
    <div v-if="project.technologies?.length" style="margin-top: 3rem;" data-reveal>
      <h2 class="label" style="opacity: 0.5; margin-bottom: 0.75rem;">Technologies & Stack</h2>
      <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
        <span
          v-for="tech in project.technologies"
          :key="tech"
          class="badge"
        >
          {{ tech }}
        </span>
      </div>
    </div>

    <!-- Development Details / Description -->
    <div style="margin-top: 3.5rem; max-width: 44rem;" data-reveal>
      <h2 class="label" style="opacity: 0.5; margin-bottom: 1.25rem;">Technical Specification & Architecture</h2>
      <div class="about-content">
        <p
          v-for="(para, idx) in paragraphs(project.detailedDescription)"
          :key="idx"
          style="white-space: pre-line;"
        >
          {{ para }}
        </p>
      </div>
    </div>

    <!-- Return to projects link -->
    <div style="margin-top: 4rem; padding-top: 2rem; border-top: 1px solid var(--border-dim);" data-reveal>
      <NuxtLink to="/projects" class="link label" style="opacity: 0.7;">
        ← Back to all projects
      </NuxtLink>
    </div>

    <!-- Related Projects -->
    <section v-if="related.length" style="margin-top: 5rem; padding-top: 3rem; border-top: 1px solid var(--border-dim);" data-reveal-scroll>
      <h2 class="label" style="opacity: 0.5; margin-bottom: 1.5rem;">Related Projects</h2>
      <ProjectList :projects="related" />
    </section>
  </article>
</template>
