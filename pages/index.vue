<script setup>
import Hero from '../components/Hero.vue'
import About from '../components/About.vue'
import ProjectsIndex from '../components/ProjectsIndex.vue'
import Contact from '../components/Contact.vue'
</script>

<template>
  <div class="page">
    <a class="skip-link" href="#main-content">Skip to content</a>
    <main id="main-content">
      <Hero />
      <About id="about" />
      <ProjectsIndex id="projects" />
      <Contact id="contact" />
    </main>
  </div>
</template>