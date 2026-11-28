<script setup>
import { ref, onMounted } from 'vue'
import ProjectRow from './ProjectRow.vue'



const projects = ref([])
let scrollRef

onMounted(loadProjects)
watch(projects, () => {
  // Trigger any reveal animations
  document.dispatchEvent(new Event('projects:loaded'))
})
</script>

<template>
  <section id="projects" class="projects" aria-labelledby="projects-title">
    <div class="container">
      <div class="section">
        <h2 id="projects-title" class="section__title">Selected projects</h2>
        <p class="section__intro">Built with an emphasis on predictable systems, useful interfaces and careful execution.</p>
      </div>

      <p v-if="loading" class="projects__state" role="status">Loading selected projects…</p>
      <p v-else-if="error" class="projects__state" role="alert">Projects are temporarily unavailable. Please try again shortly.</p>
      <p v-else-if="projects.length === 0" class="projects__state">New work will be added here as it is published.</p>
      <div v-else class="projects__list">
        <ProjectRow v-for="(project, index) in projects" :key="project.id || index" :project="project" :index="index" />
      </div>
    </div>
  </section>
</template>

<style scoped>
.projects {
  padding: clamp(4rem, 10vw, 7rem) 0;
  border-bottom: 1px solid var(--border);
}

.section {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(16rem, 0.7fr);
  align-items: end;
  gap: var(--space-xl);
  padding-bottom: var(--space-lg);
  border-bottom: 1px solid var(--border);
}

.section__title {
  font-size: clamp(2.25rem, 5vw, 3.5rem);
  font-weight: 600;
  letter-spacing: -0.04em;
}

.section__intro {
  max-width: 38ch;
  color: var(--text-secondary);
  font-size: 0.9375rem;
}

.projects__list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: clamp(1.5rem, 4vw, 4rem);
  margin-top: var(--space-lg);
}

.projects__state {
  margin-top: var(--space-lg);
  color: var(--text-secondary);
}

@media (max-width: 48rem) {
  .section {
    grid-template-columns: 1fr;
    align-items: start;
    gap: var(--space-sm);
  }

  .projects__list {
    grid-template-columns: 1fr;
  }
}
</style>