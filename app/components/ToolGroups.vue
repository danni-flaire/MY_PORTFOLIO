<script setup>
const props = defineProps({
  tools: { type: Array, default: () => [] },
});

const groups = computed(() => {
  const order = [];
  const map = new Map();
  for (const tool of props.tools) {
    if (!map.has(tool.category)) {
      map.set(tool.category, []);
      order.push(tool.category);
    }
    map.get(tool.category).push(tool);
  }
  return order.map((category) => ({ category, tools: map.get(category) }));
});
</script>

<template>
  <div v-if="!groups.length" style="padding: 2rem 0; opacity: 0.5; font-family: var(--font-mono); font-size: 0.8125rem;">
    Tools catalog will be populated shortly.
  </div>
  <div v-else style="display: flex; flex-direction: column; gap: 3.5rem;">
    <section v-for="group in groups" :key="group.category">
      <div style="border-bottom: 1px solid var(--border-dim); padding-bottom: 0.75rem; margin-bottom: 1rem;">
        <h3 class="label" style="opacity: 0.5;">
          {{ group.category }}
        </h3>
      </div>
      <div>
        <article
          v-for="tool in group.tools"
          :key="tool.id"
          class="tool-row"
        >
          <div class="tool-row__name">
            <a :href="tool.websiteUrl" target="_blank" rel="noopener noreferrer" class="link">
              {{ tool.name }} ↗
            </a>
          </div>
          <p class="tool-row__desc">
            {{ tool.description }}
          </p>
          <div style="font-family: var(--font-mono); font-size: 0.6875rem;">
            <a
              v-if="tool.docsUrl"
              :href="tool.docsUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="link"
              style="opacity: 0.6;"
            >
              Docs ↗
            </a>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>
