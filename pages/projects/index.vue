<script setup>
const { fetchProjects } = useContent();
const { data } = await fetchProjects();

const projects = computed(() => data.value?.projects || []);
const seo = computed(() => data.value?.seo || {});

useHead(() => {
  if (!seo.value) return {};
  return {
    title: seo.value.title || 'Projects — Danni Flaire',
    meta: [
      { name: 'description', content: seo.value.description },
      { property: 'og:title', content: seo.value.ogTitle || seo.value.title },
      { property: 'og:description', content: seo.value.ogDescription || seo.value.description },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: seo.value.url },
    ],
    link: [
      { rel: 'canonical', href: seo.value.url },
    ],
    script: seo.value.jsonLd ? [
      {
        type: 'application/ld+json',
        innerHTML: seo.value.jsonLd,
      },
    ] : [],
  };
});
</script>

<template>
  <div class="projects-page">
    <div class="projects-page-hero">
      <div class="container-wide">
        <span class="page-eyebrow">Project Directory</span>
        <h1 class="page-title">Systems &amp; Architecture</h1>
        <p class="page-lead">
          Software engineering, machine learning, applied AI, and backend projects with technical decisions, source repositories, and live deployments where available.
        </p>
      </div>
    </div>

    <ProjectsList
      :projects="projects"
      :show-view-all="false"
      :show-filters="true"
      title="All Published Projects"
      subtitle="Filter by engineering domain or inspect each project's implementation details and case study."
    />
  </div>
</template>

<style scoped>
.projects-page-hero {
  padding: 4.5rem 0 3.25rem;
  border-bottom: 1px solid var(--border-subtle);
  background-color: var(--bg-secondary);
}

.page-eyebrow {
  font-family: var(--font-sans);
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--text-muted);
  display: block;
  margin-bottom: 0.75rem;
}

.page-title {
  font-family: var(--font-display);
  font-size: clamp(2.5rem, 6vw, 4.5rem);
  font-weight: 400;
  letter-spacing: -0.03em;
  line-height: 1.05;
  color: var(--text-primary);
  margin-bottom: 1.25rem;
}

.page-lead {
  font-size: clamp(1.1rem, 2vw, 1.35rem);
  color: var(--text-secondary);
  max-width: 680px;
  line-height: 1.6;
}
</style>
