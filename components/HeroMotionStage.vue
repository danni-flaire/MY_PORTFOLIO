<script setup>
const props = defineProps({
  media: { type: Array, default: () => [] },
});

const activeIndex = ref(0);
const reducedMotion = ref(true);

const activeMedia = computed(() => props.media[activeIndex.value] || null);

const nextMedia = () => {
  if (props.media.length > 1) {
    activeIndex.value = (activeIndex.value + 1) % props.media.length;
  }
};

onMounted(() => {
  reducedMotion.value = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
});
</script>

<template>
  <aside
    v-if="media.length"
    class="hero-stage"
    aria-label="Selected portfolio visuals"
  >
    <div v-if="activeMedia" class="media-window">
      <video
        v-if="activeMedia.kind === 'video'"
        :key="activeMedia.pathname"
        :src="activeMedia.url"
        :aria-label="activeMedia.alt || activeMedia.caption || 'Portfolio motion design video'"
        :autoplay="!reducedMotion"
        muted
        loop
        playsinline
        controls
        preload="metadata"
      ></video>
      <img
        v-else
        :key="activeMedia.pathname"
        :src="activeMedia.url"
        :alt="activeMedia.alt || activeMedia.caption || 'Portfolio project visual'"
        fetchpriority="high"
      />
      <div class="media-caption">
        <span>{{ activeMedia.caption || activeMedia.alt || "Selected work" }}</span>
        <button
          v-if="media.length > 1"
          type="button"
          @click="nextMedia"
          aria-label="Show next hero visual"
        >
          {{ String(activeIndex + 1).padStart(2, "0") }} /
          {{ String(media.length).padStart(2, "0") }}
          <span aria-hidden="true">↗</span>
        </button>
      </div>
    </div>

  </aside>
</template>

<style scoped>
.hero-stage {
  position: relative;
  width: min(100%, 30rem);
  min-width: 0;
  aspect-ratio: 3 / 2;
  align-self: flex-start;
  isolation: isolate;
  overflow: hidden;
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  background: var(--bg-primary);
}

.media-window {
  position: absolute;
  z-index: 1;
  inset: 0;
  isolation: isolate;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  overflow: hidden;
  border-radius: inherit;
  background: linear-gradient(180deg, transparent 55%, rgba(0, 0, 0, 0.68));
}

.media-window > img,
.media-window > video {
  position: absolute;
  inset: 0;
  z-index: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  background: var(--bg-primary);
}

.media-window::after {
  position: absolute;
  z-index: 1;
  inset: 0;
  background: linear-gradient(180deg, transparent 48%, rgba(0, 0, 0, 0.64));
  content: "";
  pointer-events: none;
}

.media-caption {
  position: relative;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.75rem;
  color: #fff;
  font-size: 0.78rem;
  text-shadow: 0 1px 12px rgba(0, 0, 0, 0.55);
}

.media-caption button {
  display: inline-flex;
  min-height: 2.75rem;
  align-items: center;
  gap: 0.55rem;
  padding: 0.5rem 0.7rem;
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 999px;
  background: rgba(0, 0, 0, 0.3);
  color: inherit;
}

@media (max-width: 768px) {
  .hero-stage {
    width: 100%;
  }
}
</style>
