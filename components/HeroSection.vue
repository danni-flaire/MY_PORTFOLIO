<script setup>
import { computed } from "vue";
import { PhArrowRight, PhGithubLogo, PhArrowUpRight } from "@phosphor-icons/vue";

const props = defineProps({
  profile: {
    type: Object,
    default: () => ({}),
  },
});

const heroNameParts = computed(() => {
  const name = props.profile.heroName || "Danni Flaire";
  const parts = name.split(" ");
  return {
    first: parts[0] || "Danni",
    rest: parts.slice(1).join(" ") || "Flaire",
  };
});
</script>

<template>
  <section class="hero-section">
    <div class="hero-map-wrap" aria-hidden="true">
      <WorldMapDots />
    </div>
    <div class="hero-inner container-wide">
      <div class="hero-content">
        <!-- Editorial availability line, kept intentionally quiet and badge-free. -->
        <div class="hero-status hero-reveal">
          <span class="status-label">Availability</span>
          <span class="status-divider" aria-hidden="true"></span>
          <span class="status-copy">{{ profile.availabilityLabel || "Open to selected opportunities" }}</span>
        </div>

        <!-- Editorial Asymmetrical Layout: Name & Statement -->
        <div class="hero-title-group hero-reveal hero-reveal-2">
          <h1 class="hero-name">
            <span class="first-name">{{ heroNameParts.first }}</span>
            <span class="last-name">{{ heroNameParts.rest }}</span>
          </h1>

          <div class="hero-statement">
            <p class="role-line">
              {{
                profile.heroTitle || "Software Engineer · AI Engineer"
              }}
            </p>
            <BlackboardText
              v-if="profile.heroSummary"
              :text="profile.heroSummary"
            />
          </div>
        </div>

        <!-- Action Routes -->
        <div class="hero-actions hero-reveal hero-reveal-3">
          <NuxtLink
            :to="profile.heroButton1Url || '/projects'"
            class="btn btn-primary hero-btn"
          >
            <span>{{ profile.heroButton1Label || 'View projects' }}</span>
            <PhArrowRight :size="16" weight="bold" />
          </NuxtLink>

          <NuxtLink
            :to="profile.heroButton2Url || '/contact'"
            class="btn btn-secondary hero-btn"
          >
            <span>{{ profile.heroButton2Label || 'Get in touch' }}</span>
          </NuxtLink>

          <a
            v-if="profile.heroButton3Url || profile.githubUrl"
            :href="profile.heroButton3Url || profile.githubUrl"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-ghost hero-github-btn"
            aria-label="GitHub Profile"
          >
            <PhGithubLogo :size="18" weight="bold" />
            <span>{{ profile.heroButton3Label || 'GitHub' }}</span>
            <PhArrowUpRight :size="14" />
          </a>
        </div>

        <!-- Focus areas remain editable from profile settings and read as a quiet index. -->
        <div
          class="hero-focus-wrap hero-reveal hero-reveal-4"
          v-if="profile.focusPills && profile.focusPills.length > 0"
        >
          <span class="focus-caption">Areas of focus</span>
          <div class="hero-focus-strip">
            <span
              v-for="pill in profile.focusPills"
              :key="pill"
              class="focus-pill"
            >
              {{ pill }}
            </span>
          </div>
        </div>

        <!-- Hero Images (only show if admin uploaded images) -->
        <div class="hero-images" v-if="profile.heroImage1 || profile.heroImage2">
          <div
            v-if="profile.heroImage1"
            class="hero-image-wrap hero-image-1"
          >
            <img :src="profile.heroImage1" alt="Hero image" class="hero-image" />
          </div>
          <div
            v-if="profile.heroImage2"
            class="hero-image-wrap hero-image-2"
          >
            <img :src="profile.heroImage2" alt="Hero image" class="hero-image" />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero-section {
  position: relative;
  min-height: min(880px, 94svh);
  display: flex;
  align-items: center;
  overflow: hidden;
  border-bottom: 1px solid var(--border-subtle);
  padding: 9rem 0 6.5rem;
}

.hero-inner {
  position: relative;
  z-index: 2;
}

.hero-map-wrap {
  --world-map-dot-color: var(--text-primary);
  position: absolute;
  z-index: 1;
  top: 8%;
  right: -5%;
  width: min(85vw, 1150px);
  opacity: 0.32;
  pointer-events: none;
}

/* Dotted map theming */
[data-theme="light"] .hero-map-wrap {
  --world-map-dot-color: #1a1a18;
  opacity: 0.28;
}

[data-theme="dark"] .hero-map-wrap,
:root:not([data-theme="light"]) .hero-map-wrap {
  --world-map-dot-color: #9ec5e8;
  opacity: 0.35;
}

/* Entrance is CSS-only: if animation is unavailable or disabled, the hero
   renders in its final, fully visible state instead of being stuck at 0. */
.hero-reveal {
  animation: hero-rise 0.75s var(--ease-out) both;
}

.hero-reveal-2 {
  animation-delay: 0.08s;
}

.hero-reveal-3 {
  animation-delay: 0.18s;
}

.hero-reveal-4 {
  animation-delay: 0.26s;
}

