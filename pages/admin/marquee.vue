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
  PhArrowSquareOut,
} from "@phosphor-icons/vue";

definePageMeta({
  layout: "admin",
});

const {
  fetchAdminMarquee,
  createAdminMarqueeItem,
  updateAdminMarqueeItem,
  deleteAdminMarqueeItem,
  reorderAdminMarquee,
} = useContent();

const items = ref([]);
const marqueeCategories = ref([]);
const categoryFilter = ref("");
const loading = ref(true);
const modalOpen = ref(false);
const editingItem = ref(null);
const saving = ref(false);
const reordering = ref(false);
const errorMessage = ref("");

const defaultForm = () => ({
  name: "",
  category: "",
  logoType: "text",
  logoUrl: "",
  svgContent: "",
  destinationUrl: "",
  altText: "",
  isActive: true,
});

const form = ref(defaultForm());

const loadMarquee = async () => {
  loading.value = true;
  try {
    const data = await fetchAdminMarquee();
    items.value = data?.marqueeItems || [];
    marqueeCategories.value = data?.categories || [];
  } catch (err) {
    console.error("Failed to load marquee items:", err);
  } finally {
    loading.value = false;
  }
};

const openCreateModal = () => {
  editingItem.value = null;
  form.value = defaultForm();
  errorMessage.value = "";
  modalOpen.value = true;
};

const openEditModal = (item) => {
  editingItem.value = item;
  form.value = {
    name: item.name,
    category: item.category || "",
    logoType: item.logoType || "text",
    logoUrl: item.logoUrl || "",
    svgContent: item.svgContent || "",
    destinationUrl: item.destinationUrl || "",
    altText: item.altText || item.name || "",
    isActive: Boolean(item.isActive),
  };
  errorMessage.value = "";
  modalOpen.value = true;
};

const closeModal = () => {
  modalOpen.value = false;
  editingItem.value = null;
};

const handleSave = async () => {
  errorMessage.value = "";
  saving.value = true;
  try {
    if (!form.value.category.trim()) {
      errorMessage.value = "Choose a category before saving the marquee item.";
      saving.value = false;
      return;
    }
    const payload = {
      ...form.value,
      category: form.value.category.trim(),
      altText: form.value.altText || form.value.name,
      isActive: Boolean(form.value.isActive),
    };

    if (editingItem.value) {
      await updateAdminMarqueeItem(editingItem.value.id, payload);
    } else {
      await createAdminMarqueeItem(payload);
    }
    closeModal();
    await loadMarquee();
  } catch (err) {
    errorMessage.value =
      err?.data?.statusMessage ||
      err?.message ||
      "Failed to save marquee item.";
  } finally {
    saving.value = false;
  }
};

const toggleActive = async (item) => {
  if (!item.category) {
    alert("Add a category before activating this marquee item.");
    return;
  }
  try {
    await updateAdminMarqueeItem(item.id, {
      ...item,
      isActive: !item.isActive,
    });
    await loadMarquee();
  } catch (err) {
    alert(
      err?.data?.statusMessage || err?.message || "Failed to toggle status.",
    );
  }
};

const moveOrder = async (index, direction) => {
  if (categoryFilter.value) {
    alert("Clear the category filter before reordering the full marquee list.");
    return;
  }
  const targetIndex = index + direction;
  if (
    targetIndex < 0 ||
    targetIndex >= items.value.length ||
    reordering.value
  ) {
    return;
  }
  const reordered = [...items.value];
  const [removed] = reordered.splice(index, 1);
  reordered.splice(targetIndex, 0, removed);
  items.value = reordered;

  reordering.value = true;
  try {
    await reorderAdminMarquee(reordered.map((i) => i.id));
    await loadMarquee();
  } catch (err) {
    alert(
      err?.data?.statusMessage ||
        err?.message ||
        "Failed to reorder marquee items.",
    );
    await loadMarquee();
  } finally {
    reordering.value = false;
  }
};

const filteredItems = computed(() => categoryFilter.value
  ? items.value.filter((item) => item.category === categoryFilter.value)
  : items.value
);
const handleDelete = async (item) => {
  if (!confirm(`Permanently delete "${item.name}" from marquee?`)) return;
  try {
    await deleteAdminMarqueeItem(item.id);
    await loadMarquee();
  } catch (err) {
    alert(
      err?.data?.statusMessage ||
        err?.message ||
        "Failed to delete marquee item.",
    );
  }
};

onMounted(() => {
  loadMarquee();
});

