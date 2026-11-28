<script setup>
</script>

<template>
  <section id="about" class="about" aria-labelledby="about-title">
    <div class="container">
      <div class="about__content">
        <h2 id="about-title" class="about__title">A practice of precision</h2>
        <p class="about__bio">
          I am Danni Flaire, a software engineer and AI/ML practitioner working at the intersection of robust backend infrastructure, intelligent systems, and ultra-refined user interfaces.
        </p>
        <p class="about__bio">
          My engineering philosophy is rooted in restraint, performance, and deterministic behavior. I build systems where every abstraction is justified, every query is predictable, and every millisecond counts—from distributed training pipelines and low-latency inference endpoints to minimal, server-rendered web applications.
        </p>
        <p class="about__bio">
          I treat software development as an exact craft: zero visual noise, clean monochromatic design, resilient database models, and meticulous attention to accessibility, technical SEO, and developer ergonomics.
        </p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.about {
  padding: var(--space-2xl) 0;
}

.about__content {
  max-width: 36rem;
  line-height: 1.75;
  font-size: 1rem;
}
.about__bio {
  margin-bottom: var(--space-md);
  color: var(--text-secondary);
}
</style>