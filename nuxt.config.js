import { fileURLToPath } from "node:url";

const securityHeaders = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "DENY",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
};

export default defineNuxtConfig({
  compatibilityDate: "2026-11-21",
  devtools: { enabled: false },
  alias: {
    "#shared": fileURLToPath(new URL("./shared", import.meta.url)),
  },
  css: ["~/assets/css/main.css"],
  app: {
    head: {
      htmlAttrs: { lang: "en" },
      title: "Danni Flaire — Software Engineer & AI Engineer",
      meta: [
        { charset: "utf-8" },
        {
          name: "description",
          content: "Danni Flaire is a software engineer building practical AI applications, structured data tools, and clear backend APIs. Explore projects, technical decisions, and implementation details.",
        },
        { property: "og:site_name", content: "Danni Flaire — Software Engineer" },
        { name: "twitter:card", content: "summary_large_image" },
        {
          name: "viewport",
          content: "width=device-width, initial-scale=1, viewport-fit=cover",
        },
        { name: "theme-color", content: "#000000" },
        { name: "color-scheme", content: "light dark" },
        { name: "format-detection", content: "telephone=no" },
      ],
      link: [
        { rel: "icon", href: "/icon.png", type: "image/png" },
        { rel: "apple-touch-icon", href: "/icon.png" },
        { rel: "alternate", type: "text/plain", href: "/llms.txt", title: "LLM site summary" },
        { rel: "alternate", type: "text/plain", href: "/llms-full.txt", title: "LLM full site context" },
        { rel: "sitemap", type: "application/xml", href: "/sitemap.xml", title: "Sitemap" },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        {
          rel: "preconnect",
          href: "https://fonts.gstatic.com",
          crossorigin: "",
        },
        // Load Google Fonts without blocking first paint; stylesheet applies
        // once it arrives, then falls back to system fonts meanwhile.
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Geist:wght@300;400;500;600;700&family=Geist+Mono:wght@400;500&family=Instrument+Serif&display=swap",
          media: "print",
          onload: "this.media='all'",
        },
      ],
      script: [
        {
          children: `(function(){
            try {
              window.__dfToggleTheme = function() {
                try {
                  var current = document.documentElement.getAttribute('data-theme') || 'dark';
                  var next = current === 'dark' ? 'light' : 'dark';
                  document.documentElement.setAttribute('data-theme', next);
                  document.documentElement.classList.remove('light', 'dark');
                  document.documentElement.classList.add(next);
                  localStorage.setItem('df_theme', next);
                  window.dispatchEvent(new CustomEvent('theme-change', { detail: { theme: next } }));
                } catch(e) {}
              };
              var stored = localStorage.getItem('df_theme');
              var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
              var theme = stored ? stored : (prefersDark ? 'dark' : 'light');
              document.documentElement.setAttribute('data-theme', theme);
              document.documentElement.classList.add(theme);
              if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                document.documentElement.classList.add('reduce');
              }
            } catch(e) {}
          })();`,
          tagPosition: "head",
        },
      ],
    },
  },
  runtimeConfig: {
    sessionSecret:
      process.env.SESSION_SECRET || process.env.NUXT_SESSION_SECRET || "",
    googleSiteVerification: "a6ec85b552cbf948",
    bingSiteVerification: "",
    public: {
      siteUrl: "https://danni-flaire.vercel.app",
    },
  },
  routeRules: {
    "/**": {
      headers: {
        ...securityHeaders,
        "Cache-Control": "public, max-age=0, must-revalidate, no-store",
      },
    },
    "/_nuxt/**": {
      headers: { "Cache-Control": "public, max-age=31536000, immutable" },
    },
    "/admin/**": {
      ssr: false,
      headers: {
        ...securityHeaders,
        "X-Robots-Tag": "noindex, nofollow",
        "Cache-Control": "private, no-store",
      },
    },
    "/api/**": {
      headers: {
        ...securityHeaders,
        "Cache-Control": "private, no-store",
      },
    },
  },
});
