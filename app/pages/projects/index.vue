<script setup>
import { useReveal } from "~/composables/useMotion.js";
import { useSiteSeo } from "~/composables/useSiteSeo.js";
import { formatDate, isoDate } from "#shared/format.js";

const { fetchProjects } = useContent();
const data = await fetchProjects();

const page = computed(() => data.value || {});
const profile = computed(() => page.value.profile || {});
const allProjects = computed(() => page.value.projects || []);

useSiteSeo(computed(() => page.value.seo));

const mainRef = ref(null);
useReveal(mainRef);

const activeFilter = ref("ALL");

const filteredProjects = computed(() => {
  if (activeFilter.value === "ALL") return allProjects.value;
  return allProjects.value.filter((p) => p.status === activeFilter.value);
});

const counts = computed(() => {
  const total = allProjects.value.length;
  const completed = allProjects.value.filter((p) => p.status === "COMPLETED").length;
  const inProgress = allProjects.value.filter((p) => p.status === "IN_PROGRESS").length;
  const archived = allProjects.value.filter((p) => p.status === "ARCHIVED").length;
  return { total, completed, inProgress, archived };
});
</script>

<template>
  <SiteFrame :name="profile.displayName || 'Danni Flaire'">
    <div ref="mainRef" class="container" style="padding-top: 3rem; padding-bottom: 8rem;">
      <!-- Breadcrumb -->
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <NuxtLink to="/" class="link">Home</NuxtLink>
        <span aria-hidden="true">/</span>
        <span class="breadcrumb__current">Projects</span>
      </nav>

      <!-- Page Header -->
      <header class="page-header" data-reveal>
        <p class="page-header__label">Systems &amp; Applications Index</p>
        <h1 class="page-header__title">Projects</h1>
        <p class="page-header__desc">
          A production-oriented catalog of applied AI workflows, microservices, deterministic APIs, and developer tooling. All projects are maintained and crawlable.
        </p>
      </header>

      <!-- Status Filter Bar -->
      <div class="filter-bar" data-reveal>
        <span class="label" style="opacity: 0.4; margin-right: 0.5rem;">Filter:</span>
        <button
          type="button"
          class="filter-btn"
          :class="{ 'filter-btn--active': activeFilter === 'ALL' }"
          @click="activeFilter = 'ALL'"
        >
          All ({{ counts.total }})
        </button>
        <button
          type="button"
          class="filter-btn"
          :class="{ 'filter-btn--active': activeFilter === 'COMPLETED' }"
          @click="activeFilter = 'COMPLETED'"
        >
          Completed ({{ counts.completed }})
        </button>
        <button
          type="button"
          class="filter-btn"
          :class="{ 'filter-btn--active': activeFilter === 'IN_PROGRESS' }"
          @click="activeFilter = 'IN_PROGRESS'"
        >
          In Progress ({{ counts.inProgress }})
        </button>
        <button
          v-if="counts.archived > 0"
          type="button"
          class="filter-btn"
          :class="{ 'filter-btn--active': activeFilter === 'ARCHIVED' }"
          @click="activeFilter = 'ARCHIVED'"
        >
          Archived ({{ counts.archived }})
        </button>
      </div>

      <!-- Projects List -->
      <div style="margin-top: 1.5rem;" data-reveal>
        <div v-if="!filteredProjects.length" style="padding: 4rem 0; opacity: 0.5; font-family: var(--font-mono); font-size: 0.8125rem;">
          No projects match the selected status filter.
        </div>
        <div v-else class="project-list" style="border-top: 1px solid var(--border-dim);">
          <article
            v-for="(project, index) in filteredProjects"
            :key="project.slug"
            class="project-row"
          >
            <!-- Column 1: Index + Title + Short Desc + Tech -->
            <div style="min-width: 0;">
              <div style="display: flex; align-items: baseline; gap: 0.75rem; margin-bottom: 0.35rem;">
                <span class="label" style="opacity: 0.4;">{{ String(index + 1).padStart(2, '0') }}</span>
                <h2 class="project-row__name">
                  <NuxtLink :to="`/projects/${project.slug}`" class="link">
                    {{ project.name }}
                  </NuxtLink>
                </h2>
                <span v-if="project.featured" class="badge" style="font-size: 0.5625rem; padding: 0.15rem 0.4rem; vertical-align: middle;">
                  Featured
                </span>
              </div>
              <p class="project-row__desc">
                {{ project.shortDescription }}
              </p>
              <div v-if="project.technologies?.length" style="display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 0.75rem;">
                <span
                  v-for="tech in project.technologies"
                  :key="tech"
                  class="badge"
                  style="font-size: 0.5625rem;"
                >
                  {{ tech }}
                </span>
              </div>
            </div>

            <!-- Column 2: Status & Timestamp -->
            <div class="project-row__meta" style="flex-direction: column; align-items: flex-start; gap: 0.35rem;">
              <div style="display: flex; align-items: center; gap: 0.5rem;">
                <span
                  class="status-dot"
                  :class="{ 'status-dot--hollow': project.status !== 'COMPLETED' }"
                  aria-hidden="true"
                ></span>
                <span>{{ project.statusLabel }}</span>
              </div>
              <time v-if="project.updatedAt" :datetime="isoDate(project.updatedAt)" style="opacity: 0.6; font-size: 0.5625rem;">
                Updated {{ formatDate(project.updatedAt) }}
              </time>
            </div>

            <!-- Column 3: Links -->
            <div style="display: flex; gap: 1.25rem; align-items: center; font-family: var(--font-mono); font-size: 0.6875rem;">
              <a
                v-if="project.liveUrl"
                :href="project.liveUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="link"
              >
                Live ↗
              </a>
              <a
                v-if="project.githubUrl"
                :href="project.githubUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="link"
                style="opacity: 0.7;"
              >
                Code ↗
              </a>
            </div>
          </article>
        </div>
      </div>
    </div>
  </SiteFrame>
</template>