@keyframes hero-rise {
  from {
    opacity: 0;
    transform: translateY(18px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hero-reveal {
    animation: none;
  }
}

.hero-content {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2rem;
  max-width: 1000px;
}

.hero-status {
  display: inline-flex;
  align-items: center;
  gap: 0.7rem;
  color: var(--text-secondary);
  font-size: 0.78rem;
  letter-spacing: 0.005em;
}

.status-label {
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 0.65rem;
  letter-spacing: 0.11em;
  text-transform: uppercase;
}

.status-divider {
  width: 1px;
  height: 0.85rem;
  background: var(--border-strong);
}

.status-copy {
  color: var(--text-secondary);
}

.hero-title-group {
  display: flex;
  flex-direction: column;
  gap: 1.4rem;
}

.hero-name {
  font-family: var(--font-display);
  font-size: clamp(5rem, 10.5vw, 9.5rem);
  font-weight: 400;
  line-height: 0.82;
  letter-spacing: -0.055em;
  color: var(--text-primary);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  text-wrap: balance;
}

.hero-name .last-name {
  color: var(--text-secondary);
  font-style: italic;
  padding-left: 0.3em;
}

.hero-statement {
  max-width: 680px;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.role-line {
  font-family: var(--font-mono);
  font-size: 0.76rem;
  color: var(--text-secondary);
  font-weight: 500;
  letter-spacing: 0.095em;
  text-transform: uppercase;
}

.focus-summary {
  max-width: 650px;
  font-size: clamp(1.05rem, 1.65vw, 1.25rem);
  color: var(--text-secondary);
  line-height: 1.65;
  font-weight: 400;
}

.hero-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.hero-btn {
  min-height: 3.15rem;
  padding: 0.85rem 1.45rem;
  font-size: 0.9rem;
  border-radius: 9999px;
}

.hero-focus-wrap {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 0.85rem;
  margin-top: 0.1rem;
}

.focus-caption {
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 0.64rem;
  letter-spacing: 0.11em;
  text-transform: uppercase;
  white-space: nowrap;
}

.hero-focus-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem 1.1rem;
}

.focus-pill {
  position: relative;
  font-family: var(--font-sans);
  font-size: 0.78rem;
  padding: 0;
  border-radius: 0;
  background: transparent;
  color: var(--text-secondary);
  border: 0;
  letter-spacing: 0.005em;
}

.focus-pill + .focus-pill::before {
  content: "";
  position: absolute;
  top: 50%;
  left: -0.68rem;
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: var(--text-muted);
  transform: translateY(-50%);
}

/* Light Mode Specific Tom Brown Editorial Adjustment */
[data-theme="light"] .hero-name {
  color: #111111;
}

[data-theme="light"] .focus-summary {
  color: #444442;
}

/* Hero Images */
.hero-images {
  display: flex;
  gap: 1.5rem;
  margin-top: 2rem;
  flex-wrap: wrap;
}

.hero-image-wrap {
  position: relative;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid var(--border-subtle);
  background: var(--bg-primary);
}

.hero-image-1 {
  width: 300px;
  height: 200px;
}

.hero-image-2 {
  width: 200px;
  height: 200px;
}

.hero-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

@media (max-width: 768px) {
  .hero-section {
    min-height: min(780px, 90svh);
    padding: 7.5rem 0 4rem;
  }

  .hero-map-wrap {
    top: 14%;
    right: -25%;
    width: 130vw;
    opacity: 0.22;
  }

  .hero-content {
    gap: 1.5rem;
  }

  .hero-name {
    font-size: clamp(3rem, 11vw, 4.75rem);
    line-height: 0.9;
  }

  .hero-name .last-name {
    padding-left: 0.15em;
  }

  .hero-title-group {
    gap: 1rem;
    width: 100%;
  }

  .hero-actions {
    flex-wrap: wrap;
    align-items: center;
    gap: 0.5rem;
    width: 100%;
  }

  .hero-btn {
    flex: 1 1 auto;
    min-width: 140px;
    justify-content: center;
    padding: 0.75rem 1rem;
    font-size: 0.82rem;
  }

  .hero-github-btn {
    flex: 0 0 auto;
    align-self: center;
    padding: 0.75rem 0.85rem;
    font-size: 0.8rem;
  }

  .hero-focus-wrap {
    align-items: flex-start;
    flex-direction: column;
    gap: 0.5rem;
  }

  .hero-focus-strip {
    gap: 0.35rem 0.85rem;
  }

  .hero-status {
    font-size: 0.72rem;
  }

  .hero-images {
    flex-direction: column;
  }

  .hero-image-1,
  .hero-image-2 {
    width: 100%;
    height: auto;
    aspect-ratio: 4 / 3;
  }
}

/* Specific optimizations for Galaxy Fold / small Android phones (width <= 360px) */
@media (max-width: 360px) {
  .hero-section {
    padding: 6.5rem 0 3rem;
  }

  .hero-name {
    font-size: 2.5rem;
    line-height: 0.95;
  }

  .hero-statement .focus-summary {
    font-size: 0.92rem;
    line-height: 1.5;
  }

  .hero-actions {
    flex-direction: column;
    align-items: stretch;
  }

  .hero-btn,
  .hero-github-btn {
    width: 100%;
    justify-content: center;
  }
}

/* Surface Duo and Foldable Dual-Screen Layouts */
@media (min-width: 540px) and (max-width: 720px) {
  .hero-name {
    font-size: 3.8rem;
  }
}
</style>
