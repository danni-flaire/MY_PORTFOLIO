<script setup>
import { PhArrowUpRight, PhArrowRight } from "@phosphor-icons/vue";

defineProps({
  tools: {
    type: Array,
    default: () => [],
  },
  showViewAll: {
    type: Boolean,
    default: true,
  },
  bare: {
    type: Boolean,
    default: false,
  },
});
</script>

<template>
  <section :class="bare ? 'tools-grid-bare' : 'tools-section'">
    <div :class="bare ? '' : 'container-wide'">
      <div v-if="!bare" class="section-header">
        <div class="header-titles">
          <span class="section-eyebrow">Technical Stack</span>
          <h2 class="section-heading">Stack</h2>
          <p class="section-sub">
            Frameworks and runtimes I use, and where each one earns its place.
          </p>
        </div>
        <NuxtLink
          v-if="showViewAll"
          to="/tools"
          class="btn btn-secondary header-action"
        >
          <span>View Full Stack</span>
          <PhArrowRight :size="14" />
        </NuxtLink>
      </div>

      <div class="tools-grid">
        <div
          v-for="tool in tools"
          :key="tool.id || tool.name"
          class="tool-card"
        >
          <div class="tool-card-header">
            <span class="tool-category">{{ tool.category }}</span>
            <div class="tool-links">
              <NuxtLink
                v-if="tool.websiteUrl"
                :to="tool.websiteUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="tool-link-icon"
                title="Official Website"
              >
                <PhArrowUpRight :size="14" />
              </NuxtLink>
            </div>
          </div>

          <h3 class="tool-name">{{ tool.name }}</h3>
          <p class="tool-description">{{ tool.description }}</p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.tools-section {
  padding: 6rem 0;
  border-bottom: 1px solid var(--border-subtle);
}

.tools-grid-bare {
  padding: 0;
  border: 0;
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

.tools-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
}

.tool-card {
  padding: 1.75rem;
  border-radius: 12px;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
  transition:
    transform 0.2s var(--ease-out),
    border-color 0.2s ease,
    box-shadow 0.2s ease;
}

.tool-card:hover {
  transform: translateY(-2px);
  border-color: var(--border-strong);
  box-shadow: var(--shadow-sm);
}

.tool-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1rem;
}

.tool-category {
  font-family: var(--font-sans);
  font-size: 0.7rem;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-muted);
}

.tool-link-icon {
  color: var(--text-muted);
  transition: color 0.15s ease;
}

.tool-link-icon:hover {
  color: var(--text-primary);
}

.tool-name {
  font-size: 1.25rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--text-primary);
  margin-bottom: 0.5rem;
}

.tool-description {
  font-size: 0.875rem;
  color: var(--text-secondary);
  line-height: 1.5;
}

@media (max-width: 860px) {
  .tools-section {
    padding: 4.5rem 0;
  }

  .section-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 1.25rem;
    margin-bottom: 2.25rem;
  }

  .tools-grid {
    grid-template-columns: 1fr;
    gap: 1rem;
  }
}

@media (max-width: 360px) {
  .section-heading {
    font-size: 1.95rem;
  }

  .tool-card {
    padding: 1.25rem 1rem;
  }
}
</style>
