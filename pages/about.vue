  <script setup>
import { computed } from 'vue';
import { PhGithubLogo, PhLinkedinLogo, PhEnvelopeSimple, PhArrowUpRight } from '@phosphor-icons/vue';

const { fetchAbout } = useContent();
const { data } = await fetchAbout();

const profile = computed(() => data.value?.profile || {});
const experiences = computed(() => data.value?.experiences || []);
const seo = computed(() => data.value?.seo || {});

useHead(() => {
  if (!seo.value) return {};
  return {
    title: seo.value.title || 'About — Danni Flaire',
    meta: [
      { name: 'description', content: seo.value.description },
      { property: 'og:title', content: seo.value.ogTitle || seo.value.title },
      { property: 'og:description', content: seo.value.ogDescription || seo.value.description },
      { property: 'og:type', content: 'profile' },
      { property: 'og:url', content: seo.value.url },
      ...(seo.value.socialImage ? [{ property: 'og:image', content: seo.value.socialImage }] : []),
      { name: 'twitter:card', content: seo.value.socialImage ? 'summary_large_image' : 'summary' },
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
  <div class="about-page">
    <div class="about-hero">
      <div class="container-editorial">
        <span class="page-eyebrow">Profile</span>
        <h1 class="page-title">About {{ profile.displayName || 'Danni Flaire' }}</h1>
        <p class="page-lead">{{ profile.professionalTitle || 'AI/ML Engineer · Software Engineer' }}</p>
      </div>
    </div>

    <div class="container-editorial about-content-wrap">
      <div class="about-narrative">
        <div
          v-for="(para, idx) in (profile.about || profile.shortBio || '').split('\n\n')"
          :key="idx"
          class="about-para-block"
        >
          <p>{{ para }}</p>
        </div>
      </div>

      <section class="about-focus-box" aria-label="Engineering interests">
        <h2 class="identity-heading">Engineering interests</h2>
        <div class="focus-grid">
          <div class="focus-item">
            <span class="focus-name">Machine Learning</span>
            <p class="focus-desc">Data preparation, feature engineering, model training, and honest evaluation workflows.</p>
          </div>
          <div class="focus-item">
            <span class="focus-name">LLM Systems &amp; RAG</span>
            <p class="focus-desc">Document parsing, chunking, embeddings, vector retrieval, and grounded responses.</p>
          </div>
          <div class="focus-item">
            <span class="focus-name">Applied AI</span>
            <p class="focus-desc">Practical tools built around APIs, structured outputs, and inspectable behavior.</p>
          </div>
          <div class="focus-item">
            <span class="focus-name">Backend Engineering</span>
            <p class="focus-desc">Clean REST APIs, data validation, relational databases, and maintainable services.</p>
          </div>
        </div>
      </section>

      <div class="about-identity-box">
        <h2 class="identity-heading">Profiles & contact</h2>
        <div class="identity-links">
          <a
            v-if="profile.githubUrl"
            :href="profile.githubUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="identity-link-item"
          >
            <PhGithubLogo :size="20" weight="bold" />
            <div class="link-meta">
              <span class="link-label">GitHub</span>
              <span class="link-value">{{ profile.githubUrl }}</span>
            </div>
            <PhArrowUpRight :size="16" class="link-arrow" />
          </a>

          <a
            v-if="profile.linkedinUrl"
            :href="profile.linkedinUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="identity-link-item"
          >
            <PhLinkedinLogo :size="20" weight="bold" />
            <div class="link-meta">
              <span class="link-label">LinkedIn</span>
              <span class="link-value">{{ profile.linkedinUrl }}</span>
            </div>
            <PhArrowUpRight :size="16" class="link-arrow" />
          </a>

          <a
            v-if="profile.email"
            :href="`mailto:${profile.email}`"
            class="identity-link-item"
          >
            <PhEnvelopeSimple :size="20" weight="bold" />
            <div class="link-meta">
              <span class="link-label">Email</span>
              <span class="link-value">{{ profile.email }}</span>
            </div>
            <PhArrowUpRight :size="16" class="link-arrow" />
          </a>
        </div>
      </div>
    </div>

    <ExperienceTimeline
      :experiences="experiences"
      title="Experience"
      subtitle="The teams, systems, and problem domains behind the work."
    />
  </div>
</template>

<style scoped>
.about-hero {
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
  font-size: clamp(2.5rem, 5vw, 4rem);
  font-weight: 400;
  letter-spacing: -0.03em;
  line-height: 1.1;
  color: var(--text-primary);
  margin-bottom: 0.75rem;
}

.page-lead {
  font-family: var(--font-sans);
  font-size: 1.15rem;
  color: var(--text-secondary);
}

.about-content-wrap {
  padding: 4rem 2rem 2rem;
  display: flex;
  flex-direction: column;
  gap: 3.5rem;
}

.about-narrative {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  font-size: 1.125rem;
  line-height: 1.75;
  color: var(--text-secondary);
}

.about-focus-box {
  padding-top: 2.5rem;
  border-top: 1px solid var(--border-subtle);
}

.focus-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.focus-item {
  padding: 1.5rem;
  border-radius: 14px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-secondary);
}

.focus-name {
  display: block;
  font-family: var(--font-mono);
  font-size: 0.78rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text-primary);
  margin-bottom: 0.45rem;
}

.focus-desc {
  font-size: 0.9rem;
  line-height: 1.55;
  color: var(--text-secondary);
}

@media (max-width: 640px) {
  .focus-grid {
    grid-template-columns: 1fr;
  }
}

.about-identity-box {
  padding-top: 2.5rem;
  border-top: 1px solid var(--border-subtle);
}

.identity-heading {
  font-family: var(--font-display);
  font-size: 1.6rem;
  font-weight: 400;
  letter-spacing: -0.01em;
  margin-bottom: 1.5rem;
  color: var(--text-primary);
}

.identity-links {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.identity-link-item {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.25rem;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-subtle);
  border-radius: 10px;
  color: var(--text-primary);
  transition: all 0.2s ease;
}

.identity-link-item:hover {
  transform: translateY(-2px);
  border-color: var(--border-strong);
}

.link-meta {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
}

.link-label {
  font-family: var(--font-sans);
  font-size: 0.7rem;
  font-weight: 500;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.1em;
}

.link-value {
  font-size: 0.9375rem;
  font-weight: 500;
}

.link-arrow {
  color: var(--text-muted);
}
</style>
