<script setup>
import {
  PhPlus,
  PhPencilSimple,
  PhTrash,
  PhArrowUp,
  PhArrowDown,
  PhArrowSquareOut,
  PhCheck,
  PhStar,
} from "@phosphor-icons/vue";

definePageMeta({ layout: "admin" });

const { data, refresh } = await useFetch("/api/admin/experience");
const experiences = computed(() => data.value?.experiences || []);

const editing = ref(null); // 'new' | experience.id | null
const pending = ref(false);
const errorMsg = ref("");
const successMsg = ref("");
const fields = ref({});

const expForm = reactive({
  company: "",
  role: "",
  period: "",
  location: "",
  current: false,
  websiteUrl: "",
  description: "",
  technologies: "",
});

function startNew() {
  editing.value = "new";
  expForm.company = "";
  expForm.role = "";
  expForm.period = "";
  expForm.location = "";
  expForm.current = false;
  expForm.websiteUrl = "";
  expForm.description = "";
  expForm.technologies = "";
  errorMsg.value = "";
  successMsg.value = "";
  fields.value = {};
}

function startEdit(item) {
  editing.value = item.id;
  expForm.company = item.company;
  expForm.role = item.role;
  expForm.period = item.period;
  expForm.location = item.location || "";
  expForm.current = Boolean(item.current);
  expForm.websiteUrl = item.websiteUrl || "";
  expForm.description = item.description || "";
  expForm.technologies = Array.isArray(item.technologies)
    ? item.technologies.join(", ")
    : item.technologies || "";
  errorMsg.value = "";
  successMsg.value = "";
  fields.value = {};
}

function cancel() {
  editing.value = null;
  errorMsg.value = "";
  fields.value = {};
}

async function saveExperience() {
  pending.value = true;
  errorMsg.value = "";
  successMsg.value = "";
  fields.value = {};

  const payload = {
    company: expForm.company,
    role: expForm.role,
    period: expForm.period,
    location: expForm.location,
    current: expForm.current,
    websiteUrl: expForm.websiteUrl,
    description: expForm.description,
    technologies: expForm.technologies,
  };

  try {
    if (editing.value === "new") {
      await $fetch("/api/admin/experience", {
        method: "POST",
        body: payload,
      });
      successMsg.value = `Experience at ${expForm.company} created.`;
    } else {
      await $fetch(`/api/admin/experience/${editing.value}`, {
        method: "PATCH",
        body: payload,
      });
      successMsg.value = `Experience at ${expForm.company} updated.`;
    }
    await refresh();
    cancel();
  } catch (err) {
    const d = err?.data || {};
    errorMsg.value = d.statusMessage || "Failed to save experience.";
    fields.value = d.data?.fields || d.fields || {};
  } finally {
    pending.value = false;
  }
}

async function deleteExperience(id, company) {
  if (!confirm(`Delete experience at "${company}"?`)) return;
  pending.value = true;
  errorMsg.value = "";
  try {
    await $fetch(`/api/admin/experience/${id}`, { method: "DELETE" });
    successMsg.value = `Experience at ${company} deleted.`;
    await refresh();
    if (editing.value === id) cancel();
  } catch (err) {
    alert(err?.data?.statusMessage || "Failed to delete experience.");
  } finally {
    pending.value = false;
  }
}

async function setAsTopRole(item) {
  pending.value = true;
  try {
    await $fetch("/api/admin/profile", {
      method: "PATCH",
      body: {
        currentCompany: item.company,
        currentCompanyRole: item.role,
        currentCompanyUrl: item.websiteUrl || "",
      },
    });
    successMsg.value = `"${item.role} @ ${item.company}" is now displayed at the top of the website.`;
  } catch (err) {
    alert(err?.data?.statusMessage || "Failed to update profile top affiliation.");
  } finally {
    pending.value = false;
  }
}

