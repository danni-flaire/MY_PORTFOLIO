<script setup>
import {
  PhPlus,
  PhPencilSimple,
  PhTrash,
  PhArrowUp,
  PhArrowDown,
  PhX,
} from "@phosphor-icons/vue";

definePageMeta({ layout: "admin" });

const {
  fetchAdminExperiences,
  createAdminExperience,
  updateAdminExperience,
  deleteAdminExperience,
  reorderAdminExperiences,
} = useContent();
const experiences = ref([]);
const loading = ref(true);
const modalOpen = ref(false);
const editing = ref(null);
const saving = ref(false);
const errorMessage = ref("");
const defaultForm = () => ({
  company: "",
  role: "",
  period: "",
  location: "",
  description: "",
  technologies: "",
  current: false,
  websiteUrl: "",
});
const form = ref(defaultForm());

const load = async () => {
  loading.value = true;
  try {
    const data = await fetchAdminExperiences();
    experiences.value = data?.experiences || [];
  } catch (error) {
    errorMessage.value =
      error?.data?.statusMessage ||
      error?.message ||
      "Could not load experience.";
  } finally {
    loading.value = false;
  }
};

const openCreate = () => {
  editing.value = null;
  form.value = defaultForm();
  errorMessage.value = "";
  modalOpen.value = true;
};

const openEdit = (item) => {
  editing.value = item;
  form.value = {
    ...defaultForm(),
    ...item,
    technologies: (item.technologies || []).join(", "),
  };
  errorMessage.value = "";
  modalOpen.value = true;
};

const save = async () => {
  saving.value = true;
  errorMessage.value = "";
  const payload = {
    ...form.value,
    technologies: form.value.technologies
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
  };
  try {
    if (editing.value) await updateAdminExperience(editing.value.id, payload);
    else await createAdminExperience(payload);
    modalOpen.value = false;
    await load();
  } catch (error) {
    errorMessage.value =
      error?.data?.statusMessage ||
      error?.message ||
      "Could not save experience.";
  } finally {
    saving.value = false;
  }
};

const remove = async (item) => {
  if (!confirm(`Delete experience at ${item.company}?`)) return;
  try {
    await deleteAdminExperience(item.id);
    await load();
  } catch (error) {
    alert(
      error?.data?.statusMessage ||
        error?.message ||
        "Could not delete experience.",
    );
  }
};

const move = async (index, direction) => {
  const target = index + direction;
  if (target < 0 || target >= experiences.value.length) return;
  const reordered = [...experiences.value];
  const [item] = reordered.splice(index, 1);
  reordered.splice(target, 0, item);
  experiences.value = reordered;
  try {
    await reorderAdminExperiences(reordered.map((entry) => entry.id));
    await load();
  } catch (error) {
    alert(
      error?.data?.statusMessage ||
        error?.message ||
        "Could not reorder experience.",
    );
    await load();
  }
};

onMounted(load);
useHead({
  title: "Manage Experience — Admin",
  meta: [{ name: "robots", content: "noindex, nofollow" }],
});
</script>

<template>
  <div class="experience-page">
    <header class="page-top-bar">
      <div>
        <h1 class="page-title">Work Experience</h1>
        <p class="page-sub">
          Edit the roles and career history shown on your portfolio.
        </p>
      </div>
      <button class="btn btn-primary" @click="openCreate">
        <PhPlus :size="16" /> Add Experience
      </button>
    </header>
    <p v-if="errorMessage && !modalOpen" class="error-alert">
      {{ errorMessage }}
    </p>
    <div v-if="loading" class="settings-panel">Loading experience…</div>
    <div v-else-if="!experiences.length" class="empty-state">
      <h3>No experience added</h3>
      <p>Add the positions you want visitors to see.</p>
      <button class="btn btn-secondary" @click="openCreate">
        Add your first role
      </button>
    </div>
    <div v-else class="experience-list">
      <article
        v-for="(item, index) in experiences"
        :key="item.id"
        class="experience-card"
      >
        <div class="order-actions">
          <button
            class="order-btn"
            :disabled="index === 0"
            aria-label="Move up"
            @click="move(index, -1)"
          >
            <PhArrowUp :size="14" /></button
          ><button
            class="order-btn"
            :disabled="index === experiences.length - 1"
            aria-label="Move down"
            @click="move(index, 1)"
          >
            <PhArrowDown :size="14" />
          </button>
        </div>
        <div class="experience-copy">
          <div class="experience-heading">
            <h2>{{ item.role }} <span>·</span> {{ item.company }}</h2>
            <span v-if="item.current" class="current-badge">Current</span>
          </div>
          <p class="experience-meta">
            {{ item.period
            }}<span v-if="item.location"> · {{ item.location }}</span>
          </p>
          <p>{{ item.description }}</p>
          <div v-if="item.technologies?.length" class="technology-list">
            {{ item.technologies.join(" · ") }}
          </div>
        </div>
        <div class="card-actions">
          <button class="action-btn" aria-label="Edit" @click="openEdit(item)">
            <PhPencilSimple :size="16" /></button
          ><button
            class="action-btn danger"
            aria-label="Delete"
            @click="remove(item)"
          >
            <PhTrash :size="16" />
          </button>
        </div>
      </article>
    </div>

    <div
      v-if="modalOpen"
      class="modal-backdrop"
      @click.self="modalOpen = false"
    >
      <div class="modal-dialog">
        <header class="modal-header">
          <h2>{{ editing ? "Edit Experience" : "Add Experience" }}</h2>
          <button
            class="action-btn"
            aria-label="Close"
            @click="modalOpen = false"
          >
            <PhX :size="18" />
          </button>
        </header>
        <form class="modal-body" @submit.prevent="save">
          <p v-if="errorMessage" class="error-alert">{{ errorMessage }}</p>
          <div class="form-grid">
            <label class="form-group"
              ><span>Company *</span
              ><input
                v-model="form.company"
                required
                maxlength="120"
                class="form-input" /></label
            ><label class="form-group"
              ><span>Role *</span
              ><input
                v-model="form.role"
                required
                maxlength="120"
                class="form-input" /></label
            ><label class="form-group"
              ><span>Period *</span
              ><input
                v-model="form.period"
                required
                maxlength="80"
                class="form-input"
                placeholder="2024 — Present" /></label
            ><label class="form-group"
              ><span>Location</span
              ><input
                v-model="form.location"
                maxlength="120"
                class="form-input"
            /></label>
          </div>
          <label class="form-group"
            ><span>Description *</span
            ><textarea
              v-model="form.description"
              required
              maxlength="4000"
              rows="5"
              class="form-input"
            ></textarea>
          </label>
          <label class="form-group"
            ><span>Technologies (comma separated)</span
            ><input v-model="form.technologies" class="form-input"
          /></label>
          <label class="form-group"
            ><span>Company website</span
            ><input v-model="form.websiteUrl" type="url" class="form-input"
          /></label>
          <label class="checkbox-label"
            ><input v-model="form.current" type="checkbox" /> This is my current
            role</label
          >
          <footer class="modal-footer">
            <button
              type="button"
              class="btn btn-secondary"
              @click="modalOpen = false"
            >
              Cancel</button
            ><button type="submit" class="btn btn-primary" :disabled="saving">
              {{ saving ? "Saving…" : "Save experience" }}
            </button>
          </footer>
        </form>
      </div>
    </div>
  </div>
