<script setup>
import { PhArrowRight, PhArrowUpRight, PhGithubLogo, PhBookOpen } from "@phosphor-icons/vue";

const { data } = await useFetch("/api/public/research");
const entries = computed(() => data.value?.research || []);
const seo = computed(() => data.value?.seo || {});

useHead(() => ({
  title: seo.value.title || "Research — Danni Flaire",
  meta: [
    { name: "description", content: seo.value.description || "Machine learning experiments, exploratory data analysis, model comparisons, and research notes." },
    { property: "og:title", content: seo.value.ogTitle || seo.value.title || "Research — Danni Flaire" },
    { property: "og:description", content: seo.value.ogDescription || seo.value.description || "" },
    { property: "og:type", content: "website" },
    ...(seo.value.url ? [{ property: "og:url", content: seo.value.url }] : []),
  ],
  ...(seo.value.url ? { link: [{ rel: "canonical", href: seo.value.url }] } : {}),
}));

const formatDate = (value) => {
  if (!value) return "";
  try {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(new Date(value));
  } catch {
    return "";
  }
};
</script>

<template>
  <div class="research-page">
    <section class="research-hero">
      <div class="container-wide">
        <span class="section-eyebrow">Research Archive</span>
        <h1 class="research-title">Experiments &amp; Technical Notes</h1>
        <p class="research-lead">
          Machine learning experiments, exploratory data analysis, statistical investigations, and model comparisons — kept distinct from production software projects.
        </p>
      </div>
    </section>

    <section class="research-list-section">
      <div class="container-wide">
        <div v-if="entries.length" class="research-grid">
          <article v-for="entry in entries" :key="entry.id || entry.slug" class="research-card">
            <div class="research-card-top">
              <span class="research-date">{{ formatDate(entry.publicationDate || entry.createdAt) || "Unpublished date" }}</span>
              <span v-if="entry.dataset" class="research-dataset">{{ entry.dataset }}</span>
            </div>

            <h2 class="research-card-title">
              <NuxtLink :to="`/research/${entry.slug}`" class="research-card-link">
                {{ entry.title }}
              </NuxtLink>
            </h2>

            <p v-if="entry.researchQuestion" class="research-question">
              <span class="meta-label">Question:</span> {{ entry.researchQuestion }}
            </p>
            <p v-if="entry.description" class="research-desc">{{ entry.description }}</p>

            <div v-if="entry.technologies?.length" class="research-tech">
              <span v-for="tech in entry.technologies" :key="tech" class="tech-tag">{{ tech }}</span>
            </div>

            <div class="research-actions">
              <NuxtLink :to="`/research/${entry.slug}`" class="action-primary">
                <span>Read notes</span>
                <PhArrowRight :size="14" weight="bold" />
              </NuxtLink>
              <a
                v-if="entry.notebookUrl"
                :href="entry.notebookUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="action-secondary"
              >
                <PhBookOpen :size="14" />
                <span>Notebook</span>
                <PhArrowUpRight :size="12" />
              </a>
              <a
                v-if="entry.githubUrl"
                :href="entry.githubUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="action-secondary"
              >
                <PhGithubLogo :size="14" />
                <span>GitHub</span>
                <PhArrowUpRight :size="12" />
              </a>
            </div>
          </article>
        </div>

        <div v-else class="research-empty">
          <p class="empty-label">Archive in progress</p>
          <p class="empty-copy">
            No published research entries yet. Experiments, notebooks, and EDA write-ups can be added and published directly from the Admin dashboard.
          </p>
        </div>
      </div>
    </section>

    <section class="research-pipelines">
      <div class="container-wide">
        <div class="pipeline-header">
          <span class="section-eyebrow">Reference Architectures</span>
          <h2 class="pipeline-heading">Standard Experiment &amp; Retrieval Pipelines</h2>
        </div>
        <div class="pipeline-stack">
          <PipelineDiagram variant="ml" />
          <PipelineDiagram variant="rag" />
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.research-page {
  min-height: 70vh;
}

.research-hero {
  padding: 4.5rem 0 3.5rem;
  border-bottom: 1px solid var(--border-subtle);
}

.section-eyebrow {
  display: inline-block;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--text-muted);
  margin-bottom: 1rem;
}

.research-title {
  font-family: var(--font-display);
  font-size: clamp(2.6rem, 5.5vw, 4.5rem);
  font-weight: 400;
  line-height: 1.02;
  letter-spacing: -0.04em;
  color: var(--text-primary);
  max-width: 780px;
}

.research-lead {
  margin-top: 1.25rem;
  max-width: 660px;
  font-size: 1.05rem;
  line-height: 1.65;
  color: var(--text-secondary);
}

.research-list-section {
  padding: 4.5rem 0;
  border-bottom: 1px solid var(--border-subtle);
}

.research-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 360px), 1fr));
  gap: 1.5rem;
}

.research-card {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  padding: 1.85rem;
  border-radius: 16px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-secondary);
  transition: border-color 0.25s ease, transform 0.25s ease;
}

.research-card:hover {
  border-color: var(--border-strong);
  transform: translateY(-2px);
}

.research-card-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.research-dataset {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.research-card-title {
  font-family: var(--font-sans);
  font-size: 1.25rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.3;
}

.research-card-link {
  color: var(--text-primary);
}

.research-question {
  font-size: 0.9rem;
  line-height: 1.55;
  color: var(--text-primary);
}

.meta-label {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text-muted);
  margin-right: 0.35rem;
}

.research-desc {
  font-size: 0.92rem;
  line-height: 1.6;
  color: var(--text-secondary);
}

.research-tech {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.tech-tag {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  padding: 0.22rem 0.6rem;
  border-radius: 9999px;
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
}

.research-actions {
  margin-top: auto;
  padding-top: 0.75rem;
  border-top: 1px solid var(--border-subtle);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
}

.action-primary,
.action-secondary {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-family: var(--font-mono);
  font-size: 0.76rem;
  color: var(--text-primary);
  transition: opacity 0.15s ease;
}

.action-secondary {
  color: var(--text-secondary);
}

.action-primary:hover,
.action-secondary:hover {
  opacity: 0.7;
}

.research-empty {
  padding: 3.5rem 2rem;
  border: 1px dashed var(--border-strong);
  text-align: center;
  max-width: 640px;
  margin: 0 auto;
}

.empty-label {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-muted);
  margin-bottom: 0.75rem;
}

.empty-copy {
  font-size: 0.95rem;
  line-height: 1.6;
  color: var(--text-secondary);
}

.research-pipelines {
  padding: 4.5rem 0 6rem;
}

.pipeline-header {
  margin-bottom: 2rem;
}

.pipeline-heading {
  font-family: var(--font-display);
  font-size: clamp(1.75rem, 3.2vw, 2.4rem);
  font-weight: 400;
  letter-spacing: -0.03em;
  color: var(--text-primary);
}

.pipeline-stack {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

@media (max-width: 768px) {
  .research-hero {
    padding: 7rem 0 3rem;
  }
}
</style>
