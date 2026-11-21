<script setup>
import { formatDate } from "#shared/format.js";
import { statusLabel } from "#shared/status.js";

definePageMeta({ layout: "admin" });

const { data, refresh } = await useFetch("/api/admin/projects");
const projects = computed(() => data.value?.projects || []);

const deletingId = ref(null);
const pending = ref(false);

async function togglePublish(project) {
  pending.value = true;
  try {
    await $fetch(`/api/admin/projects/${project.id}`, {
      method: "PATCH",
      body: { ...project, published: !project.published },
    });
    await refresh();
  } catch (e) {
    alert(e?.data?.statusMessage || "Failed to update project status.");
  } finally {
    pending.value = false;
  }
}

async function toggleFeatured(project) {
  pending.value = true;
  try {
    await $fetch(`/api/admin/projects/${project.id}`, {
      method: "PATCH",
      body: { ...project, featured: !project.featured },
    });
    await refresh();
  } catch (e) {
    alert(e?.data?.statusMessage || "Failed to update featured state.");
  } finally {
    pending.value = false;
  }
}

async function confirmDelete(id, name) {
  if (
    !confirm(
      `Are you sure you want to delete project "${name}"? This action is permanent.`,
    )
  ) {
    return;
  }
  deletingId.value = id;
  try {
    await $fetch(`/api/admin/projects/${id}`, { method: "DELETE" });
    await refresh();
  } catch (e) {
    alert(e?.data?.statusMessage || "Failed to delete project.");
  } finally {
    deletingId.value = null;
  }
}
</script>

<template>
  <div class="space-y-8">
    <div
      class="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-8"
    >
      <div>
        <p class="font-mono text-xs uppercase tracking-[0.16em] text-mute">
          Management
        </p>
        <h1
          class="mt-2 font-serif text-4xl tracking-tight text-white md:text-5xl"
        >
          Projects
        </h1>
        <p class="mt-2 text-mute">
          Create, edit, feature, and control public visibility of all case
          studies.
        </p>
      </div>
      <NuxtLink to="/admin/projects/new" class="btn"> + New Project </NuxtLink>
    </div>

    <div
      v-if="!projects.length"
      class="border border-line bg-panel p-12 text-center"
    >
      <p class="text-mute">No projects found in database.</p>
      <NuxtLink to="/admin/projects/new" class="btn mt-4 inline-block"
        >Create the first project</NuxtLink
      >
    </div>

    <div v-else class="overflow-x-auto border border-line">
      <table class="w-full text-left font-sans text-sm">
        <thead
          class="border-b border-line bg-panel font-mono text-[0.68rem] uppercase tracking-[0.14em] text-mute"
        >
          <tr>
            <th class="px-5 py-4">Name & Slug</th>
            <th class="px-5 py-4">Status</th>
            <th class="px-5 py-4">Visibility</th>
            <th class="px-5 py-4">Featured</th>
            <th class="px-5 py-4">Updated</th>
            <th class="px-5 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-line">
          <tr v-for="p in projects" :key="p.id" class="hover:bg-[#0a0a0a]">
            <td class="px-5 py-4">
              <NuxtLink
                :to="`/admin/projects/${p.id}`"
                class="font-medium text-white hover:underline"
              >
                {{ p.name }}
              </NuxtLink>
              <p class="font-mono text-xs text-mute">/projects/{{ p.slug }}</p>
            </td>
            <td class="px-5 py-4 font-mono text-xs text-zinc-300">
              {{ statusLabel(p.status) }}
            </td>
            <td class="px-5 py-4">
              <button
                type="button"
                class="font-mono text-xs uppercase tracking-[0.12em]"
                :class="
                  p.published
                    ? 'text-white underline'
                    : 'text-mute hover:text-white'
                "
                :disabled="pending"
                @click="togglePublish(p)"
              >
                {{ p.published ? "Published" : "Draft" }}
              </button>
            </td>
            <td class="px-5 py-4">
              <button
                type="button"
                class="font-mono text-xs uppercase tracking-[0.12em]"
                :class="
                  p.featured
                    ? 'text-white underline'
                    : 'text-mute hover:text-white'
                "
                :disabled="pending"
                @click="toggleFeatured(p)"
              >
                {{ p.featured ? "★ Featured" : "Standard" }}
              </button>
            </td>
            <td class="px-5 py-4 font-mono text-xs text-mute">
              {{ formatDate(p.updatedAt) }}
            </td>
            <td class="px-5 py-4 text-right">
              <div
                class="flex items-center justify-end gap-3 font-mono text-xs"
              >
                <a
                  v-if="p.published"
                  :href="`/projects/${p.slug}`"
                  target="_blank"
                  class="link text-mute hover:text-white"
                >
                  View ↗
                </a>
                <NuxtLink
                  :to="`/admin/projects/${p.id}`"
                  class="link text-white"
                >
                  Edit
                </NuxtLink>
                <button
                  type="button"
                  class="link text-zinc-400 hover:text-white"
                  :disabled="deletingId === p.id"
                  @click="confirmDelete(p.id, p.name)"
                >
                  {{ deletingId === p.id ? "..." : "Delete" }}
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
