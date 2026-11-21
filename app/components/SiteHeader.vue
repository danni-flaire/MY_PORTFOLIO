<script setup>
const props = defineProps({
  name: { type: String, default: "Danni Flaire" },
});

const route = useRoute();
const open = ref(false);
const scrolled = ref(false);

const links = [
  { href: "/projects", label: "Projects" },
  { href: "/#tools", label: "Tools" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

function close() {
  open.value = false;
}

function onScroll() {
  scrolled.value = window.scrollY > 8;
}

function onKey(event) {
  if (event.key === "Escape") close();
}

watch(() => route.fullPath, close);

watch(open, (value) => {
  if (!import.meta.client) return;
  document.body.style.overflow = value ? "hidden" : "";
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
</script>

<template>
  <header class="sticky top-0 z-40 bg-black" :class="scrolled ? 'border-b border-line' : ''">
    <a class="skip" href="#content">Skip to content</a>
    <div class="mx-auto flex h-16 max-w-[72rem] items-center justify-between px-5 md:px-8">
      <NuxtLink class="font-serif text-xl tracking-tight" to="/" @click="close">{{ props.name }}</NuxtLink>
      <nav class="hidden items-center gap-7 text-sm md:flex" aria-label="Primary">
        <NuxtLink v-for="link in links" :key="link.href" class="link text-mute hover:text-white" :to="link.href">
          {{ link.label }}
        </NuxtLink>
      </nav>
      <button
        class="font-mono text-[0.68rem] uppercase tracking-[0.14em] md:hidden"
        type="button"
        :aria-expanded="open"
        aria-controls="mobile-nav"
        @click="open = !open"
      >
        {{ open ? "Close" : "Menu" }}
      </button>
    </div>
    <div v-if="open" id="mobile-nav" class="fixed inset-0 z-30 bg-black pt-24 md:hidden">
      <nav class="flex flex-col gap-6 px-6" aria-label="Mobile">
        <NuxtLink
          v-for="link in links"
          :key="link.href"
          class="font-serif text-5xl tracking-tight"
          :to="link.href"
          @click="close"
        >
          {{ link.label }}
        </NuxtLink>
      </nav>
    </div>
  </header>
</template>
