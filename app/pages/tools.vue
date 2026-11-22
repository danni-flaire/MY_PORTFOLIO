<script setup>
import { useReveal } from "~/composables/useMotion.js";
import { useSiteSeo } from "~/composables/useSiteSeo.js";

const { fetchTools } = useContent();
const data = await fetchTools();

const page = computed(() => data.value || {});
const profile = computed(() => page.value.profile || {});
const tools = computed(() => page.value.tools || []);

useSiteSeo(computed(() => page.value.seo));

const mainRef = ref(null);
useReveal(mainRef);
</script>

<template>
  <SiteFrame :name="profile.displayName || 'Danni Flaire'">
    <div ref="mainRef" class="container" style="padding-top: 3rem; padding-bottom: 8rem;">
      <!-- Breadcrumb -->
      <nav class="breadcrumb" aria-label="Breadcrumb">
        <NuxtLink to="/" class="link">Home</NuxtLink>
        <span aria-hidden="true">/</span>
        <span class="breadcrumb__current">Tools</span>
      </nav>

      <!-- Page Header -->
      <header class="page-header" data-reveal>
        <p class="page-header__label">Stack &amp; Technologies</p>
        <h1 class="page-header__title">Tools &amp; Infrastructure</h1>
        <p class="page-header__desc">
          The verified tools, runtimes, frameworks, and cloud platforms utilized across production software development, AI model orchestration, and data engineering.
        </p>
      </header>

      <!-- Tools Group Listing -->
      <div data-reveal style="margin-top: 2rem;">
        <ToolGroups :tools="tools" />
      </div>
    </div>
  </SiteFrame>
</template>
