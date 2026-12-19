<script setup>
definePageMeta({ layout: "admin" });

const entries = ref([]);
const loading = ref(true);
const saving = ref(false);
const errorMsg = ref("");
const successMsg = ref("");
const editingId = ref(null);
const showForm = ref(false);

const emptyForm = () => ({
  title: "",
  slug: "",
  researchQuestion: "",
  description: "",
  dataset: "",
  methodology: "",
  technologiesText: "",
  findingsText: "",
  notebookUrl: "",
  githubUrl: "",
  publicationDate: "",
  published: true,
});

const form = ref(emptyForm());

const loadEntries = async () => {
  loading.value = true;
  errorMsg.value = "";
  try {
    const res = await $fetch("/api/admin/research");
    entries.value = res?.research || [];
  } catch (err) {
    errorMsg.value = err?.data?.statusMessage || "Failed to load research entries.";
  } finally {
    loading.value = false;
  }
};

onMounted(loadEntries);

const startCreate = () => {
  editingId.value = null;
  form.value = emptyForm();
  showForm.value = true;
  errorMsg.value = "";
  successMsg.value = "";
};

const startEdit = (entry) => {
  editingId.value = entry.id;
  form.value = {
    title: entry.title || "",
    slug: entry.slug || "",
    researchQuestion: entry.researchQuestion || "",
    description: entry.description || "",
    dataset: entry.dataset || "",
    methodology: entry.methodology || "",
    technologiesText: Array.isArray(entry.technologies) ? entry.technologies.join(", ") : "",
    findingsText: Array.isArray(entry.findings) ? entry.findings.join("\n") : "",
    notebookUrl: entry.notebookUrl || "",
    githubUrl: entry.githubUrl || "",
    publicationDate: entry.publicationDate ? String(entry.publicationDate).slice(0, 10) : "",
    published: Boolean(entry.published),
  };
  showForm.value = true;
  errorMsg.value = "";
  successMsg.value = "";
};

const cancelForm = () => {
  showForm.value = false;
  editingId.value = null;
  form.value = emptyForm();
};

const submitForm = async () => {
  saving.value = true;
  errorMsg.value = "";
  successMsg.value = "";

  const payload = {
    title: form.value.title.trim(),
    slug: form.value.slug.trim(),
    researchQuestion: form.value.researchQuestion.trim(),
    description: form.value.description.trim(),
    dataset: form.value.dataset.trim(),
    methodology: form.value.methodology.trim(),
    technologies: form.value.technologiesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    findings: form.value.findingsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean),
    notebookUrl: form.value.notebookUrl.trim(),
    githubUrl: form.value.githubUrl.trim(),
    publicationDate: form.value.publicationDate || null,
    published: form.value.published,
  };

  try {
    if (editingId.value) {
      await $fetch(`/api/admin/research/${editingId.value}`, {
        method: "PATCH",
        body: payload,
      });
      successMsg.value = "Research entry updated.";
    } else {
      await $fetch("/api/admin/research", {
        method: "POST",
        body: payload,
      });
      successMsg.value = "Research entry created.";
    }
    showForm.value = false;
    editingId.value = null;
    await loadEntries();
  } catch (err) {
    errorMsg.value = err?.data?.statusMessage || "Could not save research entry.";
  } finally {
    saving.value = false;
  }
};

const removeEntry = async (entry) => {
  if (!confirm(`Delete "${entry.title}"? This action cannot be undone.`)) return;
  errorMsg.value = "";
  successMsg.value = "";
  try {
    await $fetch(`/api/admin/research/${entry.id}`, { method: "DELETE" });
    successMsg.value = "Research entry deleted.";
    await loadEntries();
  } catch (err) {
    errorMsg.value = err?.data?.statusMessage || "Could not delete research entry.";
  }
};
</script>

