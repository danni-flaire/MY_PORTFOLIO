<script setup>
import {
  PhPlus,
  PhPencilSimple,
  PhTrash,
  PhX,
  PhArrowUp,
  PhArrowDown,
  PhCheckCircle,
  PhXCircle,
} from "@phosphor-icons/vue";

definePageMeta({
  layout: "admin",
});

const {
  fetchAdminMetrics,
  createAdminMetric,
  updateAdminMetric,
  deleteAdminMetric,
  reorderAdminMetrics,
} = useContent();

const metrics = ref([]);
const metricCategories = ref([]);
const categoryFilter = ref("");
const loading = ref(true);
const modalOpen = ref(false);
const editingMetric = ref(null);
const saving = ref(false);
const reordering = ref(false);
const errorMessage = ref("");

const defaultForm = () => ({
  label: "",
  category: "",
  value: 0,
  prefix: "",
  suffix: "",
  description: "",
  displayFormat: "number",
  decimalPlaces: 0,
  animationDuration: 1400,
  isActive: true,
});

const form = ref(defaultForm());

const loadMetrics = async () => {
  loading.value = true;
  try {
    const data = await fetchAdminMetrics();
    metrics.value = data?.metrics || [];
    metricCategories.value = data?.categories || [];
  } catch (err) {
    console.error("Failed to load metrics:", err);
  } finally {
    loading.value = false;
  }
};

const openCreateModal = () => {
  editingMetric.value = null;
  form.value = defaultForm();
  errorMessage.value = "";
  modalOpen.value = true;
};

const openEditModal = (metric) => {
  editingMetric.value = metric;
  form.value = {
    label: metric.label,
    category: metric.category || "",
    value: metric.value,
    prefix: metric.prefix || "",
    suffix: metric.suffix || "",
    description: metric.description || "",
    displayFormat: metric.displayFormat || "number",
    decimalPlaces: metric.decimalPlaces ?? 0,
    animationDuration: metric.animationDuration ?? 1400,
    isActive: Boolean(metric.isActive),
  };
  errorMessage.value = "";
  modalOpen.value = true;
};

const closeModal = () => {
  modalOpen.value = false;
  editingMetric.value = null;
};

const handleSave = async () => {
  errorMessage.value = "";
  saving.value = true;
  try {
    const payload = {
      ...form.value,
      value: Number(form.value.value),
      decimalPlaces: Number(form.value.decimalPlaces),
      animationDuration: Number(form.value.animationDuration),
      isActive: Boolean(form.value.isActive),
    };

    if (editingMetric.value) {
      await updateAdminMetric(editingMetric.value.id, payload);
    } else {
      await createAdminMetric(payload);
    }
    closeModal();
    await loadMetrics();
  } catch (err) {
    errorMessage.value =
      err?.data?.statusMessage || err?.message || "Failed to save metric.";
  } finally {
    saving.value = false;
  }
};

const toggleActive = async (metric) => {
  if (!metric.category) {
    alert("Add a category before activating this metric.");
    return;
  }
  try {
    await updateAdminMetric(metric.id, {
      ...metric,
      isActive: !metric.isActive,
    });
    await loadMetrics();
  } catch (err) {
    alert(
      err?.data?.statusMessage || err?.message || "Failed to toggle status.",
    );
  }
};

const moveOrder = async (index, direction) => {
  if (categoryFilter.value) {
    alert("Clear the category filter before reordering the full metrics list.");
    return;
  }
  const targetIndex = index + direction;
  if (
    targetIndex < 0 ||
    targetIndex >= metrics.value.length ||
    reordering.value
  ) {
    return;
  }
  const reordered = [...metrics.value];
  const [removed] = reordered.splice(index, 1);
  reordered.splice(targetIndex, 0, removed);
  metrics.value = reordered;

  reordering.value = true;
  try {
    await reorderAdminMetrics(reordered.map((item) => item.id));
    await loadMetrics();
  } catch (err) {
    alert(
      err?.data?.statusMessage || err?.message || "Failed to reorder metrics.",
    );
    await loadMetrics();
  } finally {
    reordering.value = false;
  }
};

