<script setup>
import { computed, onMounted, ref, nextTick } from "vue";
import { gsap } from "gsap";
import { TextPlugin } from "gsap/TextPlugin";
import {
  PhArrowRight,
  PhGithubLogo,
  PhArrowUpRight,
} from "@phosphor-icons/vue";

gsap.registerPlugin(TextPlugin);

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

const firstNameEl = ref(null);
const lastNameEl = ref(null);
const roleLineEl = ref(null);
const focusSummaryEl = ref(null);
const heroActionsEl = ref(null);

// Animate hero text on mount
onMounted(async () => {
  if (!import.meta.client) return;

  // Wait for buttons to render (conditional v-if)
  await nextTick();

  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

  // Animate first name
  if (firstNameEl.value) {
    gsap.set(firstNameEl.value, { opacity: 0, y: 30 });
    tl.to(firstNameEl.value, { opacity: 1, y: 0, duration: 0.8 }, 0);
  }

  // Animate last name with slight delay
  if (lastNameEl.value) {
    gsap.set(lastNameEl.value, { opacity: 0, y: 30 });
    tl.to(lastNameEl.value, { opacity: 1, y: 0, duration: 0.8 }, 0.1);
  }

  // Animate role line with text reveal
  if (roleLineEl.value) {
    const roleText = roleLineEl.value.textContent;
    gsap.set(roleLineEl.value, { opacity: 0 });
    tl.to(roleLineEl.value, { opacity: 1, duration: 0.3 }, 0.4);
    tl.fromTo(
      roleLineEl.value,
      { text: "" },
      {
        text: roleText,
        duration: 1.5,
        ease: "power2.out",
        splitBy: "chars",
      },
      0.4
    );
  }

  // Animate focus summary
  if (focusSummaryEl.value) {
    gsap.set(focusSummaryEl.value, { opacity: 0, y: 20 });
    tl.to(focusSummaryEl.value, { opacity: 1, y: 0, duration: 0.6 }, 0.7);
  }

  // Animate buttons and pills - use ref to ensure elements exist
  if (heroActionsEl.value) {
    const buttons = heroActionsEl.value.querySelectorAll(".hero-btn, .hero-github-btn");
    const pills = heroActionsEl.value.querySelectorAll(".focus-pill");
    const elements = [...buttons, ...pills];
    if (elements.length > 0) {
      // Ensure elements are visible before animating
      gsap.set(elements, { opacity: 1, y: 0 });
      gsap.from(elements, {
        opacity: 0,
        y: 20,
        duration: 0.6,
        stagger: 0.08,
        ease: "power3.out",
      }, 0.9);
    }
  }
});
</script>

<template>
  <section class="hero-section">
    <!-- Interactive Three.js Computational Neural Mesh -->
    <NeuralMesh />

    <div class="hero-inner container-wide">
      <div class="hero-content">
        <!-- Status Indicator / Badge -->
        <div class="hero-badge-wrap">
          <span class="badge">
            <span class="badge-dot"></span>
            {{
              profile.availabilityLabel ||
              "Available for engineering roles & select contracts"
            }}
          </span>
        </div>

        <!-- Editorial Asymmetrical Layout: Name & Statement -->
        <div class="hero-title-group">
          <h1 class="hero-name">
            <span class="first-name" ref="firstNameEl">{{ heroNameParts.first }}</span>
            <span class="last-name" ref="lastNameEl">{{ heroNameParts.rest }}</span>
          </h1>

          <div class="hero-statement">
            <p class="role-line" ref="roleLineEl">
              {{
                profile.heroTitle || "Software Engineer · AI Engineer"
              }}
            </p>
            <p class="focus-summary" ref="focusSummaryEl" v-if="profile.heroSummary">
              {{ profile.heroSummary }}
            </p>
          </div>
        </div>

        <!-- Action Routes -->
        <div class="hero-actions" ref="heroActionsEl">
          <NuxtLink
            v-if="profile.heroButton1Label"
            :to="profile.heroButton1Url || '/projects'"
            class="btn btn-primary hero-btn"
          >
            <span>{{ profile.heroButton1Label }}</span>
            <PhArrowRight :size="16" weight="bold" />
          </NuxtLink>

          <NuxtLink
            v-if="profile.heroButton2Label"
            :to="profile.heroButton2Url || '/contact'"
            class="btn btn-secondary hero-btn"
          >
            <span>{{ profile.heroButton2Label }}</span>
          </NuxtLink>

          <NuxtLink
            v-if="profile.heroButton3Label"
            :to="profile.heroButton3Url || 'https://github.com/danni-flaire'"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-ghost hero-github-btn"
            aria-label="GitHub Profile"
          >
            <PhGithubLogo :size="18" weight="bold" />
            <span>{{ profile.heroButton3Label }}</span>
            <PhArrowUpRight :size="14" />
          </NuxtLink>
        </div>

        <!-- Metric / Focus Pills (only show if admin has added pills) -->
        <div class="hero-focus-strip" v-if="profile.focusPills && profile.focusPills.length > 0">
          <span
            v-for="pill in profile.focusPills"
            :key="pill"
            class="focus-pill"
          >
            {{ pill }}
          </span>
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
  min-height: 85vh;
  display: flex;
  align-items: center;
  overflow: hidden;
  border-bottom: 1px solid var(--border-subtle);
  padding: 5rem 0 4rem;
}

.hero-inner {
  position: relative;
  z-index: 2;
}

.hero-content {
  display: flex;
  flex-direction: column;
  gap: 2.5rem;
  max-width: 960px;
}

.hero-badge-wrap {
  display: flex;
}

.hero-title-group {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.hero-name {
  font-family: var(--font-display);
  font-size: clamp(3.5rem, 8vw, 6.5rem);
  font-weight: 800;
  line-height: 0.95;
  letter-spacing: -0.04em;
  color: var(--text-primary);
  display: flex;
  flex-direction: column;
}

.hero-statement {
  max-width: 680px;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.role-line {
  font-family: var(--font-mono);
  font-size: clamp(1rem, 2vw, 1.25rem);
  color: var(--text-primary);
  font-weight: 500;
  letter-spacing: -0.01em;
}

.focus-summary {
  font-size: clamp(1.05rem, 1.8vw, 1.35rem);
  color: var(--text-secondary);
  line-height: 1.5;
  font-weight: 400;
}

.hero-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
}

.hero-btn {
  padding: 0.85rem 1.6rem;
  font-size: 0.9375rem;
}

.hero-github-btn {
  padding: 0.85rem 1.25rem;
  font-family: var(--font-mono);
  font-size: 0.875rem;
}

.hero-focus-strip {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 1rem;
}

.focus-pill {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  padding: 0.3rem 0.65rem;
  border-radius: 4px;
  background: var(--bg-subtle);
  color: var(--text-secondary);
  border: 1px solid var(--border-subtle);
  letter-spacing: 0.02em;
}

/* Light Mode Specific Tom Brown Editorial Adjustment */
[data-theme="light"] .hero-name {
  font-weight: 800;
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
    min-height: 75vh;
    padding: 3.5rem 0 3rem;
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
</style>