<template>
  <div class="admin-research-page">
    <div class="page-head">
      <div>
        <h1 class="page-title">Research</h1>
        <p class="page-subtitle">
          Manage ML experiments, EDA write-ups, notebooks, and research notes.
        </p>
      </div>
      <button v-if="!showForm" type="button" class="btn-primary" @click="startCreate">
        + New Entry
      </button>
    </div>

    <div v-if="errorMsg" class="alert alert-error">{{ errorMsg }}</div>
    <div v-if="successMsg" class="alert alert-success">{{ successMsg }}</div>

    <form v-if="showForm" class="research-form" @submit.prevent="submitForm">
      <div class="form-grid">
        <label class="field">
          <span>Title *</span>
          <input v-model="form.title" type="text" required placeholder="e.g. Retrieval Chunk Size Comparison" />
        </label>

        <label class="field">
          <span>Slug</span>
          <input v-model="form.slug" type="text" placeholder="auto-generated if blank" />
        </label>

        <label class="field field-full">
          <span>Research Question</span>
          <input v-model="form.researchQuestion" type="text" placeholder="What question does this experiment investigate?" />
        </label>

        <label class="field field-full">
          <span>Description</span>
          <textarea v-model="form.description" rows="2" placeholder="Short summary shown on the archive card." />
        </label>

        <label class="field">
          <span>Dataset</span>
          <input v-model="form.dataset" type="text" placeholder="e.g. Custom PDF corpus" />
        </label>

        <label class="field">
          <span>Publication Date</span>
          <input v-model="form.publicationDate" type="date" />
        </label>

        <label class="field field-full">
          <span>Methodology</span>
          <textarea v-model="form.methodology" rows="4" placeholder="Describe experimental setup and evaluation steps." />
        </label>

        <label class="field field-full">
          <span>Technologies (comma-separated)</span>
          <input v-model="form.technologiesText" type="text" placeholder="Python, Pandas, Scikit-learn, Qdrant" />
        </label>

        <label class="field field-full">
          <span>Findings (one per line)</span>
          <textarea v-model="form.findingsText" rows="3" placeholder="Verified observations only." />
        </label>

        <label class="field">
          <span>Notebook URL</span>
          <input v-model="form.notebookUrl" type="url" placeholder="https://..." />
        </label>

        <label class="field">
          <span>GitHub URL</span>
          <input v-model="form.githubUrl" type="url" placeholder="https://github.com/..." />
        </label>

        <label class="checkbox-field field-full">
          <input v-model="form.published" type="checkbox" />
          <span>Published (visible on public /research page)</span>
        </label>
      </div>

      <div class="form-actions">
        <button type="submit" class="btn-primary" :disabled="saving">
          {{ saving ? "Saving..." : editingId ? "Update Entry" : "Create Entry" }}
        </button>
        <button type="button" class="btn-secondary" @click="cancelForm">Cancel</button>
      </div>
    </form>

    <div v-if="loading" class="state-box">Loading research entries...</div>

    <div v-else-if="!entries.length && !showForm" class="state-box">
      No research entries yet. Click <strong>+ New Entry</strong> to add your first experiment.
    </div>

    <div v-else class="table-wrap">
      <table class="data-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Dataset</th>
            <th>Status</th>
            <th>Updated</th>
            <th class="col-actions">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="entry in entries" :key="entry.id">
            <td>
              <div class="row-title">{{ entry.title }}</div>
              <div class="row-slug">/research/{{ entry.slug }}</div>
            </td>
            <td>{{ entry.dataset || "—" }}</td>
            <td>
              <span class="status-pill" :class="entry.published ? 'is-live' : 'is-draft'">
                {{ entry.published ? "Published" : "Draft" }}
              </span>
            </td>
            <td class="mono">{{ entry.publicationDate ? String(entry.publicationDate).slice(0, 10) : "—" }}</td>
            <td class="col-actions">
              <button type="button" class="row-btn" @click="startEdit(entry)">Edit</button>
              <button type="button" class="row-btn row-btn-danger" @click="removeEntry(entry)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.page-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.75rem;
  flex-wrap: wrap;
}

.page-title {
  font-size: 1.75rem;
  font-weight: 600;
  letter-spacing: -0.025em;
}

.page-subtitle {
  margin-top: 0.25rem;
  font-size: 0.9rem;
  color: var(--text-secondary);
}

.alert {
  padding: 0.75rem 1rem;
  border-radius: 4px;
  font-size: 0.85rem;
  margin-bottom: 1.25rem;
  border: 1px solid var(--border-subtle);
}

.alert-error {
  border-color: var(--danger);
  color: var(--danger);
  background: var(--danger-subtle);
}

.alert-success {
  border-color: var(--border-strong);
  color: var(--text-primary);
  background: var(--bg-subtle);
}

.research-form {
  padding: 1.5rem;
  border: 1px solid var(--border-subtle);
  background: var(--bg-secondary);
  margin-bottom: 2rem;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
  font-size: 0.8rem;
  color: var(--text-secondary);
}

.field-full {
  grid-column: 1 / -1;
}

.field input,
.field textarea {
  width: 100%;
  padding: 0.6rem 0.75rem;
  border: 1px solid var(--border-subtle);
  background: var(--bg-primary);
  color: var(--text-primary);
  font-size: 0.875rem;
  font-family: inherit;
}

.field input:focus,
.field textarea:focus {
  outline: none;
  border-color: var(--border-strong);
}

.checkbox-field {
  display: flex;
  align-items: center;
  gap: 0.6rem;
  font-size: 0.85rem;
  color: var(--text-primary);
}

.form-actions {
  display: flex;
  gap: 0.75rem;
  margin-top: 1.25rem;
}

.btn-primary,
.btn-secondary {
  padding: 0.55rem 1rem;
  font-family: var(--font-mono);
  font-size: 0.78rem;
  border: 1px solid var(--border-strong);
  cursor: pointer;
}

.btn-primary {
  background: var(--text-primary);
  color: var(--bg-primary);
}

.btn-secondary {
  background: transparent;
  color: var(--text-primary);
}

.state-box {
  padding: 2.5rem;
  text-align: center;
  border: 1px dashed var(--border-subtle);
  color: var(--text-muted);
  font-size: 0.9rem;
}

.table-wrap {
  overflow-x: auto;
  border: 1px solid var(--border-subtle);
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.875rem;
}

.data-table th,
.data-table td {
  padding: 0.85rem 1rem;
  text-align: left;
  border-bottom: 1px solid var(--border-subtle);
}

.data-table th {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--text-muted);
  background: var(--bg-secondary);
}

.row-title {
  font-weight: 500;
  color: var(--text-primary);
}

.row-slug {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  color: var(--text-muted);
}

.mono {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  color: var(--text-secondary);
}

.status-pill {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  padding: 0.2rem 0.45rem;
  border: 1px solid var(--border-subtle);
}

.status-pill.is-live {
  color: var(--text-primary);
  border-color: var(--border-strong);
}

.status-pill.is-draft {
  color: var(--text-muted);
}

.col-actions {
  white-space: nowrap;
  text-align: right;
}

.row-btn {
  font-family: var(--font-mono);
  font-size: 0.72rem;
  padding: 0.3rem 0.6rem;
  margin-left: 0.4rem;
  border: 1px solid var(--border-subtle);
  background: transparent;
  color: var(--text-secondary);
  cursor: pointer;
}

.row-btn:hover {
  color: var(--text-primary);
  border-color: var(--border-strong);
}

.row-btn-danger:hover {
  color: var(--danger);
  border-color: var(--danger);
}

@media (max-width: 640px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
}
</style>
