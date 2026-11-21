<script setup>
definePageMeta({ layout: "admin" });

const { data, refresh } = await useFetch("/api/admin/profile");

if (!data.value?.profile) {
  throw createError({ statusCode: 500, statusMessage: "Profile not found." });
}

const profile = data.value.profile;

const form = reactive({
  displayName: profile.displayName || "",
  professionalTitle: profile.professionalTitle || "",
  shortBio: profile.shortBio || "",
  about: profile.about || "",
  githubUrl: profile.githubUrl || "",
  linkedinUrl: profile.linkedinUrl || "",
  email: profile.email || "",
  available: Boolean(profile.available),
  availabilityLabel: profile.availabilityLabel || "Available for selected work",
});

const pwForm = reactive({
  currentPassword: "",
  newPassword: "",
});

const pending = ref(false);
const pwPending = ref(false);
const successMsg = ref("");
const errorMsg = ref("");
const pwSuccess = ref("");
const pwError = ref("");
const fields = ref({});
const pwFields = ref({});

async function saveProfile() {
  pending.value = true;
  successMsg.value = "";
  errorMsg.value = "";
  fields.value = {};

  try {
    await $fetch("/api/admin/profile", {
      method: "PATCH",
      body: form,
    });
    successMsg.value =
      "Profile updated successfully. Changes are live on the public site.";
    await refresh();
  } catch (err) {
    const d = err?.data || {};
    errorMsg.value = d.statusMessage || "Failed to update profile.";
    fields.value = d.data?.fields || d.fields || {};
  } finally {
    pending.value = false;
  }
}

async function changePassword() {
  pwPending.value = true;
  pwSuccess.value = "";
  pwError.value = "";
  pwFields.value = {};

  try {
    await $fetch("/api/admin/password", {
      method: "POST",
      body: pwForm,
    });
    pwSuccess.value = "Password updated successfully.";
    pwForm.currentPassword = "";
    pwForm.newPassword = "";
  } catch (err) {
    const d = err?.data || {};
    pwError.value = d.statusMessage || "Failed to update password.";
    pwFields.value = d.data?.fields || d.fields || {};
  } finally {
    pwPending.value = false;
  }
}
</script>

