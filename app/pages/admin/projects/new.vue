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
    const res = await $fetch("/api/admin/projects", {
      method: "POST",
      body: {
        ...form,
        technologies: form.technologies,
      },
    });
    await navigateTo(`/admin/projects`);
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
  <div class="max-w-4xl space-y-8">
    <div class="border-b border-line pb-6">
      <nav class="font-mono text-xs uppercase tracking-[0.14em] text-mute">
        <NuxtLink to="/admin/projects" class="hover:text-white"
          >← Projects</NuxtLink
        >
      </nav>
      <h1 class="mt-3 font-serif text-4xl text-white">New Project</h1>
    </div>

    <form class="space-y-8" @submit.prevent="createProject">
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
            @blur="autoSlug"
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
            Crawlable URL: /projects/{{ form.slug || "slug" }}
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
            >Publish immediately (included in SSR & dynamic sitemap)</label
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
            >Mark as featured project (prioritized in lists)</label
          >
        </div>
      </div>

      <div class="border-t border-line pt-8 flex items-center gap-4">
        <button type="submit" class="btn" :disabled="pending">
          {{ pending ? "Saving..." : "Create Project" }}
        </button>
        <NuxtLink to="/admin/projects" class="btn-quiet btn">Cancel</NuxtLink>
      </div>
    </form>
  </div>
</template>
