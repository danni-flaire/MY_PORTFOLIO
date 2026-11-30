<script setup>
import {
  computed,
  onMounted,
  onBeforeUnmount,
  ref,
  nextTick,
  watch,
} from "vue";
import { gsap } from "gsap";

const props = defineProps({
  items: {
    type: Array,
    default: () => [],
  },
  sectionSettings: {
    type: Object,
    default: () => ({}),
  },
});

const activeItems = computed(() => {
  return (props.items || []).filter((item) => Boolean(item && item.isActive));
});

const trackRef = ref(null);
const marqueeWrapperRef = ref(null);
let tween = null;

const prefersReducedMotion = () => {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
};

const setupAnimation = async () => {
  if (tween) {
    tween.kill();
    tween = null;
  }

  if (activeItems.value.length === 0 || !import.meta.client) return;

  if (prefersReducedMotion()) {
    if (trackRef.value) {
      gsap.set(trackRef.value, { clearProps: "transform" });
    }
    return;
  }

  await nextTick();
  const track = trackRef.value;
  if (!track) return;

  const firstGroup = track.querySelector(".marquee-group");
  if (!firstGroup) return;

  const groupWidth = firstGroup.offsetWidth;
  if (groupWidth <= 0) return;

  // Seamless right-to-left loop using GSAP tween
  // Duration scales proportionally with content width to maintain a consistent smooth velocity (~40-50px/sec)
  const duration = Math.max(16, groupWidth / 45);

  gsap.set(track, { x: 0 });
  tween = gsap.to(track, {
    x: -groupWidth,
    duration,
    ease: "none",
    repeat: -1,
  });
};

const handleMouseEnter = () => {
  if (tween && !prefersReducedMotion()) {
    tween.pause();
  }
};

const handleMouseLeave = () => {
  if (tween && !prefersReducedMotion()) {
    tween.play();
  }
};

const handleFocusIn = () => {
  if (tween && !prefersReducedMotion()) {
    tween.pause();
  }
};

const handleFocusOut = () => {
  if (tween && !prefersReducedMotion()) {
    tween.play();
  }
};

let resizeHandler = null;

onMounted(() => {
  if (!import.meta.client) return;
  setupAnimation();

  resizeHandler = () => {
    setupAnimation();
  };
  window.addEventListener("resize", resizeHandler, { passive: true });
});

watch(activeItems, () => {
  setupAnimation();
});

onBeforeUnmount(() => {
  if (tween) {
    tween.kill();
    tween = null;
  }
  if (resizeHandler) {
    window.removeEventListener("resize", resizeHandler);
    resizeHandler = null;
  }
});
</script>

<template>
  <section
    v-if="activeItems.length > 0"
    class="marquee-section"
    aria-label="Built and shipped technologies"
  >
    <div class="marquee-header-wrap container-wide">
      <div class="marquee-header">
        <span v-if="sectionSettings.marqueeKicker" class="marquee-kicker font-mono">{{ sectionSettings.marqueeKicker }}</span>
        <h2 v-if="sectionSettings.marqueeHeading" class="marquee-title">{{ sectionSettings.marqueeHeading }}</h2>
      </div>
    </div>

    <!-- Scrolling Marquee Canvas -->
    <div
      ref="marqueeWrapperRef"
      class="marquee-viewport"
      tabindex="0"
      role="region"
      aria-label="Scrolling list of technologies and platforms"
      @mouseenter="handleMouseEnter"
      @mouseleave="handleMouseLeave"
      @focusin="handleFocusIn"
      @focusout="handleFocusOut"
    >
      <div ref="trackRef" class="marquee-track">
        <!-- Primary sequence (accessible to screen readers) -->
        <div class="marquee-group">
          <template v-for="item in activeItems" :key="item.id || item.name">
            <component
              :is="item.destinationUrl ? 'a' : 'div'"
              :href="item.destinationUrl || undefined"
              :target="
                item.destinationUrl && item.destinationUrl.startsWith('http')
                  ? '_blank'
                  : undefined
              "
              :rel="
                item.destinationUrl && item.destinationUrl.startsWith('http')
                  ? 'noopener noreferrer'
                  : undefined
              "
              class="marquee-pill"
              :class="{ 'is-link': Boolean(item.destinationUrl) }"
              :aria-label="item.altText || item.name"
            >
              <span
                v-if="item.logoType === 'svg' && item.svgContent"
                class="pill-logo svg-logo"
                v-html="item.svgContent"
              ></span>
              <img
                v-else-if="item.logoType === 'url' && item.logoUrl"
                :src="item.logoUrl"
                :alt="item.altText || item.name"
                class="pill-logo img-logo"
                loading="lazy"
              />
              <span class="pill-name font-mono">{{ item.name }}</span>
            </component>
          </template>
        </div>

        <!-- Cloned sequence for seamless infinite GSAP wrap (hidden from assistive tech) -->
        <div class="marquee-group marquee-clone" aria-hidden="true">
          <template
            v-for="item in activeItems"
            :key="`clone-${item.id || item.name}`"
          >
            <component
              :is="item.destinationUrl ? 'a' : 'div'"
              :href="item.destinationUrl || undefined"
              :target="
                item.destinationUrl && item.destinationUrl.startsWith('http')
                  ? '_blank'
                  : undefined
              "
              :rel="
                item.destinationUrl && item.destinationUrl.startsWith('http')
                  ? 'noopener noreferrer'
                  : undefined
              "
              tabindex="-1"
              class="marquee-pill"
              :class="{ 'is-link': Boolean(item.destinationUrl) }"
            >
              <span
                v-if="item.logoType === 'svg' && item.svgContent"
                class="pill-logo svg-logo"
                v-html="item.svgContent"
              ></span>
              <img
                v-else-if="item.logoType === 'url' && item.logoUrl"
                :src="item.logoUrl"
                :alt="item.altText || item.name"
                class="pill-logo img-logo"
                loading="lazy"
              />
              <span class="pill-name font-mono">{{ item.name }}</span>
            </component>
          </template>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.marquee-section {
  position: relative;
  padding: 4rem 0 3.5rem;
  border-bottom: 1px solid var(--border-subtle);
  background-color: var(--bg-primary);
  overflow-x: hidden;
  max-width: 100vw;
}

