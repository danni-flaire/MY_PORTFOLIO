<script setup>
import {
  PhArrowUpRight,
  PhArrowRight,
  PhCode,
  PhLightning,
  PhCpu,
  PhChartBar,
  PhDatabase,
  PhBrain,
  PhCube,
  PhStack,
  PhGitBranch,
  PhGithubLogo,
  PhTerminal,
} from "@phosphor-icons/vue";

const props = defineProps({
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
  variant: {
    type: String,
    default: "full",
    validator: (v) => ["full", "compact"].includes(v),
  },
});

const displayTools = computed(() => props.tools.slice(0, 10));
const brokenIcons = ref({});

const onIconError = (tool) => {
  const key = tool.id || tool.name;
  brokenIcons.value = { ...brokenIcons.value, [key]: true };
};

const hasCustomIcon = (tool) => {
  const key = tool.id || tool.name;
  return Boolean(tool?.iconUrl && !brokenIcons.value[key]);
};

const iconForTool = (tool) => {
  const name = String(tool?.name || "").toLowerCase();
  if (name.includes("python")) return PhCode;
  if (name.includes("fastapi")) return PhLightning;
  if (name.includes("pytorch") || name.includes("scikit")) return PhCpu;
  if (name.includes("pandas") || name.includes("numpy") || name.includes("matplotlib") || name.includes("seaborn")) return PhChartBar;
  if (name.includes("postgres") || name.includes("sql")) return PhDatabase;
  if (name.includes("openai") || name.includes("groq") || name.includes("rag") || name.includes("llm")) return PhBrain;
  if (name.includes("qdrant") || name.includes("vector")) return PhCube;
  if (name.includes("docker")) return PhStack;
  if (name.includes("github")) return PhGithubLogo;
  if (name.includes("git")) return PhGitBranch;
  return PhTerminal;
};
</script>

<template>
  <section
    :class="bare ? 'tools-grid-bare' : variant === 'compact' ? 'tools-compact-section' : 'tools-section'"
  >
    <div :class="bare ? '' : 'container-wide'">
      <!-- Compact 5x2 icon grid layout matching reference -->
      <div v-if="variant === 'compact'" class="compact-layout">
        <div class="compact-copy">
          <span class="compact-eyebrow">MY STACK</span>
          <h2 class="compact-title">Tools I Work With</h2>
          <p class="compact-sub">
            A focused stack for building intelligent and scalable systems.
          </p>
          <NuxtLink v-if="showViewAll" to="/tools" class="compact-link">
            <span>Explore Stack</span>
            <PhArrowRight :size="13" weight="bold" aria-hidden="true" />
          </NuxtLink>
        </div>

        <div class="compact-icons-grid">
          <div
            v-for="tool in displayTools"
            :key="tool.id || tool.name"
            class="compact-tool-item"
          >
            <img
              v-if="hasCustomIcon(tool)"
              :src="tool.iconUrl"
              :alt="`${tool.name} icon`"
              class="compact-custom-icon"
              loading="lazy"
              decoding="async"
              @error="onIconError(tool)"
            />
            <component
              v-else
              :is="iconForTool(tool)"
              :size="28"
              weight="duotone"
              class="compact-icon"
              aria-hidden="true"
            />
            <span class="compact-tool-name">{{ tool.name }}</span>
          </div>
        </div>
      </div>

      <!-- Full cards layout for /tools -->
      <template v-else>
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
              <div class="tool-meta-left">
                <div class="tool-card-icon-wrap">
                  <img
                    v-if="hasCustomIcon(tool)"
                    :src="tool.iconUrl"
                    :alt="`${tool.name} icon`"
                    class="tool-card-custom-icon"
                    loading="lazy"
                    decoding="async"
                    @error="onIconError(tool)"
                  />
                  <component
                    v-else
                    :is="iconForTool(tool)"
                    :size="18"
                    weight="duotone"
                    aria-hidden="true"
                  />
                </div>
                <span class="tool-category">{{ tool.category }}</span>
              </div>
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
            <span v-if="tool.proficiency" class="tool-proficiency">
              {{ tool.proficiency }}
            </span>
          </div>
        </div>
      </template>
    </div>
  </section>
</template>

<style scoped>
/* Compact stack section matching reference */
.tools-compact-section {
  padding: 5.5rem 0;
  border-bottom: 1px solid var(--border-subtle);
}

.compact-layout {
  display: grid;
  grid-template-columns: minmax(220px, 0.85fr) minmax(0, 1.5fr);
  gap: 4rem;
  align-items: center;
}

.compact-eyebrow {
  display: block;
  font-family: var(--font-mono);
  font-size: 0.68rem;
  letter-spacing: 0.12em;
  color: var(--text-muted);
  margin-bottom: 0.9rem;
}

.compact-title {
  font-family: var(--font-display);
  font-size: clamp(1.5rem, 2.5vw, 2rem);
  font-weight: 500;
  letter-spacing: -0.025em;
  color: var(--text-primary);
  margin-bottom: 0.65rem;
}

.compact-sub {
  font-size: 0.88rem;
  line-height: 1.55;
  color: var(--text-secondary);
  max-width: 28ch;
  margin-bottom: 1.35rem;
}

.compact-link {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--text-primary);
  transition: opacity 0.2s ease;
}

.compact-link:hover {
  opacity: 0.75;
}

.compact-icons-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 2.25rem 1.25rem;
}

.compact-tool-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.6rem;
  text-align: center;
  color: var(--text-primary);
  opacity: 0.9;
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.compact-tool-item:hover {
  opacity: 1;
  transform: translateY(-2px);
}

.compact-custom-icon {
  width: 28px;
  height: 28px;
  object-fit: contain;
}

.compact-tool-name {
  font-size: 0.75rem;
  color: var(--text-secondary);
  white-space: nowrap;
}

/* Full /tools page styles */
.tools-section {
  padding: 5.5rem 0;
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
  margin-bottom: 3rem;
  gap: 2rem;
}

.section-eyebrow {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--text-muted);
  display: block;
  margin-bottom: 0.5rem;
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
  font-size: 1rem;
  color: var(--text-secondary);
  max-width: 580px;
}

.tools-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 1.25rem;
}

.tool-card {
  padding: 1.65rem;
  border-radius: 14px;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-subtle);
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  transition: transform 0.2s ease, border-color 0.2s ease;
}

.tool-card:hover {
  transform: translateY(-2px);
  border-color: var(--border-strong);
}

.tool-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 0.45rem;
}

.tool-meta-left {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.tool-card-icon-wrap {
  width: 32px;
  height: 32px;
  border-radius: 8px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6px;
  color: var(--text-primary);
  flex-shrink: 0;
}

.tool-card-custom-icon {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.tool-category {
  font-family: var(--font-mono);
  font-size: 0.68rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-muted);
}

.tool-link-icon {
  color: var(--text-muted);
}

.tool-name {
  font-size: 1.15rem;
  font-weight: 600;
  letter-spacing: -0.015em;
  color: var(--text-primary);
}

.tool-description {
  font-size: 0.86rem;
  color: var(--text-secondary);
  line-height: 1.55;
}

.tool-proficiency {
  margin-top: auto;
  padding-top: 0.65rem;
  font-family: var(--font-mono);
  font-size: 0.7rem;
  color: var(--text-muted);
}

@media (max-width: 900px) {
  .compact-layout {
    grid-template-columns: 1fr;
    gap: 2.75rem;
  }

  .compact-icons-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 480px) {
  .compact-icons-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
