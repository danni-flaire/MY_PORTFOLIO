<script setup>
import {
  PhEnvelopeSimple,
  PhArrowRight,
  PhGithubLogo,
  PhLinkedinLogo,
  PhXLogo,
  PhMediumLogo,
} from "@phosphor-icons/vue";

defineProps({
  profile: {
    type: Object,
    default: () => ({}),
  },
});
</script>

<template>
  <section class="contact-strip-section" aria-labelledby="contact-strip-title">
    <div class="container-wide contact-strip-inner">
      <div class="contact-message">
        <span class="contact-eyebrow">LET'S CONNECT</span>
        <h2 id="contact-strip-title" class="contact-title">
          Have a project in mind?<br />Let's build it together.
        </h2>
      </div>

      <div class="contact-actions">
        <a
          v-if="profile.email"
          :href="`mailto:${profile.email}`"
          class="email-pill"
        >
          <span class="email-pill-left">
            <PhEnvelopeSimple :size="16" weight="fill" aria-hidden="true" />
            <span>{{ profile.email }}</span>
          </span>
          <PhArrowRight :size="14" weight="bold" aria-hidden="true" />
        </a>

        <NuxtLink v-else to="/contact" class="email-pill">
          <span class="email-pill-left">
            <PhEnvelopeSimple :size="16" weight="fill" aria-hidden="true" />
            <span>Get in touch</span>
          </span>
          <PhArrowRight :size="14" weight="bold" aria-hidden="true" />
        </NuxtLink>

        <a
          v-if="profile.githubUrl"
          :href="profile.githubUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="social-square-btn"
          aria-label="GitHub"
        >
          <PhGithubLogo :size="18" weight="fill" aria-hidden="true" />
        </a>

        <a
          v-if="profile.linkedinUrl"
          :href="profile.linkedinUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="social-square-btn"
          aria-label="LinkedIn"
        >
          <PhLinkedinLogo :size="18" weight="fill" aria-hidden="true" />
        </a>

        <a
          v-if="profile.xUrl"
          :href="profile.xUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="social-square-btn"
          aria-label="X"
        >
          <PhXLogo :size="18" weight="fill" aria-hidden="true" />
        </a>

        <a
          v-if="profile.mediumUrl"
          :href="profile.mediumUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="social-square-btn"
          aria-label="Medium"
        >
          <PhMediumLogo :size="18" weight="fill" aria-hidden="true" />
        </a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.contact-strip-section {
  padding: 4.5rem 0;
  border-bottom: 1px solid var(--border-subtle);
}

.contact-strip-inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2.5rem;
  flex-wrap: wrap;
}

.contact-eyebrow {
  display: block;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.12em;
  color: var(--text-muted);
  margin-bottom: 0.75rem;
}

.contact-title {
  font-family: var(--font-display);
  font-size: clamp(1.5rem, 2.8vw, 2.1rem);
  font-weight: 400;
  line-height: 1.25;
  letter-spacing: -0.025em;
  color: var(--text-primary);
}

.contact-actions {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  flex-wrap: wrap;
}

.email-pill {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  gap: 2rem;
  min-width: 260px;
  padding: 0.78rem 1.2rem;
  border-radius: 10px;
  border: 1px solid var(--border-strong);
  background: var(--bg-secondary);
  color: var(--text-primary);
  font-size: 0.84rem;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.email-pill:hover {
  border-color: var(--text-primary);
  background: var(--bg-hover);
}

.email-pill-left {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
}

.social-square-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.85rem;
  height: 2.85rem;
  border-radius: 10px;
  border: 1px solid var(--border-strong);
  background: var(--bg-secondary);
  color: var(--text-primary);
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.social-square-btn:hover {
  border-color: var(--text-primary);
  background: var(--bg-hover);
}

@media (max-width: 640px) {
  .email-pill {
    width: 100%;
    min-width: 0;
  }
}
</style>
