<script setup>
import { PROJECT_STATUSES } from "#shared/status.js";

definePageMeta({ layout: "admin" });

const route = useRoute();
const id = route.params.id;

const { data, error } = await useFetch(`/api/admin/projects/${id}`);

if (error.value || !data.value) {
  throw createError({
    statusCode: error.value?.statusCode || 404,
    statusMessage: error.value?.statusMessage || "Project not found.",
  });
}

const project = data.value.project;

const form = reactive({
  name: project.name || "",
  slug: project.slug || "",
  shortDescription: project.shortDescription || "",
  detailedDescription: project.detailedDescription || "",
  technologies: Array.isArray(project.technologies)
    ? project.technologies.join(", ")
    : "",
  status: project.status || "IN_PROGRESS",
  liveUrl: project.liveUrl || "",
  githubUrl: project.githubUrl || "",
  seoTitle: project.seoTitle || "",
  seoDescription: project.seoDescription || "",
  featured: Boolean(project.featured),
  published: Boolean(project.published),
});

const pending = ref(false);
const errorMsg = ref("");
const successMsg = ref("");
const fields = ref({});

async function save() {
  pending.value = true;
  errorMsg.value = "";
  successMsg.value = "";
  fields.value = {};

  try {
    await $fetch(`/api/admin/projects/${id}`, {
      method: "PATCH",
      body: {
        ...form,
        technologies: form.technologies,
      },
    });
    successMsg.value = "Project updated successfully.";
  } catch (err) {
    const d = err?.data || {};
    errorMsg.value = d.statusMessage || "Failed to update project.";
    fields.value = d.data?.fields || d.fields || {};
  } finally {
    pending.value = false;
  }
}

async function confirmDelete() {
  if (
    !confirm(
      `Are you sure you want to delete "${project.name}"? This action cannot be undone.`,
    )
  ) {
    return;
  }
  pending.value = true;
  try {
    await $fetch(`/api/admin/projects/${id}`, { method: "DELETE" });
    await navigateTo("/admin/projects");
  } catch (err) {
    alert(err?.data?.statusMessage || "Failed to delete project.");
    pending.value = false;
  }
}
</script>

