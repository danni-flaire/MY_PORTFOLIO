<script setup>
definePageMeta({ layout: "admin" });

const { data, refresh } = await useFetch("/api/admin/seo");

if (!data.value?.seo) {
  throw createError({
    statusCode: 500,
    statusMessage: "SEO settings not found.",
  });
}

const seo = data.value.seo;

const form = reactive({
  homeTitle: seo.homeTitle || "",
  homeDescription: seo.homeDescription || "",
  ogTitle: seo.ogTitle || "",
  ogDescription: seo.ogDescription || "",
  canonicalUrl: seo.canonicalUrl || "",
  indexable: Boolean(seo.indexable),
  googleVerification: seo.googleVerification || "",
  bingVerification: seo.bingVerification || "",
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
      "SEO settings updated successfully. Changes affect SSR meta tags, robots.txt, and sitemap.";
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
  <div class="max-w-4xl space-y-8">
    <div class="border-b border-line pb-8">
      <p class="font-mono text-xs uppercase tracking-[0.16em] text-mute">
        Settings
      </p>
      <h1
        class="mt-2 font-serif text-4xl tracking-tight text-white md:text-5xl"
      >
        SEO & Search Engine Settings
      </h1>
      <p class="mt-2 text-mute">
        Configure indexing directives, canonical production domain, Open Graph
        defaults, and Search Console tokens.
      </p>
    </div>

    <form class="space-y-8" @submit.prevent="saveSeo">
      <div
        v-if="successMsg"
        class="border border-line bg-panel p-4 font-mono text-xs text-white"
        role="status"
      >
        {{ successMsg }}
      </div>
      <div
        v-if="errorMsg"
        class="border border-line bg-panel p-4 font-mono text-xs text-zinc-300"
        role="alert"
      >
        {{ errorMsg }}
      </div>

      <!-- GENERAL / CANONICAL -->
      <div class="space-y-6">
        <h2 class="font-mono text-xs uppercase tracking-[0.16em] text-mute">
          Indexing & Canonical URL
        </h2>

        <div>
          <label
            class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
            for="canonicalUrl"
          >
            Canonical Production Origin *
          </label>
          <input
            id="canonicalUrl"
            v-model="form.canonicalUrl"
            type="url"
            required
            placeholder="https://danni-flaire.vercel.app"
            class="field mt-2 font-mono text-sm"
            :aria-invalid="Boolean(fields.canonicalUrl)"
          />
          <p
            v-if="fields.canonicalUrl"
            class="mt-1 font-mono text-xs text-zinc-400"
          >
            {{ fields.canonicalUrl }}
          </p>
          <p class="mt-1 font-mono text-xs text-mute">
            No trailing slash. Used for sitemap.xml URLs, JSON-LD schemas, and
            canonical tags.
          </p>
        </div>

        <div class="flex items-center gap-3 border border-line bg-panel p-4">
          <input
            id="indexable"
            v-model="form.indexable"
            type="checkbox"
            class="h-4 w-4 bg-black border-line"
          />
          <div>
            <label for="indexable" class="text-sm font-medium text-white"
              >Allow Search Engines to Index (index, follow)</label
            >
            <p class="font-mono text-xs text-mute">
              When disabled, robots.txt disallows all paths and SSR meta tags
              output noindex, nofollow.
            </p>
          </div>
        </div>
      </div>

      <!-- HOMEPAGE SEO -->
      <div class="border-t border-line pt-8 space-y-6">
        <h2 class="font-mono text-xs uppercase tracking-[0.16em] text-mute">
          Homepage Titles & Meta
        </h2>

        <div>
          <label
            class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
            for="homeTitle"
          >
            Homepage SEO Title *
          </label>
          <input
            id="homeTitle"
            v-model="form.homeTitle"
            type="text"
            required
            maxlength="70"
            class="field mt-2"
            :aria-invalid="Boolean(fields.homeTitle)"
          />
          <p
            v-if="fields.homeTitle"
            class="mt-1 font-mono text-xs text-zinc-400"
          >
            {{ fields.homeTitle }}
          </p>
        </div>

        <div>
          <label
            class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
            for="homeDescription"
          >
            Homepage Meta Description *
          </label>
          <textarea
            id="homeDescription"
            v-model="form.homeDescription"
            rows="3"
            required
            maxlength="180"
            class="field mt-2"
            :aria-invalid="Boolean(fields.homeDescription)"
          />
          <p
            v-if="fields.homeDescription"
            class="mt-1 font-mono text-xs text-zinc-400"
          >
            {{ fields.homeDescription }}
          </p>
        </div>
      </div>

      <!-- OPEN GRAPH -->
      <div class="border-t border-line pt-8 space-y-6">
        <h2 class="font-mono text-xs uppercase tracking-[0.16em] text-mute">
          Default Open Graph & Twitter / X
        </h2>

        <div>
          <label
            class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
            for="ogTitle"
          >
            Default OG Title *
          </label>
          <input
            id="ogTitle"
            v-model="form.ogTitle"
            type="text"
            required
            maxlength="70"
            class="field mt-2"
            :aria-invalid="Boolean(fields.ogTitle)"
          />
          <p v-if="fields.ogTitle" class="mt-1 font-mono text-xs text-zinc-400">
            {{ fields.ogTitle }}
          </p>
        </div>

        <div>
          <label
            class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
            for="ogDescription"
          >
            Default OG Description *
          </label>
          <textarea
            id="ogDescription"
            v-model="form.ogDescription"
            rows="3"
            required
            maxlength="200"
            class="field mt-2"
            :aria-invalid="Boolean(fields.ogDescription)"
          />
          <p
            v-if="fields.ogDescription"
            class="mt-1 font-mono text-xs text-zinc-400"
          >
            {{ fields.ogDescription }}
          </p>
        </div>
      </div>

      <!-- SEARCH CONSOLE VERIFICATION -->
      <div class="border-t border-line pt-8 space-y-6">
        <h2 class="font-mono text-xs uppercase tracking-[0.16em] text-mute">
          Search Console Verification Tokens
        </h2>

        <div class="grid gap-6 sm:grid-cols-2">
          <div>
            <label
              class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
              for="googleVerification"
            >
              Google Site Verification Token
            </label>
            <input
              id="googleVerification"
              v-model="form.googleVerification"
              type="text"
              placeholder="e.g. a6ec85b552cbf948"
              class="field mt-2 font-mono text-sm"
              :aria-invalid="Boolean(fields.googleVerification)"
            />
            <p
              v-if="fields.googleVerification"
              class="mt-1 font-mono text-xs text-zinc-400"
            >
              {{ fields.googleVerification }}
            </p>
            <p class="mt-1 font-mono text-xs text-mute">
              Renders meta name="google-site-verification"
            </p>
          </div>

          <div>
            <label
              class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
              for="bingVerification"
            >
              Bing Webmaster Token
            </label>
            <input
              id="bingVerification"
              v-model="form.bingVerification"
              type="text"
              placeholder="e.g. 12345ABCDE"
              class="field mt-2 font-mono text-sm"
              :aria-invalid="Boolean(fields.bingVerification)"
            />
            <p
              v-if="fields.bingVerification"
              class="mt-1 font-mono text-xs text-zinc-400"
            >
              {{ fields.bingVerification }}
            </p>
            <p class="mt-1 font-mono text-xs text-mute">
              Renders meta name="msvalidate.01"
            </p>
          </div>
        </div>
      </div>

      <div class="border-t border-line pt-8">
        <button type="submit" class="btn" :disabled="pending">
          {{ pending ? "Saving..." : "Save SEO Settings" }}
        </button>
      </div>
    </form>
  </div>
</template>
