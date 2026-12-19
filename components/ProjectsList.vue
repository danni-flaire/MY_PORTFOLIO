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
  showFilters: {
    type: Boolean,
    default: false,
  },
  maxItems: {
    type: Number,
    default: 0,
  },
  variant: {
    type: String,
    default: "list",
    validator: (v) => ["list", "cards"].includes(v),
  },
});

const batchSize = 4;
const visibleCount = ref(props.maxItems > 0 ? props.maxItems : batchSize);
const activeCategory = ref("All");
const expandedProject = ref(null);
const loadMoreSentinel = ref(null);
let observer;

const availableCategories = computed(() => {
  const found = new Set();
  for (const project of props.projects) {
    if (project?.category && String(project.category).trim()) {
      found.add(String(project.category).trim());
    }
  }
  return ["All", ...Array.from(found)];
});

const filteredProjects = computed(() => {
  if (!props.showFilters || activeCategory.value === "All") {
    return props.projects;
  }
  return props.projects.filter(
    (project) => String(project?.category || "").trim() === activeCategory.value,
  );
});

const visibleProjects = computed(() => {
  if (props.maxItems > 0) {
    return filteredProjects.value.slice(0, props.maxItems);
  }
  return filteredProjects.value.slice(0, visibleCount.value);
});

const hasMore = computed(
  () => props.maxItems === 0 && visibleCount.value < filteredProjects.value.length,
);

const selectCategory = (category) => {
  activeCategory.value = category;
  visibleCount.value = props.maxItems > 0 ? props.maxItems : batchSize;
  expandedProject.value = null;
};

const loadMore = () => {
  visibleCount.value = Math.min(
    visibleCount.value + batchSize,
    filteredProjects.value.length,
  );
};

const togglePreview = (slug) => {
  expandedProject.value = expandedProject.value === slug ? null : slug;
};

const statusConfig = {
  COMPLETED: { label: "Completed", icon: PhCheckCircle, dot: "#22c55e" },
  IN_PROGRESS: { label: "In Progress", icon: PhClock, dot: "#a1a1a1" },
  ARCHIVED: { label: "Archived", icon: PhArchive, dot: "#71717a" },
};

const cardStatusLabel = (project) => {
  if (project.liveUrl && project.status === "COMPLETED") return "Live";
  return statusConfig[project.status]?.label || project.status || "Active";
};

