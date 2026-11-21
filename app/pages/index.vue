<script setup>
import { useReveal } from "~/composables/useMotion.js";
import { useSiteSeo } from "~/composables/useSiteSeo.js";
import { paragraphs } from "#shared/text.js";

const { data, error } = await useFetch("/api/public/home");

if (error.value || !data.value) {
  throw createError({
    statusCode: error.value?.statusCode || 500,
    statusMessage:
      error.value?.statusMessage || "Failed to load portfolio content.",
  });
}

const page = computed(() => data.value || {});
const profile = computed(() => page.value.profile || {});
const projects = computed(() => page.value.projects || []);
const tools = computed(() => page.value.tools || []);

useSiteSeo(computed(() => page.value.seo));

const mainRef = ref(null);
useReveal(mainRef);
</script>

<template>
  <SiteFrame :name="profile.displayName || 'Danni Flaire'">
    <div
      ref="mainRef"
      class="mx-auto max-w-[72rem] px-5 pb-32 pt-12 md:px-8 md:pt-20"
    >
      <!-- HERO SECTION -->
      <section
        class="border-b border-line pb-20 md:pb-32"
        aria-labelledby="hero-heading"
      >
        <div class="flex flex-col justify-between gap-12 md:min-h-[64vh]">
          <div
            class="flex flex-wrap items-center justify-between gap-4"
            data-reveal
          >
            <AvailabilityMark
              :available="profile.available"
              :label="
                profile.availabilityLabel || 'Available for selected work'
              "
            />
            <p
              class="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-mute"
            >
              Index / 01 · Systems & Intelligence
            </p>
          </div>

          <div class="max-w-5xl" data-reveal>
            <h1
              id="hero-heading"
              class="font-serif text-6xl leading-[0.92] tracking-tight sm:text-7xl md:text-8xl lg:text-9xl"
            >
              <span class="block text-white">{{
                profile.displayName || "Danni Flaire"
              }}</span>
              <span
                class="mt-2 block font-sans text-3xl font-light tracking-tight text-mute sm:text-4xl md:text-5xl lg:text-6xl"
              >
                {{
                  profile.professionalTitle ||
                  "Software Engineer · AI/ML Engineer"
                }}
              </span>
            </h1>
          </div>

          <div
            class="grid gap-8 border-t border-line pt-8 md:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] md:items-end md:gap-16"
            data-reveal
          >
            <p class="text-lg leading-relaxed text-mute md:text-xl">
              {{ profile.shortBio }}
            </p>
            <div
              class="flex flex-wrap items-center gap-6 font-mono text-xs uppercase tracking-[0.14em]"
            >
              <a class="link text-white" href="#projects">Explore projects ↓</a>
              <a class="link text-mute hover:text-white" href="#contact"
                >Get in touch →</a
              >
            </div>
          </div>
        </div>
      </section>

      <!-- PROJECTS SECTION -->
      <section
        id="projects"
        class="py-20 md:py-28"
        aria-labelledby="projects-heading"
        data-reveal-scroll
      >
        <div class="mb-10 flex flex-wrap items-baseline justify-between gap-4">
          <SectionHeading
            id="projects-heading"
            index="01 / SELECTED WORK"
            title="Projects"
          />
          <NuxtLink
            class="link font-mono text-xs uppercase tracking-[0.14em] text-mute hover:text-white"
            to="/projects"
          >
            View all projects ({{ projects.length }}) →
          </NuxtLink>
        </div>
        <ProjectList :projects="projects" />
      </section>

      <!-- TOOLS SECTION -->
      <section
        id="tools"
        class="border-t border-line py-20 md:py-28"
        aria-labelledby="tools-heading"
        data-reveal-scroll
      >
        <SectionHeading
          id="tools-heading"
          index="02 / STACK & TOOLING"
          title="Engineering Tools"
        />
        <ToolGroups :tools="tools" />
      </section>

      <!-- ABOUT SECTION -->
      <section
        id="about"
        class="border-t border-line py-20 md:py-28"
        aria-labelledby="about-heading"
        data-reveal-scroll
      >
        <SectionHeading
          id="about-heading"
          index="03 / BACKGROUND"
          title="About"
        />
        <div class="grid gap-10 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-16">
          <div class="font-mono text-xs uppercase tracking-[0.14em] text-mute">
            <p>Philosophy</p>
            <p class="mt-2 text-white">Discipline · Restraint</p>
          </div>
          <div
            class="max-w-3xl space-y-6 text-lg leading-relaxed text-zinc-300 md:text-xl"
          >
            <p v-for="(paragraph, i) in paragraphs(profile.about)" :key="i">
              {{ paragraph }}
            </p>
          </div>
        </div>
      </section>

      <!-- CONTACT SECTION -->
      <section
        id="contact"
        class="border-t border-line py-20 md:py-28"
        aria-labelledby="contact-heading"
        data-reveal-scroll
      >
        <SectionHeading
          id="contact-heading"
          index="04 / CONNECT"
          title="Contact"
        />
        <div class="grid gap-10 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-16">
          <p class="font-mono text-xs uppercase tracking-[0.14em] text-mute">
            Inquiries & Collaborations
          </p>
          <div class="space-y-8">
            <div v-if="profile.email">
              <p
                class="font-mono text-xs uppercase tracking-[0.14em] text-mute"
              >
                Gmail / Direct
              </p>
              <a
                class="mt-2 inline-block font-serif text-3xl tracking-tight text-white hover:underline md:text-5xl"
                :href="`mailto:${profile.email}`"
              >
                {{ profile.email }}
              </a>
            </div>

            <div
              class="flex flex-wrap gap-8 border-t border-line pt-8 font-mono text-sm uppercase tracking-[0.12em]"
            >
              <a
                v-if="profile.githubUrl"
                class="link text-white"
                :href="profile.githubUrl"
                target="_blank"
                rel="noopener noreferrer"
              >
                GitHub ↗
              </a>
              <a
                v-if="profile.linkedinUrl"
                class="link text-white"
                :href="profile.linkedinUrl"
                target="_blank"
                rel="noopener noreferrer"
              >
                LinkedIn ↗
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  </SiteFrame>
</template>
