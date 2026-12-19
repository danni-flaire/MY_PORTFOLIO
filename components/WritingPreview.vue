<script setup>
import { PhArrowRight } from "@phosphor-icons/vue";
import { formatDate } from "#shared/format.js";

defineProps({
  posts: {
    type: Array,
    default: () => [],
  },
});
</script>

<template>
  <section v-if="posts.length" class="home-writing-section">
    <div class="container-wide">
      <div class="writing-preview-header">
        <h2 class="writing-preview-title">Notes &amp; essays</h2>
        <NuxtLink to="/writing" class="writing-preview-all">
          All writing <PhArrowRight :size="14" aria-hidden="true" />
        </NuxtLink>
      </div>

      <div class="writing-preview-list">
        <article v-for="post in posts" :key="post.slug" class="writing-preview-item">
          <div class="writing-preview-meta">
            <span>{{ post.type === "ESSAY" ? "Essay" : "Blog" }}</span>
            <time :datetime="post.publishedAt">{{ formatDate(post.publishedAt) }}</time>
          </div>
          <div class="writing-preview-copy">
            <h3>
              <NuxtLink :to="`/writing/${post.slug}`">{{ post.title }}</NuxtLink>
            </h3>
            <p v-if="post.excerpt">{{ post.excerpt }}</p>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.home-writing-section {
  padding: 3.75rem 0;
  border-bottom: 1px solid var(--border-subtle);
}

.writing-preview-header {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid var(--border-subtle);
}

.writing-preview-title {
  color: var(--text-primary);
  font-family: var(--font-display);
  font-size: clamp(1.7rem, 3vw, 2.4rem);
  font-weight: 400;
  letter-spacing: -0.035em;
}

.writing-preview-all {
  display: inline-flex;
  min-height: 2.75rem;
  align-items: center;
  gap: 0.4rem;
  color: var(--text-secondary);
  font-size: 0.82rem;
}

.writing-preview-item {
  display: grid;
  grid-template-columns: minmax(7rem, 0.3fr) minmax(0, 1fr);
  gap: 1.5rem;
  padding: 1.15rem 0;
  border-bottom: 1px solid var(--border-subtle);
}

.writing-preview-meta {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 0.68rem;
}

.writing-preview-copy h3 {
  margin-bottom: 0.25rem;
  color: var(--text-primary);
  font-size: 1rem;
  font-weight: 600;
}

.writing-preview-copy p {
  max-width: 62ch;
  color: var(--text-secondary);
  font-size: 0.84rem;
  line-height: 1.5;
}

.writing-preview-all:focus-visible,
.writing-preview-copy a:focus-visible {
  outline: 2px solid var(--border-focus);
  outline-offset: 3px;
}

@media (max-width: 560px) {
  .writing-preview-item {
    grid-template-columns: 1fr;
    gap: 0.5rem;
  }
}
</style>
