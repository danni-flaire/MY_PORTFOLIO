<script setup>
import {
  PhGithubLogo,
  PhLinkedinLogo,
  PhEnvelopeSimple,
  PhArrowUpRight,
} from "@phosphor-icons/vue";

defineProps({
  profile: {
    type: Object,
    default: () => ({}),
  },
});
</script>

<template>
  <section class="contact-strip-section">
    <div class="container-wide">
      <div class="contact-box">
        <div class="contact-message">
          <span class="section-eyebrow">Direct Contact</span>
          <h2 class="contact-title">{{ profile.contactTitle || "Let's build something extraordinary." }}</h2>
          <p class="contact-sub" v-if="profile.contactSubtitle">
            {{ profile.contactSubtitle }}
          </p>
        </div>

        <div class="contact-channels">
          <a
            v-if="profile.email"
            :href="`mailto:${profile.email}`"
            class="channel-card email-card"
          >
            <div class="channel-icon-wrap">
              <PhEnvelopeSimple :size="24" weight="bold" />
            </div>
            <div class="channel-info">
              <span class="channel-label">Email Directly</span>
              <span class="channel-value">{{ profile.email }}</span>
            </div>
            <PhArrowUpRight :size="18" class="channel-arrow" />
          </a>

          <a
            v-if="profile.githubUrl"
            :href="profile.githubUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="channel-card github-card"
          >
            <div class="channel-icon-wrap">
              <PhGithubLogo :size="24" weight="bold" />
            </div>
            <div class="channel-info">
              <span class="channel-label">GitHub Profile</span>
              <span class="channel-value">{{ profile.githubUrl }}</span>
            </div>
            <PhArrowUpRight :size="18" class="channel-arrow" />
          </a>

          <NuxtLink
            v-if="profile.linkedinUrl"
            :to="profile.linkedinUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="channel-card linkedin-card"
          >
            <div class="channel-icon-wrap">
              <PhLinkedinLogo :size="24" weight="bold" />
            </div>
            <div class="channel-info">
              <span class="channel-label">LinkedIn Connection</span>
              <span class="channel-value">{{ profile.linkedinUrl }}</span>
            </div>
            <PhArrowUpRight :size="18" class="channel-arrow" />
          </NuxtLink>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.contact-strip-section {
  padding: 6rem 0;
}

.contact-box {
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-subtle);
  border-radius: 16px;
  padding: 4rem 3.5rem;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 3.5rem;
  align-items: center;
}

.section-eyebrow {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-muted);
  display: block;
  margin-bottom: 0.5rem;
}

.contact-title {
  font-family: var(--font-display);
  font-size: clamp(2rem, 3.5vw, 2.75rem);
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.15;
  color: var(--text-primary);
  margin-bottom: 1rem;
}

.contact-sub {
  font-size: 1.05rem;
  color: var(--text-secondary);
  line-height: 1.6;
}

.contact-channels {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.channel-card {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  padding: 1.25rem 1.5rem;
  background-color: var(--bg-primary);
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  transition: all 0.2s var(--ease-out);
  color: var(--text-primary);
}

.channel-card:hover {
  transform: translateY(-2px);
  border-color: var(--border-strong);
  box-shadow: var(--shadow-sm);
}

.channel-icon-wrap {
  color: var(--text-primary);
}

.channel-info {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  flex: 1;
}

.channel-label {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--text-muted);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

.channel-value {
  font-size: 0.9375rem;
  font-weight: 500;
  color: var(--text-primary);
}

.channel-arrow {
  color: var(--text-muted);
  transition:
    transform 0.15s ease,
    color 0.15s ease;
}

.channel-card:hover .channel-arrow {
  transform: translate(2px, -2px);
  color: var(--text-primary);
}

@media (max-width: 900px) {
  .contact-box {
    grid-template-columns: 1fr;
    padding: 2.5rem 1.75rem;
    gap: 2.5rem;
  }
}
</style>