onMounted(() => {
  if (props.variant === "cards") return;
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
  <section class="projects-section" :class="{ 'is-cards': variant === 'cards' }">
    <div class="container-wide">
      <!-- Featured 3-column card header matching the reference -->
      <div v-if="variant === 'cards'" class="cards-header">
        <span class="cards-eyebrow">FEATURED PROJECTS</span>
        <NuxtLink v-if="showViewAll" to="/projects" class="cards-view-all">
          <span>Explore all projects</span>
          <PhArrowRight :size="13" weight="bold" aria-hidden="true" />
        </NuxtLink>
      </div>

      <!-- Full directory header for /projects -->
      <div v-else class="section-header">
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

      <div
        v-if="showFilters && availableCategories.length > 1"
        class="category-filters"
        role="tablist"
        aria-label="Filter projects by category"
      >
        <button
          v-for="cat in availableCategories"
          :key="cat"
          type="button"
          role="tab"
          :aria-selected="activeCategory === cat"
          class="filter-tab"
          :class="{ 'is-active': activeCategory === cat }"
          @click="selectCategory(cat)"
        >
          {{ cat }}
        </button>
      </div>

      <!-- 3-Column Dark Cards Grid -->
      <div v-if="variant === 'cards'" class="projects-card-grid">
        <article
          v-for="(project, idx) in visibleProjects"
          :key="project.id || project.slug"
          class="project-card"
        >
          <div class="card-media">
            <img
              v-if="project.media?.length && project.media[0].kind !== 'video'"
              :src="project.media[0].url"
              :alt="project.media[0].alt || project.name"
              loading="lazy"
              decoding="async"
              class="card-media-img"
            />
            <video
              v-else-if="project.media?.length && project.media[0].kind === 'video'"
              :src="project.media[0].url"
              muted
              playsinline
              preload="metadata"
              class="card-media-img"
            ></video>

            <!-- Bespoke monochrome SVG artwork matching card slot -->
            <svg
              v-else-if="idx % 3 === 0"
              class="card-art"
              viewBox="0 0 400 180"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <path d="M-20 120 C 60 20, 140 20, 220 100 S 360 150, 420 50" stroke="currentColor" stroke-opacity="0.22" stroke-width="1" />
              <path d="M-20 132 C 60 32, 145 34, 225 110 S 362 158, 420 62" stroke="currentColor" stroke-opacity="0.18" stroke-width="1" />
              <path d="M-20 144 C 60 44, 150 48, 230 120 S 364 166, 420 74" stroke="currentColor" stroke-opacity="0.15" stroke-width="1" />
              <path d="M-20 156 C 60 56, 155 62, 235 130 S 366 174, 420 86" stroke="currentColor" stroke-opacity="0.12" stroke-width="1" />
              <path d="M-20 168 C 60 68, 160 76, 240 140 S 368 182, 420 98" stroke="currentColor" stroke-opacity="0.09" stroke-width="1" />
              <path d="M-20 108 C 60 8, 135 6, 215 90 S 358 142, 420 38" stroke="currentColor" stroke-opacity="0.28" stroke-width="1" />
              <path d="M-20 96 C 60 -4, 130 -8, 210 80 S 356 134, 420 26" stroke="currentColor" stroke-opacity="0.16" stroke-width="1" />
            </svg>

            <svg
              v-else-if="idx % 3 === 1"
              class="card-art"
              viewBox="0 0 400 180"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <line x1="72" y1="65" x2="72" y2="145" stroke="currentColor" stroke-opacity="0.22" stroke-width="2" />
              <line x1="102" y1="45" x2="102" y2="145" stroke="currentColor" stroke-opacity="0.3" stroke-width="2" />
              <line x1="132" y1="35" x2="132" y2="145" stroke="currentColor" stroke-opacity="0.4" stroke-width="2" />
              <line x1="162" y1="78" x2="162" y2="145" stroke="currentColor" stroke-opacity="0.18" stroke-width="2" />
              <line x1="192" y1="92" x2="192" y2="145" stroke="currentColor" stroke-opacity="0.25" stroke-width="2" />
              <line x1="222" y1="105" x2="222" y2="145" stroke="currentColor" stroke-opacity="0.2" stroke-width="2" />
              <line x1="252" y1="112" x2="252" y2="145" stroke="currentColor" stroke-opacity="0.32" stroke-width="2" />
              <line x1="282" y1="120" x2="282" y2="145" stroke="currentColor" stroke-opacity="0.2" stroke-width="2" />
              <line x1="312" y1="126" x2="312" y2="145" stroke="currentColor" stroke-opacity="0.16" stroke-width="2" />
              <line x1="40" y1="145" x2="360" y2="145" stroke="currentColor" stroke-opacity="0.12" stroke-width="1" />
            </svg>

            <svg
              v-else
              class="card-art"
              viewBox="0 0 400 180"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <polygon points="0,180 140,40 240,180" fill="currentColor" fill-opacity="0.06" />
              <polygon points="100,180 260,20 400,180" fill="currentColor" fill-opacity="0.05" />
              <polygon points="180,180 310,60 400,120 400,180" fill="currentColor" fill-opacity="0.08" />
              <line x1="140" y1="40" x2="260" y2="180" stroke="currentColor" stroke-opacity="0.12" stroke-width="1" />
              <line x1="260" y1="20" x2="100" y2="180" stroke="currentColor" stroke-opacity="0.1" stroke-width="1" />
            </svg>

            <span class="card-status-pill">
              <span
                class="status-mini-dot"
                :style="{ background: project.liveUrl && project.status === 'COMPLETED' ? '#d4d4d8' : statusConfig[project.status]?.dot || '#a1a1a1' }"
                aria-hidden="true"
              ></span>
              <span>{{ cardStatusLabel(project) }}</span>
            </span>
          </div>

          <div class="card-body">
            <h3 class="card-title">
              <NuxtLink :to="`/projects/${project.slug}`" class="card-title-link">
                {{ project.name }}
              </NuxtLink>
            </h3>
            <p v-if="project.category" class="card-subtitle">{{ project.category }}</p>
            <p class="card-desc">{{ project.shortDescription }}</p>

            <div class="card-tech">
              <span
                v-for="tech in project.technologies.slice(0, 4)"
                :key="tech"
                class="card-tech-pill"
              >
                {{ tech }}
              </span>
            </div>

            <NuxtLink :to="`/projects/${project.slug}`" class="card-cta">
              <span>View Project</span>
              <PhArrowRight :size="13" weight="bold" aria-hidden="true" />
            </NuxtLink>
          </div>
        </article>
      </div>

      <!-- Full Directory List for /projects -->
      <div v-else class="projects-list">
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
                <span class="status-badge">
                  <component
                    :is="statusConfig[project.status]?.icon || PhCheckCircle"
                    :size="14"
                    weight="fill"
                    aria-hidden="true"
                  />
                  <span>{{ statusConfig[project.status]?.label || project.status }}</span>
                </span>
                <span v-if="project.category" class="project-category-label">
                  {{ project.category }}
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
  padding: 5.5rem 0;
  border-bottom: 1px solid var(--border-subtle);
}

.projects-section.is-cards {
  padding: 3.5rem 0 5rem;
}

.cards-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.cards-eyebrow {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.12em;
  color: var(--text-muted);
}

.cards-view-all {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.8rem;
  color: var(--text-secondary);
  transition: color 0.2s ease;
}

.cards-view-all:hover {
  color: var(--text-primary);
}

.projects-card-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.15rem;
}

.project-card {
  display: flex;
  flex-direction: column;
  border-radius: 14px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-secondary);
  overflow: hidden;
  transition: border-color 0.25s ease, transform 0.25s ease;
}

.project-card:hover {
  border-color: var(--border-strong);
  transform: translateY(-2px);
}