.marquee-header-wrap {
  margin-bottom: 1.75rem;
}

.marquee-header {
  max-width: 600px;
}

.marquee-kicker {
  display: block;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--accent-signal);
  margin-bottom: 0.35rem;
}

.marquee-title {
  font-family: var(--font-display);
  font-size: clamp(1.75rem, 2.75vw, 2.25rem);
  font-weight: 400;
  line-height: 1.15;
  color: var(--text-primary);
}

.marquee-viewport {
  width: 100%;
  overflow: hidden;
  position: relative;
  mask-image: linear-gradient(
    to right,
    transparent 0%,
    black 6%,
    black 94%,
    transparent 100%
  );
  -webkit-mask-image: linear-gradient(
    to right,
    transparent 0%,
    black 6%,
    black 94%,
    transparent 100%
  );
}

.marquee-viewport:focus-visible {
  outline: 2px solid var(--accent-signal);
  outline-offset: -2px;
}

.marquee-track {
  display: flex;
  width: max-content;
  will-change: transform;
}

.marquee-group {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  padding-right: 1.25rem;
  flex-shrink: 0;
}

.marquee-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.65rem 1.15rem;
  border-radius: 9999px;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
  transition: all var(--duration-fast) ease;
  user-select: none;
  white-space: nowrap;
  text-decoration: none;
}

.marquee-pill:hover,
.marquee-pill:focus-visible {
  background-color: var(--bg-hover);
  border-color: var(--border-strong);
  color: var(--text-primary);
  transform: translateY(-1px);
}

.marquee-pill.is-link:hover .pill-name {
  color: var(--text-primary);
}

.pill-logo {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition:
    filter var(--duration-fast) ease,
    color var(--duration-fast) ease;
}

/* Monochromatic / muted by default */
.svg-logo {
  color: var(--text-secondary);
}

.svg-logo :deep(svg) {
  width: 1.125rem;
  height: 1.125rem;
  max-width: 1.25rem;
  max-height: 1.25rem;
  fill: currentColor;
  display: block;
}

.img-logo {
  max-height: 1.125rem;
  max-width: 3.5rem;
  object-fit: contain;
  filter: grayscale(100%) opacity(0.7);
  transition: filter var(--duration-fast) ease;
}

/* Hover interaction: restore original vibrancy/color */
.marquee-pill:hover .svg-logo {
  color: var(--accent);
}

.marquee-pill:hover .img-logo {
  filter: grayscale(0%) opacity(1);
}

.pill-name {
  font-size: 0.8125rem;
  font-weight: 500;
  letter-spacing: 0.01em;
}

/* Accessibility: prefers-reduced-motion fallback */
@media (prefers-reduced-motion: reduce) {
  .marquee-viewport {
    mask-image: none;
    -webkit-mask-image: none;
    overflow-x: auto;
    padding-bottom: 0.5rem;
  }
  .marquee-track {
    transform: none !important;
  }
  .marquee-clone {
    display: none !important;
  }
}

@media (max-width: 768px) {
  .marquee-section {
    padding: 3rem 0 2.5rem;
  }
  .marquee-group {
    gap: 0.875rem;
    padding-right: 0.875rem;
  }
  .marquee-pill {
    padding: 0.5rem 0.9rem;
    gap: 0.55rem;
  }
  .pill-name {
    font-size: 0.75rem;
  }
}
</style>
