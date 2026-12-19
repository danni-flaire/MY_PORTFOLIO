<script setup>
import { computed } from "vue";
import { PhArrowRight } from "@phosphor-icons/vue";

const props = defineProps({
  profile: {
    type: Object,
    default: () => ({}),
  },
  featuredMedia: {
    type: Array,
    default: () => [],
  },
});

const focusAreas = computed(() => {
  if (props.profile.focusPills?.length) return props.profile.focusPills;
  return [
    "Machine Learning",
    "LLM Systems",
    "Applied AI",
    "Data Science",
    "Backend Engineering",
  ];
});
</script>

<template>
  <section class="hero-section">
    <!-- Subtle orbital horizon arc artwork -->
    <div class="hero-orbit" aria-hidden="true">
      <svg viewBox="0 0 700 620" fill="none" xmlns="http://www.w3.org/2000/svg" class="orbit-svg">
        <defs>
          <radialGradient id="orbitGlow" cx="0.58" cy="0.34" r="0.35">
            <stop offset="0%" stop-color="currentColor" stop-opacity="0.22" />
            <stop offset="45%" stop-color="currentColor" stop-opacity="0.06" />
            <stop offset="100%" stop-color="currentColor" stop-opacity="0" />
          </radialGradient>
          <linearGradient id="arcStroke" x1="120" y1="540" x2="660" y2="80" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stop-color="currentColor" stop-opacity="0" />
            <stop offset="35%" stop-color="currentColor" stop-opacity="0.45" />
            <stop offset="55%" stop-color="currentColor" stop-opacity="0.95" />
            <stop offset="80%" stop-color="currentColor" stop-opacity="0.35" />
            <stop offset="100%" stop-color="currentColor" stop-opacity="0.05" />
          </linearGradient>
        </defs>

        <!-- Crosshair hairlines -->
        <line x1="395" y1="40" x2="395" y2="580" stroke="currentColor" stroke-opacity="0.09" stroke-width="1" />
        <line x1="80" y1="440" x2="660" y2="440" stroke="currentColor" stroke-opacity="0.08" stroke-width="1" />

        <!-- Soft horizon glow -->
        <circle cx="395" cy="212" r="220" fill="url(#orbitGlow)" />

        <!-- Orbital arc -->
        <path
          d="M 190 560 C 210 340, 340 165, 680 75"
          stroke="url(#arcStroke)"
          stroke-width="1.6"
        />
        <path
          d="M 205 560 C 228 352, 355 182, 685 95"
          stroke="currentColor"
          stroke-opacity="0.06"
          stroke-width="1"
        />

        <!-- Luminous point on arc -->
        <circle cx="395" cy="212" r="3" fill="currentColor" />
        <circle cx="395" cy="212" r="9" fill="currentColor" fill-opacity="0.18" />
      </svg>

      <div class="orbit-motto">
        <span>BUILD</span>
        <span>LEARN</span>
        <span>INNOVATE</span>
      </div>
    </div>

    <div class="container-wide hero-inner">
      <div class="hero-content">
        <div class="hero-status">
          <span class="status-dot" aria-hidden="true"></span>
          <span class="status-text">
            {{ profile.availabilityLabel || "Open to AI/ML Engineering Opportunities" }}
          </span>
        </div>

        <h1 class="hero-headline">
          <span class="line-strong">{{ profile.heroName || "Danni Flaire" }}.</span>
        </h1>

        <p class="hero-role">
          {{
            profile.heroTitle ||
            profile.professionalTitle ||
            "AI/ML Engineer · Software Engineer"
          }}
        </p>

        <p class="hero-summary">
          {{
            profile.heroSummary ||
            "I build intelligent software systems through machine learning, LLM engineering and reliable backend infrastructure."
          }}
        </p>

        <div class="hero-actions">
          <NuxtLink
            :to="profile.heroButton1Url || '/projects'"
            class="hero-btn-primary"
          >
            <span>{{ profile.heroButton1Label || "View Projects" }}</span>
            <PhArrowRight :size="15" weight="bold" />
          </NuxtLink>

          <NuxtLink
            :to="profile.heroButton2Url || '/contact'"
            class="hero-btn-secondary"
          >
            <span>{{ profile.heroButton2Label || "Contact Me" }}</span>
          </NuxtLink>
        </div>
      </div>

      <div class="tech-focus-bar" aria-label="Tech focus areas">
        <span class="focus-label">TECH FOCUS</span>
        <span class="focus-rule" aria-hidden="true"></span>
        <ul class="focus-items">
          <li v-for="(item, idx) in focusAreas" :key="item" class="focus-item">
            <span v-if="idx > 0" class="focus-sep" aria-hidden="true">|</span>
            <span>{{ item }}</span>
          </li>
        </ul>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero-section {
  position: relative;
  overflow: hidden;
  padding: 5.5rem 0 2.75rem;
  background: var(--bg-primary);
}

