<script setup>
import { useReveal } from "~/composables/useMotion.js";
import { useSiteSeo } from "~/composables/useSiteSeo.js";

const route = useRoute();
const slug = route.params.slug;

const { data, error } = await useFetch(`/api/public/projects/${slug}`);

if (error.value || !data.value) {
  throw createError({
    statusCode: error.value?.statusCode || 404,
    statusMessage: error.value?.statusMessage || "Project not found.",
  });
}

const page = computed(() => data.value || {});
const profile = computed(() => page.value.profile || {});
const project = computed(() => page.value.project || {});
const related = computed(() => page.value.related || []);

useSiteSeo(computed(() => page.value.seo));

const mainRef = ref(null);
useReveal(mainRef);
</script>

<template>
  <SiteFrame :name="profile.displayName || 'Danni Flaire'">
    <div ref="mainRef">
      <ProjectArticle :project="project" :related="related" />
    </div>
  </SiteFrame>
</template>
