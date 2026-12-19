<script setup>
import {
  PhPlus,
  PhPencilSimple,
  PhTrash,
  PhEye,
  PhX,
} from "@phosphor-icons/vue";
import { upload } from "@vercel/blob/client";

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
const mediaInput = ref(null);
const uploadingMedia = ref(false);
const uploadProgress = ref(0);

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
  media: [],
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
    media: [],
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
    media: Array.isArray(project.media)
      ? project.media.map((item) => ({ ...item }))
      : [],
    featured: Boolean(project.featured),
    published: Boolean(project.published),
  };
  errorMessage.value = "";
  modalOpen.value = true;
};

const closeModal = () => {
  if (uploadingMedia.value) return;
  modalOpen.value = false;
  editingProject.value = null;
};

const uploadProjectMedia = async (event) => {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file) return;

  if (!editingProject.value) {
    errorMessage.value = "Save the project first, then attach images or video.";
    return;
  }
  if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) {
    errorMessage.value = "Choose a supported image or video file.";
    return;
  }
  if (file.size > 500 * 1024 * 1024) {
    errorMessage.value = "Each upload must be 500 MB or smaller.";
    return;
  }
  if (form.value.media.length >= 12) {
    errorMessage.value = "This project already has 12 media items.";
    return;
  }

  errorMessage.value = "";
  uploadingMedia.value = true;
  uploadProgress.value = 0;
  try {
    const fileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const blob = await upload(
      `projects/${editingProject.value.id}/${crypto.randomUUID()}-${fileName}`,
      file,
      {
        access: "public",
        handleUploadUrl: "/api/media/upload",
        clientPayload: JSON.stringify({ projectId: editingProject.value.id }),
        multipart: file.size > 4 * 1024 * 1024,
        onUploadProgress: ({ percentage }) => {
          uploadProgress.value = Math.round(percentage);
        },
      },
    );

    form.value.media.push({
      kind: blob.contentType.startsWith("video/") ? "video" : "image",
      url: blob.url,
      pathname: blob.pathname,
      contentType: blob.contentType,
      alt: "",
      caption: "",
      pending: true,
    });
  } catch (err) {
    errorMessage.value =
      err?.data?.statusMessage || err?.message || "Upload failed. Check Blob storage and try again.";
  } finally {
    uploadingMedia.value = false;
  }
};

const removeProjectMedia = async (index) => {
  const item = form.value.media[index];
  if (!item || !editingProject.value) return;

  errorMessage.value = "";
  try {
    const result = await $fetch("/api/media/delete", {
      method: "POST",
      body: { projectId: editingProject.value.id, pathname: item.pathname },
    });
    form.value.media.splice(index, 1);
    if (result.cleanupPending) {
      errorMessage.value =
        "Removed from the case study, but the stored file could not be deleted. Remove it from Vercel Blob storage.";
    }
  } catch (err) {
    errorMessage.value =
      err?.data?.statusMessage || err?.message || "Could not remove this media item.";
  }
};

