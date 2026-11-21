export function useSiteSeo(source) {
  const seo = computed(() => unref(source) || {});

  useSeoMeta({
    title: () => seo.value.title || "Danni Flaire",
    description: () => seo.value.description || "",
    ogTitle: () => seo.value.ogTitle || seo.value.title || "",
    ogDescription: () => seo.value.ogDescription || seo.value.description || "",
    ogType: () => seo.value.ogType || "website",
    ogUrl: () => seo.value.url || "",
    twitterCard: "summary",
    twitterTitle: () => seo.value.ogTitle || seo.value.title || "",
    twitterDescription: () => seo.value.ogDescription || seo.value.description || "",
    robots: () => (seo.value.indexable === false ? "noindex, nofollow" : "index, follow"),
  });

  useHead(() => {
    const meta = [];
    if (seo.value.googleVerification) {
      meta.push({ name: "google-site-verification", content: seo.value.googleVerification });
    }
    if (seo.value.bingVerification) {
      meta.push({ name: "msvalidate.01", content: seo.value.bingVerification });
    }
    return {
      link: seo.value.url ? [{ rel: "canonical", href: seo.value.url }] : [],
      meta,
      script: seo.value.jsonLd
        ? [{ type: "application/ld+json", key: "ldjson", innerHTML: seo.value.jsonLd }]
        : [],
    };
  });
}