.hero-orbit {
  position: absolute;
  top: 0;
  right: 0;
  width: min(58vw, 760px);
  height: 100%;
  pointer-events: none;
  color: var(--text-primary);
  z-index: 0;
}

.orbit-svg {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.orbit-motto {
  position: absolute;
  top: 48%;
  right: 11%;
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  letter-spacing: 0.14em;
  color: var(--text-muted);
  opacity: 0.85;
}

.hero-inner {
  position: relative;
  z-index: 1;
}

.hero-content {
  max-width: 720px;
  padding-bottom: 5rem;
}

.hero-status {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.34rem 0.85rem;
  border-radius: 9999px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-secondary);
  margin-bottom: 2rem;
}

.status-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--text-primary);
  opacity: 0.85;
}

.status-text {
  font-size: 0.76rem;
  color: var(--text-secondary);
}

.hero-headline {
  display: flex;
  flex-direction: column;
  font-family: var(--font-display);
  font-size: clamp(2.85rem, 6vw, 4.95rem);
  line-height: 1.04;
  letter-spacing: -0.04em;
  margin-bottom: 0.45rem;
}

.line-strong {
  font-weight: 600;
  color: var(--text-primary);
}

.hero-role {
  max-width: 42ch;
  font-size: clamp(0.9rem, 1.2vw, 1.05rem);
  font-weight: 400;
  line-height: 1.5;
  color: var(--text-secondary);
  margin-bottom: 1.4rem;
}

.hero-summary {
  max-width: 44ch;
  font-size: clamp(0.98rem, 1.35vw, 1.12rem);
  line-height: 1.62;
  color: var(--text-secondary);
  margin-bottom: 2.25rem;
}

.hero-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1.5rem;
}

.hero-btn-primary {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  padding: 0.78rem 1.65rem;
  border-radius: 9999px;
  background: var(--text-primary);
  color: var(--text-inverse);
  font-size: 0.86rem;
  font-weight: 500;
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.hero-btn-primary:hover {
  opacity: 0.88;
  transform: translateY(-1px);
}

.hero-btn-secondary {
  font-size: 0.86rem;
  font-weight: 500;
  color: var(--text-primary);
  padding: 0.35rem 0;
  border-bottom: 1px solid var(--border-strong);
  transition: border-color 0.2s ease, opacity 0.2s ease;
}

.hero-btn-secondary:hover {
  border-color: var(--text-primary);
  opacity: 0.85;
}

.tech-focus-bar {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem 1.25rem;
  padding-top: 2rem;
}

.focus-label {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.12em;
  color: var(--text-muted);
  white-space: nowrap;
}

.focus-rule {
  width: 48px;
  height: 1px;
  background: var(--border-subtle);
}

.focus-items {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 1.15rem;
}

.focus-item {
  display: inline-flex;
  align-items: center;
  gap: 1.15rem;
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.focus-sep {
  color: var(--border-strong);
}

@media (max-width: 900px) {
  .hero-orbit {
    width: 90vw;
    opacity: 0.45;
  }

  .orbit-motto {
    display: none;
  }

  .hero-content {
    padding-bottom: 3.5rem;
  }
}

@media (max-width: 640px) {
  .hero-section {
    padding: 3.75rem 0 2.25rem;
  }

  .focus-rule {
    display: none;
  }

  .focus-sep {
    display: none;
  }

  .focus-items {
    gap: 0.5rem 0.9rem;
  }
}
</style>
