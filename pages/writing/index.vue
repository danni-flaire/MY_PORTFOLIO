<script setup>
import { PhArrowRight } from "@phosphor-icons/vue";
import { formatDate } from "#shared/format.js";

const { fetchWriting } = useContent();
const { data, error } = await fetchWriting();
const posts = computed(() => data.value?.posts || []);
const seo = computed(() => data.value?.seo || {});
const activeFilter = ref("ALL");
const filters = [
  { label: "All writing", value: "ALL" },
  { label: "Blog", value: "BLOG" },
  { label: "Essay", value: "ESSAY" },
];
const filteredPosts = computed(() =>
  activeFilter.value === "ALL"
    ? posts.value
    : posts.value.filter((post) => post.type === activeFilter.value),
);

useHead(() => {
  if (!seo.value) return {};
  return {
    title: seo.value.title || "Writing — Danni Flaire",
    meta: [
      { name: "description", content: seo.value.description },
      { property: "og:title", content: seo.value.ogTitle || seo.value.title },
      { property: "og:description", content: seo.value.ogDescription || seo.value.description },
      { property: "og:type", content: "website" },
      { property: "og:url", content: seo.value.url },
    ],
    link: [{ rel: "canonical", href: seo.value.url }],
    script: seo.value.jsonLd
      ? [{ type: "application/ld+json", innerHTML: seo.value.jsonLd }]
      : [],
  };
});
</script>

<template>
  <div class="writing-index">
    <header class="writing-intro">
      <div class="container-content">
        <h1 class="writing-title">Writing</h1>
        <p class="writing-lead">
          Essays and notes on engineering, design, and the practice of building
          useful things.
        </p>
        <nav class="writing-filters" aria-label="Filter writing">
          <button
            v-for="filter in filters"
            :key="filter.value"
            type="button"
            class="writing-filter"
            :class="{ 'is-active': activeFilter === filter.value }"
            :aria-pressed="activeFilter === filter.value"
            @click="activeFilter = filter.value"
          >
            {{ filter.label }}
          </button>
        </nav>
      </div>
    </header>

    <section v-if="error" class="writing-feed container-content" aria-label="Published writing">
      <p class="writing-error" role="alert">
        Writing could not be loaded right now. Please try again shortly.
      </p>
    </section>
    <section v-else class="writing-feed container-content" aria-label="Published writing">
      <article v-for="post in filteredPosts" :key="post.slug" class="writing-card">
        <div class="writing-card-content">
          <div class="writing-card-meta">
            <span class="writing-type">{{ post.type === "ESSAY" ? "Essay" : "Blog" }}</span>
            <time :datetime="post.publishedAt">{{ formatDate(post.publishedAt) }}</time>
          </div>
          <h2 class="writing-card-title">
            <NuxtLink :to="`/writing/${post.slug}`">{{ post.title }}</NuxtLink>
          </h2>
          <p v-if="post.excerpt" class="writing-card-excerpt">{{ post.excerpt }}</p>
          <NuxtLink :to="`/writing/${post.slug}`" class="writing-read-link">
            Read {{ post.type === "ESSAY" ? "essay" : "article" }}
            <PhArrowRight :size="15" aria-hidden="true" />
          </NuxtLink>
        </div>
      </article>
      <p v-if="!filteredPosts.length" class="writing-empty">
        No {{ activeFilter === "ALL" ? "writing" : activeFilter.toLowerCase() + "s" }}
        published yet. Check back soon.
      </p>
    </section>
  </div>
</template>

<style scoped>
.writing-index {
  padding-bottom: 6rem;
}

.writing-intro {
  padding: clamp(5rem, 11vw, 9rem) 0 2.5rem;
  border-bottom: 1px solid var(--border-subtle);
}

.writing-type {
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.writing-title {
  margin: 0.75rem 0 1rem;
  color: var(--text-primary);
  font-family: var(--font-display);
  font-size: clamp(3.5rem, 9vw, 6rem);
  font-weight: 400;
  letter-spacing: -0.04em;
  line-height: 0.95;
}

.writing-lead {
  max-width: 42rem;
  color: var(--text-secondary);
  font-size: clamp(1.05rem, 2vw, 1.25rem);
  line-height: 1.65;
}

.writing-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 2rem;
}

.writing-filter {
  min-height: 2.75rem;
  padding: 0.65rem 1rem;
  border: 1px solid var(--border-subtle);
  border-radius: 999px;
  color: var(--text-secondary);
  background: var(--bg-primary);
  font-size: 0.85rem;
}

.writing-filter:hover,
.writing-filter.is-active {
  color: var(--text-primary);
  border-color: var(--border-strong);
  background: var(--bg-secondary);
}

.writing-feed {
  padding-top: 1rem;
}

.writing-card {
  padding: clamp(1.75rem, 4vw, 2.5rem) 0;
  border-bottom: 1px solid var(--border-subtle);
}

.writing-card-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.6rem 1rem;
  color: var(--text-muted);
  font-size: 0.78rem;
}

.writing-card-title {
  margin: 0.8rem 0 0.5rem;
  color: var(--text-primary);
  font-family: var(--font-display);
  font-size: clamp(1.55rem, 3.2vw, 2.25rem);
  font-weight: 400;
  letter-spacing: -0.035em;
  line-height: 1.15;
}

.writing-card-title a {
  color: inherit;
  text-decoration: none;
}

.writing-card-title a:hover {
  color: var(--text-primary);
}

.writing-card-excerpt {
  max-width: 48rem;
  margin-bottom: 1rem;
  color: var(--text-secondary);
  font-size: 0.98rem;
  line-height: 1.65;
}

.writing-read-link {
  display: inline-flex;
  min-height: 2.75rem;
  align-items: center;
  gap: 0.5rem;
  color: var(--text-primary);
  font-size: 0.85rem;
  font-weight: 550;
}

.writing-empty {
  padding: 4rem 0;
  color: var(--text-secondary);
  text-align: center;
}

.writing-error {
  padding: 3rem 0;
  color: var(--danger);
  text-align: center;
}

a:focus-visible,
button:focus-visible {
  outline: 2px solid var(--border-focus);
  outline-offset: 3px;
}

</style>
