<script setup>
definePageMeta({ layout: "default" });

const form = reactive({
  email: "",
  password: "",
});

const pending = ref(false);
const errorMsg = ref("");
const fields = ref({});

async function login() {
  pending.value = true;
  errorMsg.value = "";
  fields.value = {};

  try {
    await $fetch("/api/auth/login", {
      method: "POST",
      body: form,
    });
    await navigateTo("/admin");
  } catch (err) {
    const data = err?.data || {};
    errorMsg.value =
      data.statusMessage || data.message || "Email or password incorrect.";
    fields.value = data.data?.fields || data.fields || {};
  } finally {
    pending.value = false;
  }
}
</script>

<template>
  <div style="min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 2rem 1.25rem;">
    <div style="width: 100%; max-width: 26rem; border: 1px solid var(--border-dim); padding: 2.5rem 2rem;">
      <div style="margin-bottom: 2rem;">
        <p class="label" style="opacity: 0.5;">Workspace Access</p>
        <h1 style="font-size: 1.75rem; font-weight: 500; letter-spacing: -0.02em; margin-top: 0.5rem;">
          Admin Authentication
        </h1>
        <p style="margin-top: 0.5rem; font-size: 0.875rem; opacity: 0.6;">
          Authenticate to manage projects, tooling, and system parameters.
        </p>
      </div>

      <form style="display: flex; flex-direction: column; gap: 1.5rem;" @submit.prevent="login">
        <div
          v-if="errorMsg"
          style="border: 1px solid var(--border); padding: 0.75rem; font-family: var(--font-mono); font-size: 0.75rem;"
          role="alert"
        >
          {{ errorMsg }}
        </div>

        <div>
          <label class="field-label" for="email">Admin Email</label>
          <input
            id="email"
            v-model="form.email"
            type="email"
            autocomplete="email"
            required
            class="field"
            :aria-invalid="Boolean(fields.email)"
          />
          <p v-if="fields.email" class="field-error">{{ fields.email }}</p>
        </div>

        <div>
          <label class="field-label" for="password">Password</label>
          <input
            id="password"
            v-model="form.password"
            type="password"
            autocomplete="current-password"
            required
            class="field"
            :aria-invalid="Boolean(fields.password)"
          />
          <p v-if="fields.password" class="field-error">{{ fields.password }}</p>
        </div>

        <div style="margin-top: 0.5rem;">
          <button type="submit" class="btn" style="width: 100%;" :disabled="pending">
            {{ pending ? "Authenticating..." : "Sign In" }}
          </button>
        </div>
      </form>

      <div style="margin-top: 2rem; padding-top: 1.25rem; border-top: 1px solid var(--border-dim); text-align: center;">
        <NuxtLink to="/" class="link label" style="opacity: 0.6;">
          ← Return to public website
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