</template>

<style scoped>
.experience-page {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}
.page-top-bar,
.experience-card,
.experience-heading,
.card-actions,
.order-actions,
.modal-header,
.modal-footer {
  display: flex;
  align-items: center;
}
.page-top-bar,
.experience-heading,
.modal-header {
  justify-content: space-between;
  gap: 1rem;
}
.page-title {
  font-family: var(--font-display);
  font-size: 2rem;
  font-weight: 400;
}
.page-sub,
.experience-meta,
.technology-list {
  color: var(--text-secondary);
}
.experience-list {
  display: grid;
  gap: 1rem;
}
.experience-card,
.settings-panel,
.empty-state {
  padding: 1.5rem;
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
  background: var(--bg-secondary);
}
.experience-card {
  display: grid;
  grid-template-columns: auto 1fr auto;
  gap: 1.25rem;
  align-items: start;
}
.order-actions {
  flex-direction: column;
  gap: 0.4rem;
}
.order-btn,
.action-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.45rem;
  border: 1px solid var(--border-subtle);
  border-radius: 5px;
  color: var(--text-secondary);
  background: var(--bg-tertiary);
}
.order-btn:disabled {
  opacity: 0.35;
}
.experience-copy h2 {
  font-size: 1.1rem;
  font-weight: 600;
}
.experience-heading {
  justify-content: flex-start;
}
.experience-heading h2 span {
  color: var(--text-muted);
}
.experience-meta {
  margin: 0.3rem 0 0.75rem;
  font-size: 0.85rem;
}
.technology-list {
  margin-top: 0.75rem;
  font-family: var(--font-mono);
  font-size: 0.75rem;
}
.current-badge {
  padding: 0.2rem 0.5rem;
  border-radius: 99px;
  color: var(--success);
  background: var(--success-subtle);
  font-size: 0.75rem;
}
.card-actions {
  gap: 0.5rem;
}
.danger:hover {
  color: var(--danger);
}
.empty-state {
  text-align: center;
  display: grid;
  justify-items: center;
  gap: 0.7rem;
}
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 1000;
  display: grid;
  place-items: center;
  padding: 1rem;
  background: rgba(0, 0, 0, 0.72);
}
.modal-dialog {
  width: min(100%, 700px);
  max-height: 90vh;
  overflow: auto;
  padding: 1.5rem;
  border: 1px solid var(--border-strong);
  border-radius: 12px;
  background: var(--bg-secondary);
}
.modal-header {
  margin-bottom: 1.25rem;
}
.modal-body {
  display: grid;
  gap: 1rem;
}
.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}
.form-group {
  display: grid;
  gap: 0.4rem;
  color: var(--text-secondary);
  font-size: 0.8rem;
}
.form-input {
  width: 100%;
  padding: 0.65rem 0.8rem;
  border: 1px solid var(--border-subtle);
  border-radius: 6px;
  color: var(--text-primary);
  background: var(--bg-tertiary);
}
.checkbox-label {
  display: flex;
  gap: 0.5rem;
  align-items: center;
  color: var(--text-secondary);
}
.modal-footer {
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 0.5rem;
}
.error-alert {
  padding: 0.75rem 1rem;
  color: var(--danger);
  background: var(--danger-subtle);
  border-radius: 6px;
}
@media (max-width: 640px) {
  .experience-card {
    grid-template-columns: auto 1fr;
  }
  .card-actions {
    grid-column: 2;
  }
  .form-grid {
    grid-template-columns: 1fr;
  }
  .page-top-bar {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
