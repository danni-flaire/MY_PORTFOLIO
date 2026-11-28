<script setup>
import { PhGithubLogo, PhLinkedinLogo, PhEnvelopeSimple, PhArrowRight, PhArrowDown } from "@phosphor-icons/vue";
import { useReveal, useHeroAnimation } from "~/composables/useMotion.js";
import { useSiteSeo } from "~/composables/useSiteSeo.js";
import { paragraphs } from "#shared/text.js";

const { fetchHome } = useContent();
const data = await fetchHome();

const page = computed(() => data.value || {});
const profile = computed(() => page.value.profile || {});
const projects = computed(() => page.value.projects || []);
const tools = computed(() => page.value.tools || []);
const experiences = computed(() => page.value.experiences || []);

const currentAffiliation = computed(() => {
  if (profile.value.currentCompany || profile.value.currentCompanyRole) {
    return {
      company: profile.value.currentCompany || "",
      role: profile.value.currentCompanyRole || "Software Engineer",
      url: profile.value.currentCompanyUrl || "",
    };
  }
  const currentExp = experiences.value.find((e) => e.current);
  if (currentExp) {
    return {
      company: currentExp.company,
      role: currentExp.role,
      url: currentExp.websiteUrl || "",
    };
  }
  return null;
});

useSiteSeo(computed(() => page.value.seo));

const heroContainerRef = ref(null);
const mainRef = ref(null);

const { play: playHeroAnimation } = useHeroAnimation();
useReveal(mainRef);

onMounted(() => {
  if (heroContainerRef.value) {
    playHeroAnimation(heroContainerRef.value);
  }
});

const capabilities = [
  {
    code: "01",
    title: "AI & LLM Engineering",
    description: "Building production systems with prompt pipelines, structured outputs, agent frameworks, and low-latency inference orchestration.",
  },
  {
    code: "02",
    title: "Machine Learning",
    description: "Applied machine learning workflows, model evaluation, data preprocessing, and domain-adapted inference systems.",
  },
  {
    code: "03",
    title: "Backend Engineering",
    description: "High-throughput APIs, deterministic data contracts, distributed database architecture, and microservices in Python and Node.js.",
  },
  {
    code: "04",
    title: "Data Engineering",
    description: "Resilient data ingestion pipelines, schema migration discipline, streaming processors, and structured storage schemas.",
  },
  {
    code: "05",
    title: "Software Development",
    description: "Full-lifecycle software craft: minimal UI architecture, server-side rendering, strict accessibility, and deterministic state management.",
  },
];
</script>

