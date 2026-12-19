<script setup>
const props = defineProps({
  variant: {
    type: String,
    default: "ml",
    validator: (v) => ["ml", "rag"].includes(v),
  },
});

const rootEl = ref(null);

const config = computed(() => {
  if (props.variant === "rag") {
    return {
      eyebrow: "RAG Architecture",
      title: "Retrieval-Augmented Generation Pipeline",
      steps: [
        { label: "PDF", sub: "Source" },
        { label: "Parsing", sub: "Extract" },
        { label: "Chunking", sub: "Split" },
        { label: "Embeddings", sub: "Vectors" },
        { label: "Vector DB", sub: "Qdrant" },
        { label: "Retrieval", sub: "Top-K" },
        { label: "LLM", sub: "Generate" },
        { label: "Response", sub: "Grounded" },
      ],
    };
  }
  return {
    eyebrow: "ML Pipeline",
    title: "End-to-End Machine Learning Workflow",
    steps: [
      { label: "Dataset", sub: "Raw Data" },
      { label: "Cleaning", sub: "Preprocess" },
      { label: "Features", sub: "Engineer" },
      { label: "Training", sub: "Fit Model" },
      { label: "Evaluation", sub: "Validate" },
      { label: "Inference", sub: "Serve API" },
    ],
  };
});

onMounted(async () => {
  if (!import.meta.client || !rootEl.value) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;

  try {
    const { gsap } = await import("gsap");
    const nodes = rootEl.value.querySelectorAll(".pipeline-node");
    const arrows = rootEl.value.querySelectorAll(".pipeline-connector");
    gsap.fromTo(
      nodes,
      { opacity: 0.25, y: 6 },
      {
        opacity: 1,
        y: 0,
        duration: 0.45,
        stagger: 0.08,
        ease: "power2.out",
      },
    );
    gsap.fromTo(
      arrows,
      { opacity: 0.15 },
      {
        opacity: 1,
        duration: 0.35,
        stagger: 0.08,
        delay: 0.1,
        ease: "power2.out",
      },
    );
  } catch {
    // Keep diagram fully visible if animation fails to load
  }
});
</script>

<template>
  <figure ref="rootEl" class="pipeline-card" :aria-label="config.title">
    <figcaption class="pipeline-head">
      <span class="pipeline-eyebrow">{{ config.eyebrow }}</span>
      <span class="pipeline-title">{{ config.title }}</span>
    </figcaption>

    <div class="pipeline-scroll">
      <ol class="pipeline-track" :style="{ '--steps': config.steps.length }">
        <li
          v-for="(step, idx) in config.steps"
          :key="step.label"
          class="pipeline-step"
        >
          <div class="pipeline-node">
            <span class="node-index">{{ String(idx + 1).padStart(2, "0") }}</span>
            <span class="node-label">{{ step.label }}</span>
            <span class="node-sub">{{ step.sub }}</span>
          </div>
          <svg
            v-if="idx < config.steps.length - 1"
            class="pipeline-connector"
            viewBox="0 0 28 12"
            fill="none"
            aria-hidden="true"
          >
            <line x1="0" y1="6" x2="23" y2="6" stroke="currentColor" stroke-width="1.2" />
            <polyline points="18,2 24,6 18,10" stroke="currentColor" stroke-width="1.2" fill="none" />
          </svg>
        </li>
      </ol>
    </div>
  </figure>
</template>

<style scoped>
.pipeline-card {
  border: 1px solid var(--border-subtle);
  border-radius: 16px;
  background: var(--bg-secondary);
  padding: 1.75rem;
}

.pipeline-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem 1rem;
  margin-bottom: 1.25rem;
  padding-bottom: 0.9rem;
  border-bottom: 1px solid var(--border-subtle);
}

.pipeline-eyebrow {
  font-family: var(--font-mono);
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--text-muted);
}

.pipeline-title {
  font-family: var(--font-sans);
  font-size: 0.95rem;
  font-weight: 500;
  color: var(--text-primary);
}

.pipeline-scroll {
  overflow-x: auto;
  padding-bottom: 0.25rem;
}

.pipeline-track {
  display: flex;
  align-items: center;
  min-width: max-content;
  list-style: none;
  margin: 0;
  padding: 0;
}

.pipeline-step {
  display: flex;
  align-items: center;
}

.pipeline-node {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  min-width: 112px;
  padding: 0.85rem 0.95rem;
  border-radius: 12px;
  border: 1px solid var(--border-subtle);
  background: var(--bg-primary);
}

.node-index {
  font-family: var(--font-mono);
  font-size: 0.62rem;
  color: var(--text-muted);
}

.node-label {
  font-family: var(--font-sans);
  font-size: 0.82rem;
  font-weight: 600;
  color: var(--text-primary);
  white-space: nowrap;
}

.node-sub {
  font-family: var(--font-mono);
  font-size: 0.65rem;
  color: var(--text-secondary);
  white-space: nowrap;
}

.pipeline-connector {
  width: 28px;
  height: 12px;
  color: var(--text-muted);
  flex-shrink: 0;
}

@media (prefers-reduced-motion: reduce) {
  .pipeline-node,
  .pipeline-connector {
    opacity: 1 !important;
    transform: none !important;
  }
}
</style>
