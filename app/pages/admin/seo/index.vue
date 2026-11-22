<script setup>
definePageMeta({ layout: "admin" });

const { data, refresh } = await useFetch("/api/admin/seo");

if (!data.value?.seo) {
  throw createError({
    statusCode: 500,
    statusMessage: "SEO settings not found.",
  });
}

const seo = computed(() => data.value?.seo || {});

const form = reactive({
  homeTitle: seo.value.homeTitle || "",
  homeDescription: seo.value.homeDescription || "",
  ogTitle: seo.value.ogTitle || "",
  ogDescription: seo.value.ogDescription || "",
  canonicalUrl: seo.value.canonicalUrl || "",
  indexable: Boolean(seo.value.indexable),
  googleVerification: seo.value.googleVerification || "",
  bingVerification: seo.value.bingVerification || "",
});

const pending = ref(false);
const successMsg = ref("");
const errorMsg = ref("");
const fields = ref({});

async function saveSeo() {
  pending.value = true;
  successMsg.value = "";
  errorMsg.value = "";
  fields.value = {};

  try {
    await $fetch("/api/admin/seo", {
      method: "PATCH",
      body: form,
    });
    successMsg.value =
      "SEO parameters updated. Dynamic sitemap, robots.txt, and structured data synchronized.";
    await refresh();
  } catch (err) {
    const d = err?.data || {};
    errorMsg.value = d.statusMessage || "Failed to update SEO settings.";
    fields.value = d.data?.fields || d.fields || {};
  } finally {
    pending.value = false;
  }
}
</script>

