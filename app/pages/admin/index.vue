<script setup>
import { PhPlus, PhFolder, PhWrench, PhUser, PhGlobe, PhDownloadSimple, PhUploadSimple, PhBriefcase } from "@phosphor-icons/vue";

definePageMeta({ layout: "admin" });

const { data: stats, refresh: refreshStats } = await useFetch("/api/admin/stats");
const { data: profileData } = await useFetch("/api/admin/profile");

const counts = computed(
  () =>
    stats.value || {
      projects: 0,
      completed: 0,
      inProgress: 0,
      tools: 0,
      featured: 0,
      experiences: 0,
    },
);

const profile = computed(() => profileData.value?.profile || {});

const importPending = ref(false);
const importMessage = ref("");
const importError = ref("");
const fileInputRef = ref(null);

function triggerFileInput() {
  fileInputRef.value?.click();
}

async function handleFileSelect(e) {
  const file = e.target.files?.[0];
  if (!file) return;

  importPending.value = true;
  importMessage.value = "";
  importError.value = "";

  try {
    const text = await file.text();
    const json = JSON.parse(text);
    await $fetch("/api/admin/content/import", {
      method: "POST",
      body: json,
    });
    importMessage.value = "Content imported and synchronized with database.";
    await refreshStats();
  } catch (err) {
    importError.value = err?.data?.statusMessage || err?.message || "Import failed. Verify JSON structure.";
  } finally {
    importPending.value = false;
    if (fileInputRef.value) fileInputRef.value.value = "";
  }
}
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 3rem;">
    <!-- Header -->
    <header style="border-bottom: 1px solid var(--border-dim); padding-bottom: 1.5rem;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem;">
        <div>
          <p class="label" style="opacity: 0.5;">Workspace / Management</p>
          <h1 style="font-size: 2.25rem; font-weight: 500; letter-spacing: -0.02em; margin-top: 0.35rem;">
            Portfolio Control Center
          </h1>
        </div>
        <AvailabilityMark
          :available="profile.available"
          :label="profile.available ? 'Active & Available' : 'Inactive / Unavailable'"
        />
      </div>
      <p style="margin-top: 0.75rem; font-size: 0.875rem; opacity: 0.6; max-width: 40rem;">
        Unified management interface for engineering projects, technology catalog, profile attributes, and SEO parameters.
      </p>
    </header>

    <!-- METRICS OVERVIEW -->
    <section aria-label="Key metrics">
      <h2 class="label" style="opacity: 0.5; margin-bottom: 1rem;">Overview Metrics</h2>
      <div class="grid-metrics">
        <div class="metric-card">
          <p class="metric-card__label">Total Projects</p>
          <p class="metric-card__value">{{ counts.projects }}</p>
        </div>
        <div class="metric-card">
          <p class="metric-card__label">Completed</p>
          <p class="metric-card__value">{{ counts.completed }}</p>
        </div>
        <div class="metric-card">
          <p class="metric-card__label">In Progress</p>
          <p class="metric-card__value">{{ counts.inProgress }}</p>
        </div>
        <div class="metric-card">
          <p class="metric-card__label">Featured</p>
          <p class="metric-card__value">{{ counts.featured }}</p>
        </div>
        <div class="metric-card">
          <p class="metric-card__label">Active Tools</p>
          <p class="metric-card__value">{{ counts.tools }}</p>
        </div>
        <div class="metric-card">
          <p class="metric-card__label">Experience Roles</p>
          <p class="metric-card__value">{{ counts.experiences || 0 }}</p>
        </div>
      </div>
    </section>

    <!-- QUICK ACTIONS -->
    <section aria-label="Quick operations">
      <h2 class="label" style="opacity: 0.5; margin-bottom: 1rem;">Operations</h2>
      <div class="grid-2">
        <NuxtLink
          to="/admin/projects/new"
          class="metric-card"
          style="display: flex; flex-direction: column; justify-content: space-between; min-height: 7rem; transition: border-color var(--transition);"
        >
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <p style="font-weight: 500; font-size: 1.125rem;">+ Create Project</p>
            <PhPlus :size="18" aria-hidden="true" />
          </div>
          <p style="font-size: 0.75rem; opacity: 0.5;">Add a new engineering case study, specify technologies, and publish.</p>
        </NuxtLink>

        <NuxtLink
          to="/admin/experience"
          class="metric-card"
          style="display: flex; flex-direction: column; justify-content: space-between; min-height: 7rem;"
        >
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <p style="font-weight: 500; font-size: 1.125rem;">Manage Experience</p>
            <PhBriefcase :size="18" aria-hidden="true" />
          </div>
          <p style="font-size: 0.75rem; opacity: 0.5;">Manage companies, roles, career timeline, and set current position.</p>
        </NuxtLink>

        <NuxtLink
          to="/admin/projects"
          class="metric-card"
          style="display: flex; flex-direction: column; justify-content: space-between; min-height: 7rem;"
        >
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <p style="font-weight: 500; font-size: 1.125rem;">Manage Projects</p>
            <PhFolder :size="18" aria-hidden="true" />
          </div>
          <p style="font-size: 0.75rem; opacity: 0.5;">Edit metadata, feature on homepage, update status, or unpublish.</p>
        </NuxtLink>

        <NuxtLink
          to="/admin/tools"
          class="metric-card"
          style="display: flex; flex-direction: column; justify-content: space-between; min-height: 7rem;"
        >
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <p style="font-weight: 500; font-size: 1.125rem;">Manage Tools</p>
            <PhWrench :size="18" aria-hidden="true" />
          </div>
          <p style="font-size: 0.75rem; opacity: 0.5;">Organize stack by category, reorder display sequence, and update documentation links.</p>
        </NuxtLink>

        <NuxtLink
          to="/admin/settings"
          class="metric-card"
          style="display: flex; flex-direction: column; justify-content: space-between; min-height: 7rem;"
        >
          <div style="display: flex; align-items: center; justify-content: space-between;">
            <p style="font-weight: 500; font-size: 1.125rem;">Profile Attributes</p>
            <PhUser :size="18" aria-hidden="true" />
          </div>
          <p style="font-size: 0.75rem; opacity: 0.5;">Update biography, title, availability, status, and contact links.</p>
        </NuxtLink>
      </div>
    </section>

    <!-- CONTENT BACKUP / EXPORT & IMPORT -->
    <section style="border-top: 1px solid var(--border-dim); padding-top: 2rem;" aria-label="Content backup">
      <h2 class="label" style="opacity: 0.5; margin-bottom: 0.5rem;">Data Architecture &amp; Synchronization</h2>
      <p style="font-size: 0.875rem; opacity: 0.6; max-width: 44rem; margin-bottom: 1.5rem;">
        Export all database state to standard JSON (`site.json`) or import an updated JSON payload.
      </p>

      <div v-if="importMessage" style="border: 1px solid var(--border); padding: 0.75rem; font-family: var(--font-mono); font-size: 0.75rem; margin-bottom: 1rem;">
        {{ importMessage }}
      </div>
      <div v-if="importError" style="border: 1px solid var(--border); padding: 0.75rem; font-family: var(--font-mono); font-size: 0.75rem; margin-bottom: 1rem;">
        {{ importError }}
      </div>

      <div style="display: flex; flex-wrap: wrap; gap: 1rem;">
        <a
          href="/api/admin/content/export"
          download="site.json"
          class="btn btn-outline"
        >
          <PhDownloadSimple :size="16" aria-hidden="true" />
          <span>Export Content JSON</span>
        </a>

        <button
          type="button"
          class="btn btn-dim"
          :disabled="importPending"
          @click="triggerFileInput"
        >
          <PhUploadSimple :size="16" aria-hidden="true" />
          <span>{{ importPending ? "Importing..." : "Import Content JSON" }}</span>
        </button>

        <input
          ref="fileInputRef"
          type="file"
          accept=".json,application/json"
          style="display: none;"
          @change="handleFileSelect"
        />
      </div>
    </section>
  </div>
</template>
