<script setup>
import {
  PhPlus,
  PhPencilSimple,
  PhTrash,
  PhEye,
  PhCheck,
  PhX,
} from "@phosphor-icons/vue";

definePageMeta({
  layout: "admin",
});

const {
  fetchAdminProjects,
  createAdminProject,
  updateAdminProject,
  deleteAdminProject,
} = useContent();

const projects = ref([]);
const loading = ref(true);
const modalOpen = ref(false);
const editingProject = ref(null);
const saving = ref(false);
const errorMessage = ref("");

const form = ref({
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

const loadProjects = async () => {
  loading.value = true;
  try {
    const data = await fetchAdminProjects();
    projects.value = data?.projects || [];
  } catch (err) {
    console.error("Failed to load projects:", err);
  } finally {
    loading.value = false;
  }
};

const openCreateModal = () => {
  editingProject.value = null;
  form.value = {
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
  };
  errorMessage.value = "";
  modalOpen.value = true;
};

const openEditModal = (project) => {
  editingProject.value = project;
  form.value = {
    name: project.name,
    slug: project.slug,
    shortDescription: project.shortDescription,
    detailedDescription: project.detailedDescription,
    technologies: (project.technologies || []).join(", "),
    status: project.status,
    liveUrl: project.liveUrl || "",
    githubUrl: project.githubUrl || "",
    seoTitle: project.seoTitle || "",
    seoDescription: project.seoDescription || "",
    featured: Boolean(project.featured),
    published: Boolean(project.published),
  };
  errorMessage.value = "";
  modalOpen.value = true;
};

const closeModal = () => {
  modalOpen.value = false;
  editingProject.value = null;
};

const handleSave = async () => {
  errorMessage.value = "";
  saving.value = true;
  try {
    const payload = {
      ...form.value,
      technologies: form.value.technologies
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
    };

    if (editingProject.value) {
      await updateAdminProject(editingProject.value.id, payload);
    } else {
      await createAdminProject(payload);
    }

    closeModal();
    await loadProjects();
  } catch (err) {
    errorMessage.value =
      err?.data?.statusMessage || err?.message || "Failed to save project.";
  } finally {
    saving.value = false;
  }
};

const handleDelete = async (project) => {
  if (
    !confirm(`Are you sure you want to permanently delete "${project.name}"?`)
  ) {
    return;
  }
  try {
    await deleteAdminProject(project.id);
    await loadProjects();
  } catch (err) {
    alert(
      err?.data?.statusMessage || err?.message || "Failed to delete project.",
    );
  }
};

onMounted(() => {
  loadProjects();
});

useHead({
  title: "Manage Projects — Admin",
  meta: [{ name: "robots", content: "noindex, nofollow" }],
});
</script>

<template>
  <div class="admin-projects-page">
    <div class="page-top-bar">
      <div>
        <h1 class="page-title">Projects Management</h1>
        <p class="page-sub">
          Manage software engineering systems, status, publishing, and SEO tags.
        </p>
      </div>
      <button @click="openCreateModal" class="btn btn-primary">
        <PhPlus :size="16" weight="bold" />
        <span>New Project</span>
      </button>
    </div>

    <div v-if="loading" class="table-loading">
      <span>Loading projects...</span>
    </div>

    <div v-else class="table-container">
      <table class="admin-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Status</th>
            <th>Published</th>
            <th>Featured</th>
            <th>Slug</th>
            <th class="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="proj in projects" :key="proj.id">
            <td class="font-medium">{{ proj.name }}</td>
            <td>
              <span class="status-pill" :class="proj.status.toLowerCase()">
                {{ proj.status }}
              </span>
            </td>
            <td>
              <span v-if="proj.published" class="text-success">Published</span>
              <span v-else class="text-muted">Draft</span>
            </td>
            <td>
              <span v-if="proj.featured" class="badge">Featured</span>
              <span v-else class="text-muted">—</span>
            </td>
            <td class="font-mono text-xs">{{ proj.slug }}</td>
            <td class="text-right actions-cell">
              <NuxtLink
                :to="`/projects/${proj.slug}`"
                target="_blank"
                class="action-btn"
                title="View Public Page"
              >
                <PhEye :size="16" />
              </NuxtLink>
              <button
                @click="openEditModal(proj)"
                class="action-btn"
                title="Edit Project"
              >
                <PhPencilSimple :size="16" />
              </button>
              <button
                @click="handleDelete(proj)"
                class="action-btn text-danger"
                title="Delete Project"
              >
                <PhTrash :size="16" />
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- Create/Edit Modal -->
    <div v-if="modalOpen" class="modal-backdrop">
      <div class="modal-dialog">
        <div class="modal-header">
          <h2 class="modal-title">
            {{ editingProject ? "Edit Project" : "New Project" }}
          </h2>
          <button @click="closeModal" class="modal-close-btn">
            <PhX :size="20" />
          </button>
        </div>

        <form @submit.prevent="handleSave" class="modal-body">
          <div v-if="errorMessage" class="error-alert">{{ errorMessage }}</div>

          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">Project Name *</label>
              <input
                v-model="form.name"
                type="text"
                required
                class="form-input"
                placeholder="e.g. Meeting Action Summarizer"
              />
            </div>

            <div class="form-group">
              <label class="form-label">Slug</label>
              <input
                v-model="form.slug"
                type="text"
                class="form-input"
                placeholder="leave blank to auto-generate"
              />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Short Description *</label>
            <input
              v-model="form.shortDescription"
              type="text"
              required
              class="form-input"
              placeholder="Concise one-line summary"
            />
          </div>

          <div class="form-group">
            <label class="form-label"
              >Detailed Description / Specification *</label
            >
            <textarea
              v-model="form.detailedDescription"
              rows="6"
              required
              class="form-textarea"
              placeholder="Detailed architectural breakdown, inference engine, data contracts..."
            ></textarea>
          </div>

          <div class="form-group">
            <label class="form-label">Technologies (comma-separated)</label>
            <input
              v-model="form.technologies"
              type="text"
              class="form-input"
              placeholder="Python, FastAPI, Vue 3, Groq..."
            />
          </div>

          <div class="form-grid-3">
            <div class="form-group">
              <label class="form-label">Status</label>
              <select v-model="form.status" class="form-select">
                <option value="IN_PROGRESS">In Progress</option>
                <option value="COMPLETED">Completed</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">Live System URL</label>
              <input
                v-model="form.liveUrl"
                type="url"
                class="form-input"
                placeholder="https://..."
              />
            </div>

            <div class="form-group">
              <label class="form-label">GitHub Repository URL</label>
              <input
                v-model="form.githubUrl"
                type="url"
                class="form-input"
                placeholder="https://github.com/..."
              />
            </div>
          </div>

          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">SEO Title Override</label>
              <input
                v-model="form.seoTitle"
                type="text"
                class="form-input"
                placeholder="Custom SEO title..."
              />
            </div>

            <div class="form-group">
              <label class="form-label">SEO Description Override</label>
              <input
                v-model="form.seoDescription"
                type="text"
                class="form-input"
                placeholder="Custom SEO description..."
              />
            </div>
          </div>

          <div class="checkbox-group">
            <label class="checkbox-label">
              <input v-model="form.published" type="checkbox" />
              <span>Published (Publicly Visible & Crawlable)</span>
            </label>

            <label class="checkbox-label">
              <input v-model="form.featured" type="checkbox" />
              <span>Featured (Prioritized on Homepage)</span>
            </label>
          </div>

          <div class="modal-footer">
            <button type="button" @click="closeModal" class="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" :disabled="saving" class="btn btn-primary">
              {{ saving ? "Saving..." : "Save Project" }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.admin-projects-page {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.page-top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.page-title {
  font-family: var(--font-display);
  font-size: 2rem;
  font-weight: 700;
}

.page-sub {
  color: var(--text-secondary);
}

.table-container {
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  overflow-x: auto;
}

.admin-table {
  width: 100%;
  border-collapse: collapse;
  text-align: left;
}

.admin-table th,
.admin-table td {
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--border-subtle);
  font-size: 0.875rem;
}

.admin-table th {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  text-transform: uppercase;
  color: var(--text-muted);
  background-color: var(--bg-tertiary);
}

.actions-cell {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.5rem;
}

.action-btn {
  padding: 0.4rem;
  border-radius: 4px;
  background-color: var(--bg-subtle);
  color: var(--text-secondary);
  border: 1px solid var(--border-subtle);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.action-btn:hover {
  color: var(--text-primary);
  border-color: var(--border-strong);
}

.action-btn.text-danger:hover {
  color: #ef4444;
  border-color: #ef4444;
}

.status-pill {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
}

.status-pill.completed {
  background-color: rgba(16, 185, 129, 0.1);
  color: #10b981;
}

.status-pill.in_progress {
  background-color: rgba(245, 158, 11, 0.1);
  color: #f59e0b;
}

.status-pill.archived {
  background-color: rgba(107, 114, 128, 0.1);
  color: #6b7280;
}

.text-success {
  color: #10b981;
}

.text-muted {
  color: var(--text-muted);
}

.text-right {
  text-align: right;
}

.font-medium {
  font-weight: 500;
}

.font-mono {
  font-family: var(--font-mono);
}

.text-xs {
  font-size: 0.75rem;
}

/* Modal styles */
.modal-backdrop {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.75);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 1.5rem;
}

.modal-dialog {
  width: 100%;
  max-width: 720px;
  max-height: 90vh;
  overflow-y: auto;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-strong);
  border-radius: 14px;
  box-shadow: var(--shadow-lg);
  padding: 2rem;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
}

.modal-title {
  font-size: 1.35rem;
  font-weight: 700;
}

.modal-close-btn {
  color: var(--text-muted);
}

.modal-body {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.form-grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-grid-3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.form-label {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--text-secondary);
}

.form-input,
.form-select,
.form-textarea {
  width: 100%;
  padding: 0.65rem 0.85rem;
  border-radius: 6px;
  background-color: var(--bg-primary);
  border: 1px solid var(--border-subtle);
  color: var(--text-primary);
  font-size: 0.875rem;
}

.form-input:focus,
.form-select:focus,
.form-textarea:focus {
  outline: none;
  border-color: var(--border-focus);
}

.checkbox-group {
  display: flex;
  gap: 2rem;
  padding: 0.5rem 0;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  cursor: pointer;
}

.modal-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 1rem;
}

.error-alert {
  padding: 0.75rem;
  background-color: rgba(239, 68, 68, 0.1);
  border: 1px solid #ef4444;
  color: #ef4444;
  border-radius: 6px;
  font-size: 0.8125rem;
}
</style>