<template>
  <div style="max-width: 52rem; display: flex; flex-direction: column; gap: 3rem;">
    <!-- Header -->
    <header style="border-bottom: 1px solid var(--border-dim); padding-bottom: 1.5rem;">
      <p class="label" style="opacity: 0.5;">Search Engine Optimization</p>
      <h1 style="font-size: 2.25rem; font-weight: 500; letter-spacing: -0.02em; margin-top: 0.35rem;">
        Technical SEO Settings
      </h1>
      <p style="margin-top: 0.5rem; font-size: 0.875rem; opacity: 0.6;">
        Configure search indexing, canonical domains, Open Graph metadata, and webmaster verification tokens.
      </p>
    </header>

    <!-- Feedback Alerts -->
    <div
      v-if="successMsg"
      style="border: 1px solid var(--border); padding: 0.75rem; font-family: var(--font-mono); font-size: 0.75rem;"
      role="status"
    >
      {{ successMsg }}
    </div>

    <div
      v-if="errorMsg"
      style="border: 1px solid var(--border); padding: 0.75rem; font-family: var(--font-mono); font-size: 0.75rem;"
      role="alert"
    >
      {{ errorMsg }}
    </div>

    <!-- SEO Form -->
    <form style="display: flex; flex-direction: column; gap: 2rem;" @submit.prevent="saveSeo">
      <!-- Section 1: Canonical & Indexing -->
      <section style="display: flex; flex-direction: column; gap: 1.25rem;">
        <h2 class="label" style="opacity: 0.5;">01 / Domain &amp; Crawling Protocol</h2>

        <div>
          <label class="field-label" for="canonicalUrl">Canonical Production Origin (No trailing slash)</label>
          <input
            id="canonicalUrl"
            v-model="form.canonicalUrl"
            type="url"
            required
            class="field"
            placeholder="https://danni-flaire.vercel.app"
            :aria-invalid="Boolean(fields.canonicalUrl)"
          />
          <p v-if="fields.canonicalUrl" class="field-error">{{ fields.canonicalUrl }}</p>
        </div>

        <div style="margin-top: 0.5rem;">
          <label class="checkbox-row">
            <input
              type="checkbox"
              v-model="form.indexable"
            />
            <span class="label">Permit Search Engine Indexing (robots.txt Allow: /)</span>
          </label>
          <p style="font-size: 0.75rem; opacity: 0.5; margin-top: 0.25rem; margin-left: 1.75rem;">
            When disabled, robots.txt emits Disallow: / and meta robots sends noindex, nofollow.
          </p>
        </div>
      </section>

      <!-- Section 2: Homepage Metadata -->
      <section style="display: flex; flex-direction: column; gap: 1.25rem; border-top: 1px solid var(--border-dim); padding-top: 2rem;">
        <h2 class="label" style="opacity: 0.5;">02 / Primary Homepage Metadata</h2>

        <div>
          <label class="field-label" for="homeTitle">Homepage Title Tag</label>
          <input
            id="homeTitle"
            v-model="form.homeTitle"
            type="text"
            required
            maxlength="70"
            class="field"
            :aria-invalid="Boolean(fields.homeTitle)"
          />
          <p v-if="fields.homeTitle" class="field-error">{{ fields.homeTitle }}</p>
        </div>

        <div>
          <label class="field-label" for="homeDescription">Homepage Meta Description</label>
          <textarea
            id="homeDescription"
            v-model="form.homeDescription"
            rows="3"
            required
            maxlength="180"
            class="field field-textarea"
            :aria-invalid="Boolean(fields.homeDescription)"
          ></textarea>
          <p v-if="fields.homeDescription" class="field-error">{{ fields.homeDescription }}</p>
        </div>
      </section>

      <!-- Section 3: Open Graph & Social Cards -->
      <section style="display: flex; flex-direction: column; gap: 1.25rem; border-top: 1px solid var(--border-dim); padding-top: 2rem;">
        <h2 class="label" style="opacity: 0.5;">03 / Open Graph &amp; Social Distribution</h2>

        <div>
          <label class="field-label" for="ogTitle">Default og:title / Twitter Title</label>
          <input
            id="ogTitle"
            v-model="form.ogTitle"
            type="text"
            required
            maxlength="70"
            class="field"
            :aria-invalid="Boolean(fields.ogTitle)"
          />
          <p v-if="fields.ogTitle" class="field-error">{{ fields.ogTitle }}</p>
        </div>

        <div>
          <label class="field-label" for="ogDescription">Default og:description / Twitter Description</label>
          <textarea
            id="ogDescription"
            v-model="form.ogDescription"
            rows="3"
            required
            maxlength="200"
            class="field field-textarea"
            :aria-invalid="Boolean(fields.ogDescription)"
          ></textarea>
          <p v-if="fields.ogDescription" class="field-error">{{ fields.ogDescription }}</p>
        </div>
      </section>

      <!-- Section 4: Webmaster Verification Tokens -->
      <section style="display: flex; flex-direction: column; gap: 1.25rem; border-top: 1px solid var(--border-dim); padding-top: 2rem;">
        <h2 class="label" style="opacity: 0.5;">04 / Search Console Verification</h2>

        <div class="grid-2">
          <div>
            <label class="field-label" for="googleVerification">Google Site Verification Token</label>
            <input
              id="googleVerification"
              v-model="form.googleVerification"
              type="text"
              class="field"
              placeholder="e.g. a6ec85b552cbf948"
              :aria-invalid="Boolean(fields.googleVerification)"
            />
            <p v-if="fields.googleVerification" class="field-error">{{ fields.googleVerification }}</p>
          </div>

          <div>
            <label class="field-label" for="bingVerification">Bing Webmaster Verification Token</label>
            <input
              id="bingVerification"
              v-model="form.bingVerification"
              type="text"
              class="field"
              placeholder="e.g. 1234567890ABCDEF"
              :aria-invalid="Boolean(fields.bingVerification)"
            />
            <p v-if="fields.bingVerification" class="field-error">{{ fields.bingVerification }}</p>
          </div>
        </div>
      </section>

      <!-- Submit Action -->
      <div style="border-top: 1px solid var(--border-dim); padding-top: 1.5rem;">
        <button type="submit" class="btn" :disabled="pending">
          {{ pending ? "Synchronizing..." : "Save SEO Settings" }}
        </button>
      </div>
    </form>
  </div>
</template>