useHead({
  title: "Manage Built & Shipped Marquee — Admin",
  meta: [{ name: "robots", content: "noindex, nofollow" }],
});
</script>

<template>
  <div class="admin-marquee-page">
    <div class="page-top-bar">
      <div>
        <h1 class="page-title">Built &amp; Shipped Marquee</h1>
        <p class="page-sub">
          Manage logos, wordmarks, SVG markup, external links and display order
          for the continuous marquee.
        </p>
      </div>
      <div class="page-actions">
        <NuxtLink to="/admin/sections" class="btn btn-secondary">Section headings</NuxtLink>
        <button @click="openCreateModal" class="btn btn-primary">
          <PhPlus :size="16" weight="bold" />
          <span>Add Marquee Item</span>
        </button>
      </div>
    </div>

    <div class="admin-preview-controls">
      <p>Choose which projects and technologies appear in the marquee. Only items you create and activate are published.</p>
      <div class="preview-control-actions">
        <label v-if="marqueeCategories.length" class="category-filter-label">
          <span>Category</span>
          <select v-model="categoryFilter" class="form-input form-select">
            <option value="">All categories</option>
            <option v-for="category in marqueeCategories" :key="category" :value="category">{{ category }}</option>
          </select>
        </label>
      </div>
    </div>

    <div v-if="loading" class="table-loading">
      <span>Loading marquee items...</span>
    </div>

    <div v-else-if="items.length === 0" class="empty-state">
      <h3>No marquee items added</h3>
      <p>
        Configure technologies, systems or project marks to render in the
        infinite scroll marquee.
      </p>
      <button @click="openCreateModal" class="btn btn-secondary">
        <PhPlus :size="14" />
        <span>Add your first logo</span>
      </button>
    </div>

    <div v-else class="table-container">
      <table class="admin-table">
        <thead>
          <tr>
            <th style="width: 80px">Order</th>
            <th>Visual Preview</th>
            <th>Name</th>
            <th>Type</th>
            <th>Destination Link</th>
            <th>Status</th>
            <th class="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(item, idx) in filteredItems"
            :key="item.id"
            :class="{ 'row-inactive': !item.isActive }"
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
                :disabled="idx === items.length - 1 || reordering"
                @click="moveOrder(idx, 1)"
                title="Move down"
              >
                <PhArrowDown :size="12" />
              </button>
            </td>
            <td>
              <div class="logo-preview-box">
                <span
                  v-if="item.logoType === 'text'"
                  class="font-mono text-xs text-preview"
                >
                  {{ item.name }}
                </span>
                <span
                  v-else-if="item.logoType === 'svg'"
                  class="svg-preview"
                  v-html="item.svgContent"
                ></span>
                <img
                  v-else-if="item.logoType === 'url' && item.logoUrl"
                  :src="item.logoUrl"
                  :alt="item.altText || item.name"
                  class="img-preview"
                />
                <span v-else class="text-muted text-xs">—</span>
              </div>
            </td>
            <td>
              <span v-if="item.category" class="category-tag">{{ item.category }}</span>
              <div class="font-medium">{{ item.name }}</div>
              <div
                v-if="item.altText && item.altText !== item.name"
                class="text-muted text-xs"
              >
                Alt: {{ item.altText }}
              </div>
            </td>
            <td>
              <span class="badge font-mono text-xs uppercase">{{
                item.logoType
              }}</span>
            </td>
            <td>
              <a
                v-if="item.destinationUrl"
                :href="item.destinationUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="url-link font-mono text-xs"
              >
                <span>{{ item.destinationUrl }}</span>
                <PhArrowSquareOut :size="12" />
              </a>
              <span v-else class="text-muted text-xs">—</span>
            </td>
            <td>
              <button
                class="badge status-toggle-btn"
                :class="item.isActive ? 'badge-active' : 'badge-inactive'"
                @click="toggleActive(item)"
                title="Click to toggle active status"
              >
                <PhCheckCircle v-if="item.isActive" :size="13" weight="bold" />
                <PhXCircle v-else :size="13" weight="bold" />
                <span>{{ item.isActive ? "Active" : "Disabled" }}</span>
              </button>
            </td>
            <td class="text-right actions-cell">
              <button
                @click="openEditModal(item)"
                class="action-btn"
                title="Edit"
              >
                <PhPencilSimple :size="16" />
              </button>
              <button
                @click="handleDelete(item)"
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
            {{ editingItem ? "Edit Marquee Item" : "New Marquee Item" }}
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
              <label class="form-label">Name *</label>
              <input
                v-model="form.name"
                type="text"
 required
                class="form-input"
                placeholder="Enter your project or technology name"
              />
            </div>

            <div class="form-group">
              <label class="form-label">Category *</label>
              <input v-model="form.category" list="marquee-category-options" type="text" required class="form-input" placeholder="Choose or create a category" />
              <datalist id="marquee-category-options">
                <option v-for="category in marqueeCategories" :key="category" :value="category" />
              </datalist>
            </div>
            <div class="form-group">
              <label class="form-label">Logo Representation *</label>
              <select v-model="form.logoType" class="form-input form-select">
                <option value="text">Text Wordmark</option>
                <option value="svg">Sanitized SVG Code</option>
                <option value="url">Logo Image URL</option>
              </select>
            </div>
          </div>

          <div v-if="form.logoType === 'url'" class="form-group">
            <label class="form-label">Logo Image URL (SVG/PNG) *</label>
            <input
              v-model="form.logoUrl"
              type="url"
              required
              class="form-input"
              placeholder="Paste the https:// URL of your own logo"
            />
          </div>

          <div v-if="form.logoType === 'svg'" class="form-group">
            <label class="form-label"
              >SVG Markup (Cleaned and Sanitized) *</label
            >
            <textarea
              v-model="form.svgContent"
              rows="5"
              required
              class="form-textarea font-mono text-xs"
              placeholder='<svg viewBox="0 0 24 24" fill="currentColor"><path d="..."/></svg>'
            ></textarea>
            <span class="field-hint text-xs text-muted">
              Only standard vector SVG elements and safe attributes are
              permitted. Scripts, data URIs and foreignObjects are strictly
              rejected.
            </span>
          </div>

          <div class="form-grid-2">
            <div class="form-group">
              <label class="form-label">Destination URL (Optional)</label>
              <input
                v-model="form.destinationUrl"
                type="text"
                class="form-input"
                placeholder="Paste an external link or enter an internal path"
              />
            </div>

            <div class="form-group">
              <label class="form-label">Accessible Alt Text (Optional)</label>
              <input
                v-model="form.altText"
                type="text"
                class="form-input"
                :placeholder="form.name || 'Accessible description'"
              />
            </div>
          </div>

          <div class="form-group checkbox-group">
            <label class="checkbox-label">
              <input
                v-model="form.isActive"
                type="checkbox"
                class="form-checkbox"
              />
              <span>Active (render inside scrolling marquee)</span>
            </label>
          </div>

          <!-- Preview -->
          <div class="preview-box">
            <span class="preview-title">Admin preview — not published:</span>
            <div class="preview-render">
              <span
                v-if="form.logoType === 'text'"
                class="font-mono text-sm font-semibold"
              >
                {{ form.name || "Wordmark Preview" }}
              </span>
              <div
                v-else-if="form.logoType === 'svg' && form.svgContent"
                class="svg-preview"
                v-html="form.svgContent"
              ></div>
              <img
                v-else-if="form.logoType === 'url' && form.logoUrl"
                :src="form.logoUrl"
                :alt="form.altText || form.name"
                class="img-preview"
              />
              <span v-else class="text-muted text-xs">Awaiting content...</span>
            </div>
          </div>

          <div class="modal-footer">
            <button type="button" @click="closeModal" class="btn btn-secondary">
              Cancel
            </button>
            <button type="submit" :disabled="saving" class="btn btn-primary">
              {{ saving ? "Saving..." : "Save Item" }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.admin-marquee-page {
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

.logo-preview-box {
  min-width: 48px;
  height: 36px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.25rem 0.5rem;
  border-radius: 6px;
  background-color: var(--bg-primary);
  border: 1px solid var(--border-subtle);
}

.text-preview {
  font-weight: 600;
  color: var(--text-primary);
}

.svg-preview :deep(svg) {
  width: 24px;
  height: 24px;
  max-width: 28px;
  max-height: 28px;
  fill: currentColor;
  color: var(--text-primary);
  display: block;
}

.img-preview {
  max-height: 24px;
  max-width: 60px;
  object-fit: contain;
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

.url-link {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  color: var(--text-secondary);
  text-decoration: underline;
  max-width: 240px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.url-link:hover {
  color: var(--text-primary);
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
  align-items: center;
  gap: 1rem;
}

.preview-title {
  font-family: var(--font-mono);
  font-size: 0.75rem;
  color: var(--text-muted);
}

.preview-render {
  display: inline-flex;
  align-items: center;
  color: var(--text-primary);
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
  .form-grid-2 {
    grid-template-columns: 1fr;
  }
}
</style>
