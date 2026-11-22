<script setup>
/**
 * StatusTerminal — Animated terminal-style status display.
 * Cycles through status messages with typing animation.
 */
const props = defineProps({
  messages: {
    type: Array,
    default: () => [
      "Building intelligent systems",
      "Exploring LLM engineering",
      "Shipping software",
    ],
  },
});

const currentIndex = ref(0);
const displayText = ref("");
const isTyping = ref(true);
let interval = null;

function typeMessage() {
  const msg = props.messages[currentIndex.value] || "";
  let charIndex = 0;
  displayText.value = "";
  isTyping.value = true;

  if (interval) clearInterval(interval);

  interval = setInterval(() => {
    if (charIndex < msg.length) {
      displayText.value = msg.slice(0, charIndex + 1);
      charIndex++;
    } else {
      clearInterval(interval);
      isTyping.value = false;
      setTimeout(() => {
        currentIndex.value = (currentIndex.value + 1) % props.messages.length;
        typeMessage();
      }, 2500);
    }
  }, 40);
}

onMounted(() => {
  if (!document.documentElement.classList.contains("reduce")) {
    typeMessage();
  } else {
    displayText.value = props.messages[0] || "";
  }
});

onBeforeUnmount(() => {
  if (interval) clearInterval(interval);
});
</script>

<template>
  <div class="status-terminal">
    <div class="status-terminal__header">System Status</div>
    <div class="status-terminal__line">
      {{ displayText }}<span v-if="isTyping" style="opacity: 0.5;">_</span>
    </div>
  </div>
</template>
