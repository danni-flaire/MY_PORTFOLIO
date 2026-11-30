<script setup>
import {
  PhArrowRight,
  PhArrowUpRight,
  PhCheckCircle,
  PhClock,
  PhArchive,
} from "@phosphor-icons/vue";

defineProps({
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
    default:
      "Selected work, with the problem and the outcome in view.",
  },
});

const statusConfig = {
  COMPLETED: { label: "Completed", icon: PhCheckCircle, color: "var(--accent-signal)" },
  IN_PROGRESS: { label: "In Progress", icon: PhClock, color: "var(--text-secondary)" },
  ARCHIVED: { label: "Archived", icon: PhArchive, color: "var(--text-muted)" },
};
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
          <PhArrowRight :size="14" />
        </NuxtLink>
      </div>

      <div class="projects-list">
        <article
          v-for="project in projects"
          :key="project.id || project.slug"
          class="project-item"
        >
          <div class="project-main">
            <div class="project-meta-top">
              <span
                class="status-badge"
                :style="{
                  color: statusConfig[project.status]?.color || 'inherit',
                }"
              >
                <component
                  :is="statusConfig[project.status]?.icon || PhCheckCircle"
                  :size="14"
                  weight="fill"
                />
                <span>{{
                  statusConfig[project.status]?.label || project.status
                }}</span>
              </span>

              <span v-if="project.featured" class="badge">Featured</span>
            </div>

            <h3 class="project-title">
              <NuxtLink
                :to="`/projects/${project.slug}`"
                class="project-title-link"
              >
                {{ project.name }}
              </NuxtLink>
            </h3>

            <p class="project-desc">{{ project.shortDescription }}</p>

            <div class="tech-stack">
              <span
                v-for="tech in project.technologies"
                :key="tech"
                class="tech-tag"
              >
                {{ tech }}
              </span>
            </div>
          </div>

          <div class="project-links">
            <NuxtLink
              v-if="project.detailedDescription"
              :to="`/projects/${project.slug}`"
              class="btn btn-secondary btn-sm"
            >
              <span>Case Study</span>
              <PhArrowRight :size="14" />
            </NuxtLink>

            <NuxtLink
              v-if="project.liveUrl"
              :to="project.liveUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-ghost btn-sm"
            >
              <span>Live System</span>
              <PhArrowUpRight :size="14" />
            </NuxtLink>

            <NuxtLink
              v-if="project.githubUrl"
              :to="project.githubUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-ghost btn-sm"
              aria-label="GitHub Repository"
            >
              <span>Source</span>
              <PhArrowUpRight :size="14" />
            </NuxtLink>
          </div>
        </article>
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
  font-family: var(--font-sans);
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--text-muted);
  display: block;
  margin-bottom: 0.5rem;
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
  font-size: 1.05rem;
  color: var(--text-secondary);
  max-width: 580px;
}

.projects-list {
  display: flex;
  flex-direction: column;
}

.project-item {
  display: grid;
  grid-template-columns: 1fr auto;
  align-items: center;
  gap: 2rem;
  padding: 2.5rem 0;
  border-top: 1px solid var(--border-subtle);
  transition: background-color 0.2s ease;
}

.project-item:last-child {
  border-bottom: 1px solid var(--border-subtle);
}

.project-meta-top {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-bottom: 0.75rem;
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

.project-links {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.btn-sm {
  padding: 0.5rem 1rem;
  font-size: 0.8125rem;
}

@media (max-width: 860px) {
  .projects-section {
    padding: 4.5rem 0;
  }

  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1.25rem;
    margin-bottom: 2.25rem;
  }

  .project-item {
    grid-template-columns: 1fr;
    gap: 1.25rem;
    padding: 1.75rem 0;
  }

  .project-title {
    font-size: 1.4rem;
  }

  .project-links {
    flex-wrap: wrap;
    gap: 0.5rem;
  }
}

@media (max-width: 360px) {
  .section-heading {
    font-size: 1.95rem;
  }

  .project-title {
    font-size: 1.25rem;
  }

  .project-links .btn {
    width: 100%;
    justify-content: center;
  }
}
</style>
