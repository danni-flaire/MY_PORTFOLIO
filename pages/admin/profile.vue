<script setup>
import { upload } from "@vercel/blob/client";

definePageMeta({
  layout: "admin",
});

const { fetchAdminProfile, updateAdminProfile } = useContent();

const loading = ref(true);
const saving = ref(false);
const successMessage = ref("");
const errorMessage = ref("");
const uploadingHeroMedia = ref(false);
const heroUploadProgress = ref(0);
const heroMediaInput = ref(null);

const form = ref({
  displayName: "",
  professionalTitle: "",
  shortBio: "",
  about: "",
  githubUrl: "",
  linkedinUrl: "",
  xUrl: "",
  mediumUrl: "",
  email: "",
  available: true,
  availabilityLabel: "",
  // Hero page fields
  heroName: "",
  heroTitle: "",
  heroSummary: "",
  focusPills: "",
  heroButton1Label: "",
  heroButton1Url: "",
  heroButton2Label: "",
  heroButton2Url: "",
  heroButton3Label: "",
  heroButton3Url: "",
  heroImage1: "",
  heroImage2: "",
  heroMedia: [],
  // Contact page fields
  contactTitle: "",
  contactSubtitle: "",
});

const loadProfile = async () => {
  loading.value = true;
  try {
    const data = await fetchAdminProfile();
    if (data?.profile) {
      form.value = {
        displayName: data.profile.displayName || "",
        professionalTitle: data.profile.professionalTitle || "",
        shortBio: data.profile.shortBio || "",
        about: data.profile.about || "",
        githubUrl: data.profile.githubUrl || "",
        linkedinUrl: data.profile.linkedinUrl || "",
        xUrl: data.profile.xUrl || "",
        mediumUrl: data.profile.mediumUrl || "",
        email: data.profile.email || "",
        available: Boolean(data.profile.available),
        availabilityLabel: data.profile.availabilityLabel || "",
        // Hero page fields
        heroName: data.profile.heroName || "",
        heroTitle: data.profile.heroTitle || "",
        heroSummary: data.profile.heroSummary || "",
        focusPills: Array.isArray(data.profile.focusPills) ? data.profile.focusPills.join(", ") : "",
        heroButton1Label: data.profile.heroButton1Label || "",
        heroButton1Url: data.profile.heroButton1Url || "",
        heroButton2Label: data.profile.heroButton2Label || "",
        heroButton2Url: data.profile.heroButton2Url || "",
        heroButton3Label: data.profile.heroButton3Label || "",
        heroButton3Url: data.profile.heroButton3Url || "",
        heroImage1: data.profile.heroImage1 || "",
        heroImage2: data.profile.heroImage2 || "",
        heroMedia: Array.isArray(data.profile.heroMedia) ? data.profile.heroMedia.map((item) => ({ ...item })) : [],
        // Contact page fields
        contactTitle: data.profile.contactTitle || "",
        contactSubtitle: data.profile.contactSubtitle || "",
      };
    }
  } catch (err) {
    console.error("Failed to load profile:", err);
  } finally {
    loading.value = false;
  }
};

const uploadHeroMedia = async (event) => {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file) return;
  if (!file.type.startsWith("image/") && !file.type.startsWith("video/")) {
    errorMessage.value = "Choose a supported image or video file.";
    return;
  }
  if (file.size > 500 * 1024 * 1024) {
    errorMessage.value = "Each upload must be 500 MB or smaller.";
    return;
  }
  if (form.value.heroMedia.length >= 6) {
    errorMessage.value = "The hero can display up to 6 media items.";
    return;
  }

  errorMessage.value = "";
  uploadingHeroMedia.value = true;
  heroUploadProgress.value = 0;
  try {
    const fileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const blob = await upload(`hero/${crypto.randomUUID()}-${fileName}`, file, {
      access: "public",
      handleUploadUrl: "/api/media/upload",
      clientPayload: JSON.stringify({ target: "hero" }),
      multipart: file.size > 4 * 1024 * 1024,
      onUploadProgress: ({ percentage }) => {
        heroUploadProgress.value = Math.round(percentage);
      },
    });
    form.value.heroMedia.push({
      kind: blob.contentType.startsWith("video/") ? "video" : "image",
      url: blob.url,
      pathname: blob.pathname,
      contentType: blob.contentType,
      alt: "",
      caption: "",
    });
    successMessage.value = "Uploaded to durable Vercel Blob storage. Add a description and save your profile.";
  } catch (err) {
    errorMessage.value = err?.data?.statusMessage || err?.message || "Upload failed. Check Blob storage and try again.";
  } finally {
    uploadingHeroMedia.value = false;
  }
};

