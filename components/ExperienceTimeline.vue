<script setup>
import { PhArrowUpRight } from "@phosphor-icons/vue";

defineProps({
  experiences: {
    type: Array,
    default: () => [],
  },
  title: {
    type: String,
    default: "Where I've worked",
  },
  subtitle: {
    type: String,
    default: "Roles, systems, and the teams I built them with.",
  },
});
</script>

<template>
  <section v-if="experiences.length" class="experience-section">
    <div class="container-wide">
      <header class="section-header">
        <span class="section-eyebrow">Track record</span>
        <h2 class="section-heading">{{ title }}</h2>
        <p v-if="subtitle" class="section-sub">{{ subtitle }}</p>
      </header>

      <ol class="experience-list">
        <li
          v-for="item in experiences"
          :key="item.id || `${item.company}-${item.period}`"
          class="experience-item"
        >
          <div class="experience-period">
            <span>{{ item.period }}</span>
            <span v-if="item.current" class="current-badge">Current</span>
          </div>

          <div class="experience-body">
            <h3 class="experience-role">{{ item.role }}</h3>
            <p class="experience-company">
              <a
                v-if="item.websiteUrl"
                :href="item.websiteUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="company-link"
              >
                <span>{{ item.company }}</span>
                <PhArrowUpRight :size="13" />
              </a>
              <span v-else>{{ item.company }}</span>
              <span v-if="item.location" class="company-location">
                · {{ item.location }}
              </span>
            </p>

            <p v-if="item.description" class="experience-description">
              {{ item.description }}
            </p>

            <div
              v-if="item.technologies && item.technologies.length"
              class="experience-tech"
            >
              <span
                v-for="tech in item.technologies"
                :key="tech"
                class="tech-tag"
              >
                {{ tech }}
              </span>
            </div>
          </div>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped>
.experience-section {
  padding: 6rem 0;
  border-bottom: 1px solid var(--border-subtle);
}

.section-header {
  margin-bottom: 3rem;
  max-width: 640px;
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

.experience-list {
  border-top: 1px solid var(--border-subtle);
}

.experience-item {
  display: grid;
  grid-template-columns: 9.5rem minmax(0, 1fr);
  gap: 2rem;
  padding: 2.25rem 0;
  border-bottom: 1px solid var(--border-subtle);
}

.experience-period {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.4rem;
  font-size: 0.8125rem;
  color: var(--text-muted);
  font-variant-numeric: tabular-nums;
  padding-top: 0.2rem;
}

.current-badge {
  font-size: 0.6875rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--accent-signal);
}

.experience-role {
  font-size: 1.3rem;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--text-primary);
  margin-bottom: 0.25rem;
}

.experience-company {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.35rem;
  font-size: 0.9375rem;
  color: var(--text-secondary);
  margin-bottom: 0.9rem;
}

.company-link {
  display: inline-flex;
  align-items: center;
  gap: 0.2rem;
  color: var(--text-primary);
  border-bottom: 1px solid var(--border-strong);
  padding-bottom: 1px;
}

.company-link:hover {
  border-color: var(--text-primary);
}

.company-location {
  color: var(--text-muted);
}

.experience-description {
  font-size: 1rem;
  line-height: 1.65;
  color: var(--text-secondary);
  max-width: 68ch;
  margin-bottom: 1rem;
}

.experience-tech {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

@media (max-width: 720px) {
  .experience-section {
    padding: 4.5rem 0;
  }

  .experience-item {
    grid-template-columns: 1fr;
    gap: 0.75rem;
    padding: 1.75rem 0;
  }

  .experience-period {
    flex-direction: row;
    align-items: center;
    gap: 0.75rem;
  }
}

@media (max-width: 360px) {
  .section-heading {
    font-size: 1.95rem;
  }

  .experience-role {
    font-size: 1.15rem;
  }
}
</style>
