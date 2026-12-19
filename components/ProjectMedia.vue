<script setup>
defineProps({
  media: {
    type: Object,
    required: true,
  },
  preview: {
    type: Boolean,
    default: false,
  },
  index: {
    type: Number,
    default: 0,
  },
});
</script>

<template>
  <figure class="project-media-item" :class="{ 'is-preview': preview }">
    <img
      v-if="media.kind === 'image'"
      :src="media.url"
      :alt="media.alt"
      :fetchpriority="index === 0 ? 'high' : 'auto'"
      loading="lazy"
      decoding="async"
    />
    <video
      v-else
      :src="media.url"
      :aria-label="media.alt || media.caption || 'Project demonstration video'"
      :poster="media.poster || undefined"
      :preload="index === 0 ? 'metadata' : 'none'"
      controls
      playsinline
    />
    <figcaption v-if="media.caption">{{ media.caption }}</figcaption>
    <p v-if="media.kind === 'video' && media.alt" class="sr-only">Video description: {{ media.alt }}</p>
  </figure>
</template>

<style scoped>
.project-media-item {
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--border-subtle);
  border-radius: 0.75rem;
  background: var(--bg-secondary);
}

.project-media-item img,
.project-media-item video {
  display: block;
  width: 100%;
  max-height: 75vh;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  background: var(--bg-tertiary);
}

.project-media-item figcaption {
  padding: 0.7rem 0.9rem;
  color: var(--text-secondary);
  font-size: 0.8rem;
  line-height: 1.5;
}

.is-preview img,
.is-preview video {
  max-height: none;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
</style>
