<script setup>
import { onMounted, ref, watch } from "vue";
import { gsap } from "gsap";
import { TextPlugin } from "gsap/TextPlugin";

if (typeof window !== "undefined") {
  gsap.registerPlugin(TextPlugin);
}

const props = defineProps({
  text: {
    type: String,
    default: "",
  },
  duration: {
    type: Number,
    default: 2.5,
  },
});

const textElement = ref(null);
const cursorVisible = ref(false);
const animationComplete = ref(false);
let reducedMotionQuery;

const runWritingAnimation = () => {
  if (!import.meta.client) return;

  const el = textElement.value;
  if (!el) return;

  const targetText = props.text || "";
  gsap.killTweensOf(el);

  if (reducedMotionQuery?.matches || animationComplete.value) {
    el.textContent = targetText;
    cursorVisible.value = false;
    return;
  }

  el.textContent = "";
  cursorVisible.value = true;

  gsap.to(el, {
    text: {
      value: targetText,
      delimiter: "",
    },
    duration: Math.max(1.2, Math.min(props.duration, targetText.length * 0.03)),
    ease: "none",
    onComplete: () => {
      // Keep cursor blinking for 3s then hide gently
      animationComplete.value = true;
      setTimeout(() => {
        cursorVisible.value = false;
      }, 2500);
    },
  });
};

onMounted(() => {
  reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  runWritingAnimation();
});

watch(() => props.text, () => {
  animationComplete.value = false;
  runWritingAnimation();
});
</script>

<template>
  <p class="focus-summary blackboard-writing-effect" aria-label="Professional summary">
    <span ref="textElement" class="writing-chars"></span>
    <span v-if="cursorVisible" class="chalk-cursor" aria-hidden="true">|</span>
  </p>
</template>

<style scoped>
.blackboard-writing-effect {
  position: relative;
  display: inline-block;
  min-height: 2.8em;
  font-family: var(--font-sans);
  font-size: clamp(1rem, 1.6vw, 1.25rem);
  line-height: 1.65;
  color: var(--text-secondary);
  font-weight: 400;
}

:global([data-theme="light"]) .blackboard-writing-effect {
  color: #2b2b28;
}

:global([data-theme="dark"]) .blackboard-writing-effect {
  color: #c4c4c4;
}

.writing-chars {
  letter-spacing: -0.005em;
  font-feature-settings: "cv02", "cv03", "cv04";
}

.chalk-cursor {
  display: inline-block;
  font-family: var(--font-mono);
  font-weight: 300;
  color: #4ade80;
  margin-left: 2px;
  animation: chalkBlink 0.85s infinite step-start;
  vertical-align: baseline;
}

@keyframes chalkBlink {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0;
  }
}
</style>
