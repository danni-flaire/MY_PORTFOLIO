<script setup>
import { PhArrowLeft, PhArrowUpRight, PhGithubLogo, PhBookOpen } from "@phosphor-icons/vue";

const route = useRoute();
const slug = computed(() => route.params.slug);
const { data, error } = await useFetch(() => `/api/public/research/${slug.value}`);

if (error.value) {
  throw createError({
    statusCode: error.value.statusCode || 404,
    statusMessage: "Research entry not found.",
  });
}

const entry = computed(() => data.value?.research || {});
const related = computed(() => data.value?.related || []);
const seo = computed(() => data.value?.seo || {});

useHead(() => ({
  title: seo.value.title || `${entry.value.title || "Research"} — Danni Flaire`,
  meta: [
    { name: "description", content: seo.value.description || entry.value.description || "" },
    { property: "og:title", content: seo.value.ogTitle || entry.value.title || "Research" },
    { property: "og:description", content: seo.value.ogDescription || entry.value.description || "" },
    { property: "og:type", content: "article" },
    ...(seo.value.url ? [{ property: "og:url", content: seo.value.url }] : []),
  ],
  ...(seo.value.url ? { link: [{ rel: "canonical", href: seo.value.url }] } : {}),
}));

const formatDate = (value) => {
  if (!value) return "Not dated";
  try {
    return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    }).format(new Date(value));
  } catch {
    return "Not dated";
  }
};
</script>

<template>
  <article class="research-detail">
    <div class="container-wide detail-inner">
      <NuxtLink to="/research" class="back-link">
        <PhArrowLeft :size="14" weight="bold" />
        <span>Back to Research</span>
      </NuxtLink>

      <header class="detail-header">
        <div class="detail-meta-row">
          <span class="meta-item">{{ formatDate(entry.publicationDate || entry.createdAt) }}</span>
          <span v-if="entry.dataset" class="meta-item">Dataset: {{ entry.dataset }}</span>
        </div>

        <h1 class="detail-title">{{ entry.title }}</h1>

        <p v-if="entry.researchQuestion" class="detail-question">
          {{ entry.researchQuestion }}
        </p>

        <p v-if="entry.description" class="detail-desc">
          {{ entry.description }}
        </p>

        <div class="detail-links" v-if="entry.notebookUrl || entry.githubUrl">
          <a
            v-if="entry.notebookUrl"
            :href="entry.notebookUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-primary"
          >
            <PhBookOpen :size="16" />
            <span>Open Notebook</span>
            <PhArrowUpRight :size="14" />
          </a>
          <a
            v-if="entry.githubUrl"
            :href="entry.githubUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-secondary"
          >
            <PhGithubLogo :size="16" />
            <span>View Repository</span>
            <PhArrowUpRight :size="14" />
          </a>
        </div>
      </header>

      <div class="detail-body">
        <section v-if="entry.methodology" class="detail-section">
          <h2 class="detail-section-title">Methodology</h2>
          <p class="detail-prose">{{ entry.methodology }}</p>
        </section>

        <section v-if="entry.findings?.length" class="detail-section">
          <h2 class="detail-section-title">Findings</h2>
          <ul class="findings-list">
            <li v-for="(finding, index) in entry.findings" :key="index">
              {{ finding }}
            </li>
          </ul>
        </section>

        <section v-if="entry.technologies?.length" class="detail-section">
          <h2 class="detail-section-title">Technologies</h2>
          <div class="tech-list">
            <span v-for="tech in entry.technologies" :key="tech" class="tech-chip">
              {{ tech }}
            </span>
          </div>
        </section>
      </div>

      <section v-if="related.length" class="related-section">
        <h2 class="related-title">Related Research</h2>
        <div class="related-grid">
          <NuxtLink
            v-for="item in related"
            :key="item.slug"
            :to="`/research/${item.slug}`"
            class="related-card"
          >
            <span class="related-name">{{ item.title }}</span>
            <span class="related-desc">{{ item.description }}</span>
          </NuxtLink>
        </div>
      </section>
    </div>
  </article>
</template>

<style scoped>
.research-detail {
  padding: 8.5rem 0 6rem;
}

.detail-inner {
  max-width: 860px;
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  font-family: var(--font-mono);
  font-size: 0.78rem;
  color: var(--text-muted);
  margin-bottom: 2.5rem;
  transition: color 0.15s ease;
}

.back-link:hover {
  color: var(--text-primary);
}

.detail-header {
  padding-bottom: 2.5rem;
  border-bottom: 1px solid var(--border-subtle);
}

.detail-meta-row {
  display: flex;
  flex-wrap: wrap;
  gap: 1.25rem;
  font-family: var(--font-mono);
  font-size: 0.74rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-muted);
  margin-bottom: 1.25rem;
}

.detail-title {
  font-family: var(--font-display);
  font-size: clamp(2.2rem, 4.8vw, 3.6rem);
  font-weight: 400;
  line-height: 1.06;
  letter-spacing: -0.035em;
  color: var(--text-primary);
}

.detail-question {
  margin-top: 1.25rem;
  font-size: 1.15rem;
  line-height: 1.55;
  color: var(--text-primary);
  border-left: 2px solid var(--border-strong);
  padding-left: 1rem;
}

.detail-desc {
  margin-top: 1rem;
  font-size: 1rem;
  line-height: 1.7;
  color: var(--text-secondary);
}

.detail-links {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 1.75rem;
}

.detail-body {
  display: flex;
  flex-direction: column;
  gap: 2.5rem;
  padding: 2.5rem 0;
}

.detail-section-title {
  font-family: var(--font-mono);
  font-size: 0.76rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-muted);
  margin-bottom: 0.9rem;
}

.detail-prose {
  font-size: 1rem;
  line-height: 1.75;
  color: var(--text-secondary);
  white-space: pre-line;
}

.findings-list {
  list-style: disc;
  padding-left: 1.25rem;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  color: var(--text-secondary);
  line-height: 1.65;
}

.tech-list {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.tech-chip {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  padding: 0.3rem 0.65rem;
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
}

.related-section {
  margin-top: 2rem;
  padding-top: 2.5rem;
  border-top: 1px solid var(--border-subtle);
}

.related-title {
  font-family: var(--font-mono);
  font-size: 0.76rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-muted);
  margin-bottom: 1.25rem;
}

.related-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
  gap: 1rem;
}

.related-card {
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
  padding: 1.25rem;
  border: 1px solid var(--border-subtle);
  background: var(--bg-secondary);
  transition: border-color 0.2s ease;
}

.related-card:hover {
  border-color: var(--border-strong);
}

.related-name {
  font-weight: 600;
  color: var(--text-primary);
}

.related-desc {
  font-size: 0.88rem;
  color: var(--text-secondary);
  line-height: 1.5;
}

@media (max-width: 768px) {
  .research-detail {
    padding: 6.75rem 0 4rem;
  }
}
</style>
