<script setup>
import { PhPlus, PhPencilSimple, PhTrash, PhX, PhArrowLeft } from "@phosphor-icons/vue";
import { formatDate } from "#shared/format.js";

definePageMeta({ layout: "admin" });

const {
  fetchAdminWriting,
  fetchAdminWritingPost,
  createAdminWritingPost,
  updateAdminWritingPost,
  deleteAdminWritingPost,
} = useContent();

const posts = ref([]);
const loading = ref(true);
const saving = ref(false);
const editorOpen = ref(false);
const editingPost = ref(null);
const errorMessage = ref("");
const fieldErrors = ref({});

const blankForm = () => ({
  title: "",
  slug: "",
  type: "BLOG",
  excerpt: "",
  body: "",
  status: "DRAFT",
  scheduledAt: "",
});
const form = ref(blankForm());

const loadPosts = async () => {
  loading.value = true;
  errorMessage.value = "";
  try {
    const data = await fetchAdminWriting();
    posts.value = data?.posts || [];
  } catch (error) {
    errorMessage.value =
      error?.data?.statusMessage || error?.message || "Could not load writing.";
  } finally {
    loading.value = false;
  }
};

const openCreateEditor = () => {
  editingPost.value = null;
  form.value = blankForm();
  fieldErrors.value = {};
  errorMessage.value = "";
  editorOpen.value = true;
  nextTick(() => document.getElementById("writing-title")?.focus());
};

const localDateTime = (value) => {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
};

const openEditEditor = async (post) => {
  errorMessage.value = "";
  fieldErrors.value = {};
  try {
    const data = await fetchAdminWritingPost(post.id);
    const item = data.post;
    editingPost.value = item;
    form.value = {
      title: item.title,
      slug: item.slug,
      type: item.type,
      excerpt: item.excerpt || "",
      body: item.body,
      status: item.status,
      scheduledAt: localDateTime(item.scheduledAt),
    };
    editorOpen.value = true;
    await nextTick();
    document.getElementById("writing-title")?.focus();
  } catch (error) {
    errorMessage.value =
      error?.data?.statusMessage || error?.message || "Could not open this post.";
  }
};

const closeEditor = () => {
  editorOpen.value = false;
  editingPost.value = null;
  form.value = blankForm();
  fieldErrors.value = {};
};

const handleSave = async () => {
  errorMessage.value = "";
  fieldErrors.value = {};
  saving.value = true;
  try {
    const body = {
      ...form.value,
      scheduledAt:
        form.value.status === "SCHEDULED" && form.value.scheduledAt
          ? new Date(form.value.scheduledAt).toISOString()
          : null,
    };
    if (editingPost.value) {
      await updateAdminWritingPost(editingPost.value.id, body);
    } else {
      await createAdminWritingPost(body);
    }
    closeEditor();
    await loadPosts();
  } catch (error) {
    fieldErrors.value =
      error?.data?.data?.fields || error?.data?.fields || {};
    errorMessage.value =
      error?.data?.statusMessage || error?.message || "Could not save this post.";
  } finally {
    saving.value = false;
  }
};

const handleDelete = async (post) => {
  if (!confirm(`Delete "${post.title}"? This cannot be undone.`)) return;
  errorMessage.value = "";
  try {
    await deleteAdminWritingPost(post.id);
    await loadPosts();
  } catch (error) {
    errorMessage.value =
      error?.data?.statusMessage || error?.message || "Could not delete this post.";
  }
};

const statusText = (post) => {
  if (post.status === "SCHEDULED") return "Scheduled";
  if (post.status === "PUBLISHED") return "Published";
  return "Draft";
};

const dateText = (post) => {
  const date = post.scheduledAt || post.publishedAt || post.updatedAt;
  if (post.status !== "SCHEDULED") return formatDate(date);
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(date));
};

onMounted(loadPosts);

useHead({
  title: "Manage Writing — Admin",
  meta: [{ name: "robots", content: "noindex, nofollow" }],
});
</script>

