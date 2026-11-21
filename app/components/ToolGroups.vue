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
  <p v-if="!groups.length" class="text-mute">Tools will appear here once they are added.</p>
  <div v-else class="space-y-14">
    <section v-for="group in groups" :key="group.category">
      <h3 class="font-mono text-[0.68rem] uppercase tracking-[0.16em] text-mute">{{ group.category }}</h3>
      <ul class="mt-5 divide-y divide-line border-y border-line">
        <li v-for="tool in group.tools" :key="tool.id" class="grid gap-3 py-5 md:grid-cols-[minmax(0,16rem)_minmax(0,1fr)_auto] md:items-baseline md:gap-8">
          <h4 class="font-serif text-2xl tracking-tight">
            <a class="link" :href="tool.websiteUrl" target="_blank" rel="noopener noreferrer">{{ tool.name }}</a>
          </h4>
          <p class="text-mute">{{ tool.description }}</p>
          <a
            v-if="tool.docsUrl"
            class="link text-sm"
            :href="tool.docsUrl"
            target="_blank"
            rel="noopener noreferrer"
          >Documentation</a>
        </li>
      </ul>
    </section>
  </div>
</template>
