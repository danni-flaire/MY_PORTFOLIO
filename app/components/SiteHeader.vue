<script setup>
import { PhGithubLogo, PhLinkedinLogo, PhEnvelope, PhList, PhX } from "@phosphor-icons/vue";

const props = defineProps({
  name: { type: String, default: "Danni Flaire" },
});

const route = useRoute();
const open = ref(false);
const scrolled = ref(false);

const links = [
  { href: "/projects", label: "Projects" },
  { href: "/tools", label: "Tools" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

function close() {
  open.value = false;
}

function onScroll() {
  scrolled.value = window.scrollY > 8;
}

function onKey(e) {
  if (e.key === "Escape") close();
}

watch(() => route.fullPath, close);

watch(open, (val) => {
  if (!import.meta.client) return;
  document.body.style.overflow = val ? "hidden" : "";
});

onMounted(() => {
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("keydown", onKey);
});

onBeforeUnmount(() => {
  window.removeEventListener("scroll", onScroll);
  window.removeEventListener("keydown", onKey);
  document.body.style.overflow = "";
});

/* GSAP mobile menu animation */
const mobileNavRef = ref(null);

watch(open, async (val) => {
  if (!import.meta.client) return;
  await nextTick();
  if (!val || !mobileNavRef.value) return;
  if (document.documentElement.classList.contains("reduce")) return;
  const { $gsap } = useNuxtApp();
  if (!$gsap) return;
  const items = mobileNavRef.value.querySelectorAll(".mobile-nav__link");
  $gsap.fromTo(items,
    { opacity: 0, y: 30 },
    { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, ease: "power3.out" }
  );
});
</script>

<template>
  <header class="site-nav" :class="{ 'site-nav--scrolled': scrolled }">
    <a class="skip-link" href="#content">Skip to content</a>
    <div class="site-nav__inner">
      <NuxtLink class="site-nav__logo" to="/" @click="close">{{ props.name }}</NuxtLink>
      <nav class="site-nav__links" aria-label="Primary">
        <NuxtLink
          v-for="link in links"
          :key="link.href"
          class="site-nav__link"
          :to="link.href"
        >
          {{ link.label }}
        </NuxtLink>
      </nav>
      <button
        class="site-nav__toggle"
        type="button"
        :aria-expanded="open"
        aria-controls="mobile-nav"
        @click="open = !open"
      >
        {{ open ? "Close" : "Menu" }}
      </button>
    </div>

    <div
      v-if="open"
      id="mobile-nav"
      ref="mobileNavRef"
      class="mobile-nav"
    >
      <nav aria-label="Mobile">
        <NuxtLink
          v-for="link in links"
          :key="link.href"
          class="mobile-nav__link"
          :to="link.href"
          @click="close"
        >
          {{ link.label }}
        </NuxtLink>
      </nav>
    </div>
  </header>
</template>