<template>
  <div class="admin-writing-page">
    <div class="page-top-bar">
      <div>
        <h1 class="page-title">Writing</h1>
        <p class="page-sub">
          Draft essays, schedule publishing, and manage the public writing feed.
        </p>
      </div>
      <button type="button" class="btn btn-primary" @click="openCreateEditor">
        <PhPlus :size="16" aria-hidden="true" />
        <span>New post</span>
      </button>
    </div>

    <p v-if="errorMessage && !editorOpen" class="error-alert" role="alert">
      {{ errorMessage }}
    </p>

    <div v-if="loading" class="table-loading" aria-live="polite">
      <span>Loading writing...</span>
    </div>

    <div v-else-if="posts.length" class="table-container">
      <table class="admin-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Format</th>
            <th>Status</th>
            <th>Date</th>
            <th class="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="post in posts" :key="post.id">
            <td class="font-medium">{{ post.title }}</td>
            <td><span class="badge">{{ post.type === "ESSAY" ? "Essay" : "Blog" }}</span></td>
            <td>
              <span class="writing-status" :class="`status-${post.status.toLowerCase()}`">
                {{ statusText(post) }}
              </span>
            </td>
            <td class="text-muted text-sm">{{ dateText(post) }}</td>
            <td class="text-right actions-cell">
              <button
                type="button"
                class="action-btn"
                :aria-label="`Edit ${post.title}`"
                @click="openEditEditor(post)"
              >
                <PhPencilSimple :size="16" aria-hidden="true" />
              </button>
              <button
                type="button"
                class="action-btn text-danger"
                :aria-label="`Delete ${post.title}`"
                @click="handleDelete(post)"
              >
                <PhTrash :size="16" aria-hidden="true" />
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
    <p v-else-if="!loading" class="writing-admin-empty">
      No posts yet. Start with a short blog note or a longer essay.
    </p>

    <section v-if="editorOpen" class="writing-editor" aria-labelledby="editor-heading">
      <div class="editor-heading">
        <div>
          <h2 id="editor-heading">{{ editingPost ? "Edit post" : "New post" }}</h2>
        </div>
        <button type="button" class="action-btn" aria-label="Close editor" @click="closeEditor">
          <PhX :size="18" aria-hidden="true" />
        </button>
      </div>

      <form class="editor-form" @submit.prevent="handleSave">
        <p v-if="errorMessage" class="error-alert" role="alert">{{ errorMessage }}</p>

        <div class="form-grid-2">
          <div class="form-group">
            <label class="form-label" for="writing-title">Title</label>
            <input
              id="writing-title"
              v-model="form.title"
              class="form-input"
              maxlength="160"
              required
              :aria-invalid="Boolean(fieldErrors.title)"
              :aria-describedby="fieldErrors.title ? 'writing-title-error' : undefined"
            />
            <span v-if="fieldErrors.title" id="writing-title-error" class="field-error">
              {{ fieldErrors.title }}
            </span>
          </div>

          <div class="form-group">
            <label class="form-label" for="writing-slug">URL slug</label>
            <input
              id="writing-slug"
              v-model="form.slug"
              class="form-input"
              maxlength="100"
              autocomplete="off"
              aria-describedby="writing-slug-help"
            />
            <span id="writing-slug-help" class="field-help">Leave blank to create it from the title.</span>
            <span v-if="fieldErrors.slug" class="field-error">{{ fieldErrors.slug }}</span>
          </div>
        </div>

        <div class="form-grid-2">
          <div class="form-group">
            <label class="form-label" for="writing-type">Format</label>
            <select id="writing-type" v-model="form.type" class="form-input">
              <option value="BLOG">Blog</option>
              <option value="ESSAY">Essay</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label" for="writing-status">Publishing status</label>
            <select id="writing-status" v-model="form.status" class="form-input">
              <option value="DRAFT">Draft</option>
              <option value="SCHEDULED">Scheduled</option>
              <option value="PUBLISHED">Published now</option>
            </select>
          </div>
        </div>

        <div v-if="form.status === 'SCHEDULED'" class="form-group">
          <label class="form-label" for="writing-scheduled-at">Publish date and time</label>
          <input
            id="writing-scheduled-at"
            v-model="form.scheduledAt"
            type="datetime-local"
            class="form-input"
            required
            :aria-invalid="Boolean(fieldErrors.scheduledAt)"
            :aria-describedby="fieldErrors.scheduledAt ? 'writing-scheduled-error' : undefined"
          />
          <span v-if="fieldErrors.scheduledAt" id="writing-scheduled-error" class="field-error">
            {{ fieldErrors.scheduledAt }}
          </span>
        </div>

        <div class="form-group">
          <label class="form-label" for="writing-excerpt">Short description</label>
          <textarea
            id="writing-excerpt"
            v-model="form.excerpt"
            class="form-textarea"
            rows="3"
            maxlength="320"
            :aria-invalid="Boolean(fieldErrors.excerpt)"
            :aria-describedby="fieldErrors.excerpt ? 'writing-excerpt-help writing-excerpt-error' : 'writing-excerpt-help'"
          ></textarea>
          <span id="writing-excerpt-help" class="field-help">Up to 320 characters for the public feed and search preview.</span>
          <span v-if="fieldErrors.excerpt" id="writing-excerpt-error" class="field-error">{{ fieldErrors.excerpt }}</span>
        </div>

        <div class="form-group">
          <label class="form-label" for="writing-body">Article</label>
          <textarea
            id="writing-body"
            v-model="form.body"
            class="form-textarea writing-body-input"
            rows="18"
            maxlength="50000"
            required
            :aria-invalid="Boolean(fieldErrors.body)"
            :aria-describedby="fieldErrors.body ? 'writing-body-help writing-body-error' : 'writing-body-help'"
          ></textarea>
          <span id="writing-body-help" class="field-help">
            Use blank lines between paragraphs. Start a section heading with ##.
          </span>
          <span v-if="fieldErrors.body" id="writing-body-error" class="field-error">{{ fieldErrors.body }}</span>
        </div>

        <div class="editor-actions">
          <button type="button" class="btn btn-secondary" @click="closeEditor">
            <PhArrowLeft :size="15" aria-hidden="true" />
            Cancel
          </button>
          <button type="submit" class="btn btn-primary" :disabled="saving">
            {{ saving ? "Saving..." : editingPost ? "Save changes" : "Save post" }}
          </button>
        </div>
      </form>
    </section>
  </div>
