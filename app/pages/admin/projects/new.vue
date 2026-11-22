<script setup>
import { PROJECT_STATUSES } from "#shared/status.js";
import { slugify } from "#shared/slug.js";

definePageMeta({ layout: "admin" });

const form = reactive({
  name: "",
  slug: "",
  shortDescription: "",
  detailedDescription: "",
  technologies: "",
  status: "IN_PROGRESS",
  liveUrl: "",
  githubUrl: "",
  seoTitle: "",
  seoDescription: "",
  featured: false,
  published: true,
});

const isCompleted = computed({
  get: () => form.status === "COMPLETED",
  set: (val) => {
    form.status = val ? "COMPLETED" : "IN_PROGRESS";
  },
});

const pending = ref(false);
const errorMsg = ref("");
const fields = ref({});

function autoSlug() {
  if (!form.slug && form.name) {
    form.slug = slugify(form.name);
  }
}

async function createProject() {
  pending.value = true;
  errorMsg.value = "";
  fields.value = {};

  try {
    await $fetch("/api/admin/projects", {
      method: "POST",
      body: {
        ...form,
        technologies: form.technologies,
      },
    });
    await navigateTo("/admin/projects");
  } catch (err) {
    const data = err?.data || {};
    errorMsg.value = data.statusMessage || "Failed to create project.";
    fields.value = data.data?.fields || data.fields || {};
  } finally {
    pending.value = false;
  }
}
</script>