.card-media {
  position: relative;
  aspect-ratio: 16 / 9;
  background: var(--bg-tertiary);
  overflow: hidden;
  border-bottom: 1px solid var(--border-subtle);
}

.card-media-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.card-art {
  width: 100%;
  height: 100%;
  color: var(--text-primary);
}

.card-status-pill {
  position: absolute;
  top: 0.7rem;
  right: 0.7rem;
  display: inline-flex;
  align-items: center;
  gap: 0.38rem;
  padding: 0.22rem 0.6rem;
  border-radius: 9999px;
  background: color-mix(in srgb, var(--bg-primary) 78%, transparent);
  backdrop-filter: blur(8px);
  border: 1px solid var(--border-subtle);
  font-size: 0.68rem;
  color: var(--text-secondary);
}

.status-mini-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
}

.card-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 1.35rem 1.35rem 1.25rem;
}

.card-title {
  font-family: var(--font-sans);
  font-size: 1.05rem;
  font-weight: 600;
  letter-spacing: -0.015em;
  margin-bottom: 0.25rem;
}

.card-title-link {
  color: var(--text-primary);
}

.card-subtitle {
  font-size: 0.76rem;
  color: var(--text-muted);
  margin-bottom: 0.65rem;
}

.card-desc {
  font-size: 0.82rem;
  line-height: 1.55;
  color: var(--text-secondary);
  margin-bottom: 1.15rem;
}

.card-tech {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-bottom: 1.25rem;
}

.card-tech-pill {
  font-size: 0.68rem;
  padding: 0.2rem 0.5rem;
  border-radius: 5px;
  background: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
  color: var(--text-secondary);
}

.card-cta {
  margin-top: auto;
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.78rem;
  font-weight: 500;
  color: var(--text-primary);
  transition: opacity 0.2s ease;
}

.card-cta:hover {
  opacity: 0.75;
}

/* Directory list styles */
.section-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  margin-bottom: 3rem;
  gap: 2rem;
}

.section-eyebrow {
  display: block;
  margin-bottom: 0.5rem;
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.section-heading {
  font-family: var(--font-display);
  font-size: clamp(2.1rem, 4vw, 3.25rem);
  font-weight: 500;
  letter-spacing: -0.025em;
  color: var(--text-primary);
  line-height: 1.08;
  margin-bottom: 0.65rem;
}

.section-sub {
  max-width: 580px;
  font-size: 1rem;
  color: var(--text-secondary);
}

.category-filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 2rem;
}

.filter-tab {
  font-size: 0.8rem;
  padding: 0.45rem 1rem;
  border-radius: 9999px;
  border: 1px solid var(--border-subtle);
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s ease;
}

.filter-tab:hover {
  color: var(--text-primary);
  border-color: var(--border-strong);
}

.filter-tab.is-active {
  background: var(--text-primary);
  color: var(--text-inverse);
  border-color: var(--text-primary);
}

.project-category-label {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--text-muted);
  border: 1px solid var(--border-subtle);
  border-radius: 9999px;
  padding: 0.18rem 0.55rem;
}

.projects-list {
  display: flex;
  flex-direction: column;
}

.project-item {
  padding: 2.5rem 0;
  border-top: 1px solid var(--border-subtle);
}

.project-item:last-child {
  border-bottom: 1px solid var(--border-subtle);
}

.project-row {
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
  flex-direction: column;
  gap: 0.45rem;
  text-align: left;
}

.project-thumbnail {
  position: relative;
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
  right: 0.45rem;
  bottom: 0.45rem;
  padding: 0.2rem 0.45rem;
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.72);
  color: #fff;
  font-size: 0.62rem;
}

.preview-toggle-label {
  display: inline-flex;
  align-items: center;
  justify-content: space-between;
  color: var(--text-secondary);
  font-size: 0.75rem;
}

.preview-toggle-label :deep(.is-rotated) {
  transform: rotate(180deg);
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
}

.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  font-size: 0.75rem;
  color: var(--text-secondary);
}

.project-title {
  font-size: 1.65rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  margin-bottom: 0.65rem;
}

.project-desc {
  font-size: 0.98rem;
  color: var(--text-secondary);
  line-height: 1.6;
  max-width: 720px;
  margin-bottom: 1.1rem;
}

.tech-stack {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin-bottom: 0.85rem;
}

.project-links {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
}

.project-link {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  color: var(--text-primary);
  font-size: 0.78rem;
  font-weight: 500;
}

.project-preview-panel {
  margin-top: 1.5rem;
  padding: 1rem;
  border: 1px solid var(--border-subtle);
  border-radius: 14px;
  background: var(--bg-secondary);
}

.project-load-more {
  position: relative;
  display: flex;
  justify-content: center;
  padding-top: 2rem;
}

.project-load-sentinel {
  position: absolute;
  top: 0;
  width: 1px;
  height: 1px;
}

@media (max-width: 960px) {
  .projects-card-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 680px) {
  .projects-card-grid {
    grid-template-columns: 1fr;
  }

  .project-row.has-media {
    grid-template-columns: 1fr;
  }

  .project-row.has-media .project-preview-trigger,
  .project-row.has-media .project-main {
    grid-column: auto;
    grid-row: auto;
  }
}
</style>
