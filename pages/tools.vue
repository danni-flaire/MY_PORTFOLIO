<script setup>
const { fetchTools } = useContent();
const { data } = await fetchTools();

const tools = computed(() => data.value?.tools || []);
const seo = computed(() => data.value?.seo || {});

// Group tools by category
const groupedTools = computed(() => {
  const groups = {};
  for (const tool of tools.value) {
    const cat = tool.category || "General";
    if (!groups[cat]) groups[cat] = [];
    groups[cat].push(tool);
  }
  return groups;
});

useHead(() => {
  if (!seo.value) return {};
  return {
    title: seo.value.title || "Tools & Technologies — Danni Flaire",
    meta: [
      { name: "description", content: seo.value.description },
      { property: "og:title", content: seo.value.ogTitle || seo.value.title },
      {
        property: "og:description",
        content: seo.value.ogDescription || seo.value.description,
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: seo.value.url },
    ],
    link: [{ rel: "canonical", href: seo.value.url }],
    script: seo.value.jsonLd
      ? [
          {
            type: "application/ld+json",
            innerHTML: seo.value.jsonLd,
          },
        ]
      : [],
  };
});
</script>

<template>
  <div class="tools-page">
    <div class="tools-page-hero">
      <div class="container-wide">
        <span class="page-eyebrow">Engineering Toolchain</span>
        <h1 class="page-title">Tools & Technologies</h1>
        <p class="page-lead">
          The verified runtime environments, machine learning libraries,
          frameworks, and deployment engines chosen for deterministic
          performance and reliability.
        </p>
      </div>
    </div>

    <div class="container-wide page-content">
      <div
        v-for="(categoryTools, categoryName) in groupedTools"
        :key="categoryName"
        class="category-block"
      >
        <h2 class="category-title">{{ categoryName }}</h2>
        <ToolsGrid :tools="categoryTools" :show-view-all="false" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.tools-page-hero {
  padding: 5rem 0 3rem;
  border-bottom: 1px solid var(--border-subtle);
  background-color: var(--bg-secondary);
}

.page-eyebrow {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-muted);
  display: block;
  margin-bottom: 0.75rem;
}

.page-title {
  font-family: var(--font-display);
  font-size: clamp(2.5rem, 6vw, 4.5rem);
  font-weight: 800;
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

.page-content {
  padding: 4rem 2rem 6rem;
}

.category-block {
  margin-bottom: 4rem;
}

.category-title {
  font-family: var(--font-display);
  font-size: 1.75rem;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--text-primary);
  margin-bottom: 1.5rem;
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--border-subtle);
}
</style>
