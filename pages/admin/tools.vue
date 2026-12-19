<script setup>
import { upload } from "@vercel/blob/client";
import { PhPlus, PhPencilSimple, PhTrash, PhX, PhUploadSimple } from "@phosphor-icons/vue";

definePageMeta({
  layout: "admin",
});

const {
  fetchAdminTools,
  createAdminTool,
  updateAdminTool,
  deleteAdminTool,
} = useContent();

const tools = ref([]);
const loading = ref(true);
const modalOpen = ref(false);
const editingTool = ref(null);
const saving = ref(false);
const uploading = ref(false);
const errorMessage = ref("");
const fileInput = ref(null);

const form = ref({
  name: "",
  description: "",
  category: "AI & Backend",
  iconUrl: "",
  websiteUrl: "",
  docsUrl: "",
});

const loadTools = async () => {
  loading.value = true;
  try {
    const data = await fetchAdminTools();
    tools.value = data?.tools || [];
  } catch (err) {
    console.error("Failed to load tools:", err);
  } finally {
    loading.value = false;
  }
};

const openCreateModal = () => {
  editingTool.value = null;
  form.value = {
    name: "",
    description: "",
    category: "AI & Backend",
    iconUrl: "",
    websiteUrl: "",
    docsUrl: "",
  };
  errorMessage.value = "";
  modalOpen.value = true;
};

const openEditModal = (tool) => {
  editingTool.value = tool;
  form.value = {
    name: tool.name,
    description: tool.description,
    category: tool.category,
    iconUrl: tool.iconUrl || "",
    websiteUrl: tool.websiteUrl,
    docsUrl: tool.docsUrl || "",
  };
  errorMessage.value = "";
  modalOpen.value = true;
};

const closeModal = () => {
  modalOpen.value = false;
  editingTool.value = null;
};

const triggerIconUpload = () => {
  fileInput.value?.click();
};

const handleIconFileChange = async (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  errorMessage.value = "";

  const allowed = [
    "image/png",
    "image/jpeg",
    "image/webp",
    "image/avif",
    "image/gif",
    "image/svg+xml",
  ];
  if (!allowed.includes(file.type)) {
    errorMessage.value = "Upload a PNG, JPG, WebP, AVIF, GIF, or SVG icon.";
    event.target.value = "";
    return;
  }

  uploading.value = true;
  try {
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-").toLowerCase();
    const blob = await upload(`tools/${safeName}`, file, {
      access: "public",
      handleUploadUrl: "/api/media/upload",
      clientPayload: JSON.stringify({ target: "tool" }),
    });
    form.value.iconUrl = blob.url;
  } catch (err) {
    errorMessage.value =
      err?.message ||
      "Icon upload failed. You can also paste a direct icon URL above.";
  } finally {
    uploading.value = false;
    event.target.value = "";
  }
};

const handleSave = async () => {
  errorMessage.value = "";
  saving.value = true;
  try {
    if (editingTool.value) {
      await updateAdminTool(editingTool.value.id, form.value);
    } else {
      await createAdminTool(form.value);
    }
    closeModal();
    await loadTools();
  } catch (err) {
    errorMessage.value =
      err?.data?.statusMessage || err?.message || "Failed to save stack entry.";
  } finally {
    saving.value = false;
  }
};

const handleDelete = async (tool) => {
  if (!confirm(`Remove "${tool.name}" from your stack?`)) return;
  try {
    await deleteAdminTool(tool.id);
    await loadTools();
  } catch (err) {
    alert(err?.data?.statusMessage || err?.message || "Failed to delete stack entry.");
  }
};

onMounted(() => {
  loadTools();
});

useHead({
  title: "Manage Stack — Admin",
  meta: [{ name: "robots", content: "noindex, nofollow" }],
});
</script>

