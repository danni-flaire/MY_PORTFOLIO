<script setup>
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
    editing.value = null;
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
  } catch (err) {
    alert(err?.data?.statusMessage || "Failed to delete tool.");
  } finally {
    pending.value = false;
  }
}

async function move(index, direction) {
  const targetIndex = index + direction;
  if (targetIndex < 0 || targetIndex >= tools.value.length) return;
  const reordered = [...tools.value];
  const [removed] = reordered.splice(index, 1);
  reordered.splice(targetIndex, 0, removed);

  pending.value = true;
  try {
    await $fetch("/api/admin/tools/reorder", {
      method: "POST",
      body: { ids: reordered.map((t) => t.id) },
    });
    await refresh();
  } catch (err) {
    alert(err?.data?.statusMessage || "Failed to reorder tools.");
  } finally {
    pending.value = false;
  }
}
</script>

<template>
  <div class="space-y-8">
    <div
      class="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-8"
    >
      <div>
        <p class="font-mono text-xs uppercase tracking-[0.16em] text-mute">
          Management
        </p>
        <h1
          class="mt-2 font-serif text-4xl tracking-tight text-white md:text-5xl"
        >
          Engineering Tools
        </h1>
        <p class="mt-2 text-mute">
          Configure technologies, categories, official links, and display order.
        </p>
      </div>
      <button v-if="!editing" type="button" class="btn" @click="startNew">
        + Add Tool
      </button>
    </div>

    <!-- FORM MODAL / INLINE FORM -->
    <div v-if="editing" class="border border-line bg-panel p-6">
      <div class="border-b border-line pb-4 mb-6">
        <h2 class="font-serif text-2xl text-white">
          {{ editing === "new" ? "Add New Tool" : "Edit Tool" }}
        </h2>
      </div>

      <form class="space-y-6 max-w-2xl" @submit.prevent="saveTool">
        <div
          v-if="errorMsg"
          class="border border-line bg-black p-3 font-mono text-xs text-zinc-300"
          role="alert"
        >
          {{ errorMsg }}
        </div>

        <div class="grid gap-6 sm:grid-cols-2">
          <div>
            <label
              class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
              for="toolName"
            >
              Tool / Language Name *
            </label>
            <input
              id="toolName"
              v-model="toolForm.name"
              type="text"
              required
              class="field mt-2"
              :aria-invalid="Boolean(fields.name)"
            />
            <p v-if="fields.name" class="mt-1 font-mono text-xs text-zinc-400">
              {{ fields.name }}
            </p>
          </div>

          <div>
            <label
              class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
              for="toolCategory"
            >
              Category *
            </label>
            <input
              id="toolCategory"
              v-model="toolForm.category"
              type="text"
              required
              placeholder="AI & Backend, Interface Engineering, etc."
              class="field mt-2"
              :aria-invalid="Boolean(fields.category)"
            />
            <p
              v-if="fields.category"
              class="mt-1 font-mono text-xs text-zinc-400"
            >
              {{ fields.category }}
            </p>
          </div>
        </div>

        <div>
          <label
            class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
            for="toolDesc"
          >
            Description *
          </label>
          <input
            id="toolDesc"
            v-model="toolForm.description"
            type="text"
            required
            placeholder="How you apply this tool..."
            class="field mt-2"
            :aria-invalid="Boolean(fields.description)"
          />
          <p
            v-if="fields.description"
            class="mt-1 font-mono text-xs text-zinc-400"
          >
            {{ fields.description }}
          </p>
        </div>

        <div class="grid gap-6 sm:grid-cols-2">
          <div>
            <label
              class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
              for="toolWebsite"
            >
              Website URL *
            </label>
            <input
              id="toolWebsite"
              v-model="toolForm.websiteUrl"
              type="url"
              required
              placeholder="https://..."
              class="field mt-2"
              :aria-invalid="Boolean(fields.websiteUrl)"
            />
            <p
              v-if="fields.websiteUrl"
              class="mt-1 font-mono text-xs text-zinc-400"
            >
              {{ fields.websiteUrl }}
            </p>
          </div>

          <div>
            <label
              class="block font-mono text-xs uppercase tracking-[0.12em] text-mute"
              for="toolDocs"
            >
              Documentation URL (Optional)
            </label>
            <input
              id="toolDocs"
              v-model="toolForm.docsUrl"
              type="url"
              placeholder="https://..."
              class="field mt-2"
              :aria-invalid="Boolean(fields.docsUrl)"
            />
            <p
              v-if="fields.docsUrl"
              class="mt-1 font-mono text-xs text-zinc-400"
            >
              {{ fields.docsUrl }}
            </p>
          </div>
        </div>

        <div class="flex items-center gap-4 pt-4 border-t border-line">
          <button type="submit" class="btn" :disabled="pending">
            {{ pending ? "Saving..." : "Save Tool" }}
          </button>
          <button type="button" class="btn-quiet btn" @click="cancel">
            Cancel
          </button>
        </div>
      </form>
    </div>

    <!-- LIST OF TOOLS -->
    <div
      v-if="!tools.length"
      class="border border-line bg-panel p-12 text-center"
    >
      <p class="text-mute">No tools added yet.</p>
    </div>

    <div v-else class="overflow-x-auto border border-line">
      <table class="w-full text-left font-sans text-sm">
        <thead
          class="border-b border-line bg-panel font-mono text-[0.68rem] uppercase tracking-[0.14em] text-mute"
        >
          <tr>
            <th class="px-5 py-4">Order</th>
            <th class="px-5 py-4">Tool</th>
            <th class="px-5 py-4">Category</th>
            <th class="px-5 py-4">Description</th>
            <th class="px-5 py-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-line">
          <tr
            v-for="(tool, index) in tools"
            :key="tool.id"
            class="hover:bg-[#0a0a0a]"
          >
            <td class="px-5 py-4 font-mono text-xs text-mute">
              <div class="flex items-center gap-1">
                <span>{{ index + 1 }}</span>
                <div class="ml-2 flex flex-col">
                  <button
                    type="button"
                    class="text-[0.65rem] hover:text-white"
                    :disabled="index === 0 || pending"
                    @click="move(index, -1)"
                  >
                    ▲
                  </button>
                  <button
                    type="button"
                    class="text-[0.65rem] hover:text-white"
                    :disabled="index === tools.length - 1 || pending"
                    @click="move(index, 1)"
                  >
                    ▼
                  </button>
                </div>
              </div>
            </td>
            <td class="px-5 py-4">
              <a
                :href="tool.websiteUrl"
                target="_blank"
                class="font-medium text-white hover:underline"
              >
                {{ tool.name }} ↗
              </a>
              <div v-if="tool.docsUrl" class="mt-1">
                <a
                  :href="tool.docsUrl"
                  target="_blank"
                  class="font-mono text-xs text-mute hover:text-white"
                >
                  Docs ↗
                </a>
              </div>
            </td>
            <td class="px-5 py-4 font-mono text-xs text-zinc-300">
              {{ tool.category }}
            </td>
            <td class="px-5 py-4 max-w-md text-xs text-mute">
              {{ tool.description }}
            </td>
            <td class="px-5 py-4 text-right font-mono text-xs">
              <div class="flex items-center justify-end gap-3">
                <button
                  type="button"
                  class="link text-white"
                  @click="startEdit(tool)"
                >
                  Edit
                </button>
                <button
                  type="button"
                  class="link text-zinc-400 hover:text-white"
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
