<script setup>
import { PhArrowUp, PhArrowDown, PhTrash, PhPencilSimple, PhPlus } from "@phosphor-icons/vue";

definePageMeta({ layout: "admin" });

const { data, refresh } = await useFetch("/api/admin/tools");
const tools = computed(() => data.value?.tools || []);

const editing = ref(null);
const pending = ref(false);
const errorMsg = ref("");
const fields = ref({});

const toolForm = reactive({
  name: "",
  category: "AI & Backend",
  description: "",
  websiteUrl: "",
  docsUrl: "",
});

function startNew() {
  editing.value = "new";
  toolForm.name = "";
  toolForm.category = "AI & Backend";
  toolForm.description = "";
  toolForm.websiteUrl = "";
  toolForm.docsUrl = "";
  errorMsg.value = "";
  fields.value = {};
}

function startEdit(tool) {
  editing.value = tool.id;
  toolForm.name = tool.name;
  toolForm.category = tool.category;
  toolForm.description = tool.description;
  toolForm.websiteUrl = tool.websiteUrl;
  toolForm.docsUrl = tool.docsUrl || "";
  errorMsg.value = "";
  fields.value = {};
}

function cancel() {
  editing.value = null;
  errorMsg.value = "";
  fields.value = {};
}

async function saveTool() {
  pending.value = true;
  errorMsg.value = "";
  fields.value = {};

  try {
    if (editing.value === "new") {
      await $fetch("/api/admin/tools", {
        method: "POST",
        body: toolForm,
      });
    } else {
      await $fetch(`/api/admin/tools/${editing.value}`, {
        method: "PATCH",
        body: toolForm,
      });
    }
    await refresh();
    cancel();
  } catch (err) {
    const d = err?.data || {};
    errorMsg.value = d.statusMessage || "Failed to save tool.";
    fields.value = d.data?.fields || d.fields || {};
  } finally {
    pending.value = false;
  }
}

async function deleteTool(id, name) {
  if (!confirm(`Delete tool "${name}"?`)) return;
  pending.value = true;
  try {
    await $fetch(`/api/admin/tools/${id}`, { method: "DELETE" });
    await refresh();
    if (editing.value === id) cancel();
  } catch (err) {
    alert(err?.data?.statusMessage || "Failed to delete tool.");
  } finally {
    pending.value = false;
  }
}

async function move(index, direction) {
  const targetIndex = index + direction;
  if (targetIndex < 0 || targetIndex >= tools.value.length) return;

  const currentList = [...tools.value];
  const item = currentList.splice(index, 1)[0];
  currentList.splice(targetIndex, 0, item);

  pending.value = true;
  try {
    await $fetch("/api/admin/tools/reorder", {
      method: "POST",
      body: { ids: currentList.map((t) => t.id) },
    });
    await refresh();
  } catch (e) {
    alert(e?.data?.statusMessage || "Failed to reorder tools.");
  } finally {
    pending.value = false;
  }
}
</script>

