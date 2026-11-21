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
  <div
    class="mx-auto flex min-h-screen max-w-md flex-col justify-center px-6 py-12"
  >
    <div class="border border-line bg-panel p-8">
      <div class="mb-8">
        <p
          class="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-mute"
        >
          Workspace / Access
        </p>
        <h1 class="mt-2 font-serif text-3xl tracking-tight text-white">
          Admin Authentication
        </h1>
        <p class="mt-2 text-sm text-mute">
          Enter credentials to manage portfolio content.
        </p>
      </div>

      <form class="space-y-6" @submit.prevent="login">
        <div
          v-if="errorMsg"
          class="border border-line bg-black p-3 font-mono text-xs text-zinc-300"
          role="alert"
        >
          {{ errorMsg }}
        </div>

        <div>
          <label
            class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
            for="email"
          >
            Email address
          </label>
          <input
            id="email"
            v-model="form.email"
            type="email"
            autocomplete="email"
            required
            class="field mt-2"
            :aria-invalid="Boolean(fields.email)"
          />
          <p v-if="fields.email" class="mt-1 font-mono text-xs text-zinc-400">
            {{ fields.email }}
          </p>
        </div>

        <div>
          <label
            class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
            for="password"
          >
            Password
          </label>
          <input
            id="password"
            v-model="form.password"
            type="password"
            autocomplete="current-password"
            required
            class="field mt-2"
            :aria-invalid="Boolean(fields.password)"
          />
          <p
            v-if="fields.password"
            class="mt-1 font-mono text-xs text-zinc-400"
          >
            {{ fields.password }}
          </p>
        </div>

        <div class="pt-2">
          <button type="submit" class="btn w-full" :disabled="pending">
            {{ pending ? "Authenticating..." : "Sign In" }}
          </button>
        </div>
      </form>

      <div class="mt-8 border-t border-line pt-4 text-center">
        <NuxtLink
          class="link font-mono text-xs text-mute hover:text-white"
          to="/"
        >
          ← Return to public website
        </NuxtLink>
      </div>
    </div>
  </div>
</template>
