<script setup>
import {
  PhArrowRight,
  PhArrowUpRight,
  PhCheckCircle,
  PhClock,
  PhArchive,
  PhCaretDown,
} from "@phosphor-icons/vue";

const props = defineProps({
  projects: {
    type: Array,
    default: () => [],
  },
  showViewAll: {
    type: Boolean,
    default: true,
  },
  title: {
    type: String,
    default: "Selected Projects",
  },
  subtitle: {
    type: String,
    default: "Selected work, with the problem and the outcome in view.",
  },
});

const batchSize = 4;
const visibleCount = ref(batchSize);
const expandedProject = ref(null);
const loadMoreSentinel = ref(null);
let observer;

const visibleProjects = computed(() => props.projects.slice(0, visibleCount.value));
const hasMore = computed(() => visibleCount.value < props.projects.length);

const loadMore = () => {
  visibleCount.value = Math.min(
    visibleCount.value + batchSize,
    props.projects.length,
  );
};

const togglePreview = (slug) => {
  expandedProject.value = expandedProject.value === slug ? null : slug;
};

const statusConfig = {
  COMPLETED: { label: "Completed", icon: PhCheckCircle, color: "var(--accent-signal)" },
  IN_PROGRESS: { label: "In Progress", icon: PhClock, color: "var(--text-secondary)" },
  ARCHIVED: { label: "Archived", icon: PhArchive, color: "var(--text-muted)" },
};

onMounted(() => {
  if (!("IntersectionObserver" in window) || !loadMoreSentinel.value) return;
  observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting) loadMore();
    },
    { rootMargin: "280px 0px" },
  );
  observer.observe(loadMoreSentinel.value);
});

onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <section class="projects-section">
    <div class="container-wide">
      <div class="section-header">
        <div class="header-titles">
          <span class="section-eyebrow">Portfolio Work</span>
          <h2 class="section-heading">{{ title }}</h2>
          <p class="section-sub">{{ subtitle }}</p>
        </div>
        <NuxtLink
          v-if="showViewAll"
          to="/projects"
          class="btn btn-secondary header-action"
        >
          <span>View All Projects</span>
          <PhArrowRight :size="14" aria-hidden="true" />
        </NuxtLink>
      </div>

      <div class="projects-list">
        <article
          v-for="(project, projectIndex) in visibleProjects"
          :key="project.id || project.slug"
          class="project-item"
          :class="{ 'has-media': project.media?.length }"
        >
          <div class="project-row" :class="{ 'has-media': project.media?.length }">
            <button
              v-if="project.media?.length"
              type="button"
              class="project-preview-trigger"
              :aria-expanded="expandedProject === project.slug"
              :aria-controls="`project-preview-${project.slug}`"
              :aria-label="`${expandedProject === project.slug ? 'Hide' : 'Show'} media preview for ${project.name}`"
              @click="togglePreview(project.slug)"
            >
              <span class="project-thumbnail">
                <video
                  v-if="project.media[0].kind === 'video'"
                  :src="project.media[0].url"
                  muted
                  playsinline
                  preload="metadata"
                  aria-hidden="true"
                ></video>
                <img
                  v-else
                  :src="project.media[0].url"
                  alt=""
                  loading="lazy"
                  decoding="async"
                />
                <span class="thumbnail-kind">
                  {{ project.media[0].kind === "video" ? "Video" : "Image" }}
                </span>
              </span>
              <span class="preview-toggle-label">
                {{ expandedProject === project.slug ? "Hide preview" : "Preview" }}
                <PhCaretDown
                  :size="15"
                  :class="{ 'is-rotated': expandedProject === project.slug }"
                  aria-hidden="true"
                />
              </span>
            </button>

            <div class="project-main">
              <div class="project-meta-top">
                <span class="project-row-number">
                  {{ String(projectIndex + 1).padStart(2, "0") }}
                </span>
                <span
                  class="status-badge"
                  :style="{ color: statusConfig[project.status]?.color || 'inherit' }"
                >
                  <component
                    :is="statusConfig[project.status]?.icon || PhCheckCircle"
                    :size="14"
                    weight="fill"
                    aria-hidden="true"
                  />
                  <span>{{ statusConfig[project.status]?.label || project.status }}</span>
                </span>
                <span v-if="project.featured" class="badge">Featured</span>
              </div>

              <h3 class="project-title">
                <NuxtLink :to="`/projects/${project.slug}`" class="project-title-link">
                  {{ project.name }}
                </NuxtLink>
              </h3>
              <p class="project-desc">{{ project.shortDescription }}</p>
              <div class="tech-stack">
                <span
                  v-for="tech in project.technologies.slice(0, 4)"
                  :key="tech"
                  class="tech-tag"
                >
                  {{ tech }}
                </span>
                <span v-if="project.technologies.length > 4" class="tech-tag tech-more">
                  +{{ project.technologies.length - 4 }}
                </span>
              </div>
              <div class="project-links">
                <NuxtLink
                  v-if="project.detailedDescription"
                  :to="`/projects/${project.slug}`"
                  class="project-link"
                >
                  Case study <PhArrowRight :size="13" aria-hidden="true" />
                </NuxtLink>
                <NuxtLink
                  v-if="project.liveUrl"
                  :to="project.liveUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="project-link"
                >
                  Live <PhArrowUpRight :size="13" aria-hidden="true" />
                </NuxtLink>
                <NuxtLink
                  v-if="project.githubUrl"
                  :to="project.githubUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="project-link"
                >
                  Source <PhArrowUpRight :size="13" aria-hidden="true" />
                </NuxtLink>
              </div>
            </div>
          </div>

          <div
            v-if="project.media?.length && expandedProject === project.slug"
            :id="`project-preview-${project.slug}`"
            class="project-preview-panel"
            role="group"
            :aria-label="`Media preview for ${project.name}`"
          >
            <ProjectMedia :media="project.media[0]" :index="0" />
          </div>
        </article>
      </div>

      <div v-if="hasMore" class="project-load-more">
        <div ref="loadMoreSentinel" class="project-load-sentinel" aria-hidden="true"></div>
        <button type="button" class="btn btn-secondary" @click="loadMore">
          Load more projects
          <PhArrowRight :size="14" aria-hidden="true" />
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.projects-section {
  padding: 6rem 0;
  border-bottom: 1px solid var(--border-subtle);
}

.section-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 3.5rem;
  gap: 2rem;
}

