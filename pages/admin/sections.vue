<script setup>
import { PhCheck, PhFloppyDisk } from "@phosphor-icons/vue";

definePageMeta({ layout: "admin" });

const { fetchAdminSectionSettings, updateAdminSectionSettings } = useContent();
const loading = ref(true);
const saving = ref(false);
const errorMessage = ref("");
const successMessage = ref("");
const form = ref({
  metricsHeading: "",
  metricsKicker: "",
  marqueeHeading: "",
  marqueeKicker: "",
});

const load = async () => {
  loading.value = true;
  try {
    const { settings } = await fetchAdminSectionSettings();
    form.value = { ...form.value, ...(settings || {}) };
  } catch (error) {
    errorMessage.value =
      error?.data?.statusMessage ||
      error?.message ||
      "Could not load section settings.";
  } finally {
    loading.value = false;
  }
};

const save = async () => {
  saving.value = true;
  errorMessage.value = "";
  successMessage.value = "";
  try {
    const { settings } = await updateAdminSectionSettings(form.value);
    form.value = { ...form.value, ...settings };
    successMessage.value = "Section titles saved.";
  } catch (error) {
    errorMessage.value =
      error?.data?.statusMessage ||
      error?.message ||
      "Could not save section settings.";
  } finally {
    saving.value = false;
  }
};

onMounted(load);
useHead({
  title: "Section Settings — Admin",
  meta: [{ name: "robots", content: "noindex, nofollow" }],
});
</script>

<template>
  <div class="section-settings-page">
    <header class="page-top-bar">
      <div>
        <h1 class="page-title">Section Settings</h1>
        <p class="page-sub">
          Edit public section headings and kickers. Categories and which metrics or marquee items appear are managed in their own sections.
        </p>
      </div>
    </header>

    <div v-if="loading" class="settings-panel">Loading section settings…</div>
    <form v-else class="settings-panel" @submit.prevent="save">
      <div v-if="errorMessage" class="error-alert">{{ errorMessage }}</div>
      <div v-if="successMessage" class="success-alert">
        <PhCheck :size="16" /> {{ successMessage }}
      </div>

      <section class="settings-section">
        <h2>Metrics section</h2>
        <label class="form-group">
          <span class="form-label">Heading</span>
          <input
            v-model="form.metricsHeading"
            class="form-input"
            maxlength="120"
            required
          />
        </label>
        <label class="form-group">
          <span class="form-label">Eyebrow / kicker</span>
          <input
            v-model="form.metricsKicker"
            class="form-input"
            maxlength="80"
          />
        </label>
      </section>

      <section class="settings-section">
        <h2>Built &amp; Shipped marquee</h2>
        <label class="form-group">
          <span class="form-label">Heading</span>
          <input
            v-model="form.marqueeHeading"
            class="form-input"
            maxlength="120"
            required
          />
        </label>
        <label class="form-group">
          <span class="form-label">Eyebrow / kicker</span>
          <input
            v-model="form.marqueeKicker"
            class="form-input"
            maxlength="80"
          />
        </label>
      </section>

      <div class="form-footer">
        <p class="text-muted text-sm">
          Values, categories and visibility are managed from their individual
          admin sections.
        </p>
        <button type="submit" class="btn btn-primary" :disabled="saving">
          <PhFloppyDisk :size="16" />
          {{ saving ? "Saving…" : "Save section titles" }}
        </button>
      </div>
    </form>
  </div>
</template>

<style scoped>
.section-settings-page {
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
.settings-panel {
  display: flex;
  flex-direction: column;
  gap: 2rem;
  max-width: 820px;
  padding: 2rem;
  border-radius: 12px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-subtle);
}
.settings-section {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid var(--border-subtle);
}
.settings-section h2 {
  grid-column: 1 / -1;
  font-family: var(--font-display);
  font-size: 1.35rem;
  font-weight: 400;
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
.form-input {
  width: 100%;
  padding: 0.65rem 0.85rem;
  background: var(--bg-tertiary);
  border: 1px solid var(--border-subtle);
  border-radius: 6px;
  color: var(--text-primary);
}
.form-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}
.success-alert,
.error-alert {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1rem;
  border-radius: 6px;
  font-size: 0.875rem;
}
.success-alert {
  color: var(--success);
  background: var(--success-subtle);
}
.error-alert {
  color: var(--danger);
  background: var(--danger-subtle);
}
@media (max-width: 640px) {
  .settings-panel {
    padding: 1.25rem;
  }
  .settings-section {
    grid-template-columns: 1fr;
  }
  .form-footer {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
