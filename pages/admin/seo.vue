<script setup>
definePageMeta({
  layout: "admin",
});

const { fetchAdminSeo, updateAdminSeo } = useContent();

const loading = ref(true);
const saving = ref(false);
const successMessage = ref("");
const errorMessage = ref("");

const form = ref({
  homeTitle: "",
  homeDescription: "",
  ogTitle: "",
  ogDescription: "",
  canonicalUrl: "",
  indexable: true,
  googleVerification: "",
  bingVerification: "",
});

const loadSeo = async () => {
  loading.value = true;
  try {
    const data = await fetchAdminSeo();
    if (data?.seo) {
      form.value = {
        homeTitle: data.seo.homeTitle || "",
        homeDescription: data.seo.homeDescription || "",
        ogTitle: data.seo.ogTitle || "",
        ogDescription: data.seo.ogDescription || "",
        canonicalUrl: data.seo.canonicalUrl || "",
        indexable: Boolean(data.seo.indexable),
        googleVerification: data.seo.googleVerification || "",
        bingVerification: data.seo.bingVerification || "",
      };
    }
  } catch (err) {
    console.error("Failed to load SEO settings:", err);
  } finally {
    loading.value = false;
  }
};

const handleSave = async () => {
  errorMessage.value = "";
  successMessage.value = "";
  saving.value = true;
  try {
    await updateAdminSeo(form.value);
    successMessage.value = "SEO settings saved. Sitemap and meta tags updated.";
  } catch (err) {
    errorMessage.value =
      err?.data?.statusMessage ||
      err?.message ||
      "Failed to save SEO settings.";
  } finally {
    saving.value = false;
  }
};

onMounted(() => {
  loadSeo();
});

useHead({
  title: "SEO Settings — Admin",
  meta: [{ name: "robots", content: "noindex, nofollow" }],
});
</script>

<template>
  <div class="admin-seo-page">
    <div class="page-top-bar">
      <div>
        <h1 class="page-title">Technical SEO & Search Presences</h1>
        <p class="page-sub">
          Configure search engine metadata, verification tokens, and Google
          indexing rules.
        </p>
      </div>
    </div>

    <div v-if="loading" class="loading-state">
      <span>Loading SEO settings...</span>
    </div>

    <form v-else @submit.prevent="handleSave" class="seo-form-container">
      <div v-if="successMessage" class="alert-success">
        {{ successMessage }}
      </div>
      <div v-if="errorMessage" class="alert-danger">{{ errorMessage }}</div>

      <div class="form-section">
        <h2 class="section-title">Default Metadata & Canonical Origin</h2>

        <div class="form-group">
          <label class="form-label">Canonical Site URL *</label>
          <input
            v-model="form.canonicalUrl"
            type="url"
            required
            class="form-input"
            placeholder="https://danni-flaire.vercel.app"
          />
        </div>

        <div class="form-group">
          <label class="form-label">Homepage Title *</label>
          <input
            v-model="form.homeTitle"
            type="text"
            required
            class="form-input"
            placeholder="Danni Flaire — Software Engineer & AI Engineer"
          />
        </div>

        <div class="form-group">
          <label class="form-label">Homepage Description *</label>
          <textarea
            v-model="form.homeDescription"
            rows="3"
            required
            class="form-textarea"
            placeholder="Danni Flaire is a software engineer focused on AI engineering..."
          ></textarea>
        </div>

        <div class="form-grid-2">
          <div class="form-group">
            <label class="form-label">Open Graph Title</label>
            <input v-model="form.ogTitle" type="text" class="form-input" />
          </div>

          <div class="form-group">
            <label class="form-label">Open Graph Description</label>
            <input
              v-model="form.ogDescription"
              type="text"
              class="form-input"
            />
          </div>
        </div>
      </div>

      <div class="form-section">
        <h2 class="section-title">Search Engine Verification</h2>
        <div class="form-grid-2">
          <div class="form-group">
            <label class="form-label">Google Search Console Token</label>
            <input
              v-model="form.googleVerification"
              type="text"
              class="form-input"
              placeholder="e.g. a6ec85b552cbf948"
            />
          </div>

          <div class="form-group">
            <label class="form-label">Bing Webmaster Token</label>
            <input
              v-model="form.bingVerification"
              type="text"
              class="form-input"
              placeholder="Bing verification token..."
            />
          </div>
        </div>
      </div>

      <div class="form-section">
        <h2 class="section-title">Indexability Controls</h2>
        <label class="checkbox-label">
          <input v-model="form.indexable" type="checkbox" />
          <span
            >Allow Search Engines to Index Public Pages (sitemap.xml and
            robots.txt active)</span
          >
        </label>
      </div>

      <div class="form-actions">
        <button type="submit" :disabled="saving" class="btn btn-primary">
          {{ saving ? "Saving Changes..." : "Save SEO Configuration" }}
        </button>
      </div>
    </form>
  </div>
</template>

<style scoped>
.admin-seo-page {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.page-title {
  font-family: var(--font-display);
  font-size: 2rem;
  font-weight: 700;
}

.page-sub {
  color: var(--text-secondary);
}

.seo-form-container {
  display: flex;
  flex-direction: column;
  gap: 2.5rem;
  max-width: 900px;
}

.form-section {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding: 2rem;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border-subtle);
  border-radius: 12px;
}

.section-title {
  font-size: 1.15rem;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 0.5rem;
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

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  cursor: pointer;
}

.form-actions {
  display: flex;
  justify-content: flex-start;
}

.alert-success {
  padding: 0.85rem 1rem;
  border-radius: 6px;
  background-color: rgba(16, 185, 129, 0.1);
  border: 1px solid #10b981;
  color: #10b981;
  font-size: 0.875rem;
}

.alert-danger {
  padding: 0.85rem 1rem;
  border-radius: 6px;
  background-color: rgba(239, 68, 68, 0.1);
  border: 1px solid #ef4444;
  color: #ef4444;
  font-size: 0.875rem;
}

@media (max-width: 768px) {
  .form-grid-2 {
    grid-template-columns: 1fr;
  }
}
</style>