const removeHeroMedia = async (index) => {
  const item = form.value.heroMedia[index];
  if (!item) return;
  try {
    await $fetch("/api/media/delete", {
      method: "POST",
      body: { target: "hero", pathname: item.pathname },
    });
    form.value.heroMedia.splice(index, 1);
  } catch (err) {
    errorMessage.value = err?.data?.statusMessage || err?.message || "Could not remove this hero media item.";
  }
};

const handleSave = async () => {
  errorMessage.value = "";
  successMessage.value = "";
  if (form.value.heroMedia.some((item) => !item.alt?.trim())) {
    errorMessage.value = "Add an accessible description to every hero image and video before saving.";
    return;
  }
  saving.value = true;
  try {
    await updateAdminProfile(form.value);
    successMessage.value =
      "Profile updated successfully across public website & structured data.";
  } catch (err) {
    errorMessage.value =
      err?.data?.statusMessage || err?.message || "Failed to save profile.";
  } finally {
    saving.value = false;
  }
};

onMounted(() => {
  loadProfile();
});

useHead({
  title: "Profile Settings — Admin",
  meta: [{ name: "robots", content: "noindex, nofollow" }],
});
</script>

<template>
  <div class="admin-profile-page">
    <div class="page-top-bar">
      <div>
        <h1 class="page-title">Profile & Brand Identity</h1>
        <p class="page-sub">
          Configure personal identity details, official channels, and
          availability status.
        </p>
      </div>
    </div>

    <div v-if="loading" class="loading-state">
      <span>Loading profile...</span>
    </div>

    <form v-else @submit.prevent="handleSave" class="profile-form-container">
      <div v-if="successMessage" class="alert-success">
        {{ successMessage }}
      </div>
      <div v-if="errorMessage" class="alert-danger">{{ errorMessage }}</div>

      <div class="form-section">
        <h2 class="section-title">Identity & Role</h2>
        <div class="form-grid-2">
          <div class="form-group">
            <label class="form-label">Display Name</label>
            <input
              v-model="form.displayName"
              type="text"
              class="form-input"
            />
          </div>

          <div class="form-group">
            <label class="form-label">Professional Title</label>
            <input
              v-model="form.professionalTitle"
              type="text"
              class="form-input"
              placeholder="e.g. Software Engineer · AI Engineer"
            />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Short Biography (Used in SEO & Meta Descriptions)</label>
          <textarea
            v-model="form.shortBio"
            rows="3"
            class="form-textarea"
          ></textarea>
        </div>

        <div class="form-group">
          <label class="form-label">Detailed About & Philosophy</label>
          <textarea
            v-model="form.about"
            rows="8"
            class="form-textarea"
          ></textarea>
        </div>
      </div>

      <div class="form-section">
        <h2 class="section-title">Verified Channels & Inquiries</h2>
        <div class="form-grid-3">
          <div class="form-group">
            <label class="form-label">GitHub URL</label>
            <input
              v-model="form.githubUrl"
              type="url"
              class="form-input"
              placeholder="https://github.com/danni-flaire"
            />
          </div>

          <div class="form-group">
            <label class="form-label">LinkedIn URL</label>
            <input
              v-model="form.linkedinUrl"
              type="url"
              class="form-input"
              placeholder="https://linkedin.com/in/..."
            />
          </div>

          <div class="form-group">
            <label class="form-label">X (Twitter) URL</label>
            <input
              v-model="form.xUrl"
              type="url"
              class="form-input"
              placeholder="https://x.com/username"
            />
          </div>

          <div class="form-group">
            <label class="form-label">Medium URL</label>
            <input
              v-model="form.mediumUrl"
              type="url"
              class="form-input"
              placeholder="https://medium.com/@username"
            />
          </div>

          <div class="form-group">
            <label class="form-label">Email Address</label>
            <input
              v-model="form.email"
              type="email"
              class="form-input"
              placeholder="name@domain.com"
            />
          </div>
        </div>
      </div>

      <div class="form-section">
        <h2 class="section-title">Availability Status</h2>
        <div class="form-grid-2">
          <div class="form-group">
            <label class="form-label">Status Label</label>
            <input
              v-model="form.availabilityLabel"
              type="text"
              class="form-input"
              placeholder="e.g. Available for engineering roles"
            />
          </div>

          <div class="form-group checkbox-align">
            <label class="checkbox-label">
              <input v-model="form.available" type="checkbox" />
              <span>Currently Available for Engagement</span>
            </label>
          </div>
        </div>
      </div>

      <div class="form-section">
        <h2 class="section-title">Hero Page Configuration</h2>
        <div class="form-grid-2">
          <div class="form-group">
            <label class="form-label">Hero Name</label>
            <input
              v-model="form.heroName"
              type="text"
              class="form-input"
              placeholder="e.g. Danni Flaire"
            />
          </div>

          <div class="form-group">
            <label class="form-label">Hero Title</label>
            <input
              v-model="form.heroTitle"
              type="text"
              class="form-input"
              placeholder="e.g. Software Engineer · AI Engineer"
            />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Hero Summary</label>
          <textarea
            v-model="form.heroSummary"
            rows="3"
            class="form-textarea"
            placeholder="Brief description shown on homepage..."
          ></textarea>
        </div>

        <div class="form-group">
          <label class="form-label">Areas of Focus (comma-separated)</label>
          <textarea
            v-model="form.focusPills"
            rows="2"
            class="form-textarea"
            placeholder="LLM Systems, AI Agents, Distributed Backends, Strict Schema Inference..."
          ></textarea>
        </div>

        <div class="form-grid-3">
          <div class="form-group">
            <label class="form-label">Button 1 Label</label>
            <input
              v-model="form.heroButton1Label"
              type="text"
              class="form-input"
              placeholder="e.g. Explore Projects"
            />
          </div>
          <div class="form-group">
            <label class="form-label">Button 1 URL</label>
            <input
              v-model="form.heroButton1Url"
              type="text"
              class="form-input"
              placeholder="/projects"
            />
          </div>
          <div class="form-group">
            <label class="form-label">Button 2 Label</label>
            <input
              v-model="form.heroButton2Label"
              type="text"
              class="form-input"
              placeholder="e.g. Get in Touch"
            />
          </div>
        </div>

        <div class="form-grid-3">
          <div class="form-group">
            <label class="form-label">Button 2 URL</label>
            <input
              v-model="form.heroButton2Url"
              type="text"
              class="form-input"
              placeholder="/contact"
            />
          </div>
          <div class="form-group">
            <label class="form-label">Button 3 Label</label>
            <input
              v-model="form.heroButton3Label"
              type="text"
              class="form-input"
              placeholder="e.g. GitHub"
            />
          </div>
          <div class="form-group">
            <label class="form-label">Button 3 URL</label>
            <input
              v-model="form.heroButton3Url"
              type="url"
              class="form-input"
              placeholder="https://github.com/..."
            />
          </div>
        </div>

        <div class="form-grid-2">
          <div class="form-group">
            <label class="form-label">Hero Image 1 URL</label>
            <input
              v-model="form.heroImage1"
              type="url"
              class="form-input"
              placeholder="https://..."
            />
          </div>
          <div class="form-group">
            <label class="form-label">Hero Image 2 URL</label>
            <input
              v-model="form.heroImage2"
              type="url"
              class="form-input"
              placeholder="https://..."
            />
          </div>
        </div>

        <div class="form-group hero-upload-group">
          <label class="form-label" for="hero-media-upload">Hero photos & motion videos</label>
          <p class="form-help">Upload up to 6 images or product/motion demo videos. Files use Vercel Blob for durable storage.</p>
          <input
            id="hero-media-upload"
            ref="heroMediaInput"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif,image/gif,video/mp4,video/webm,video/quicktime"
            class="sr-only"
            :disabled="uploadingHeroMedia || form.heroMedia.length >= 6"
            @change="uploadHeroMedia"
          />
          <button type="button" class="btn btn-secondary" :disabled="uploadingHeroMedia || form.heroMedia.length >= 6" @click="heroMediaInput?.click()">
            {{ uploadingHeroMedia ? `Uploading ${heroUploadProgress}%` : 'Upload image or video' }}
          </button>
          <div v-if="form.heroMedia.length" class="hero-media-list">
            <div v-for="(item, index) in form.heroMedia" :key="item.pathname" class="hero-media-row">
              <img v-if="item.kind === 'image'" :src="item.url" :alt="item.alt || 'Hero upload preview'" />
              <video v-else :src="item.url" muted playsinline preload="metadata"></video>
              <div class="hero-media-fields">
                <span class="media-kind">{{ item.kind === 'video' ? 'Video' : 'Image' }}</span>
                <input v-model="item.alt" type="text" class="form-input" :aria-label="`${item.kind} description ${index + 1}`" placeholder="Describe the image/video for accessibility and search" maxlength="200" />
                <input v-model="item.caption" type="text" class="form-input" :aria-label="`Caption ${index + 1}`" placeholder="Optional caption" maxlength="200" />
              </div>
              <button type="button" class="btn btn-secondary" :disabled="uploadingHeroMedia" @click="removeHeroMedia(index)">Remove</button>
            </div>
          </div>
        </div>
      </div>

      <div class="form-section">
        <h2 class="section-title">Contact Page Configuration</h2>
        <div class="form-grid-2">
          <div class="form-group">
            <label class="form-label">Contact Title</label>
            <input
              v-model="form.contactTitle"
              type="text"
              class="form-input"
              placeholder="e.g. Let's build something extraordinary."
            />
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Contact Subtitle</label>
          <textarea
            v-model="form.contactSubtitle"
            rows="3"
            class="form-textarea"
            placeholder="e.g. Available for selected senior engineering roles..."
          ></textarea>
        </div>
      </div>

      <div class="form-actions">
        <button type="submit" :disabled="saving" class="btn btn-primary">
          {{ saving ? "Saving Changes..." : "Save Profile Changes" }}
        </button>
      </div>
    </form>
  </div>
