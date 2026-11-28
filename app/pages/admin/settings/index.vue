<script setup>
definePageMeta({ layout: "admin" });

const { data, refresh } = await useFetch("/api/admin/profile");

if (!data.value?.profile) {
  throw createError({ statusCode: 500, statusMessage: "Profile not found." });
}

const profile = computed(() => data.value?.profile || {});

const form = reactive({
  displayName: profile.value.displayName || "",
  professionalTitle: profile.value.professionalTitle || "",
  shortBio: profile.value.shortBio || "",
  about: profile.value.about || "",
  currentCompany: profile.value.currentCompany || "",
  currentCompanyRole: profile.value.currentCompanyRole || "",
  currentCompanyUrl: profile.value.currentCompanyUrl || "",
  githubUrl: profile.value.githubUrl || "",
  linkedinUrl: profile.value.linkedinUrl || "",
  email: profile.value.email || "",
  available: Boolean(profile.value.available),
  availabilityLabel: profile.value.availabilityLabel || "Available for selected work",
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
      "Profile attributes updated. Live across public pages.";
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
    pwSuccess.value = "Password successfully updated.";
    pwForm.currentPassword = "";
    pwForm.newPassword = "";
  } catch (err) {
    const d = err?.data || {};
    pwError.value = d.statusMessage || "Failed to change password.";
    pwFields.value = d.data?.fields || d.fields || {};
  } finally {
    pwPending.value = false;
  }
}
</script>