<template>
  <div style="max-width: 52rem; display: flex; flex-direction: column; gap: 2rem;">
    <!-- Breadcrumb & Header -->
    <div style="border-bottom: 1px solid var(--border-dim); padding-bottom: 1.5rem;">
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <NuxtLink to="/admin/projects" class="link">Projects</NuxtLink>
        <span aria-hidden="true">/</span>
        <span class="breadcrumb__current">New</span>
      </nav>
      <h1 style="font-size: 2rem; font-weight: 500; letter-spacing: -0.02em; margin-top: 0.75rem;">
        Create Engineering Project
      </h1>
      <p style="margin-top: 0.5rem; font-size: 0.875rem; opacity: 0.6;">
        Draft a new case study. Slugs, technologies, live URLs, and SEO metadata can be customized.
      </p>
    </div>

    <!-- Error Alert -->
    <div
      v-if="errorMsg"
      style="border: 1px solid var(--border); padding: 0.75rem; font-family: var(--font-mono); font-size: 0.75rem;"
      role="alert"
    >
      {{ errorMsg }}
    </div>

    <!-- Form -->
    <form style="display: flex; flex-direction: column; gap: 2rem;" @submit.prevent="createProject">
      <!-- Section 1: Basic Info -->
      <section style="display: flex; flex-direction: column; gap: 1.25rem;">
        <h2 class="label" style="opacity: 0.5;">01 / Basic Metadata</h2>

        <div class="grid-2">
          <div>
            <label class="field-label" for="name">Project Name</label>
            <input
              id="name"
              v-model="form.name"
              type="text"
              required
              class="field"
              placeholder="e.g. LLM Inference Gateway"
              :aria-invalid="Boolean(fields.name)"
              @blur="autoSlug"
            />
            <p v-if="fields.name" class="field-error">{{ fields.name }}</p>
          </div>

          <div>
            <label class="field-label" for="slug">URL Slug</label>
            <input
              id="slug"
              v-model="form.slug"
              type="text"
              required
              class="field"
              placeholder="e.g. llm-inference-gateway"
              :aria-invalid="Boolean(fields.slug)"
            />
            <p v-if="fields.slug" class="field-error">{{ fields.slug }}</p>
          </div>
        </div>

        <div>
          <label class="field-label" for="shortDescription">Short Summary (Index &amp; Cards)</label>
          <input
            id="shortDescription"
            v-model="form.shortDescription"
            type="text"
            required
            maxlength="280"
            class="field"
            placeholder="High-throughput inference proxy with semantic caching and dynamic model routing."
            :aria-invalid="Boolean(fields.shortDescription)"
          />
          <p v-if="fields.shortDescription" class="field-error">{{ fields.shortDescription }}</p>
        </div>

        <div>
          <label class="field-label" for="technologies">Technologies (comma-separated)</label>
          <input
            id="technologies"
            v-model="form.technologies"
            type="text"
            class="field"
            placeholder="Python, FastAPI, Redis, Docker, Groq"
            :aria-invalid="Boolean(fields.technologies)"
          />
          <p v-if="fields.technologies" class="field-error">{{ fields.technologies }}</p>
        </div>

        <div>
          <label class="field-label" for="detailedDescription">Technical Architecture &amp; Specification</label>
          <textarea
            id="detailedDescription"
            v-model="form.detailedDescription"
            rows="10"
            required
            class="field field-textarea"
            placeholder="Detailed write-up covering background, technical specification, inference engine, validation, and performance."
            :aria-invalid="Boolean(fields.detailedDescription)"
          ></textarea>
          <p v-if="fields.detailedDescription" class="field-error">{{ fields.detailedDescription }}</p>
        </div>
      </section>

      <!-- Section 2: Links & Status -->
      <section style="display: flex; flex-direction: column; gap: 1.25rem; border-top: 1px solid var(--border-dim); padding-top: 2rem;">
        <h2 class="label" style="opacity: 0.5;">02 / Links &amp; Lifecycle Status</h2>

        <div class="grid-2">
          <div>
            <label class="field-label" for="liveUrl">Live Application URL</label>
            <input
              id="liveUrl"
              v-model="form.liveUrl"
              type="url"
              class="field"
              placeholder="https://..."
              :aria-invalid="Boolean(fields.liveUrl)"
            />
            <p v-if="fields.liveUrl" class="field-error">{{ fields.liveUrl }}</p>
          </div>

          <div>
            <label class="field-label" for="githubUrl">GitHub Repository URL</label>
            <input
              id="githubUrl"
              v-model="form.githubUrl"
              type="url"
              class="field"
              placeholder="https://github.com/..."
              :aria-invalid="Boolean(fields.githubUrl)"
            />
            <p v-if="fields.githubUrl" class="field-error">{{ fields.githubUrl }}</p>
          </div>
        </div>

        <div class="grid-2" style="align-items: center;">
          <div>
            <label class="field-label" for="status">Project Status</label>
            <select
              id="status"
              v-model="form.status"
              class="field field-select"
            >
              <option v-for="s in PROJECT_STATUSES" :key="s.value" :value="s.value">
                {{ s.label }}
              </option>
            </select>
          </div>

          <!-- Explicit Mark as Complete Toggle -->
          <div style="padding-top: 1.25rem;">
            <label class="checkbox-row">
              <input
                type="checkbox"
                v-model="isCompleted"
              />
              <span class="label">Mark as Complete</span>
            </label>
            <p style="font-size: 0.6875rem; opacity: 0.5; margin-top: 0.25rem;">
              Explicit toggle to confirm completion state.
            </p>
          </div>
        </div>

        <div class="grid-2" style="margin-top: 0.5rem;">
          <label class="checkbox-row">
            <input
              type="checkbox"
              v-model="form.published"
            />
            <span class="label">Publish immediately</span>
          </label>

          <label class="checkbox-row">
            <input
              type="checkbox"
              v-model="form.featured"
            />
            <span class="label">Feature on Homepage</span>
          </label>
        </div>
      </section>

      <!-- Section 3: SEO Settings -->
      <section style="display: flex; flex-direction: column; gap: 1.25rem; border-top: 1px solid var(--border-dim); padding-top: 2rem;">
        <h2 class="label" style="opacity: 0.5;">03 / Search Engine Optimization</h2>

        <div class="grid-2">
          <div>
            <label class="field-label" for="seoTitle">SEO Page Title (Optional)</label>
            <input
              id="seoTitle"
              v-model="form.seoTitle"
              type="text"
              maxlength="70"
              class="field"
              placeholder="Defaults to Project Name — Danni Flaire"
              :aria-invalid="Boolean(fields.seoTitle)"
            />
            <p v-if="fields.seoTitle" class="field-error">{{ fields.seoTitle }}</p>
          </div>

          <div>
            <label class="field-label" for="seoDescription">SEO Description (Optional)</label>
            <input
              id="seoDescription"
              v-model="form.seoDescription"
              type="text"
              maxlength="180"
              class="field"
              placeholder="Defaults to short description"
              :aria-invalid="Boolean(fields.seoDescription)"
            />
            <p v-if="fields.seoDescription" class="field-error">{{ fields.seoDescription }}</p>
          </div>
        </div>
      </section>

      <!-- Submit Actions -->
      <div style="display: flex; align-items: center; gap: 1rem; border-top: 1px solid var(--border-dim); padding-top: 2rem;">
        <button type="submit" class="btn" :disabled="pending">
          {{ pending ? "Creating Project..." : "Save Project" }}
        </button>
        <NuxtLink to="/admin/projects" class="btn btn-outline">
          Cancel
        </NuxtLink>
      </div>
    </form>
  </div>
</template>