</template>

<style scoped>
.admin-writing-page {
  max-width: 100%;
}

.writing-admin-empty {
  padding: 3rem 1rem;
  color: var(--text-secondary);
  text-align: center;
}

.writing-status {
  display: inline-flex;
  padding: 0.3rem 0.6rem;
  border-radius: 999px;
  background: var(--bg-subtle);
  color: var(--text-secondary);
  font-size: 0.75rem;
}

.status-published {
  color: var(--accent-signal, var(--text-primary));
}

.status-scheduled {
  color: var(--warning);
}

.writing-editor {
  max-width: 900px;
  margin: 3rem auto 0;
  padding: clamp(1.25rem, 3vw, 2rem);
  border: 1px solid var(--border-subtle);
  border-radius: 1rem;
  background: var(--bg-secondary);
}

.editor-heading {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  padding-bottom: 1.25rem;
  border-bottom: 1px solid var(--border-subtle);
}

.editor-heading h2 {
  color: var(--text-primary);
  font-size: 1.5rem;
  font-weight: 550;
}

.editor-form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  padding-top: 1.5rem;
}

.form-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
}

.form-input,
.form-textarea {
  width: 100%;
}

.form-group {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 0.45rem;
}

.form-label {
  color: var(--text-primary);
  font-size: 0.82rem;
  font-weight: 500;
}

.field-help {
  color: var(--text-muted);
  font-size: 0.75rem;
  line-height: 1.5;
}

.field-error {
  color: var(--danger, #b42318);
  font-size: 0.78rem;
}

.writing-body-input {
  min-height: 22rem;
  resize: vertical;
  font-family: var(--font-sans);
  line-height: 1.7;
}

.editor-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  padding-top: 0.5rem;
}

.editor-actions button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.editor-form :focus-visible,
.editor-heading :focus-visible {
  outline: 2px solid var(--border-focus);
  outline-offset: 3px;
}

@media (max-width: 640px) {
  .form-grid-2 {
    grid-template-columns: 1fr;
  }

  .editor-actions {
    flex-direction: column-reverse;
  }

  .editor-actions .btn {
    min-height: 2.75rem;
    justify-content: center;
  }
}
</style>
