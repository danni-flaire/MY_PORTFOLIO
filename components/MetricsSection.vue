<script setup>
import { computed, onMounted, onBeforeUnmount, ref } from "vue";
import { gsap } from "gsap";

const props = defineProps({
  metrics: {
    type: Array,
    default: () => [],
  },
  sectionSettings: {
    type: Object,
    default: () => ({}),
  },
});

const sectionRef = ref(null);
const animatedOnce = ref(false);

const activeMetrics = computed(() => {
  return (props.metrics || []).filter((m) => Boolean(m && m.isActive));
});

const displayValues = ref([]);

const formatValue = (metric, numericVal) => {
  const dec = metric.decimalPlaces ?? 0;
  const num = Number(numericVal);
  let formattedNumber = num.toFixed(dec);

  if (metric.displayFormat === "compact") {
    if (Math.abs(num) >= 1_000_000_000) {
      formattedNumber = (num / 1_000_000_000).toFixed(dec) + "B";
    } else if (Math.abs(num) >= 1_000_000) {
      formattedNumber = (num / 1_000_000).toFixed(dec) + "M";
    } else if (Math.abs(num) >= 1_000) {
      formattedNumber = (num / 1_000).toFixed(dec) + "k";
    }
  }

  return `${metric.prefix || ""}${formattedNumber}${metric.suffix || ""}`;
};

const prefersReducedMotion = () => {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
};

const initValues = () => {
  displayValues.value = activeMetrics.value.map((m) =>
    formatValue(m, prefersReducedMotion() ? m.value : 0),
  );
};

watch(
  activeMetrics,
  () => {
    initValues();
    if (animatedOnce.value) {
      displayValues.value = activeMetrics.value.map((m) =>
        formatValue(m, m.value),
      );
    }
  },
  { immediate: true, deep: true },
);

const runCountUp = () => {
  if (animatedOnce.value) return;
  animatedOnce.value = true;

  if (prefersReducedMotion()) {
    displayValues.value = activeMetrics.value.map((m) =>
      formatValue(m, m.value),
    );
    return;
  }

  activeMetrics.value.forEach((metric, index) => {
    const counterObj = { val: 0 };
    const durationSec = Math.max(
      0.2,
      (metric.animationDuration || 1400) / 1000,
    );

    gsap.to(counterObj, {
      val: metric.value,
      duration: durationSec,
      ease: "power2.out",
      onUpdate: () => {
        displayValues.value[index] = formatValue(metric, counterObj.val);
      },
      onComplete: () => {
        displayValues.value[index] = formatValue(metric, metric.value);
      },
    });
  });
};

let observer = null;

onMounted(() => {
  if (!import.meta.client || !sectionRef.value) return;

  if (prefersReducedMotion()) {
    runCountUp();
    return;
  }

  if (typeof IntersectionObserver !== "undefined") {
    observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry && entry.isIntersecting) {
          runCountUp();
          if (observer) {
            observer.disconnect();
            observer = null;
          }
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(sectionRef.value);
  } else {
    runCountUp();
  }
});

onBeforeUnmount(() => {
  if (observer) {
    observer.disconnect();
    observer = null;
  }
});
</script>

<template>
  <section
    v-if="activeMetrics.length > 0"
    ref="sectionRef"
    class="metrics-section"
    aria-label="Engineering metrics"
  >
    <div class="container-wide">
      <div class="metrics-header">
        <span v-if="sectionSettings.metricsKicker" class="metrics-kicker font-mono">{{ sectionSettings.metricsKicker }}</span>
        <h2 v-if="sectionSettings.metricsHeading" class="metrics-heading">{{ sectionSettings.metricsHeading }}</h2>
      </div>

      <div
        class="metrics-grid"
        :class="`cols-${Math.min(activeMetrics.length, 4)}`"
      >
        <div
          v-for="(metric, idx) in activeMetrics"
          :key="metric.id || idx"
          class="metric-item"
        >
          <div class="metric-value-wrapper">
            <span class="metric-value font-mono">
              {{ displayValues[idx] || formatValue(metric, metric.value) }}
            </span>
          </div>
          <h3 class="metric-label">{{ metric.label }}</h3>
          <p v-if="metric.description" class="metric-desc">
            {{ metric.description }}
          </p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.metrics-section {
  position: relative;
  padding: 4.5rem 0 4rem;
  border-bottom: 1px solid var(--border-subtle);
  background-color: var(--bg-primary);
}

.metrics-header {
  margin-bottom: 2.75rem;
  max-width: 720px;
}

.metrics-kicker {
  display: block;
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--accent-signal);
  margin-bottom: 0.5rem;
}

.metrics-heading {
  font-family: var(--font-display);
  font-size: clamp(2rem, 3.5vw, 2.75rem);
  font-weight: 400;
  line-height: 1.15;
  color: var(--text-primary);
  letter-spacing: -0.015em;
}

.metrics-grid {
  display: grid;
  gap: 2rem 2.5rem;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
}

.metrics-grid.cols-3 {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.metrics-grid.cols-4 {
  grid-template-columns: repeat(4, minmax(0, 1fr));
}

.metric-item {
  display: flex;
  flex-direction: column;
  padding-top: 1.25rem;
  border-top: 1px solid var(--border-strong);
}

.metric-value-wrapper {
  margin-bottom: 0.5rem;
  min-height: 2.75rem;
  display: flex;
  align-items: baseline;
}

.metric-value {
  font-size: clamp(2.25rem, 3.6vw, 3.25rem);
  font-weight: 600;
  line-height: 1.05;
  color: var(--text-primary);
  letter-spacing: -0.03em;
  font-variant-numeric: tabular-nums;
}

.metric-label {
  font-size: 0.9375rem;
  font-weight: 500;
  color: var(--text-primary);
  margin-bottom: 0.35rem;
}

.metric-desc {
  font-size: 0.8125rem;
  line-height: 1.45;
  color: var(--text-secondary);
}

@media (max-width: 900px) {
  .metrics-grid.cols-3,
  .metrics-grid.cols-4 {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .metrics-section {
    padding: 3.5rem 0 3rem;
  }
  .metrics-header {
    margin-bottom: 2rem;
  }
  .metrics-grid,
  .metrics-grid.cols-3,
  .metrics-grid.cols-4 {
    grid-template-columns: 1fr;
    gap: 1.75rem;
  }
  .metric-item {
    padding-top: 1rem;
  }
}
</style>