async function move(index, direction) {
  const targetIndex = index + direction;
  if (targetIndex < 0 || targetIndex >= experiences.value.length) return;

  const currentList = [...experiences.value];
  const item = currentList.splice(index, 1)[0];
  currentList.splice(targetIndex, 0, item);

  pending.value = true;
  try {
    await $fetch("/api/admin/experience/reorder", {
      method: "POST",
      body: { ids: currentList.map((e) => e.id) },
    });
    await refresh();
  } catch (err) {
    alert(err?.data?.statusMessage || "Failed to update sequence.");
  } finally {
    pending.value = false;
  }
}
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 2.5rem;">
    <!-- Page Header -->
    <header style="border-bottom: 1px solid var(--border-dim); padding-bottom: 1.5rem;">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; flex-wrap: wrap; gap: 1rem;">
        <div>
          <p class="label" style="opacity: 0.5;">Career &amp; Engineering Roles</p>
          <h1 style="font-size: 2.25rem; font-weight: 500; letter-spacing: -0.02em; margin-top: 0.35rem;">
            Experience Management
          </h1>
        </div>

        <button
          v-if="!editing"
          type="button"
          class="btn"
          @click="startNew"
        >
          <PhPlus :size="16" aria-hidden="true" />
          <span>Add Position</span>
        </button>
      </div>
      <p style="margin-top: 0.75rem; font-size: 0.875rem; opacity: 0.6; max-width: 42rem;">
        Record companies, roles, timelines, and technical domain contributions. Use "Set as Top Role" to display your current position directly in the website hero header.
      </p>
    </header>

    <!-- Global Feedback -->
    <div
      v-if="successMsg"
      style="border: 1px solid var(--border); padding: 0.75rem 1rem; font-family: var(--font-mono); font-size: 0.75rem;"
      role="status"
    >
      {{ successMsg }}
    </div>

    <!-- CREATE / EDIT FORM PANEL -->
    <section
      v-if="editing"
      style="border: 1px solid var(--border); padding: 1.75rem; display: flex; flex-direction: column; gap: 1.75rem; background: rgba(255, 255, 255, 0.02);"
      aria-labelledby="form-heading"
    >
      <div style="display: flex; justify-content: space-between; align-items: baseline;">
        <h2 id="form-heading" style="font-size: 1.125rem; font-weight: 500;">
          {{ editing === 'new' ? 'Record New Experience' : 'Edit Experience Entry' }}
        </h2>
        <button
          type="button"
          class="link label"
          style="opacity: 0.6;"
          @click="cancel"
        >
          Cancel
        </button>
      </div>

      <div
        v-if="errorMsg"
        style="border: 1px solid var(--border); padding: 0.75rem; font-family: var(--font-mono); font-size: 0.75rem;"
        role="alert"
      >
        {{ errorMsg }}
      </div>

      <form style="display: flex; flex-direction: column; gap: 1.5rem;" @submit.prevent="saveExperience">
        <div class="grid-2">
          <div>
            <label class="field-label" for="exp-company">Company / Organization *</label>
            <input
              id="exp-company"
              v-model="expForm.company"
              type="text"
              required
              class="field"
              placeholder="e.g. OpenAI / Google / DeepMind"
              :aria-invalid="Boolean(fields.company)"
            />
            <p v-if="fields.company" class="field-error">{{ fields.company }}</p>
          </div>

          <div>
            <label class="field-label" for="exp-role">Role Title *</label>
            <input
              id="exp-role"
              v-model="expForm.role"
              type="text"
              required
              class="field"
              placeholder="e.g. Software Engineer / AI Systems Engineer"
              :aria-invalid="Boolean(fields.role)"
            />
            <p v-if="fields.role" class="field-error">{{ fields.role }}</p>
          </div>
        </div>

        <div class="grid-2">
          <div>
            <label class="field-label" for="exp-period">Period / Timeline *</label>
            <input
              id="exp-period"
              v-model="expForm.period"
              type="text"
              required
              class="field"
              placeholder="e.g. 2024 — Present or Jun 2023 — Aug 2023"
              :aria-invalid="Boolean(fields.period)"
            />
            <p v-if="fields.period" class="field-error">{{ fields.period }}</p>
          </div>

          <div>
            <label class="field-label" for="exp-location">Location (Optional)</label>
            <input
              id="exp-location"
              v-model="expForm.location"
              type="text"
              class="field"
              placeholder="e.g. San Francisco, CA · Remote"
              :aria-invalid="Boolean(fields.location)"
            />
            <p v-if="fields.location" class="field-error">{{ fields.location }}</p>
          </div>
        </div>

        <div class="grid-2" style="align-items: center;">
          <div>
            <label class="field-label" for="exp-website">Company Website URL (Optional)</label>
            <input
              id="exp-website"
              v-model="expForm.websiteUrl"
              type="url"
              class="field"
              placeholder="https://company.com"
              :aria-invalid="Boolean(fields.websiteUrl)"
            />
            <p v-if="fields.websiteUrl" class="field-error">{{ fields.websiteUrl }}</p>
          </div>

          <div style="padding-top: 1rem;">
            <label class="checkbox-row">
              <input
                type="checkbox"
                v-model="expForm.current"
              />
              <span class="label">Current Active Position (Marks as CURRENT badge)</span>
            </label>
          </div>
        </div>

        <div>
          <label class="field-label" for="exp-desc">Engineering Responsibilities &amp; Impact *</label>
          <textarea
            id="exp-desc"
            v-model="expForm.description"
            rows="5"
            required
            class="field field-textarea"
            placeholder="Detailed description of technical architecture, contributions, scale, and accomplishments..."
            :aria-invalid="Boolean(fields.description)"
          ></textarea>
          <p v-if="fields.description" class="field-error">{{ fields.description }}</p>
        </div>

        <div>
          <label class="field-label" for="exp-tech">Technologies Used (Comma-separated)</label>
          <input
            id="exp-tech"
            v-model="expForm.technologies"
            type="text"
            class="field"
            placeholder="e.g. Python, PyTorch, LangChain, FastAPI, Docker, PostgreSQL"
            :aria-invalid="Boolean(fields.technologies)"
          />
          <p v-if="fields.technologies" class="field-error">{{ fields.technologies }}</p>
        </div>

        <div style="display: flex; gap: 1rem; align-items: center; border-top: 1px solid var(--border-dim); padding-top: 1rem;">
          <button type="submit" class="btn" :disabled="pending">
            {{ pending ? "Saving Position..." : (editing === "new" ? "Create Position" : "Save Changes") }}
          </button>
          <button type="button" class="btn btn-outline" @click="cancel">
            Cancel
          </button>
        </div>
      </form>
    </section>

    <!-- EXPERIENCE LIST TABLE -->
    <section aria-label="Recorded experience entries">
      <div v-if="experiences.length === 0" style="border: 1px solid var(--border-dim); padding: 4rem 1rem; text-align: center;">
        <p class="label" style="opacity: 0.5;">No experience records found.</p>
        <button
          type="button"
          class="btn"
          style="margin-top: 1.5rem;"
          @click="startNew"
        >
          <PhPlus :size="16" aria-hidden="true" />
          <span>Add First Position</span>
        </button>
      </div>

      <div v-else style="border: 1px solid var(--border-dim); overflow-x: auto;">
        <table class="admin-table">
          <thead>
            <tr>
              <th style="width: 3.5rem;">Order</th>
              <th>Company &amp; Role</th>
              <th>Period &amp; Location</th>
              <th>Status</th>
              <th>Technologies</th>
              <th style="text-align: right;">Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, idx) in experiences" :key="item.id">
              <!-- Reorder Buttons -->
              <td>
                <div style="display: flex; gap: 0.25rem;">
                  <button
                    type="button"
                    class="btn btn-dim"
                    style="padding: 0.25rem 0.4rem; font-size: 0.625rem;"
                    :disabled="idx === 0 || pending"
                    aria-label="Move up"
                    @click="move(idx, -1)"
                  >
                    <PhArrowUp :size="12" />
                  </button>
                  <button
                    type="button"
                    class="btn btn-dim"
                    style="padding: 0.25rem 0.4rem; font-size: 0.625rem;"
                    :disabled="idx === experiences.length - 1 || pending"
                    aria-label="Move down"
                    @click="move(idx, 1)"
                  >
                    <PhArrowDown :size="12" />
                  </button>
                </div>
              </td>

              <!-- Company & Role -->
              <td>
                <div style="font-weight: 500; font-size: 0.9375rem;">
                  {{ item.role }}
                </div>
                <div style="margin-top: 0.2rem; display: flex; align-items: center; gap: 0.35rem;">
                  <span class="label" style="opacity: 0.5;">@</span>
                  <a
                    v-if="item.websiteUrl"
                    :href="item.websiteUrl"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="link"
                    style="font-weight: 500;"
                  >
                    {{ item.company }}
                    <PhArrowSquareOut :size="12" style="display: inline-block; vertical-align: middle;" />
                  </a>
                  <span v-else style="font-weight: 500;">{{ item.company }}</span>
                </div>
              </td>

              <!-- Period & Location -->
              <td>
                <div style="font-family: var(--font-mono); font-size: 0.8125rem;">
                  {{ item.period }}
                </div>
                <div v-if="item.location" style="font-family: var(--font-mono); font-size: 0.6875rem; opacity: 0.5; margin-top: 0.2rem;">
                  {{ item.location }}
                </div>
              </td>

              <!-- Current Status -->
              <td>
                <span
                  v-if="item.current"
                  class="badge"
                  style="border-color: var(--fg); font-weight: 500;"
                >
                  <span class="status-dot"></span>
                  <span>CURRENT</span>
                </span>
                <span v-else class="label" style="opacity: 0.35;">
                  PAST
                </span>
              </td>

              <!-- Technologies -->
              <td>
                <div style="display: flex; flex-wrap: wrap; gap: 0.35rem; max-width: 16rem;">
                  <span
                    v-for="tech in (Array.isArray(item.technologies) ? item.technologies : String(item.technologies || '').split(',').map(t => t.trim()).filter(Boolean))"
                    :key="tech"
                    class="badge"
                    style="font-size: 0.5625rem; padding: 0.15rem 0.4rem;"
                  >
                    {{ tech }}
                  </span>
                </div>
              </td>

              <!-- Actions -->
              <td style="text-align: right;">
                <div style="display: inline-flex; gap: 0.5rem; align-items: center;">
                  <button
                    type="button"
                    class="btn btn-dim"
                    style="padding: 0.35rem 0.65rem; font-size: 0.6875rem;"
                    title="Set as current position shown in website header"
                    :disabled="pending"
                    @click="setAsTopRole(item)"
                  >
                    <PhStar :size="14" aria-hidden="true" />
                    <span>Set Top Role</span>
                  </button>

                  <button
                    type="button"
                    class="btn btn-dim"
                    style="padding: 0.35rem 0.65rem; font-size: 0.6875rem;"
                    aria-label="Edit position"
                    :disabled="pending"
                    @click="startEdit(item)"
                  >
                    <PhPencilSimple :size="14" aria-hidden="true" />
                    <span>Edit</span>
                  </button>

                  <button
                    type="button"
                    class="btn btn-danger"
                    style="padding: 0.35rem 0.65rem; font-size: 0.6875rem;"
                    aria-label="Delete position"
                    :disabled="pending"
                    @click="deleteExperience(item.id, item.company)"
                  >
                    <PhTrash :size="14" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>
</template>
