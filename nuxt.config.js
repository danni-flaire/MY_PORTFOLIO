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
      title: "Danni Flaire",
      meta: [
        { charset: "utf-8" },
        {
          name: "viewport",
          content: "width=device-width, initial-scale=1, viewport-fit=cover",
        },
        { name: "theme-color", content: "#000000" },
        { name: "color-scheme", content: "dark" },
        { name: "format-detection", content: "telephone=no" },
      ],
      link: [
        { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      ],
      script: [
        {
          innerHTML:
            "document.documentElement.classList.add('js');try{if(window.matchMedia('(prefers-reduced-motion: reduce)').matches){document.documentElement.classList.add('reduce')}}catch(e){}",
          tagPosition: "head",
        },
      ],
    },
  },
  runtimeConfig: {
    sessionSecret: "",
    googleSiteVerification: "",
    bingSiteVerification: "",
    public: {
      siteUrl: "https://danni-flaire.vercel.app",
    },
  },
  routeRules: {
    "/**": { headers: securityHeaders },
    "/admin/**": {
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
