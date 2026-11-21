import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";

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
  vite: {
    plugins: [tailwindcss()],
  },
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
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        { rel: "preconnect", href: "https://fonts.gstatic.com", crossorigin: "" },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Instrument+Sans:ital,wght@0,400;0,500;0,600;1,400&family=Instrument+Serif:ital@0;1&display=swap",
        },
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