const handleDelete = async (metric) => {
  if (!confirm(`Permanently delete metric "${metric.label}"?`)) return;
  try {
    await deleteAdminMetric(metric.id);
    await loadMetrics();
  } catch (err) {
    alert(
      err?.data?.statusMessage || err?.message || "Failed to delete metric.",
    );
  }
};

const formatPreviewValue = (metric) => {
  const val = Number(metric.value || 0).toFixed(metric.decimalPlaces || 0);
  return `${metric.prefix || ""}${val}${metric.suffix || ""}`;
};

const filteredMetrics = computed(() => categoryFilter.value
  ? metrics.value.filter((metric) => metric.category === categoryFilter.value)
  : metrics.value
);
onMounted(() => {
  loadMetrics();
});

useHead({
  title: "Manage Metrics — Admin",
  meta: [{ name: "robots", content: "noindex, nofollow" }],
});
</script>

<template>
  <div class="admin-metrics-page">
    <div class="page-top-bar">
      <div>
        <h1 class="page-title">Engineering Metrics</h1>
        <p class="page-sub">
          Manage quantitative performance numbers, count-up duration, prefixes,
          and active state.
        </p>
      </div>
      <div class="page-actions">
        <NuxtLink to="/admin/sections" class="btn btn-secondary">Section headings</NuxtLink>
        <button @click="openCreateModal" class="btn btn-primary">
          <PhPlus :size="16" weight="bold" />
          <span>Add Metric</span>
        </button>
      </div>
    </div>

    <div class="admin-preview-controls">
      <p>Set the values and categories you want to display. Only metrics you create and activate are published.</p>
      <div class="preview-control-actions">
        <label v-if="metricCategories.length" class="category-filter-label">
          <span>Category</span>
          <select v-model="categoryFilter" class="form-input form-select">
            <option value="">All categories</option>
            <option v-for="category in metricCategories" :key="category" :value="category">{{ category }}</option>
          </select>
        </label>
      </div>
    </div>

    <div v-if="loading" class="table-loading">
      <span>Loading metrics...</span>
    </div>

    <div v-else-if="metrics.length === 0" class="empty-state">
      <h3>No metrics configured yet</h3>
      <p>Add the statistics you want to show on your portfolio.</p>
      <button @click="openCreateModal" class="btn btn-secondary">
        <PhPlus :size="14" />
        <span>Create your first metric</span>
      </button>
    </div>

    <div v-else class="table-container">
      <table class="admin-table">
        <thead>
          <tr>
            <th style="width: 80px">Order</th>
            <th>Display Preview</th>
            <th>Label</th>
            <th>Value</th>
            <th>Prefix / Suffix</th>
            <th>Decimals</th>
            <th>Duration</th>
            <th>Status</th>
            <th class="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(m, idx) in filteredMetrics"
            :key="m.id"
            :class="{ 'row-inactive': !m.isActive }"
          >
            <td class="order-cell font-mono text-xs">
              <button
                class="order-btn"
                :disabled="idx === 0 || reordering"
                @click="moveOrder(idx, -1)"
                title="Move up"
              >
                <PhArrowUp :size="12" />
              </button>
              <span>{{ idx + 1 }}</span>
              <button
                class="order-btn"
                :disabled="idx === metrics.length - 1 || reordering"
                @click="moveOrder(idx, 1)"
                title="Move down"
              >
                <PhArrowDown :size="12" />
              </button>
            </td>
            <td>
              <span class="preview-badge font-mono">{{
                formatPreviewValue(m)
              }}</span>
            </td>
            <td>
              <span v-if="m.category" class="category-tag">{{ m.category }}</span>
              <div class="metric-title font-medium">{{ m.label }}</div>
              <div v-if="m.description" class="metric-desc text-muted text-xs">
                {{ m.description }}
              </div>
            </td>
            <td class="font-mono text-sm">{{ m.value }}</td>
            <td class="font-mono text-xs text-muted">
              {{ m.prefix || "—" }} / {{ m.suffix || "—" }}
            </td>
            <td class="font-mono text-xs">{{ m.decimalPlaces ?? 0 }}</td>
            <td class="font-mono text-xs">
              {{ m.animationDuration ?? 1400 }}ms
            </td>
            <td>
              <button
                class="badge status-toggle-btn"
                :class="m.isActive ? 'badge-active' : 'badge-inactive'"
                @click="toggleActive(m)"
                title="Click to toggle active status"
              >
                <PhCheckCircle v-if="m.isActive" :size="13" weight="bold" />
                <PhXCircle v-else :size="13" weight="bold" />
                <span>{{ m.isActive ? "Active" : "Disabled" }}</span>
              </button>
            </td>
            <td class="text-right actions-cell">
              <button @click="openEditModal(m)" class="action-btn" title="Edit">
                <PhPencilSimple :size="16" />
              </button>
              <button
                @click="handleDelete(m)"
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
            {{ editingMetric ? "Edit Metric" : "New Metric" }}
          </h2>
          <button
            @click="closeModal"
            class="modal-close-btn"
            aria-label="Close modal"
          >
            <PhX :size="20" />
          </button>
        </div>

        <form @submit.prevent="handleSave" class="modal-body">
          <div v-if="errorMessage" class="error-alert">{{ errorMessage }}</div>

          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">Metric Label *</label>
              <input
                v-model="form.label"
                type="text"
                required
                class="form-input"
                placeholder="Enter your own metric label"
              />
            </div>

            <div class="form-group">
              <label class="form-label">Metric Category *</label>
              <input
                v-model="form.category"
                list="metric-category-options"
                type="text"
                required
                class="form-input"
                placeholder="Choose or create a category"
              />
              <datalist id="metric-category-options">
                <option v-for="category in metricCategories" :key="category" :value="category" />
              </datalist>
            </div>

            <div class="form-group">
              <label class="form-label">Numerical Value *</label>
              <input
                v-model.number="form.value"
                type="number"
                step="any"
                required
                class="form-input"
                placeholder="Enter your verified value"
              />
            </div>
          </div>

          <div class="form-grid-3">
            <div class="form-group">
              <label class="form-label">Prefix (Optional)</label>
              <input
                v-model="form.prefix"
                type="text"
                class="form-input"
                placeholder="$, <, ~"
              />
            </div>

            <div class="form-group">
              <label class="form-label">Suffix (Optional)</label>
              <input
                v-model="form.suffix"
                type="text"
                class="form-input"
                placeholder="+, %, ms"
              />
            </div>

            <div class="form-group">
              <label class="form-label">Decimal Places</label>
              <input
                v-model.number="form.decimalPlaces"
                type="number"
                min="0"
                max="6"
                class="form-input"
              />
            </div>
          </div>

          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">Count-Up Duration (ms)</label>
              <input
                v-model.number="form.animationDuration"
                type="number"
                min="0"
                max="10000"
                step="100"
                class="form-input"
                placeholder="1400"
              />
            </div>

            <div class="form-group">
              <label class="form-label">Display Format</label>
              <select
                v-model="form.displayFormat"
                class="form-input form-select"
              >
                <option value="number">Standard Number</option>
                <option value="currency">Currency ($)</option>
                <option value="percentage">Percentage (%)</option>
                <option value="compact">Compact (k/M/B)</option>
              </select>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">Description (Optional)</label>
            <textarea
              v-model="form.description"
              rows="2"
              class="form-textarea"
              placeholder="Optional explanation for this metric"
            ></textarea>
          </div>

          <div class="form-group checkbox-group">
            <label class="checkbox-label">
              <input
                v-model="form.isActive"
                type="checkbox"
                class="form-checkbox"
              />
              <span>Active (render in public metrics section)</span>
            </label>
          </div>

          <div class="preview-box">
            <span class="preview-title">Admin preview — not published:</span>
            <span class="preview-value font-mono">
              {{ form.prefix
              }}{{
                form.value !== null && form.value !== undefined
                  ? form.value
                  : 0
              }}{{ form.suffix }}
            </span>
            <span class="preview-label">{{ form.label || "Your metric label" }}</span>
            <span class="preview-category">{{ form.category || "Choose a category" }}</span>
          </div>

          <div class="modal-footer">
            <button type="button" @click="closeModal" class="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" :disabled="saving" class="btn btn-primary">
              {{ saving ? "Saving..." : "Save Metric" }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.admin-metrics-page {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.page-top-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.page-title {
  font-family: var(--font-display);
  font-size: 2rem;
  font-weight: 400;
}

.page-sub {
  color: var(--text-secondary);
}

.table-loading {
  padding: 3rem;
  text-align: center;
  font-family: var(--font-mono);
  color: var(--text-muted);
}

.empty-state {
  padding: 3.5rem 2rem;
  border: 1px dashed var(--border-subtle);
  border-radius: 12px;
  background-color: var(--bg-secondary);
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.75rem;
}

.empty-state h3 {
  font-size: 1.125rem;
  color: var(--text-primary);
}

.empty-state p {
  color: var(--text-secondary);
  font-size: 0.875rem;
  margin-bottom: 0.5rem;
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

.row-inactive {
  opacity: 0.6;
}

.order-cell {
  display: flex;
  align-items: center;
  gap: 0.35rem;
}

.order-btn {
  padding: 0.2rem;
  border-radius: 4px;
  border: 1px solid var(--border-subtle);
  background-color: var(--bg-subtle);
  color: var(--text-secondary);
}

.order-btn:disabled {
  opacity: 0.25;
  cursor: not-allowed;
}

.preview-badge {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  background-color: var(--bg-subtle);
  border: 1px solid var(--border-subtle);
  font-size: 0.8125rem;
}

.metric-title {
  color: var(--text-primary);
}

.status-toggle-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  cursor: pointer;
  border: 1px solid transparent;
  transition: all var(--duration-fast) ease;
}

.badge-active {
  background-color: var(--success-subtle);
  color: var(--success);
  border-color: var(--success-border);
}

.badge-inactive {
  background-color: var(--bg-subtle);
  color: var(--text-muted);
  border-color: var(--border-subtle);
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
  grid-template-columns: 1fr 1fr 1fr;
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
  background-color: var(--bg-tertiary);
  border: 1px solid var(--border-subtle);
  border-radius: 6px;
  color: var(--text-primary);
  font-size: 0.875rem;
}

.form-select {
  cursor: pointer;
}

.form-input:focus,
.form-textarea:focus {
  outline: none;
  border-color: var(--border-focus);
}

.checkbox-group {
  margin-top: 0.25rem;
}

.checkbox-label {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  cursor: pointer;
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.preview-box {
  padding: 1rem;
  border-radius: 8px;
  background-color: var(--bg-primary);
  border: 1px solid var(--border-subtle);
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
}

.preview-title {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--text-muted);
}

.preview-value {
  font-size: 1.25rem;
  font-weight: 700;
  color: var(--text-primary);
}

.preview-label {
  font-size: 0.875rem;
  color: var(--text-secondary);
}

.modal-footer {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 1rem;
  margin-top: 0.5rem;
}

.error-alert {
  padding: 0.75rem 1rem;
  border-radius: 6px;
  background-color: var(--danger-subtle);
  border: 1px solid var(--danger-border);
  color: var(--danger);
  font-size: 0.875rem;
}

@media (max-width: 640px) {
  .form-grid-2,
  .form-grid-3 {
    grid-template-columns: 1fr;
  }
}
</style>