<template>
  <div class="max-w-4xl space-y-12">
    <div class="border-b border-line pb-8">
      <p class="font-mono text-xs uppercase tracking-[0.16em] text-mute">
        Settings
      </p>
      <h1
        class="mt-2 font-serif text-4xl tracking-tight text-white md:text-5xl"
      >
        Profile & Contact
      </h1>
      <p class="mt-2 text-mute">
        Edit biographical content, availability indicator, and dynamic contact
        links (GitHub, LinkedIn, Gmail).
      </p>
    </div>

    <!-- PROFILE FORM -->
    <form class="space-y-8" @submit.prevent="saveProfile">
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

      <div class="space-y-6">
        <h2 class="font-mono text-xs uppercase tracking-[0.16em] text-mute">
          Identity & Title
        </h2>

        <div class="grid gap-6 sm:grid-cols-2">
          <div>
            <label
              class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
              for="displayName"
            >
              Display Name *
            </label>
            <input
              id="displayName"
              v-model="form.displayName"
              type="text"
              required
              class="field mt-2"
              :aria-invalid="Boolean(fields.displayName)"
            />
            <p
              v-if="fields.displayName"
              class="mt-1 font-mono text-xs text-zinc-400"
            >
              {{ fields.displayName }}
            </p>
          </div>

          <div>
            <label
              class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
              for="professionalTitle"
            >
              Professional Title *
            </label>
            <input
              id="professionalTitle"
              v-model="form.professionalTitle"
              type="text"
              required
              class="field mt-2"
              :aria-invalid="Boolean(fields.professionalTitle)"
            />
            <p
              v-if="fields.professionalTitle"
              class="mt-1 font-mono text-xs text-zinc-400"
            >
              {{ fields.professionalTitle }}
            </p>
          </div>
        </div>

        <div>
          <label
            class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
            for="shortBio"
          >
            Hero Summary (Short Bio) *
          </label>
          <textarea
            id="shortBio"
            v-model="form.shortBio"
            rows="3"
            required
            class="field mt-2"
            :aria-invalid="Boolean(fields.shortBio)"
          />
          <p
            v-if="fields.shortBio"
            class="mt-1 font-mono text-xs text-zinc-400"
          >
            {{ fields.shortBio }}
          </p>
        </div>

        <div>
          <label
            class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
            for="about"
          >
            About Section Body *
          </label>
          <textarea
            id="about"
            v-model="form.about"
            rows="6"
            required
            class="field mt-2"
            :aria-invalid="Boolean(fields.about)"
          />
          <p v-if="fields.about" class="mt-1 font-mono text-xs text-zinc-400">
            {{ fields.about }}
          </p>
          <p class="mt-1 font-mono text-xs text-mute">
            Separate paragraphs with blank lines.
          </p>
        </div>
      </div>

      <!-- AVAILABILITY -->
      <div class="border-t border-line pt-8 space-y-6">
        <h2 class="font-mono text-xs uppercase tracking-[0.16em] text-mute">
          Availability Status
        </h2>

        <div class="flex items-center gap-3">
          <input
            id="available"
            v-model="form.available"
            type="checkbox"
            class="h-4 w-4 bg-black border-line"
          />
          <label for="available" class="text-sm text-white"
            >Currently available for new work/contracts</label
          >
        </div>

        <div>
          <label
            class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
            for="availabilityLabel"
          >
            Availability Status Label *
          </label>
          <input
            id="availabilityLabel"
            v-model="form.availabilityLabel"
            type="text"
            required
            class="field mt-2"
            :aria-invalid="Boolean(fields.availabilityLabel)"
          />
          <p
            v-if="fields.availabilityLabel"
            class="mt-1 font-mono text-xs text-zinc-400"
          >
            {{ fields.availabilityLabel }}
          </p>
        </div>
      </div>

      <!-- CONTACT LINKS -->
      <div class="border-t border-line pt-8 space-y-6">
        <h2 class="font-mono text-xs uppercase tracking-[0.16em] text-mute">
          Dynamic Contact Endpoints
        </h2>

        <div>
          <label
            class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
            for="email"
          >
            Gmail / Contact Email *
          </label>
          <input
            id="email"
            v-model="form.email"
            type="email"
            required
            placeholder="danniflaire2009@gmail.com"
            class="field mt-2"
            :aria-invalid="Boolean(fields.email)"
          />
          <p v-if="fields.email" class="mt-1 font-mono text-xs text-zinc-400">
            {{ fields.email }}
          </p>
        </div>

        <div class="grid gap-6 sm:grid-cols-2">
          <div>
            <label
              class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
              for="githubUrl"
            >
              GitHub Profile URL
            </label>
            <input
              id="githubUrl"
              v-model="form.githubUrl"
              type="url"
              placeholder="https://github.com/..."
              class="field mt-2"
              :aria-invalid="Boolean(fields.githubUrl)"
            />
            <p
              v-if="fields.githubUrl"
              class="mt-1 font-mono text-xs text-zinc-400"
            >
              {{ fields.githubUrl }}
            </p>
          </div>

          <div>
            <label
              class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
              for="linkedinUrl"
            >
              LinkedIn Profile URL
            </label>
            <input
              id="linkedinUrl"
              v-model="form.linkedinUrl"
              type="url"
              placeholder="https://linkedin.com/in/..."
              class="field mt-2"
              :aria-invalid="Boolean(fields.linkedinUrl)"
            />
            <p
              v-if="fields.linkedinUrl"
              class="mt-1 font-mono text-xs text-zinc-400"
            >
              {{ fields.linkedinUrl }}
            </p>
          </div>
        </div>
      </div>

      <div class="border-t border-line pt-8">
        <button type="submit" class="btn" :disabled="pending">
          {{ pending ? "Saving..." : "Save Profile Settings" }}
        </button>
      </div>
    </form>

    <!-- ADMIN PASSWORD CHANGE -->
    <div class="border-t border-line pt-12">
      <h2 class="font-serif text-2xl text-white">Security & Password</h2>
      <p class="mt-2 text-sm text-mute">
        Change password for the administrative account.
      </p>

      <form class="mt-6 max-w-md space-y-6" @submit.prevent="changePassword">
        <div
          v-if="pwSuccess"
          class="border border-line bg-panel p-4 font-mono text-xs text-white"
          role="status"
        >
          {{ pwSuccess }}
        </div>
        <div
          v-if="pwError"
          class="border border-line bg-panel p-4 font-mono text-xs text-zinc-300"
          role="alert"
        >
          {{ pwError }}
        </div>

        <div>
          <label
            class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
            for="currentPassword"
          >
            Current Password
          </label>
          <input
            id="currentPassword"
            v-model="pwForm.currentPassword"
            type="password"
            required
            class="field mt-2"
            :aria-invalid="Boolean(pwFields.currentPassword)"
          />
          <p
            v-if="pwFields.currentPassword"
            class="mt-1 font-mono text-xs text-zinc-400"
          >
            {{ pwFields.currentPassword }}
          </p>
        </div>

        <div>
          <label
            class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
            for="newPassword"
          >
            New Password (min 8 chars)
          </label>
          <input
            id="newPassword"
            v-model="pwForm.newPassword"
            type="password"
            required
            minlength="8"
            class="field mt-2"
            :aria-invalid="Boolean(pwFields.newPassword)"
          />
          <p
            v-if="pwFields.newPassword"
            class="mt-1 font-mono text-xs text-zinc-400"
          >
            {{ pwFields.newPassword }}
          </p>
        </div>

        <div>
          <button type="submit" class="btn-quiet btn" :disabled="pwPending">
            {{ pwPending ? "Updating..." : "Update Password" }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>