const handleSave = async () => {
  errorMessage.value = "";
  if (form.value.media.some((item) => item.pending && !item.alt?.trim())) {
    errorMessage.value = "Add a description to each new upload before saving.";
    return;
  }
  if (form.value.media.some((item) => !item.alt?.trim())) {
    errorMessage.value = "Add alternative text or a video description for each media item.";
    return;
  }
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
          <button
            @click="closeModal"
            class="modal-close-btn"
            :disabled="uploadingMedia"
          >
            <PhX :size="20" />
          </button>
        </div>

        <form @submit.prevent="handleSave" class="modal-body">
          <div v-if="errorMessage" class="error-alert">{{ errorMessage }}</div>

          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">Project Name</label>
              <input
                v-model="form.name"
                type="text"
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
            <label class="form-label">Short Description</label>
            <input
              v-model="form.shortDescription"
              type="text"
              class="form-input"
              placeholder="Concise one-line summary"
            />
          </div>

          <div class="form-group">
            <label class="form-label">Detailed Description / Specification</label>
            <textarea
              v-model="form.detailedDescription"
              rows="6"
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
              placeholder="Python, FastAPI, PyTorch, Groq, Docker..."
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

          <section class="media-manager" aria-labelledby="media-manager-title">
            <div class="media-manager-heading">
              <div>
                <h3 id="media-manager-title">Project visuals</h3>
                <p>Upload images and motion demos, stored in Vercel Blob.</p>
              </div>
              <input
                ref="mediaInput"
                class="visually-hidden"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,image/gif,video/mp4,video/webm,video/quicktime"
                :disabled="uploadingMedia || form.media.length >= 12 || !editingProject"
                @change="uploadProjectMedia"
              />
              <button
                type="button"
                class="btn btn-secondary media-upload-button"
                :disabled="uploadingMedia || form.media.length >= 12 || !editingProject"
                @click="mediaInput?.click()"
              >
                <PhPlus :size="16" weight="bold" />
                <span>{{ uploadingMedia ? `Uploading ${uploadProgress}%` : "Add media" }}</span>
              </button>
            </div>
            <p v-if="!editingProject" class="media-hint">Save the project before adding files.</p>
            <p class="media-hint">Images and MP4, WebM, or QuickTime videos · up to 500 MB each · 12 files per project. Removing a file takes effect immediately.</p>
            <div v-if="form.media.length" class="media-list">
              <article v-for="(item, index) in form.media" :key="item.pathname" class="media-row">
                <img
                  v-if="item.kind === 'image'"
                  class="media-thumbnail"
                  :src="item.url"
                  :alt="item.alt || 'Project media preview'"
                />
                <video
                  v-else
                  class="media-thumbnail"
                  :src="item.url"
                  muted
                  preload="metadata"
                />
                <div class="media-fields">
                  <label class="form-label">
                    {{ item.kind === "image" ? "Alternative text" : "Video description" }}
                    <input
                      v-model="item.alt"
                      class="form-input"
                      :placeholder="item.kind === 'image' ? 'Describe what the image shows' : 'Describe the demo for screen readers'"
                      maxlength="200"
                    />
                  </label>
                  <label class="form-label">
                    Caption (optional)
                    <input
                      v-model="item.caption"
                      class="form-input"
                      placeholder="Short caption shown below the media"
                      maxlength="200"
                    />
                  </label>
                </div>
                <button
                  type="button"
                  class="action-btn text-danger media-remove-button"
                  :aria-label="`Remove ${item.caption || item.alt || 'media item'}`"
                  @click="removeProjectMedia(index)"
                >
                  <PhX :size="16" />
                </button>
              </article>
            </div>
            <p v-else class="media-empty">No media attached yet.</p>
          </section>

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
  font-weight: 400;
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
  color: var(--danger);
  border-color: var(--danger);
}

.status-pill {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
}

.status-pill.completed {
  background-color: var(--success-subtle);
  color: var(--accent-signal);
}

.status-pill.in_progress {
  background-color: var(--warning-subtle);
  color: var(--text-secondary);
}

.status-pill.archived {
  background-color: rgba(107, 114, 128, 0.1);
  color: var(--text-muted);
}

.text-success {
  color: var(--accent-signal);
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

.media-manager {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  padding: 1.1rem;
  border: 1px solid var(--border-subtle);
  border-radius: 0.75rem;
  background: var(--bg-primary);
}

.media-manager-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.media-manager-heading h3 {
  margin-bottom: 0.25rem;
  font-size: 0.95rem;
  font-weight: 600;
}

.media-manager-heading p,
.media-hint,
.media-empty {
  color: var(--text-secondary);
  font-size: 0.78rem;
  line-height: 1.5;
}

.media-upload-button {
  flex: 0 0 auto;
  padding: 0.6rem 0.85rem;
  font-size: 0.78rem;
}

.media-upload-button:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.media-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.media-row {
  display: grid;
  grid-template-columns: 6rem minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.85rem;
  padding: 0.75rem;
  border: 1px solid var(--border-subtle);
  border-radius: 0.65rem;
}

.media-thumbnail {
  width: 6rem;
  aspect-ratio: 16 / 10;
  object-fit: cover;
  border-radius: 0.4rem;
  background: var(--bg-tertiary);
}

.media-fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.65rem;
}

.media-fields .form-input {
  margin-top: 0.35rem;
}

.media-remove-button {
  min-width: 2rem;
  min-height: 2rem;
}

.visually-hidden {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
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
  background-color: var(--danger-subtle);
  border: 1px solid var(--danger);
  color: var(--danger);
  border-radius: 6px;
  font-size: 0.8125rem;
}

@media (max-width: 768px) {
  .media-manager-heading {
    align-items: flex-start;
    flex-direction: column;
  }

  .media-fields {
    grid-template-columns: 1fr;
  }

  .media-row {
    grid-template-columns: 4.5rem minmax(0, 1fr) auto;
  }

  .media-thumbnail {
    width: 4.5rem;
  }
}
</style>
