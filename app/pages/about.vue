<script setup>
import { PhArrowRight } from "@phosphor-icons/vue";
import { useReveal } from "~/composables/useMotion.js";
import { useSiteSeo } from "~/composables/useSiteSeo.js";
import { paragraphs } from "#shared/text.js";

const { fetchAbout } = useContent();
const data = await fetchAbout();

const page = computed(() => data.value || {});
const profile = computed(() => page.value.profile || {});
const projects = computed(() => page.value.projects || []);
const experiences = computed(() => page.value.experiences || []);

useSiteSeo(computed(() => page.value.seo));

const mainRef = ref(null);
useReveal(mainRef);

const focusAreas = [
  {
    topic: "LLM Systems & Autonomous Agents",
    detail: "Designing deterministic tool-calling workflows, structured JSON validation with Pydantic, and high-concurrency evaluation pipelines.",
  },
  {
    topic: "Backend & Systems Engineering",
    detail: "Developing resilient ASGI microservices in Python (FastAPI) and event-driven backends in Node.js with strict PostgreSQL database integrity.",
  },
  {
    topic: "Machine Learning & Applied Inference",
    detail: "Optimizing inference latency through hardware-accelerated providers (Groq LPU), model fine-tuning, and domain-specific dataset curation.",
  },
  {
    topic: "Interface & Software Craft",
    detail: "Crafting minimalist, server-rendered web applications with zero visual clutter, strict accessibility, and high performance.",
  },
];
</script>

<template>
  <SiteFrame :name="profile.displayName || 'Danni Flaire'">
    <div ref="mainRef" class="container" style="padding-top: 3rem; padding-bottom: 8rem;">
      <!-- Breadcrumb -->
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <NuxtLink to="/" class="link">Home</NuxtLink>
        <span aria-hidden="true">/</span>
        <span class="breadcrumb__current">About</span>
      </nav>

      <!-- Page Header -->
      <header class="page-header" data-reveal>
        <p class="page-header__label">Professional Profile</p>
        <h1 class="page-header__title">{{ profile.displayName || "Danni Flaire" }}</h1>
        <p class="page-header__desc">
          {{ profile.professionalTitle || "Software Engineer · AI/ML Engineer" }}
        </p>
      </header>

      <!-- Main Profile Section -->
      <div class="grid-2" style="align-items: start; margin-top: 3rem;" data-reveal>
        <div>
          <div style="border-left: 1px solid var(--border); padding-left: 1.25rem;">
            <p class="label" style="opacity: 0.5;">Core Principle</p>
            <p style="margin-top: 0.5rem; font-size: 1.125rem; font-weight: 500; line-height: 1.5;">
              Technical rigor, measurable utility, and disciplined engineering over superficial complexity.
            </p>
          </div>

          <div style="margin-top: 2.5rem;">
            <AvailabilityMark
              :available="profile.available"
              :label="profile.availabilityLabel || 'Available for selected work'"
            />
          </div>

          <div style="margin-top: 2rem;">
            <NuxtLink to="/contact" class="btn">
              <span>Initiate Conversation</span>
              <PhArrowRight :size="14" aria-hidden="true" />
            </NuxtLink>
          </div>
        </div>

        <!-- Biography / About Content -->
        <div class="about-content">
          <p v-for="(para, idx) in paragraphs(profile.about)" :key="idx">
            {{ para }}
          </p>
        </div>
      </div>

      <!-- Engineering Focus & Learning Direction -->
      <section style="margin-top: 5rem; padding-top: 3rem; border-top: 1px solid var(--border-dim);" data-reveal-scroll>
        <h2 class="label" style="opacity: 0.5; margin-bottom: 1.5rem;">Focus Areas &amp; Current Directions</h2>
        <div class="grid-2">
          <div
            v-for="area in focusAreas"
            :key="area.topic"
            style="border: 1px solid var(--border-dim); padding: 1.5rem;"
          >
            <h3 style="font-size: 1.0625rem; font-weight: 500;">{{ area.topic }}</h3>
            <p style="margin-top: 0.75rem; font-size: 0.875rem; opacity: 0.6; line-height: 1.6;">
              {{ area.detail }}
            </p>
          </div>
        </div>
      </section>

      <!-- Professional Experience in About -->
      <section v-if="experiences.length" style="margin-top: 5rem; padding-top: 3rem; border-top: 1px solid var(--border-dim);" data-reveal-scroll>
        <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 2rem;">
          <h2 class="label" style="opacity: 0.5;">Professional Experience</h2>
          <span class="label" style="opacity: 0.5;">
            {{ experiences.length }} {{ experiences.length === 1 ? 'Role' : 'Roles' }} Recorded
          </span>
        </div>
        <ExperienceList :experiences="experiences" />
      </section>

      <!-- Selected Projects in About -->
      <section v-if="projects.length" style="margin-top: 5rem; padding-top: 3rem; border-top: 1px solid var(--border-dim);" data-reveal-scroll>
        <div style="display: flex; justify-content: space-between; align-items: flex-end; margin-bottom: 2rem;">
          <h2 class="label" style="opacity: 0.5;">Selected Engineering Work</h2>
          <NuxtLink to="/projects" class="link label" style="opacity: 0.7;">
            All projects ({{ projects.length }}) →
          </NuxtLink>
        </div>
        <ProjectList :projects="projects" />
      </section>
    </div>
  </SiteFrame>
</template>