.section-eyebrow {
  display: block;
  margin-bottom: 0.5rem;
  color: var(--text-muted);
  font-family: var(--font-sans);
  font-size: 0.75rem;
  font-weight: 500;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.section-heading {
  font-family: var(--font-display);
  font-size: clamp(2.25rem, 4.5vw, 3.5rem);
  font-weight: 400;
  letter-spacing: -0.02em;
  color: var(--text-primary);
  line-height: 1.05;
  margin-bottom: 0.75rem;
  text-wrap: balance;
}

.section-sub {
  max-width: 580px;
  font-size: 1.05rem;
  color: var(--text-secondary);
}

.projects-list {
  display: flex;
  flex-direction: column;
}

.project-item {
  padding: 2.5rem 0;
  border-top: 1px solid var(--border-subtle);
  animation: project-reveal 0.45s var(--ease-out) both;
}

.project-item:last-child {
  border-bottom: 1px solid var(--border-subtle);
}

.project-row {
  position: relative;
  display: grid;
  align-items: start;
}

.project-row.has-media {
  grid-template-columns: minmax(0, 1fr) minmax(14rem, 18rem);
  gap: 2rem;
}

.project-row.has-media .project-preview-trigger {
  grid-column: 2;
  grid-row: 1;
}

.project-row.has-media .project-main {
  grid-column: 1;
  grid-row: 1;
}

.project-preview-trigger {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 0.45rem;
  text-align: left;
}

.project-thumbnail {
  position: relative;
  display: block;
  overflow: hidden;
  width: 100%;
  aspect-ratio: 16 / 9;
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  background: var(--bg-tertiary);
}

.project-thumbnail img,
.project-thumbnail video {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.thumbnail-kind {
  position: absolute;
  right: 0.4rem;
  bottom: 0.4rem;
  padding: 0.2rem 0.45rem;
  border-radius: 0.25rem;
  background: rgba(0, 0, 0, 0.72);
  color: #fff;
  font-size: 0.62rem;
}

.preview-toggle-label {
  display: inline-flex;
  min-height: 2rem;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
  color: var(--text-secondary);
  font-size: 0.75rem;
}

.preview-toggle-label :deep(svg) {
  transition: transform 0.18s ease;
}

.preview-toggle-label :deep(.is-rotated) {
  transform: rotate(180deg);
}

.project-main {
  min-width: 0;
}

.project-meta-top {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
}

.project-row-number {
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 0.68rem;
  font-variant-numeric: tabular-nums;
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-family: var(--font-sans);
  font-size: 0.75rem;
  font-weight: 500;
}

.project-title {
  font-family: var(--font-sans);
  font-size: 1.75rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  margin-bottom: 0.75rem;
}

.project-title-link {
  color: var(--text-primary);
  transition: opacity 0.15s ease;
}

.project-title-link:hover {
  opacity: 0.8;
}

.project-desc {
  font-size: 1rem;
  color: var(--text-secondary);
  line-height: 1.6;
  max-width: 720px;
  margin-bottom: 1.25rem;
}

.tech-stack {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.tech-more {
  color: var(--text-secondary);
}

.project-links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
}

.project-link {
  display: inline-flex;
  min-height: 2rem;
  align-items: center;
  gap: 0.25rem;
  color: var(--text-primary);
  font-size: 0.72rem;
}

.project-link:hover {
  color: var(--text-primary);
}

.project-preview-panel {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 17rem), 1fr));
  gap: 0.75rem;
  margin: 1.5rem 0 0;
  padding: 1rem;
  border: 1px solid var(--border-subtle);
  border-radius: 0.85rem;
  background: var(--bg-secondary);
  animation: preview-open 0.2s ease-out both;
}

.project-load-more {
  position: relative;
  display: flex;
  justify-content: center;
  padding-top: 1.5rem;
}

.project-load-sentinel {
  position: absolute;
  top: 0;
  width: 1px;
  height: 1px;
}

.project-preview-trigger:focus-visible,
.project-link:focus-visible,
.project-title-link:focus-visible,
.project-load-more button:focus-visible {
  outline: 2px solid var(--border-focus);
  outline-offset: 3px;
}

@keyframes project-reveal {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes preview-open {
  from {
    opacity: 0;
    transform: translateY(-4px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@media (prefers-reduced-motion: reduce) {
  .project-item,
  .project-preview-panel {
    animation: none;
  }

  .preview-toggle-label :deep(svg) {
    transition: none;
  }
}

@media (max-width: 860px) {
  .projects-section {
    padding: 4.5rem 0;
  }

  .section-header {
    align-items: flex-start;
    flex-direction: column;
    gap: 1.25rem;
    margin-bottom: 2.25rem;
  }

  .project-row.has-media {
    grid-template-columns: 1fr;
    gap: 1.25rem;
  }

  .project-row.has-media .project-preview-trigger,
  .project-row.has-media .project-main {
    grid-column: auto;
    grid-row: auto;
  }

  .project-title {
    font-size: 1.4rem;
  }

  .project-preview-trigger {
    max-width: 20rem;
  }

  .project-preview-panel {
    grid-template-columns: 1fr;
    padding: 0.75rem;
  }
}

@media (max-width: 360px) {
  .section-heading {
    font-size: 1.95rem;
  }

  .project-title {
    font-size: 1.25rem;
  }

  .project-links .project-link {
    width: 100%;
  }
}
</style>
