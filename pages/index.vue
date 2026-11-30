<script setup>
const { fetchHome } = useContent();
const { data, error } = await fetchHome();

const profile = computed(() => data.value?.profile || {});
const projects = computed(() => data.value?.projects || []);
const tools = computed(() => data.value?.tools || []);
const experiences = computed(() => data.value?.experiences || []);
const metrics = computed(() => data.value?.metrics || []);
const marqueeItems = computed(() => data.value?.marqueeItems || []);
const sectionSettings = computed(() => data.value?.sectionSettings || {});
const seo = computed(() => data.value?.seo || {});

useHead(() => {
  if (!seo.value) return {};
  return {
    title: seo.value.title || "Danni Flaire — Software Engineer & AI Engineer",
    meta: [
      { name: "description", content: seo.value.description },
      { property: "og:title", content: seo.value.ogTitle || seo.value.title },
      {
        property: "og:description",
        content: seo.value.ogDescription || seo.value.description,
      },
      { property: "og:type", content: "website" },
      { property: "og:url", content: seo.value.url },
      ...(seo.value.googleVerification
        ? [
            {
              name: "google-site-verification",
              content: seo.value.googleVerification,
            },
          ]
        : []),
      ...(seo.value.bingVerification
        ? [{ name: "msvalidate.01", content: seo.value.bingVerification }]
        : []),
    ],
    link: [{ rel: "canonical", href: seo.value.url }],
    script: seo.value.jsonLd
      ? [
          {
            type: "application/ld+json",
            innerHTML: seo.value.jsonLd,
          },
        ]
      : [],
  };
});
</script>

<template>
  <div class="home-page">
    <HeroSection :profile="profile" />
    <BuiltMarqueeSection :items="marqueeItems" :section-settings="sectionSettings" />
    <MetricsSection :metrics="metrics" :section-settings="sectionSettings" />
    <ExperienceTimeline :experiences="experiences" />
    <ProjectsList :projects="projects" :show-view-all="true" />
    <ToolsGrid :tools="tools" :show-view-all="true" />
    <AboutBrief :profile="profile" :show-full-link="true" />
    <ContactStrip :profile="profile" />
  </div>
</template>