<template>
  <div class="admin-tools-page">
    <div class="page-top-bar">
      <div>
        <h1 class="page-title">Stack &amp; Technologies</h1>
        <p class="page-sub">
          Manage stack entries, icons, categories, and documentation links.
        </p>
      </div>
      <button @click="openCreateModal" class="btn btn-primary">
        <PhPlus :size="16" weight="bold" />
        <span>Add to Stack</span>
      </button>
    </div>

    <div v-if="loading" class="table-loading">
      <span>Loading stack...</span>
    </div>

    <div v-else class="table-container">
      <table class="admin-table">
        <thead>
          <tr>
            <th>Icon</th>
            <th>Name</th>
            <th>Category</th>
            <th>Description</th>
            <th>Website</th>
            <th class="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="t in tools" :key="t.id">
            <td>
              <div class="table-icon-box">
                <img
                  v-if="t.iconUrl"
                  :src="t.iconUrl"
                  :alt="`${t.name} icon`"
                  class="table-icon-img"
                />
                <span v-else class="table-icon-empty">—</span>
              </div>
            </td>
            <td class="font-medium">{{ t.name }}</td>
            <td>
              <span class="badge">{{ t.category }}</span>
            </td>
            <td class="text-muted text-sm">{{ t.description }}</td>
            <td class="font-mono text-xs">
              <a :href="t.websiteUrl" target="_blank" class="url-link">{{
                t.websiteUrl
              }}</a>
            </td>
            <td class="text-right actions-cell">
              <button @click="openEditModal(t)" class="action-btn" title="Edit">
                <PhPencilSimple :size="16" />
              </button>
              <button
                @click="handleDelete(t)"
                class="action-btn text-danger"
                title="Delete"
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
            {{ editingTool ? "Edit Stack Entry" : "New Stack Entry" }}
          </h2>
          <button @click="closeModal" class="modal-close-btn">
            <PhX :size="20" />
          </button>
        </div>

        <form @submit.prevent="handleSave" class="modal-body">
          <div v-if="errorMessage" class="error-alert">{{ errorMessage }}</div>

          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">Stack Entry Name</label>
              <input
                v-model="form.name"
                type="text"
                class="form-input"
                placeholder="e.g. FastAPI"
              />
            </div>

            <div class="form-group">
              <label class="form-label">Category</label>
              <input
                v-model="form.category"
                type="text"
                class="form-input"
                placeholder="e.g. AI & Backend"
              />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Icon URL or Upload</label>
            <div class="icon-field-row">
              <div class="icon-preview-box">
                <img
                  v-if="form.iconUrl"
                  :src="form.iconUrl"
                  alt="Icon preview"
                  class="icon-preview-img"
                />
                <span v-else class="icon-preview-empty">?</span>
              </div>

              <input
                v-model="form.iconUrl"
                type="url"
                class="form-input"
                placeholder="https://cdn.simpleicons.org/fastapi/white"
              />

              <button
                type="button"
                class="btn btn-secondary upload-icon-btn"
                :disabled="uploading"
                @click="triggerIconUpload"
              >
                <PhUploadSimple :size="15" />
                <span>{{ uploading ? "Uploading..." : "Upload" }}</span>
              </button>

              <button
                v-if="form.iconUrl"
                type="button"
                class="action-btn"
                title="Clear icon URL"
                @click="form.iconUrl = ''"
              >
                <PhX :size="14" />
              </button>

              <input
                ref="fileInput"
                type="file"
                accept="image/png,image/jpeg,image/webp,image/avif,image/gif,image/svg+xml"
                class="hidden-file-input"
                @change="handleIconFileChange"
              />
            </div>
            <span class="field-hint">
              Paste a direct image/SVG URL or upload a file (stored in Vercel Blob).
            </span>
          </div>

          <div class="form-group">
            <label class="form-label">Description</label>
            <textarea
              v-model="form.description"
              rows="3"
              class="form-textarea"
              placeholder="How and why this belongs in your stack..."
            ></textarea>
          </div>

          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">Official Website URL</label>
              <input
                v-model="form.websiteUrl"
                type="url"
                class="form-input"
                placeholder="https://..."
              />
            </div>

            <div class="form-group">
              <label class="form-label">Docs URL (Optional)</label>
              <input
                v-model="form.docsUrl"
                type="url"
                class="form-input"
                placeholder="https://docs..."
              />
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" @click="closeModal" class="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" :disabled="saving" class="btn btn-primary">
              {{ saving ? "Saving..." : "Save Stack Entry" }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.admin-tools-page {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.page-top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  flex-wrap: wrap;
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

.table-icon-box {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6px;
}

.table-icon-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.table-icon-empty {
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 0.75rem;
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
}

.action-btn:hover {
  color: var(--text-primary);
  border-color: var(--border-strong);
}

.action-btn.text-danger:hover {
  color: var(--danger);
  border-color: var(--danger);
}

.url-link {
  color: var(--text-secondary);
  text-decoration: underline;
}

.url-link:hover {
  color: var(--text-primary);
}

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
  max-width: 620px;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-strong);
  border-radius: 14px;
  box-shadow: var(--shadow-lg);
  padding: 2rem;
  max-height: 92vh;
  overflow-y: auto;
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

.icon-field-row {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}

.icon-preview-box {
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  border-radius: 8px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-primary);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 6px;
}

.icon-preview-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.icon-preview-empty {
  font-family: var(--font-mono);
  font-size: 0.8rem;
  color: var(--text-muted);
}

.upload-icon-btn {
  flex-shrink: 0;
  padding: 0.58rem 0.9rem;
  font-size: 0.8rem;
}

.hidden-file-input {
  display: none;
}

.field-hint {
  font-size: 0.72rem;
  color: var(--text-muted);
}

.form-input,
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
.form-textarea:focus {
  outline: none;
  border-color: var(--border-focus);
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

@media (max-width: 640px) {
  .form-grid-2 {
    grid-template-columns: 1fr;
  }

  .icon-field-row {
    flex-wrap: wrap;
  }
}
</style>