<template>
  <div style="display: flex; flex-direction: column; gap: 2rem;">
    <!-- Header -->
    <div style="display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 1rem; border-bottom: 1px solid var(--border-dim); padding-bottom: 1.5rem;">
      <div>
        <p class="label" style="opacity: 0.5;">Technology Catalog</p>
        <h1 style="font-size: 2.25rem; font-weight: 500; letter-spacing: -0.02em; margin-top: 0.35rem;">
          Tools &amp; Infrastructure
        </h1>
        <p style="margin-top: 0.5rem; font-size: 0.875rem; opacity: 0.6;">
          Maintain active frameworks, runtimes, model gateways, and developer tools.
        </p>
      </div>

      <button
        v-if="!editing"
        type="button"
        class="btn"
        @click="startNew"
      >
        <PhPlus :size="16" aria-hidden="true" />
        <span>New Tool</span>
      </button>
    </div>

    <!-- Edit/Create Inline Form -->
    <div
      v-if="editing"
      style="border: 1px solid var(--border); padding: 2rem; display: flex; flex-direction: column; gap: 1.5rem;"
    >
      <div style="display: flex; justify-content: space-between; align-items: baseline;">
        <h2 style="font-size: 1.25rem; font-weight: 500;">
          {{ editing === "new" ? "Add New Tool" : `Edit Tool: ${toolForm.name}` }}
        </h2>
        <button type="button" class="link label" style="opacity: 0.6;" @click="cancel">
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

      <form style="display: flex; flex-direction: column; gap: 1.5rem;" @submit.prevent="saveTool">
        <div class="grid-2">
          <div>
            <label class="field-label" for="toolName">Tool Name</label>
            <input
              id="toolName"
              v-model="toolForm.name"
              type="text"
              required
              class="field"
              placeholder="e.g. FastAPI"
              :aria-invalid="Boolean(fields.name)"
            />
            <p v-if="fields.name" class="field-error">{{ fields.name }}</p>
          </div>

          <div>
            <label class="field-label" for="toolCategory">Category</label>
            <input
              id="toolCategory"
              v-model="toolForm.category"
              type="text"
              required
              class="field"
              placeholder="e.g. AI & Backend, Infrastructure, Runtimes"
              :aria-invalid="Boolean(fields.category)"
            />
            <p v-if="fields.category" class="field-error">{{ fields.category }}</p>
          </div>
        </div>

        <div>
          <label class="field-label" for="toolDescription">Brief Technical Description</label>
          <input
            id="toolDescription"
            v-model="toolForm.description"
            type="text"
            required
            class="field"
            placeholder="Used to construct resilient async ASGI microservices and OpenAPI schemas."
            :aria-invalid="Boolean(fields.description)"
          />
          <p v-if="fields.description" class="field-error">{{ fields.description }}</p>
        </div>

        <div class="grid-2">
          <div>
            <label class="field-label" for="toolWebsite">Website URL</label>
            <input
              id="toolWebsite"
              v-model="toolForm.websiteUrl"
              type="url"
              required
              class="field"
              placeholder="https://..."
              :aria-invalid="Boolean(fields.websiteUrl)"
            />
            <p v-if="fields.websiteUrl" class="field-error">{{ fields.websiteUrl }}</p>
          </div>

          <div>
            <label class="field-label" for="toolDocs">Documentation URL (Optional)</label>
            <input
              id="toolDocs"
              v-model="toolForm.docsUrl"
              type="url"
              class="field"
              placeholder="https://..."
              :aria-invalid="Boolean(fields.docsUrl)"
            />
            <p v-if="fields.docsUrl" class="field-error">{{ fields.docsUrl }}</p>
          </div>
        </div>

        <div style="display: flex; gap: 1rem; border-top: 1px solid var(--border-dim); padding-top: 1.5rem;">
          <button type="submit" class="btn" :disabled="pending">
            {{ pending ? "Saving..." : "Save Tool" }}
          </button>
          <button type="button" class="btn btn-outline" @click="cancel">
            Cancel
          </button>
        </div>
      </form>
    </div>

    <!-- Tools Table -->
    <div v-if="!tools.length" style="border: 1px solid var(--border-dim); padding: 3rem; text-align: center;">
      <p style="opacity: 0.6;">No tools cataloged in the database.</p>
    </div>

    <div v-else style="border: 1px solid var(--border-dim); overflow-x: auto;">
      <table class="admin-table">
        <thead>
          <tr>
            <th style="width: 5rem;">Order</th>
            <th>Tool Name</th>
            <th>Category</th>
            <th>Description</th>
            <th style="text-align: right;">Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(tool, index) in tools" :key="tool.id">
            <td style="font-family: var(--font-mono); font-size: 0.75rem;">
              <div style="display: flex; align-items: center; gap: 0.5rem;">
                <span style="opacity: 0.5;">{{ index + 1 }}</span>
                <div style="display: flex; flex-direction: column; gap: 0.1rem;">
                  <button
                    type="button"
                    style="font-size: 0.5rem; opacity: 0.6; line-height: 1;"
                    :disabled="index === 0 || pending"
                    @click="move(index, -1)"
                  >
                    ▲
                  </button>
                  <button
                    type="button"
                    style="font-size: 0.5rem; opacity: 0.6; line-height: 1;"
                    :disabled="index === tools.length - 1 || pending"
                    @click="move(index, 1)"
                  >
                    ▼
                  </button>
                </div>
              </div>
            </td>
            <td>
              <a :href="tool.websiteUrl" target="_blank" class="link" style="font-weight: 500;">
                {{ tool.name }} ↗
              </a>
              <div v-if="tool.docsUrl" style="margin-top: 0.2rem;">
                <a :href="tool.docsUrl" target="_blank" class="link label" style="opacity: 0.5; font-size: 0.625rem;">
                  Documentation ↗
                </a>
              </div>
            </td>
            <td style="font-family: var(--font-mono); font-size: 0.75rem; opacity: 0.7;">
              {{ tool.category }}
            </td>
            <td style="font-size: 0.8125rem; opacity: 0.6; max-width: 24rem;">
              {{ tool.description }}
            </td>
            <td style="text-align: right; font-family: var(--font-mono); font-size: 0.75rem;">
              <div style="display: flex; justify-content: flex-end; align-items: center; gap: 0.75rem;">
                <button
                  type="button"
                  class="link"
                  @click="startEdit(tool)"
                >
                  Edit
                </button>
                <button
                  type="button"
                  class="link"
                  style="opacity: 0.6;"
                  :disabled="pending"
                  @click="deleteTool(tool.id, tool.name)"
                >
                  Delete
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