<template>
  <SiteFrame :name="profile.displayName || 'Danni Flaire'">
    <!-- SECTION 1: CINEMATIC HERO -->
    <section class="hero" ref="heroContainerRef" aria-label="Hero Introduction">
      <!-- Animated / Video Background -->
      <HeroBackground />
      <div class="hero__overlay"></div>

      <!-- Hero Composition -->
      <div class="hero__content">
        <!-- Top Meta: Status & Availability & Current Role -->
        <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem; margin-bottom: auto; padding-top: 1rem;">
          <div style="display: flex; flex-direction: column; gap: 0.75rem;">
            <div class="hero__availability">
              <AvailabilityMark
                :available="profile.available"
                :label="profile.availabilityLabel || 'Available for selected work'"
              />
            </div>
            <!-- Current Company & Role at Top of Site -->
            <div
              v-if="currentAffiliation?.company"
              class="hero__top-role"
              aria-label="Current Position"
            >
              <span class="status-dot"></span>
              <span class="hero__top-role-text">{{ currentAffiliation.role }}</span>
              <span class="hero__top-role-at">@</span>
              <a
                v-if="currentAffiliation.url"
                :href="currentAffiliation.url"
                target="_blank"
                rel="noopener noreferrer"
                class="hero__top-role-company link"
              >
                {{ currentAffiliation.company }} ↗
              </a>
              <span v-else class="hero__top-role-company">{{ currentAffiliation.company }}</span>
            </div>
          </div>
          <div class="status-terminal">
            <StatusTerminal />
          </div>
        </div>

        <!-- Name & Title -->
        <div style="margin-top: clamp(2rem, 8vh, 6rem);">
          <h1 class="hero__name" aria-label="Danni Flaire">
            <span
              v-for="(char, i) in (profile.displayName || 'Danni Flaire').split('')"
              :key="i"
              class="hero-char"
              style="display: inline-block; white-space: pre;"
            >{{ char }}</span>
          </h1>
          <p class="hero__title">
            {{ profile.professionalTitle || "Software Engineer / AI Engineer" }}
          </p>
          <div v-if="currentAffiliation?.company" style="margin-top: 0.75rem; display: flex; align-items: center; gap: 0.5rem; flex-wrap: wrap;">
            <span class="label" style="opacity: 0.5;">CURRENT POSITION /</span>
            <span style="font-family: var(--font-mono); font-size: 0.8125rem; letter-spacing: 0.02em;">
              {{ currentAffiliation.role }} at
              <a
                v-if="currentAffiliation.url"
                :href="currentAffiliation.url"
                target="_blank"
                rel="noopener noreferrer"
                class="link"
                style="font-weight: 500;"
              >{{ currentAffiliation.company }} ↗</a>
              <span v-else style="font-weight: 500;">{{ currentAffiliation.company }}</span>
            </span>
          </div>
        </div>

        <!-- Introduction Bio -->
        <p class="hero__bio">
          {{ profile.shortBio || "I build software, intelligent systems and tools that turn complex ideas into working products." }}
        </p>

        <!-- CTA Actions -->
        <div class="hero__actions">
          <NuxtLink to="/projects" class="btn">
            <span>Explore Projects</span>
            <PhArrowRight :size="14" aria-hidden="true" />
          </NuxtLink>
          <NuxtLink to="/contact" class="btn btn-outline">
            <span>Contact</span>
          </NuxtLink>
        </div>

        <!-- Bottom Meta: Scroll indicator -->
        <div class="hero__meta">
          <a href="#projects" class="scroll-indicator link">
            <span>Scroll to explore</span>
            <span class="scroll-indicator__line" aria-hidden="true"></span>
            <PhArrowDown :size="12" aria-hidden="true" />
          </a>
          <p class="label" style="opacity: 0.4;">
            Index / Systems &amp; Intelligence
          </p>
        </div>
      </div>
    </section>

    <!-- MAIN SECTIONS WRAPPER -->
    <div ref="mainRef" class="container" style="padding-bottom: 8rem;">
      <!-- SECTION 2: SELECTED PROJECTS -->
      <section id="projects" class="section" aria-labelledby="projects-title">
        <div style="display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 1rem; margin-bottom: 2rem;">
          <SectionHeading
            id="projects-title"
            index="01 / SELECTED WORK"
            title="Engineered Projects"
          />
          <NuxtLink to="/projects" class="link label" style="opacity: 0.7; padding-bottom: 1.5rem;">
            View all projects ({{ projects.length }}) →
          </NuxtLink>
        </div>
        <ProjectList :projects="projects" />
      </section>

      <!-- SECTION 3: PROFESSIONAL EXPERIENCE -->
      <section id="experience" class="section" aria-labelledby="experience-title" data-reveal-scroll>
        <div style="display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 1rem; margin-bottom: 2rem;">
          <SectionHeading
            id="experience-title"
            index="02 / CAREER EXPERIENCE"
            title="Professional Experience"
          />
          <span class="label" style="opacity: 0.5; padding-bottom: 1.5rem;">
            {{ experiences.length }} {{ experiences.length === 1 ? 'Position' : 'Positions' }} Recorded
          </span>
        </div>
        <ExperienceList :experiences="experiences" />
      </section>

      <!-- SECTION 4: TECHNICAL CAPABILITIES -->
      <section id="capabilities" class="section" aria-labelledby="capabilities-title" data-reveal-scroll>
        <SectionHeading
          id="capabilities-title"
          index="03 / CAPABILITIES"
          title="Technical Domains"
        />
        <div class="capabilities-grid" style="border-top: 1px solid var(--border-dim); border-left: 1px solid var(--border-dim);">
          <div
            v-for="cap in capabilities"
            :key="cap.code"
            class="capability-item"
          >
            <span class="capability-item__label">{{ cap.code }}</span>
            <h3 class="capability-item__title">{{ cap.title }}</h3>
            <p style="margin-top: 0.75rem; font-size: 0.875rem; opacity: 0.55; line-height: 1.6;">
              {{ cap.description }}
            </p>
          </div>
        </div>
      </section>

      <!-- SECTION 5: TOOLS & TECHNOLOGIES -->
      <section id="tools" class="section" aria-labelledby="tools-title" data-reveal-scroll>
        <div style="display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 1rem; margin-bottom: 2rem;">
          <SectionHeading
            id="tools-title"
            index="04 / STACK & TOOLING"
            title="Tools & Technologies"
          />
          <NuxtLink to="/tools" class="link label" style="opacity: 0.7; padding-bottom: 1.5rem;">
            Dedicated tools page →
          </NuxtLink>
        </div>
        <ToolGroups :tools="tools" />
      </section>

      <!-- SECTION 6: ABOUT INTRODUCTION -->
      <section id="about" class="section" aria-labelledby="about-title" data-reveal-scroll>
        <SectionHeading
          id="about-title"
          index="05 / PROFILE"
          title="Engineering Philosophy"
        />
        <div class="grid-2" style="align-items: start;">
          <div>
            <p class="label" style="opacity: 0.5;">Discipline &amp; Restraint</p>
            <p style="margin-top: 0.5rem; font-size: 1.125rem; font-weight: 500;">
              Zero noise. Deterministic execution. Measurable value.
            </p>
            <div style="margin-top: 2rem;">
              <NuxtLink to="/about" class="btn btn-outline">
                <span>Read Full Profile</span>
                <PhArrowRight :size="14" aria-hidden="true" />
              </NuxtLink>
            </div>
          </div>
          <div class="about-content">
            <p v-for="(paragraph, i) in paragraphs(profile.about)" :key="i">
              {{ paragraph }}
            </p>
          </div>
        </div>
      </section>

      <!-- SECTION 7: CONTACT -->
      <section id="contact" class="section" aria-labelledby="contact-title" data-reveal-scroll>
        <SectionHeading
          id="contact-title"
          index="06 / CONNECT"
          title="Direct Contact"
        />
        <div>
          <p style="font-size: 1.125rem; opacity: 0.7; max-width: 36rem; line-height: 1.6;">
            Available for software engineering roles, applied AI contracts, and high-concurrency systems design.
          </p>
          <div v-if="profile.email" style="margin-top: 2.5rem;">
            <p class="label" style="opacity: 0.4; margin-bottom: 0.5rem;">Direct Inquiries</p>
            <a
              :href="`mailto:${profile.email}`"
              class="link"
              style="font-size: clamp(1.5rem, 4vw, 2.75rem); font-weight: 500; letter-spacing: -0.02em;"
            >
              {{ profile.email }}
            </a>
          </div>

          <div class="contact-links" style="margin-top: 3rem;">
            <a
              v-if="profile.githubUrl"
              :href="profile.githubUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="contact-link link"
            >
              <PhGithubLogo :size="18" aria-hidden="true" />
              <span>GitHub ↗</span>
            </a>
            <a
              v-if="profile.linkedinUrl"
              :href="profile.linkedinUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="contact-link link"
            >
              <PhLinkedinLogo :size="18" aria-hidden="true" />
              <span>LinkedIn ↗</span>
            </a>
            <a
              v-if="profile.email"
              :href="`mailto:${profile.email}`"
              class="contact-link link"
            >
              <PhEnvelopeSimple :size="18" aria-hidden="true" />
              <span>Email ↗</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  </SiteFrame>
</template>
