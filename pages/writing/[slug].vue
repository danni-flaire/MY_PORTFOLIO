<script setup>
import { PhArrowLeft, PhClock } from "@phosphor-icons/vue";
import { formatDate } from "#shared/format.js";

const route = useRoute();
const { fetchWritingPost } = useContent();
const { data, error } = await fetchWritingPost(route.params.slug);

if (error.value || !data.value?.post) {
  throw createError({ statusCode: 404, statusMessage: "Writing not found." });
}

const post = computed(() => data.value.post);
const seo = computed(() => data.value.seo);
const blocks = computed(() =>
  (post.value?.body || "")
    .split(/\n{2,}/)
    .map((raw) => raw.trim())
    .filter(Boolean)
    .map((raw) => {
      if (raw.startsWith("## ")) return { type: "heading", text: raw.slice(3) };
      if (raw.startsWith("# ")) return { type: "heading", text: raw.slice(2) };
      return { type: "paragraph", text: raw };
    }),
);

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
      { name: "twitter:card", content: "summary" },
    ],
    link: [{ rel: "canonical", href: seo.value.url }],
    script: seo.value.jsonLd
      ? [{ type: "application/ld+json", innerHTML: seo.value.jsonLd }]
      : [],
  };
});
</script>

<template>
  <article class="writing-article">
    <div class="article-backbar container-content">
      <NuxtLink to="/writing" class="article-back">
        <PhArrowLeft :size="16" aria-hidden="true" />
        <span>All writing</span>
      </NuxtLink>
    </div>

    <header class="article-header">
      <div class="article-column">
        <div class="article-meta">
          <span class="article-type">{{ post.type === "ESSAY" ? "Essay" : "Blog" }}</span>
          <time :datetime="post.publishedAt">{{ formatDate(post.publishedAt) }}</time>
          <span class="article-reading-time">
            <PhClock :size="14" aria-hidden="true" />
            {{ post.readingMinutes }} min read
          </span>
        </div>
        <h1 class="article-title">{{ post.title }}</h1>
        <p v-if="post.excerpt" class="article-excerpt">{{ post.excerpt }}</p>
      </div>
    </header>

    <div class="article-column article-body">
      <template v-for="(block, index) in blocks" :key="index">
        <h2 v-if="block.type === 'heading'">{{ block.text }}</h2>
        <p v-else>{{ block.text }}</p>
      </template>
    </div>
  </article>
</template>

<style scoped>
.writing-article {
  padding-bottom: 8rem;
}

.article-backbar {
  padding-top: 1.5rem;
}

.article-back {
  display: inline-flex;
  min-height: 2.75rem;
  align-items: center;
  gap: 0.5rem;
  color: var(--text-secondary);
  font-size: 0.85rem;
}

.article-header {
  padding: clamp(3rem, 8vw, 6rem) 1.5rem 2.5rem;
  border-bottom: 1px solid var(--border-subtle);
}

.article-column {
  width: min(100% - 3rem, 46rem);
  margin: 0 auto;
}

.article-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem 1rem;
  color: var(--text-muted);
  font-size: 0.8rem;
}

.article-type {
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.article-reading-time {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}

.article-title {
  margin: 1.25rem 0 1rem;
  color: var(--text-primary);
  font-family: var(--font-display);
  font-size: clamp(2.5rem, 7vw, 5rem);
  font-weight: 400;
  letter-spacing: -0.04em;
  line-height: 1.03;
  text-wrap: balance;
}

.article-excerpt {
  color: var(--text-secondary);
  font-size: clamp(1.05rem, 2.2vw, 1.3rem);
  line-height: 1.65;
}

.article-body {
  display: flex;
  flex-direction: column;
  gap: 1.4rem;
  padding-top: 3rem;
  color: var(--text-secondary);
  font-family: var(--font-sans);
  font-size: clamp(1rem, 1.6vw, 1.12rem);
  line-height: 1.85;
}

.article-body p {
  white-space: pre-wrap;
}

.article-body h2 {
  margin-top: 1.5rem;
  color: var(--text-primary);
  font-family: var(--font-display);
  font-size: clamp(1.6rem, 3vw, 2.15rem);
  font-weight: 400;
  letter-spacing: -0.03em;
  line-height: 1.2;
}

.article-back:focus-visible {
  outline: 2px solid var(--border-focus);
  outline-offset: 3px;
}
</style>
