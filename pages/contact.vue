<script setup>
import {
  PhGithubLogo,
  PhLinkedinLogo,
  PhXLogo,
  PhMediumLogo,
  PhEnvelopeSimple,
  PhArrowUpRight,
} from '@phosphor-icons/vue';

const { fetchContact } = useContent();
const { data } = await fetchContact();

const profile = computed(() => data.value?.profile || {});
const seo = computed(() => data.value?.seo || {});

useHead(() => {
  if (!seo.value) return {};
  return {
    title: seo.value.title || 'Contact — Danni Flaire',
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
  <div class="contact-page">
    <div class="contact-hero">
      <div class="container-editorial">
        <h1 class="page-title">{{ profile.contactTitle || `Contact ${profile.displayName || 'me'}` }}</h1>
        <p class="page-lead">
          {{ profile.contactSubtitle || profile.shortBio }}
        </p>
      </div>
    </div>

    <div class="container-editorial contact-body-wrap">
      <div class="availability-status-box">
        <span class="status-dot"></span>
        <div class="status-text">
          <strong class="status-title">Current Status:</strong>
          <span class="status-desc">{{ profile.availabilityLabel || 'Available for engineering roles & select contracts' }}</span>
        </div>
      </div>

      <div class="contact-methods-list">
        <a
          v-if="profile.email"
          :href="`mailto:${profile.email}`"
          class="method-row"
        >
          <div class="method-icon"><PhEnvelopeSimple :size="24" weight="bold" /></div>
          <div class="method-info">
            <span class="method-name">Direct Email</span>
            <span class="method-detail">{{ profile.email }}</span>
          </div>
          <PhArrowUpRight :size="18" class="method-arrow" />
        </a>

        <a
          v-if="profile.githubUrl"
          :href="profile.githubUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="method-row"
        >
          <div class="method-icon"><PhGithubLogo :size="24" weight="bold" /></div>
          <div class="method-info">
            <span class="method-name">GitHub</span>
            <span class="method-detail">{{ profile.githubUrl }}</span>
          </div>
          <PhArrowUpRight :size="18" class="method-arrow" />
        </a>

        <a
          v-if="profile.linkedinUrl"
          :href="profile.linkedinUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="method-row"
        >
          <div class="method-icon"><PhLinkedinLogo :size="24" weight="bold" /></div>
          <div class="method-info">
            <span class="method-name">LinkedIn</span>
            <span class="method-detail">{{ profile.linkedinUrl }}</span>
          </div>
          <PhArrowUpRight :size="18" class="method-arrow" />
        </a>

        <a
          v-if="profile.xUrl"
          :href="profile.xUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="method-row"
        >
          <div class="method-icon"><PhXLogo :size="24" weight="bold" /></div>
          <div class="method-info">
            <span class="method-name">X (Twitter)</span>
            <span class="method-detail">{{ profile.xUrl }}</span>
          </div>
          <PhArrowUpRight :size="18" class="method-arrow" />
        </a>

        <a
          v-if="profile.mediumUrl"
          :href="profile.mediumUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="method-row"
        >
          <div class="method-icon"><PhMediumLogo :size="24" weight="bold" /></div>
          <div class="method-info">
            <span class="method-name">Medium</span>
            <span class="method-detail">{{ profile.mediumUrl }}</span>
          </div>
          <PhArrowUpRight :size="18" class="method-arrow" />
        </a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.contact-hero {
  padding: 5rem 0 3rem;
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
  font-size: 1.15rem;
  color: var(--text-secondary);
  line-height: 1.6;
}

.contact-body-wrap {
  padding: 4rem 2rem 6rem;
  display: flex;
  flex-direction: column;
  gap: 2.5rem;
}

.availability-status-box {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.25rem 1.5rem;
  border-radius: 10px;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-subtle);
}

.status-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: var(--accent-signal);
}

.status-text {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
}

.status-title {
  font-size: 0.8125rem;
  color: var(--text-primary);
}

.status-desc {
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.contact-methods-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.method-row {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  padding: 1.5rem;
  border-radius: 12px;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-subtle);
  color: var(--text-primary);
  transition: all 0.2s ease;
}

.method-row:hover {
  transform: translateY(-2px);
  border-color: var(--border-strong);
  box-shadow: var(--shadow-sm);
}

.method-icon {
  color: var(--text-primary);
}

.method-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
}

.method-name {
  font-family: var(--font-sans);
  font-size: 0.75rem;
  color: var(--text-muted);
  text-transform: uppercase;
}

.method-detail {
  font-size: 1.05rem;
  font-weight: 500;
  overflow-wrap: anywhere;
}

.method-arrow {
  color: var(--text-muted);
  transition: transform 0.15s ease, color 0.15s ease;
}

.method-row:hover .method-arrow {
  transform: translate(2px, -2px);
  color: var(--text-primary);
}
</style>