<template>
  <div style="max-width: 52rem; display: flex; flex-direction: column; gap: 3rem;">
    <!-- Header -->
    <header style="border-bottom: 1px solid var(--border-dim); padding-bottom: 1.5rem;">
      <p class="label" style="opacity: 0.5;">System Identity</p>
      <h1 style="font-size: 2.25rem; font-weight: 500; letter-spacing: -0.02em; margin-top: 0.35rem;">
        Profile Settings
      </h1>
      <p style="margin-top: 0.5rem; font-size: 0.875rem; opacity: 0.6;">
        Manage public biography, technical positioning, contact endpoints, availability, and security credentials.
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

    <!-- Profile Form -->
    <form style="display: flex; flex-direction: column; gap: 2rem;" @submit.prevent="saveProfile">
      <!-- Section 1: Names & Identity -->
      <section style="display: flex; flex-direction: column; gap: 1.25rem;">
        <h2 class="label" style="opacity: 0.5;">01 / Identity &amp; Titles</h2>

        <div class="grid-2">
          <div>
            <label class="field-label" for="displayName">Display Name</label>
            <input
              id="displayName"
              v-model="form.displayName"
              type="text"
              required
              class="field"
              :aria-invalid="Boolean(fields.displayName)"
            />
            <p v-if="fields.displayName" class="field-error">{{ fields.displayName }}</p>
          </div>

          <div>
            <label class="field-label" for="professionalTitle">Professional Title</label>
            <input
              id="professionalTitle"
              v-model="form.professionalTitle"
              type="text"
              required
              class="field"
              placeholder="e.g. Software Engineer · AI/ML Engineer"
              :aria-invalid="Boolean(fields.professionalTitle)"
            />
            <p v-if="fields.professionalTitle" class="field-error">{{ fields.professionalTitle }}</p>
          </div>
        </div>

        <div>
          <label class="field-label" for="shortBio">Short Introduction (Hero Summary)</label>
          <textarea
            id="shortBio"
            v-model="form.shortBio"
            rows="3"
            required
            class="field field-textarea"
            :aria-invalid="Boolean(fields.shortBio)"
          ></textarea>
          <p v-if="fields.shortBio" class="field-error">{{ fields.shortBio }}</p>
        </div>

        <div>
          <label class="field-label" for="about">About &amp; Engineering Philosophy</label>
          <textarea
            id="about"
            v-model="form.about"
            rows="10"
            required
            class="field field-textarea"
            :aria-invalid="Boolean(fields.about)"
          ></textarea>
          <p v-if="fields.about" class="field-error">{{ fields.about }}</p>
        </div>
      </section>

      <!-- Section 2: Current Company & Role (Displayed at Top of Site) -->
      <section style="display: flex; flex-direction: column; gap: 1.25rem; border-top: 1px solid var(--border-dim); padding-top: 2rem;">
        <div>
          <h2 class="label" style="opacity: 0.5;">02 / Current Role &amp; Company (Site Top Banner)</h2>
          <p style="margin-top: 0.25rem; font-size: 0.75rem; opacity: 0.5;">
            Displayed prominently at the very top of the website in the hero bar and introduction.
          </p>
        </div>

        <div class="grid-2">
          <div>
            <label class="field-label" for="currentCompany">Current Company Name</label>
            <input
              id="currentCompany"
              v-model="form.currentCompany"
              type="text"
              class="field"
              placeholder="e.g. OpenAI / Google DeepMind / Linear"
              :aria-invalid="Boolean(fields.currentCompany)"
            />
            <p v-if="fields.currentCompany" class="field-error">{{ fields.currentCompany }}</p>
          </div>

          <div>
            <label class="field-label" for="currentCompanyRole">Role / Position Title</label>
            <input
              id="currentCompanyRole"
              v-model="form.currentCompanyRole"
              type="text"
              class="field"
              placeholder="e.g. Software Engineer / AI Systems Engineer"
              :aria-invalid="Boolean(fields.currentCompanyRole)"
            />
            <p v-if="fields.currentCompanyRole" class="field-error">{{ fields.currentCompanyRole }}</p>
          </div>
        </div>

        <div>
          <label class="field-label" for="currentCompanyUrl">Company Website URL (Optional)</label>
          <input
            id="currentCompanyUrl"
            v-model="form.currentCompanyUrl"
            type="url"
            class="field"
            placeholder="https://company.com"
            :aria-invalid="Boolean(fields.currentCompanyUrl)"
          />
          <p v-if="fields.currentCompanyUrl" class="field-error">{{ fields.currentCompanyUrl }}</p>
        </div>
      </section>

      <!-- Section 3: Availability & Status -->
      <section style="display: flex; flex-direction: column; gap: 1.25rem; border-top: 1px solid var(--border-dim); padding-top: 2rem;">
        <h2 class="label" style="opacity: 0.5;">03 / Availability &amp; Live Status</h2>

        <div class="grid-2" style="align-items: center;">
          <div>
            <label class="field-label" for="availabilityLabel">Current Status Message / Availability Label</label>
            <input
              id="availabilityLabel"
              v-model="form.availabilityLabel"
              type="text"
              required
              class="field"
              placeholder="e.g. Available for select engineering roles"
              :aria-invalid="Boolean(fields.availabilityLabel)"
            />
            <p v-if="fields.availabilityLabel" class="field-error">{{ fields.availabilityLabel }}</p>
          </div>

          <div style="padding-top: 1.25rem;">
            <label class="checkbox-row">
              <input
                type="checkbox"
                v-model="form.available"
              />
              <span class="label">Available for Work (Active Indicator)</span>
            </label>
          </div>
        </div>
      </section>

      <!-- Section 4: Contact Endpoints -->
      <section style="display: flex; flex-direction: column; gap: 1.25rem; border-top: 1px solid var(--border-dim); padding-top: 2rem;">
        <h2 class="label" style="opacity: 0.5;">04 / Contact &amp; Network Endpoints</h2>

        <div>
          <label class="field-label" for="email">Gmail / Direct Contact Address</label>
          <input
            id="email"
            v-model="form.email"
            type="email"
            required
            class="field"
            placeholder="name@gmail.com"
            :aria-invalid="Boolean(fields.email)"
          />
          <p v-if="fields.email" class="field-error">{{ fields.email }}</p>
        </div>

        <div class="grid-2">
          <div>
            <label class="field-label" for="githubUrl">GitHub Profile URL</label>
            <input
              id="githubUrl"
              v-model="form.githubUrl"
              type="url"
              class="field"
              placeholder="https://github.com/..."
              :aria-invalid="Boolean(fields.githubUrl)"
            />
            <p v-if="fields.githubUrl" class="field-error">{{ fields.githubUrl }}</p>
          </div>

          <div>
            <label class="field-label" for="linkedinUrl">LinkedIn Profile URL</label>
            <input
              id="linkedinUrl"
              v-model="form.linkedinUrl"
              type="url"
              class="field"
              placeholder="https://linkedin.com/in/..."
              :aria-invalid="Boolean(fields.linkedinUrl)"
            />
            <p v-if="fields.linkedinUrl" class="field-error">{{ fields.linkedinUrl }}</p>
          </div>
        </div>
      </section>

      <!-- Save Profile Button -->
      <div style="border-top: 1px solid var(--border-dim); padding-top: 1.5rem;">
        <button type="submit" class="btn" :disabled="pending">
          {{ pending ? "Saving Attributes..." : "Update Profile Settings" }}
        </button>
      </div>
    </form>

    <!-- Section 5: Security / Admin Password Reset -->
    <section style="border-top: 1px solid var(--border-dim); padding-top: 3rem;">
      <h2 class="label" style="opacity: 0.5; margin-bottom: 0.5rem;">05 / Security &amp; Credentials</h2>
      <p style="font-size: 0.875rem; opacity: 0.6; margin-bottom: 1.5rem;">
        Change admin authentication credentials. Requires current active password.
      </p>

      <div
        v-if="pwSuccess"
        style="border: 1px solid var(--border); padding: 0.75rem; font-family: var(--font-mono); font-size: 0.75rem; margin-bottom: 1rem;"
        role="status"
      >
        {{ pwSuccess }}
      </div>

      <div
        v-if="pwError"
        style="border: 1px solid var(--border); padding: 0.75rem; font-family: var(--font-mono); font-size: 0.75rem; margin-bottom: 1rem;"
        role="alert"
      >
        {{ pwError }}
      </div>

      <form style="display: flex; flex-direction: column; gap: 1.5rem; max-width: 28rem;" @submit.prevent="changePassword">
        <div>
          <label class="field-label" for="currentPassword">Current Password</label>
          <input
            id="currentPassword"
            v-model="pwForm.currentPassword"
            type="password"
            required
            class="field"
            :aria-invalid="Boolean(pwFields.currentPassword)"
          />
          <p v-if="pwFields.currentPassword" class="field-error">{{ pwFields.currentPassword }}</p>
        </div>

        <div>
          <label class="field-label" for="newPassword">New Password (min 8 chars)</label>
          <input
            id="newPassword"
            v-model="pwForm.newPassword"
            type="password"
            required
            minlength="8"
            class="field"
            :aria-invalid="Boolean(pwFields.newPassword)"
          />
          <p v-if="pwFields.newPassword" class="field-error">{{ pwFields.newPassword }}</p>
        </div>

        <div>
          <button type="submit" class="btn btn-outline" :disabled="pwPending">
            {{ pwPending ? "Updating..." : "Update Password" }}
          </button>
        </div>
      </form>
    </section>
  </div>
</template>