</template>

<style scoped>
.admin-profile-page {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.page-title {
  font-family: var(--font-display);
  font-size: 2rem;
  font-weight: 400;
}

.page-sub {
  color: var(--text-secondary);
}

.profile-form-container {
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

.form-grid-3 {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.form-help {
  color: var(--text-secondary);
  font-size: 0.82rem;
  line-height: 1.55;
}

.hero-media-list {
  display: grid;
  gap: 0.75rem;
}

.hero-media-row {
  display: grid;
  grid-template-columns: 5rem minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.8rem;
  padding: 0.8rem;
  border: 1px solid var(--border-subtle);
  border-radius: 0.75rem;
}

.hero-media-row > img,
.hero-media-row > video {
  width: 5rem;
  height: 3.25rem;
  object-fit: cover;
  border-radius: 0.4rem;
  background: var(--bg-tertiary);
}

.hero-media-fields {
  display: grid;
  gap: 0.4rem;
}

.media-kind {
  font-size: 0.72rem;
  color: var(--text-muted);
  text-transform: uppercase;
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

.checkbox-align {
  justify-content: flex-end;
  padding-bottom: 0.5rem;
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
  background-color: var(--success-subtle);
  border: 1px solid var(--accent-signal);
  color: var(--accent-signal);
  font-size: 0.875rem;
}

.alert-danger {
  padding: 0.85rem 1rem;
  border-radius: 6px;
  background-color: var(--danger-subtle);
  border: 1px solid var(--danger);
  color: var(--danger);
  font-size: 0.875rem;
}

@media (max-width: 768px) {
  .form-grid-2,
  .form-grid-3 {
    grid-template-columns: 1fr;
  }

  .hero-media-row {
    grid-template-columns: 4rem minmax(0, 1fr);
  }

  .hero-media-row > img,
  .hero-media-row > video {
    width: 4rem;
  }

  .hero-media-row > button {
    grid-column: 2;
    justify-self: start;
  }
}
</style>
