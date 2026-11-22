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
  <div style="display: flex; flex-direction: column; gap: 2rem;">
    <div style="display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 1rem; border-bottom: 1px solid var(--border-dim); padding-bottom: 1.5rem;">
      <div>
        <p class="label" style="opacity: 0.5;">Catalog Management</p>
        <h1 style="font-size: 2.25rem; font-weight: 500; letter-spacing: -0.02em; margin-top: 0.35rem;">
          Projects
        </h1>
        <p style="margin-top: 0.5rem; font-size: 0.875rem; opacity: 0.6;">
          Create, edit, feature, and control public visibility of all engineering projects.
        </p>
      </div>
      <NuxtLink to="/admin/projects/new" class="btn">
        + New Project
      </NuxtLink>
    </div>

    <div v-if="!projects.length" style="border: 1px solid var(--border-dim); padding: 3rem; text-align: center;">
      <p style="opacity: 0.6;">No projects found in database.</p>
      <NuxtLink to="/admin/projects/new" class="btn" style="margin-top: 1rem;">Create the first project</NuxtLink>
    </div>

    <div v-else style="border: 1px solid var(--border-dim); overflow-x: auto;">
      <table class="admin-table">
        <thead>
          <tr>
            <th>Name &amp; Slug</th>
            <th>Status</th>
            <th>Visibility</th>
            <th>Featured</th>
            <th>Updated</th>
            <th style="text-align: right;">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="p in projects" :key="p.id">
            <td>
              <NuxtLink :to="`/admin/projects/${p.id}`" class="link" style="font-weight: 500;">
                {{ p.name }}
              </NuxtLink>
              <p style="font-family: var(--font-mono); font-size: 0.6875rem; opacity: 0.5; margin-top: 0.2rem;">
                /projects/{{ p.slug }}
              </p>
            </td>
            <td style="font-family: var(--font-mono); font-size: 0.75rem;">
              <span class="status-dot" :class="{ 'status-dot--hollow': p.status !== 'COMPLETED' }" style="margin-right: 0.35rem;"></span>
              {{ statusLabel(p.status) }}
            </td>
            <td>
              <button
                type="button"
                class="badge"
                :style="{ opacity: p.published ? 1 : 0.4 }"
                :disabled="pending"
                @click="togglePublish(p)"
              >
                {{ p.published ? "Published" : "Draft" }}
              </button>
            </td>
            <td>
              <button
                type="button"
                class="badge"
                :style="{ opacity: p.featured ? 1 : 0.4 }"
                :disabled="pending"
                @click="toggleFeatured(p)"
              >
                {{ p.featured ? "Featured" : "Standard" }}
              </button>
            </td>
            <td style="font-family: var(--font-mono); font-size: 0.75rem; opacity: 0.6;">
              {{ formatDate(p.updatedAt) }}
            </td>
            <td style="text-align: right; font-family: var(--font-mono); font-size: 0.75rem;">
              <div style="display: flex; justify-content: flex-end; align-items: center; gap: 0.75rem;">
                <NuxtLink
                  v-if="p.published"
                  :to="`/projects/${p.slug}`"
                  target="_blank"
                  class="link"
                  style="opacity: 0.6;"
                >
                  View ↗
                </NuxtLink>
                <NuxtLink :to="`/admin/projects/${p.id}`" class="link">
                  Edit
                </NuxtLink>
                <button
                  type="button"
                  class="link"
                  style="opacity: 0.6;"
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
