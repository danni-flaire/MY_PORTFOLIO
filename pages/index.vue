<script setup>
const { fetchHome } = useContent();
const { data, error } = await fetchHome();

const profile = computed(() => data.value?.profile || {});
const projects = computed(() => data.value?.projects || []);
const writing = computed(() => data.value?.writing || []);
const featuredProjects = computed(() => {
  const featured = projects.value.filter((project) => project.featured);
  const source = featured.length ? featured : projects.value;
  return source.slice(0, 3);
});
const featuredProject = computed(
  () => featuredProjects.value[0] || projects.value[0],
);
const heroMedia = computed(() =>
  featuredProject.value?.media?.length
    ? featuredProject.value.media
    : profile.value.heroMedia || [],
);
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
      ...(seo.value.socialImage ? [{ property: "og:image", content: seo.value.socialImage }] : []),
      { name: "twitter:card", content: seo.value.socialImage ? "summary_large_image" : "summary" },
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
    <HeroSection :profile="profile" :featured-media="heroMedia" />
    <ProjectsList
      :projects="featuredProjects"
      :max-items="3"
      variant="cards"
      :show-view-all="true"
    />
    <ToolsGrid :tools="tools" variant="compact" :show-view-all="true" />
    <ContactStrip :profile="profile" />
  </div>
</template>
