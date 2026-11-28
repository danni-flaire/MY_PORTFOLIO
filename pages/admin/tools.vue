<script setup>
import { PhPlus, PhPencilSimple, PhTrash, PhX } from "@phosphor-icons/vue";

definePageMeta({
  layout: "admin",
});

const {
  fetchAdminTools,
  createAdminTool,
  updateAdminTool,
  deleteAdminTool,
  reorderAdminTools,
} = useContent();

const tools = ref([]);
const loading = ref(true);
const modalOpen = ref(false);
const editingTool = ref(null);
const saving = ref(false);
const errorMessage = ref("");

const form = ref({
  name: "",
  description: "",
  category: "AI & Backend",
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
      err?.data?.statusMessage || err?.message || "Failed to save tool.";
  } finally {
    saving.value = false;
  }
};

const handleDelete = async (tool) => {
  if (!confirm(`Delete tool "${tool.name}"?`)) return;
  try {
    await deleteAdminTool(tool.id);
    await loadTools();
  } catch (err) {
    alert(err?.data?.statusMessage || err?.message || "Failed to delete tool.");
  }
};

onMounted(() => {
  loadTools();
});

useHead({
  title: "Manage Tools — Admin",
  meta: [{ name: "robots", content: "noindex, nofollow" }],
});
</script>

<template>
  <div class="admin-tools-page">
    <div class="page-top-bar">
      <div>
        <h1 class="page-title">Tools & Technologies</h1>
        <p class="page-sub">
          Manage developer tools, AI frameworks, categories and documentation
          links.
        </p>
      </div>
      <button @click="openCreateModal" class="btn btn-primary">
        <PhPlus :size="16" weight="bold" />
        <span>Add Tool</span>
      </button>
    </div>

    <div v-if="loading" class="table-loading">
      <span>Loading tools...</span>
    </div>

    <div v-else class="table-container">
      <table class="admin-table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Category</th>
            <th>Description</th>
            <th>Website</th>
            <th class="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="t in tools" :key="t.id">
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
            {{ editingTool ? "Edit Tool" : "New Tool" }}
          </h2>
          <button @click="closeModal" class="modal-close-btn">
            <PhX :size="20" />
          </button>
        </div>

        <form @submit.prevent="handleSave" class="modal-body">
          <div v-if="errorMessage" class="error-alert">{{ errorMessage }}</div>

          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">Tool Name *</label>
              <input
                v-model="form.name"
                type="text"
                required
                class="form-input"
                placeholder="e.g. FastAPI"
              />
            </div>

            <div class="form-group">
              <label class="form-label">Category *</label>
              <input
                v-model="form.category"
                type="text"
                required
                class="form-input"
                placeholder="e.g. AI & Backend"
              />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Description *</label>
            <textarea
              v-model="form.description"
              rows="3"
              required
              class="form-textarea"
              placeholder="How and why this tool is used..."
            ></textarea>
          </div>

          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">Official Website URL *</label>
              <input
                v-model="form.websiteUrl"
                type="url"
                required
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
              {{ saving ? "Saving..." : "Save Tool" }}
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
}

.action-btn:hover {
  color: var(--text-primary);
  border-color: var(--border-strong);
}

.action-btn.text-danger:hover {
  color: #ef4444;
  border-color: #ef4444;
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
  max-width: 600px;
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
  background-color: rgba(239, 68, 68, 0.1);
  border: 1px solid #ef4444;
  color: #ef4444;
  border-radius: 6px;
  font-size: 0.8125rem;
}
</style>