<template>
  <div class="max-w-4xl space-y-8">
    <div
      class="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6"
    >
      <div>
        <nav class="font-mono text-xs uppercase tracking-[0.14em] text-mute">
          <NuxtLink to="/admin/projects" class="hover:text-white"
            >← Projects</NuxtLink
          >
        </nav>
        <h1 class="mt-3 font-serif text-4xl text-white">
          Edit: {{ project.name }}
        </h1>
      </div>

      <div class="flex items-center gap-4 font-mono text-xs">
        <a
          v-if="form.published"
          :href="`/projects/${form.slug}`"
          target="_blank"
          class="link text-mute hover:text-white"
        >
          View live ↗
        </a>
        <button
          type="button"
          class="link text-zinc-400 hover:text-white"
          :disabled="pending"
          @click="confirmDelete"
        >
          Delete project
        </button>
      </div>
    </div>

    <form class="space-y-8" @submit.prevent="save">
      <div
        v-if="successMsg"
        class="border border-line bg-panel p-4 font-mono text-xs text-white"
        role="status"
      >
        {{ successMsg }}
      </div>
      <div
        v-if="errorMsg"
        class="border border-line bg-panel p-4 font-mono text-xs text-zinc-300"
        role="alert"
      >
        {{ errorMsg }}
      </div>

      <!-- BASIC INFO -->
      <div class="space-y-6">
        <div>
          <label
            class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
            for="name"
          >
            Project Name *
          </label>
          <input
            id="name"
            v-model="form.name"
            type="text"
            required
            class="field mt-2"
            :aria-invalid="Boolean(fields.name)"
          />
          <p v-if="fields.name" class="mt-1 font-mono text-xs text-zinc-400">
            {{ fields.name }}
          </p>
        </div>

        <div>
          <label
            class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
            for="slug"
          >
            Slug (URL Path) *
          </label>
          <input
            id="slug"
            v-model="form.slug"
            type="text"
            required
            class="field mt-2 font-mono text-sm"
            :aria-invalid="Boolean(fields.slug)"
          />
          <p v-if="fields.slug" class="mt-1 font-mono text-xs text-zinc-400">
            {{ fields.slug }}
          </p>
          <p class="mt-1 font-mono text-xs text-mute">
            Crawlable URL: /projects/{{ form.slug }}
          </p>
        </div>

        <div>
          <label
            class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
            for="shortDescription"
          >
            Short Description *
          </label>
          <input
            id="shortDescription"
            v-model="form.shortDescription"
            type="text"
            required
            maxlength="280"
            class="field mt-2"
            :aria-invalid="Boolean(fields.shortDescription)"
          />
          <p
            v-if="fields.shortDescription"
            class="mt-1 font-mono text-xs text-zinc-400"
          >
            {{ fields.shortDescription }}
          </p>
        </div>

        <div>
          <label
            class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
            for="detailedDescription"
          >
            Detailed Description (Case Study) *
          </label>
          <textarea
            id="detailedDescription"
            v-model="form.detailedDescription"
            rows="8"
            required
            class="field mt-2"
            :aria-invalid="Boolean(fields.detailedDescription)"
          />
          <p
            v-if="fields.detailedDescription"
            class="mt-1 font-mono text-xs text-zinc-400"
          >
            {{ fields.detailedDescription }}
          </p>
          <p class="mt-1 font-mono text-xs text-mute">
            Separate paragraphs with blank lines.
          </p>
        </div>

        <div>
          <label
            class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
            for="technologies"
          >
            Technologies (comma-separated)
          </label>
          <input
            id="technologies"
            v-model="form.technologies"
            type="text"
            placeholder="Python, PyTorch, FastAPI, PostgreSQL"
            class="field mt-2"
            :aria-invalid="Boolean(fields.technologies)"
          />
          <p
            v-if="fields.technologies"
            class="mt-1 font-mono text-xs text-zinc-400"
          >
            {{ fields.technologies }}
          </p>
        </div>

        <div>
          <label
            class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
            for="status"
          >
            Project Status *
          </label>
          <select id="status" v-model="form.status" class="select mt-2">
            <option
              v-for="s in PROJECT_STATUSES"
              :key="s.value"
              :value="s.value"
            >
              {{ s.label }}
            </option>
          </select>
        </div>
      </div>

      <!-- LINKS -->
      <div class="border-t border-line pt-8 space-y-6">
        <h2 class="font-mono text-xs uppercase tracking-[0.16em] text-mute">
          External Links
        </h2>

        <div>
          <label
            class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
            for="liveUrl"
          >
            Live Project URL
          </label>
          <input
            id="liveUrl"
            v-model="form.liveUrl"
            type="url"
            placeholder="https://..."
            class="field mt-2"
            :aria-invalid="Boolean(fields.liveUrl)"
          />
          <p v-if="fields.liveUrl" class="mt-1 font-mono text-xs text-zinc-400">
            {{ fields.liveUrl }}
          </p>
        </div>

        <div>
          <label
            class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
            for="githubUrl"
          >
            GitHub Repository URL
          </label>
          <input
            id="githubUrl"
            v-model="form.githubUrl"
            type="url"
            placeholder="https://github.com/..."
            class="field mt-2"
            :aria-invalid="Boolean(fields.githubUrl)"
          />
          <p
            v-if="fields.githubUrl"
            class="mt-1 font-mono text-xs text-zinc-400"
          >
            {{ fields.githubUrl }}
          </p>
        </div>
      </div>

      <!-- SEO METADATA -->
      <div class="border-t border-line pt-8 space-y-6">
        <h2 class="font-mono text-xs uppercase tracking-[0.16em] text-mute">
          Search Engine Optimization (SEO)
        </h2>

        <div>
          <label
            class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
            for="seoTitle"
          >
            SEO Title
          </label>
          <input
            id="seoTitle"
            v-model="form.seoTitle"
            type="text"
            maxlength="70"
            placeholder="Defaults to project name if left blank"
            class="field mt-2"
          />
        </div>

        <div>
          <label
            class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
            for="seoDescription"
          >
            SEO Meta Description
          </label>
          <input
            id="seoDescription"
            v-model="form.seoDescription"
            type="text"
            maxlength="180"
            placeholder="Defaults to short description if left blank"
            class="field mt-2"
          />
        </div>
      </div>

      <!-- VISIBILITY & FLAGS -->
      <div class="border-t border-line pt-8 space-y-4">
        <h2 class="font-mono text-xs uppercase tracking-[0.16em] text-mute">
          Flags
        </h2>
        <div class="flex items-center gap-3">
          <input
            id="published"
            v-model="form.published"
            type="checkbox"
            class="h-4 w-4 bg-black border-line"
          />
          <label for="published" class="text-sm text-white"
            >Publish on site & dynamic sitemap</label
          >
        </div>
        <div class="flex items-center gap-3">
          <input
            id="featured"
            v-model="form.featured"
            type="checkbox"
            class="h-4 w-4 bg-black border-line"
          />
          <label for="featured" class="text-sm text-white"
            >Feature in top priority spots</label
          >
        </div>
      </div>

      <div class="border-t border-line pt-8 flex items-center gap-4">
        <button type="submit" class="btn" :disabled="pending">
          {{ pending ? "Saving..." : "Save Changes" }}
        </button>
        <NuxtLink to="/admin/projects" class="btn-quiet btn">Cancel</NuxtLink>
      </div>
    </form>
  </div>
</template>
