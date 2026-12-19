<script setup>
import {
  PhArrowLeft,
  PhArrowUpRight,
  PhGithubLogo,
  PhCheckCircle,
  PhClock,
  PhArchive,
  PhShareNetwork,
} from "@phosphor-icons/vue";

const route = useRoute();
const slug = route.params.slug;

const { fetchProject } = useContent();
const { data, error } = await fetchProject(slug);

if (error.value || !data.value?.project) {
  throw createError({ statusCode: 404, statusMessage: "Project not found." });
}

const project = computed(() => data.value.project);
const profile = computed(() => data.value.profile);
const related = computed(() => data.value.related || []);
const seo = computed(() => data.value.seo);

const pipelineVariant = computed(() => {
  const haystack = [
    project.value?.category,
    project.value?.name,
    project.value?.shortDescription,
    ...(project.value?.technologies || []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
  if (/(rag|retrieval|qdrant|vector|llm|groq|openai|embedding|pdf)/.test(haystack)) {
    return "rag";
  }
  if (/(machine learning|ml|pytorch|scikit|model|dataset|classification|regression|data science)/.test(haystack)) {
    return "ml";
  }
  return null;
});

const statusConfig = {
  COMPLETED: { label: "Completed", icon: PhCheckCircle, color: "var(--accent-signal)" },
  IN_PROGRESS: { label: "In Progress", icon: PhClock, color: "var(--text-secondary)" },
  ARCHIVED: { label: "Archived", icon: PhArchive, color: "var(--text-muted)" },
};

// The long-form body supports optional `## Section` headings so a case study
// can follow problem / role / outcome without a schema migration.
const blocks = computed(() => {
  const text = project.value?.detailedDescription || "";
  return text
    .split(/\n{2,}/)
    .map((raw) => raw.trim())
    .filter(Boolean)
    .map((raw) => {
      if (raw.startsWith("## ")) return { type: "heading", text: raw.slice(3) };
      if (raw.startsWith("# ")) return { type: "heading", text: raw.slice(2) };
      return { type: "paragraph", text: raw };
    });
});

useHead(() => {
  if (!seo.value) return {};
  return {
    title: seo.value.title,
    meta: [
      { name: "description", content: seo.value.description },
      { property: "og:title", content: seo.value.ogTitle },
      { property: "og:description", content: seo.value.ogDescription },
      { property: "og:type", content: seo.value.ogType || "article" },
      { property: "og:url", content: seo.value.url },
      ...(seo.value.socialImage
        ? [{ property: "og:image", content: seo.value.socialImage }]
        : []),
      { name: "twitter:card", content: seo.value.socialImage ? "summary_large_image" : "summary" },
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
  <article class="project-detail-page">
    <!-- Breadcrumb & Back -->
    <div class="breadcrumb-bar">
      <div class="container-content">
        <NuxtLink to="/projects" class="back-link">
          <PhArrowLeft :size="16" weight="bold" />
          <span>Back to Projects</span>
        </NuxtLink>
      </div>
    </div>

    <!-- Project Header -->
    <header class="project-header">
      <div class="container-content">
        <div class="header-meta">
          <span
            class="status-indicator-tag"
            :style="{ color: statusConfig[project.status]?.color || 'inherit' }"
          >
            <component
              :is="statusConfig[project.status]?.icon || PhCheckCircle"
              :size="14"
              weight="fill"
            />
            <span>{{
              statusConfig[project.status]?.label || project.status
            }}</span>
          </span>

          <span v-if="project.category" class="badge">{{ project.category }}</span>
          <span v-if="project.featured" class="badge"
            >Featured Engineering</span
          >
        </div>

        <h1 class="project-name">{{ project.name }}</h1>
        <p class="project-lead">{{ project.shortDescription }}</p>

        <!-- Project Links -->
        <div class="project-action-links">
          <NuxtLink
            v-if="project.liveUrl"
            :to="project.liveUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-primary"
          >
            <span>Visit Live System</span>
            <PhArrowUpRight :size="16" weight="bold" />
          </NuxtLink>

          <NuxtLink
            v-if="project.githubUrl"
            :to="project.githubUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-secondary"
          >
            <PhGithubLogo :size="18" weight="bold" />
            <span>View Source on GitHub</span>
            <PhArrowUpRight :size="14" />
          </NuxtLink>
        </div>

        <!-- Tech Stack Pill Matrix -->
        <div class="tech-matrix">
          <span class="matrix-label">Technologies:</span>
          <div class="matrix-tags">
            <span
              v-for="tech in project.technologies"
              :key="tech"
              class="tech-tag"
            >
              {{ tech }}
            </span>
          </div>
        </div>
      </div>
    </header>

    <section v-if="project.media?.length" class="project-media-section" aria-label="Project images and videos">
      <div class="container-content">
        <h2 class="media-heading">Visual walkthrough</h2>
        <div class="project-media-grid">
          <ProjectMedia
            v-for="(media, index) in project.media"
            :key="media.pathname"
            :media="media"
            :index="index"
          />
        </div>
      </div>
    </section>

    <!-- Technical Architecture Diagram -->
    <section v-if="pipelineVariant" class="project-pipeline-section" aria-label="Technical architecture pipeline">
      <div class="container-content">
        <PipelineDiagram :variant="pipelineVariant" />
      </div>
    </section>

    <!-- Technical Specification / Detailed Content -->
    <section class="project-body">
      <div class="container-content">
        <div class="specification-panel">
          <h2 class="spec-heading">Engineering Architecture & Details</h2>
          <div class="spec-content">
            <template v-for="(block, index) in blocks" :key="index">
              <h3 v-if="block.type === 'heading'" class="spec-subheading">
                {{ block.text }}
              </h3>
              <p v-else>{{ block.text }}</p>
            </template>
          </div>
        </div>
      </div>
    </section>

    <!-- Related Engineering Projects -->
    <section v-if="related.length" class="related-section">
      <div class="container-content">
        <h2 class="related-heading">Related Engineering Work</h2>
        <div class="related-grid">
          <NuxtLink
            v-for="rel in related"
            :key="rel.slug"
            :to="`/projects/${rel.slug}`"
            class="related-card"
          >
            <h3 class="related-title">{{ rel.name }}</h3>
            <p class="related-desc">{{ rel.shortDescription }}</p>
            <div class="related-footer">
              <span class="related-cta">Read Case Study →</span>
            </div>
          </NuxtLink>
        </div>
      </div>
    </section>
  </article>
</template>

<style scoped>
.project-detail-page {
  padding-bottom: 6rem;
}

.breadcrumb-bar {
  padding: 1.5rem 0;
  border-bottom: 1px solid var(--border-subtle);
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: var(--text-secondary);
  transition: color 0.15s ease;
}

.back-link:hover {
  color: var(--text-primary);
}

.project-header {
  padding: 4rem 0 3rem;
  border-bottom: 1px solid var(--border-subtle);
  background-color: var(--bg-secondary);
}

.header-meta {
  display: flex;
  align-items: center;
  gap: 1rem;
  margin-bottom: 1.25rem;
}

.status-indicator-tag {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-family: var(--font-sans);
  font-size: 0.8125rem;
  font-weight: 500;
}

.project-name {
  font-family: var(--font-display);
  font-size: clamp(2.5rem, 5vw, 4rem);
  font-weight: 400;
  letter-spacing: -0.03em;
  line-height: 1.1;
  color: var(--text-primary);
  margin-bottom: 1rem;
}

.project-lead {
  font-size: clamp(1.15rem, 2vw, 1.35rem);
  color: var(--text-secondary);
  line-height: 1.6;
  max-width: 800px;
  margin-bottom: 2rem;
}

.project-action-links {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
  margin-bottom: 2.5rem;
}

.tech-matrix {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--border-subtle);
}

.matrix-label {
  font-family: var(--font-sans);
  font-size: 0.8125rem;
  color: var(--text-muted);
}

.matrix-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.project-pipeline-section {
  padding: 2.5rem 0;
  border-bottom: 1px solid var(--border-subtle);
}

.project-body {
  padding: 4rem 0;
  border-bottom: 1px solid var(--border-subtle);
}

.project-media-section {
  padding: 3.5rem 0;
  border-bottom: 1px solid var(--border-subtle);
}

.media-heading {
  margin-bottom: 1.5rem;
  font-size: 1.15rem;
  font-weight: 500;
  letter-spacing: -0.015em;
}

.project-media-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.specification-panel {
  max-width: 780px;
}

.spec-heading {
  font-family: var(--font-sans);
  font-size: 1.5rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  margin-bottom: 2rem;
  color: var(--text-primary);
}

.spec-content {
  display: flex;
  flex-direction: column;
  gap: 1.35rem;
  font-size: 1.05rem;
  line-height: 1.7;
  color: var(--text-secondary);
}

.spec-content p {
  max-width: 70ch;
}

.spec-subheading {
  font-family: var(--font-sans);
  font-size: 1.05rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--text-primary);
  margin-top: 1.25rem;
}

.spec-subheading:first-child {
  margin-top: 0;
}

.related-section {
  padding: 4rem 0;
}

.related-heading {
  font-family: var(--font-sans);
  font-size: 1.35rem;
  font-weight: 600;
  margin-bottom: 1.75rem;
  color: var(--text-primary);
}

.related-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}

.related-card {
  padding: 1.75rem;
  border-radius: 12px;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-subtle);
  transition: all 0.2s ease;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.related-card:hover {
  transform: translateY(-2px);
  border-color: var(--border-strong);
}

.related-title {
  font-size: 1.15rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 0.5rem;
}

.related-desc {
  font-size: 0.875rem;
  color: var(--text-secondary);
  line-height: 1.5;
  margin-bottom: 1.25rem;
}

.related-cta {
  font-family: var(--font-sans);
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--text-primary);
}

@media (max-width: 768px) {
  .project-action-links {
    flex-direction: column;
    align-items: stretch;
  }

  .project-media-grid {
    grid-template-columns: 1fr;
  }
}
</style>
