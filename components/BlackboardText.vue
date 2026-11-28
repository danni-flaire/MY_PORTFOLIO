<script setup>
import { gsap } from 'gsap'
import { TextPlugin } from 'gsap/TextPlugin'
import { computed, onMounted, ref } from 'vue'

// Register the TextPlugin
gsap.registerPlugin(TextPlugin)

const props = defineProps({
  title: {
    type: String,
    default: 'Danni Flaire'
  },
  color: {
    type: String,
    default: '#e8d5b6'
  },
  background: {
    type: String,
    default: 'linear-gradient(135deg, #2c3e50 0%, #4a5c6e 100%)'
  }
})

const styleObj = computed(() => {
  const bg = props.background || 'linear-gradient(135deg, #2c3e50 0%, #4a5c6e 100%)'
  const borderColor = props.color === '#e8d5b6' ? '#1a252f' : 'rgba(' + hexToRgb(props.color).join(',') + ', 0.3)'
  return {
    background: bg,
    borderColor: borderColor
  }
})

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result ? [
    parseInt(result[1], 16),
    parseInt(result[2], 16),
    parseInt(result[3], 16)
  ] : [255, 255, 255]
}

const titleElement = ref(null)

// Initialize the writing animation when component mounts
onMounted(() => {
  if (!import.meta.client) return
  
  const el = titleElement.value
  if (!el) return
  
  // Set initial state - empty
  el.textContent = ''
  el.style.color = props.color
  
  // Write the title letter by letter using GSAP TextPlugin
  gsap.fromTo(
    el,
    { text: '' },
    {
      text: props.title,
      duration: 3,
      ease: 'power2.out',
      splitBy: 'chars',
    }
  )
})
</script>

<template>
  <div class="blackboard-container">
    <div class="blackboard" :style="styleObj">
      <h2 class="blackboard-title">
        <span class="letters" ref="titleElement"></span>
      </h2>
    </div>
  </div>
</template>

<style scoped>
.blackboard-container {
  width: 100%;
  max-width: 800px;
  margin: 0 auto;
  padding: 4rem 2rem;
}

.blackboard {
  width: 100%;
  border: 2px solid rgba(255,255,255,0.3);
  border-radius: 8px;
  padding: 3rem 2rem;
  position: relative;
  overflow: hidden;
  transition: border-color 0.3s ease;
}

.blackboard::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: 
    linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px);
  background-size: 50px 50px;
  pointer-events: none;
  z-index: 1;
}

.blackboard-title {
  position: relative;
  z-index: 2;
  color: var(--title-color, var(--text-primary));
  font-family: 'Georgia', serif;
  font-size: clamp(2rem, 6vw, 3.5rem);
  font-weight: 400;
  line-height: 1.3;
  letter-spacing: 0.05em;
  text-shadow: 0 0 20px rgba(232, 213, 182, 0.5);
  margin: 0;
  overflow: hidden;
}

.letters {
  display: inline-block;
}

.char {
  display: inline-block;
  transition: opacity 0.3s ease;
}

.char-final {
  display: inline-block;
}
</style>