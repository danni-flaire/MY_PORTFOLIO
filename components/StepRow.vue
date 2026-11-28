<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'

const sections = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'tools', label: 'Tools' },
  { id: 'contact', label: 'Contact' },
]

const activeId = ref('home')
const reducedMotion = ref(false)
let observer
const steps = computed(() => Array.from({ length: 16 }, (_, index) => {
  const sectionIndex = Math.floor(index * sections.length / 16)
  return { index, section: sections[sectionIndex], sectionIndex }
}))
const activeSectionIndex = computed(() => sections.findIndex((section) => section.id === activeId.value))

onMounted(() => {
  reducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  observer = new IntersectionObserver((entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
    if (visible) activeId.value = visible.target.id
  }, { rootMargin: '-35% 0px -45% 0px', threshold: [0, 0.25, 0.5] })

  sections.forEach(({ id }) => {
    const section = document.getElementById(id)
    if (section) observer?.observe(section)
  })
})

onUnmounted(() => observer?.disconnect())

function navigate(id) {
  document.getElementById(id)?.scrollIntoView({
    behavior: reducedMotion.value ? 'instant' : 'smooth',
    block: 'start',
  })
  activeId.value = id
}
</script>

<template>
  <nav class="step-row" aria-label="Portfolio sections">
    <div class="step-row__container">
      <button
        v-for="step in steps"
        :key="step.index"
        class="step-row__step"
        :class="{ active: activeId === step.section.id && step.index === Math.floor(activeSectionIndex * 16 / sections.length) }"
        :aria-label="`Step ${step.index + 1} of 16: ${step.section.label}${activeId === step.section.id ? ', current section' : ''}`"
        :aria-current="activeId === step.section.id && step.index === Math.floor(activeSectionIndex * 16 / sections.length) ? 'location' : undefined"
        :title="step.section.label"
        @click="navigate(step.section.id)"
      >
        <span class="sr-only">{{ step.section.label }}</span>
      </button>
    </div>
    <span class="step-row__count" aria-hidden="true">{{ String(sections.findIndex((section) => section.id === activeId) + 1).padStart(2, '0') }} / 05</span>
  </nav>
</template>

<style scoped>
.step-row {
  display: flex;
  width: min(100%, 64rem);
  min-height: 3rem;
  align-items: center;
  gap: var(--space-md);
}

.step-row__container {
  display: grid;
  flex: 1;
  grid-template-columns: repeat(16, minmax(0, 1fr));
  gap: 0.25rem;
  height: 2rem;
}

.step-row__step {
  min-width: 0;
  min-height: 2.75rem;
  align-self: center;
  border: 1px solid var(--border);
  background: var(--surface);
  transition: background var(--transition), border-color var(--transition), transform var(--transition);
  cursor: pointer;
}

.step-row__step:hover {
  border-color: var(--accent);
  transform: translateY(-2px);
}

.step-row__step.active {
  border-color: var(--accent);
  background: var(--accent);
}

.step-row__step:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 3px;
}

.step-row__count {
  min-width: 3.25rem;
  color: var(--text-secondary);
  font-family: 'JetBrains Mono', ui-monospace, 'SF Mono', monospace;
  font-size: 0.6875rem;
  font-variant-numeric: tabular-nums;
  text-align: right;
}

@media (max-width: 48rem) {
  .step-row {
    gap: var(--space-sm);
  }

  .step-row__container {
    gap: 0.2rem;
    height: 1.5rem;
  }

  .step-row__step {
    min-height: 2.5rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .step-row__step {
    transition: none;
  }
}
</style>