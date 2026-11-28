import { createResolver } from "@nuxt/kit";
import tailwindcss from "@tailwindcss/vite";
import type { BundledLanguage } from "shiki";

const resolver = createResolver(import.meta.url);

const langs: BundledLanguage[] = [
  "json",
  "js",
  "ts",
  "css",
  "html",
  "md",
  "yaml",
  "vue",
  "vue-html",
  "bash",
  "sh",
  "typescript",
  "javascript",
  "svelte",
  "tsx",
  "jsx",
  "prisma",
  "sql",
  "docker",
  "dockerfile",
  "python",
];

export default defineNuxtConfig({
  devtools: { enabled: true },
  compatibilityDate: "latest",
  // Point crawlers at the custom sitemap route (robots resolves it against `site.url`)
  robots: { sitemap: "/sitemap.xml" },
  modules: [
    // Must run first: it sets defaults (llms, site, colorMode...) that the modules below read in their setup
    resolver.resolve("./modules/config"),
    "@nuxtjs/robots",
    "@nuxt/content",
    "@nuxtjs/mdc",
    "@nuxt/fonts",
    "@nuxt/icon",
    "@nuxt/image",
    "reka-ui/nuxt",
    "@nuxtjs/color-mode",
    "motion-v/nuxt",
    "@vueuse/nuxt",
    "nuxt-gtag",
    "nuxt-llms",
    "@nuxtjs/mcp-toolkit",
    "nuxt-og-image",
    "@morev/vue-transitions/nuxt",
    "vue-sonner/nuxt",
    resolver.resolve("./modules/routing"),
    resolver.resolve("./modules/css"),
    resolver.resolve("./modules/custom-icons"),
    resolver.resolve("./modules/prose-component-meta"),
    resolver.resolve("./modules/skills"),
    resolver.resolve("./modules/markdown-rewrite"),
    // Keep last: it rewrites optimizeDeps entries that the modules above add
    resolver.resolve("./modules/optimize-deps"),
  ],

  mdc: {
    highlight: { langs, noApiRoute: false },
  },

  content: {
    build: {
      markdown: {
        toc: { depth: 4, searchDepth: 4 },
        highlight: { langs },
        // Cache marker: bump it to invalidate parsed pages when the package manager rewrite changes.
        // Spread so it is not checked against the markdown options type.
        ...({ __docdPackageManagerTransform: 2 } as object),
      },
    },
    experimental: { sqliteConnector: "native" },
  },

  imports: {
    imports: [
      { from: "tailwind-variants", name: "tv" },
      { from: "tailwind-variants", name: "VariantProps", type: true },
      { from: "vue-sonner", name: "toast", as: "useSonner" },
    ],
  },

  icon: {
    clientBundle: { scan: true, sizeLimitKb: 0 },
    mode: "svg",
    class: "shrink-0",
    fetchTimeout: 2000,
    serverBundle: "local",
  },
  css: [
    resolver.resolve("./app/assets/css/tailwind.css"),
    resolver.resolve("./app/assets/css/theme.css"),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
  typescript: {
    // With isolated installs (bun/pnpm) only the layer can resolve @nuxt/content. Without a path
    // entry the app's generated collection types augment a module the layer files never import,
    // so `Collections` and `DocsCollectionItem` come out empty in type checks. Types only.
    hoist: ["@nuxt/content"],
  },
  nitro: {
    experimental: {
      // The MCP tools call `useEvent()` to query content on the server, which needs async context
      asyncContext: true,
    },
    externals: {
      // `@nuxtjs/mdc` inlines `yaml`, so Nitro bundles a second copy next to the one `remark-mdc` loads.
      // TODO: remove with the Nuxt Content v4 integration.
      external: ["yaml"],
    },
  },
});
