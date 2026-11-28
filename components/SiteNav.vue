<script setup>
defineOptions(SiteNav, { inheritAttrs: false })

const props = defineProps({
  currentSection: {
    type: String,
    default: 'home',
  },
  sections: {
    type: Array,
    default: () => [
      { id: 'home', label: 'Home' },
      { id: 'about', label: 'About' },
      { id: 'projects', label: 'Projects' },
      { id: 'tools', label: 'Tools' },
      { id: 'contact', label: 'Contact' },
    ],
  },
})

const emit = defineEmits(['click'])

function handleClick(id) {
  emit('click', id)
}

// Mobile nav state
const isMobile = ref(window.innerWidth < 48)

function openMobileNav() {
  isMobile.value = true
}

// Close mobile nav on resize
onMounted(() => {
  const handleResize = () => {
    isMobile.value = window.innerWidth < 48
  }
  window.addEventListener('resize', handleResize)
})

watch(isMobile, (val) => {
  if (!val) {
    document.body.style.overflow = ''
  }
})
</script>

<template>
  <nav class="site-nav" aria-label="Main navigation" role="navigation">
    <div class="site-nav__inner container">
      <div class="site-nav__logo">Danni Flaire</div>
      
      <div class="site-nav__links">
        <a
          class="site-nav__link"
          :class="{ 'site-nav__link--active': currentSection === section.id }"
          :data-section-id="section.id"
          @click="handleClick(section.id)"
          :aria-current="currentSection === section.id ? 'page' : undefined"
        >
          {{ section.label }}
        </a>
      </div>
      
      <button 
        class="site-nav__toggle"
        @click="openMobileNav"
        aria-controls="mobile-nav"
        :aria-expanded="isMobile"
      >
        Menu
      </button>
    </div>
  </nav>

  <!-- Mobile Nav -->
  <div 
    v-if="isMobile"
    class="mobile-nav"
    :aria-hidden="false"
    role="dialog"
    aria-modal="false"
  >
    <a
      class="mobile-nav__link"
      v-for="(section, index) in sections"
      :key="section.id"
      :data-section-id="section.id"
      @click="handleClick(section.id)"
    >
      {{ section.label }}
    </a>
  </div>
</template>

<style scoped>
.site-nav {
  position: sticky;
  top: 0;
  z-index: 50;
  background: var(--bg);
  transition: border-color var(--transition);
}
.site-nav--scrolled {
  border-bottom: 1px solid var(--border);
}

.site-nav__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 3rem;
  max-width: var(--max-w);
  margin: 0 auto;
  padding: 0 var(--px);
}

.site-nav__logo {
  font-family: 'Space Grotesk', sans-serif;
  font-weight: 500;
  font-size: 0.9375rem;
  letter-spacing: -0.01em;
  color: var(--text-primary);
}

.site-nav__links {
  display: none;
  align-items: center;
  gap: 1rem;
}
@media (min-width: 48rem) {
  .site-nav__links {
    display: flex;
  }
}

.site-nav__link {
  font-family: 'Space Grotesk', sans-serif;
  font-size: 0.875rem;
  color: var(--text-secondary);
  transition: color var(--transition);
  position: relative;
}
.site-nav__link:hover {
  color: var(--accent);
}
.site-nav__link--active {
  color: var(--accent);
}
.site-nav__link--active::after {
  content: '';
  position: absolute;
  bottom: -0.25rem;
  left: 0;
  width: 100%;
  height: 2px;
  background: var(--accent);
}

.site-nav__toggle {
  font-family: 'JetBrains Mono', ui-monospace, 'SF Mono', monospace;
  font-size: 0.625rem;
  text-transform: uppercase;
  letter-spacing: 0.14em;
  display: block;
  color: var(--text-secondary);
}
@media (min-width: 48rem) {
  .site-nav__toggle {
    display: none;
  }
}

.mobile-nav {
  position: fixed;
  inset: 0;
  z-index: 40;
  background: var(--bg);
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: var(--space-xl) var(--px);
  overflow-y: auto;
}
.mobile-nav__link {
  display: block;
  font-family: 'Space Grotesk', sans-serif;
  font-size: clamp(2rem, 5vw, 3rem);
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.3;
  color: var(--text-primary);
  opacity: 0;
  transform: translateY(20px);
  transition: opacity var(--transition), transform var(--transition);
  padding: 1rem 0;
}
.mobile-nav__link--visible {
  opacity: 1;
  transform: translateY(0);
}
.mobile-nav__link:hover {
  color: var(--accent);
}
</style>