# docd

## 0.5.5

### Patch Changes

- 0689e38: **No action needed.** If you added a workaround that removes `@vue/devtools-core` and `@vue/devtools-kit` from `vite.optimizeDeps.include`, you can delete it.
  
  **Fixes**
  
  - Apps with `@nuxt/devtools` 4 now load in dev. The layer pre-bundled `@vue/devtools-kit` by name, which picked up the newer version that DevTools 4 installs, so the app failed to hydrate with `does not provide an export named 'addCustomCommand'`. It also logged a `NUXT_B7002` warning for `@vue/devtools-core`. Both entries are now added only when the app has an older `@nuxt/devtools`.
  - Apps without `nuxt-studio` that use an isolated install (pnpm, or bun's isolated linker) no longer log a `NUXT_B7002` warning for `nuxt-studio > slugify`.
  - The Shiki modules used for code highlighting in the browser are now pre-bundled, for the languages, themes and engine your app configures. Vite no longer logs `discovered new dependencies` for them or reloads the page to optimize them.

## 0.5.4

### Patch Changes

- 3529500: Update dependencies, including Mermaid 13 and Nuxt Content 3.17.1.
  
  Mermaid 13 has a new default look: a new colour palette, curved flowchart edges and line hops where edges cross. Diagrams keep the site font.

## 0.5.3

### Patch Changes

- 50429ba: **No action needed.**
  
  **Fixes**
  
  - A docs page no longer shows "Page not found" when you return to it after visiting the home page. This affected the page you first loaded: hard-load a docs page, navigate to `/`, then navigate back to it (production builds, client-side navigation). The search dialog and the docs layout loaded the current page only to read the navigation tree, and refreshed it with the home page's path, which left an empty result under the first page's key. They now load the navigation on its own with the new `useDocNavigation()` composable.

## 0.5.2

### Patch Changes

- 06e28a3: **No action needed.** Apps that have their own `app/pages/index.vue` get a cleaner server log and correct types.

  **Fixes**

  - Apps with their own `app/pages/index.vue` no longer log a server error on every visit to the home page. The `landing` collection is not defined in that case, but the search dialog still queried it on `/`, so every hard load logged `[fatal] [POST] /__nuxt_content/landing/query: Page not found`. The page itself rendered fine. The query is now skipped when the app owns its index page.
  - Type errors in the layer's `docPage.ts` for those apps are gone: `LandingCollectionItem` was not exported, and `"landing"` was not assignable to `"docs"`. The landing item type now resolves to `never` when the collection does not exist.

  Sites that use Docd's built-in landing page are unaffected.

## 0.5.1

### Patch Changes

- 9be735a: **No action needed.** This release only updates dependencies.

  **Dependencies**

  - Nuxt 4.7.1 (`nuxt` and `@nuxt/kit`), `nuxt-og-image` 7.3.1, `@nuxtjs/color-mode` 4.2, `motion-v` 2.14, `@nuxt/icon` 2.6.5, `@nuxt/fonts` 1.2.2, `@nuxtjs/mdc` 0.23.5, `@nuxtjs/mcp-toolkit` 0.24.6, `mermaid` 12.4.1, `shiki` 4.6.1, `tailwind-merge` 3.7.3, `@iconify/utils` 3.1.8 and `@baybreezy/file-extension-icon` 0.0.7.
  - `git-url-parse` 17 (a major release). Docd only reads the owner and repository name from your git remote, and the results are unchanged for https, `ssh://` and scp-style remotes.
  - TypeScript stays on 6, because `vue-tsc` needs the TypeScript 6 API.
  - The starter now requires `nuxt` `^4.7.1`.

## 0.5.0

### Minor Changes

- b7ae6c6: **Action needed for server deployments**
  
  - OG images are now rendered by `nuxt-og-image` v7, which signs image URLs. Set a `NUXT_APP_SECRET` environment variable of at least 32 characters on your host (generate one with `npx nuxt-og-image generate-secret`). Without it, pages still render but every OG image request returns `500`. Static sites built with `nuxt generate` render their images at build time and do not need the secret.
  - `nuxt-og-image` v7 requires Nuxt 4.6.1 or later and Node.js 22 or later. The starter now uses `nuxt` `^4.7.0`.
  
  **Changes**
  
  - The page footer (previous/next links) hydrates when it scrolls into view, and the page header links ("Copy page") when the browser is idle, so less JavaScript runs on first load. Ported from Docus.
  - `yaml` is kept external in the server build, so Nitro no longer bundles a second copy. Ported from Docus.
  - The legacy `nuxt.schema.ts` is removed. Nuxt Studio 1.x never read it, and the next major Nuxt Content release cannot load it. App config types now come from the `AppConfigInput` and `CustomAppConfig` augmentations in the layer's `app.config.ts`, so `useAppConfig()` stays fully typed.
  
  **Fixes**
  
  - The built-in MCP tools (`list-pages`, `get-page`) failed on every call with "Nitro request context is not available". The layer now enables `nitro.experimental.asyncContext`, which they need. `list-pages` also no longer lists `.navigation` folder files as pages.
  - `seo.titleTemplate: ""` removed the `<title>` tag from every page. An empty template now falls back to `%s - <site name>`, as documented. Use `"%s"` to show page titles without a suffix.
  - Type checking in apps installed with bun or pnpm: collection types such as `DocsCollectionItem` now resolve in layer files, and the layer type-checks without errors.
  - The clickable callout example linked to a `/docs` page that does not exist, which made `nuxt generate` fail. It now links to `/`.
  
  **Dependencies**
  
  - Nuxt 4.7, `nuxt-og-image` 7, `nuxt-llms` 0.3, `tailwind-variants` 4, `@nuxt/content` 3.17, `@nuxt/image` 2.2, `@nuxtjs/mdc` 0.23.4, `@nuxtjs/robots` 7.1, `reka-ui` 2.12, `shiki` 4.6, `mermaid` 12.4, `motion-v` 2.13, `@takumi-rs/core` 2.22, Tailwind CSS 4.3.5 and other minor updates.

## 0.4.2

### Patch Changes

- d63bbb2: Fix the native `<select>` dropdown rendering white in dark mode on Windows and Linux Chromium. Removed the global `select` background rules, which overrode `UiNativeSelect` and left the popup without an opaque background.

## 0.4.1

### Patch Changes

- 38a754a: Update the bundled UI Thing components and refresh dependencies.
  
  - `UiBadge` gains `soft`, `solid` and `modern` variants, a `shape` prop (`rounded` or `pill`), a color palette, and `icon`, `trailingIcon`, `avatar` and dot support with `leading`/`trailing` slots. `UiBadgeGroup` now shares the same color map (`app/utils/badge-colors.ts`).
  - `UiButton`, `UiDrawer`, `UiDialog`, `UiTabs` indicator, `UiTree`, `UiSonner`, `UiAvatar` and `UiBgPattern` pick up upstream fixes. `UiDropdownMenu` adds a `Filter` item.
  - Fix the table of contents highlight in `useScrollspy`. The active section is recomputed when the anchors render (client-only TOC and route changes) and after layout settles on first load, so the TOC no longer stays unhighlighted until the first scroll.
  - Update dependencies, including `@nuxt/content` 3.16.2, `@nuxt/fonts` 1.x, `@nuxtjs/robots` 7.x, `nuxt-component-meta` 0.19, `nuxt-og-image` 6.10.4, `mermaid` 12.2, `motion-v` 2.8 and `@takumi-rs/core` 2.17.

## 0.4.0

### Minor Changes

- 0cd64b0: **New**
  
  - The top-level `seo` app config (`titleTemplate`, `title`, `description`) is now applied site-wide, so it does something. It is typed, editable in Nuxt Studio, and also applies to the error page. Page frontmatter still takes priority.
  - `docd.search.collections` lets you choose which content collections the search dialog covers (default: `["docs"]`). Collections that do not exist are skipped.
  - A built-in error page (`app/error.vue`) for 404s and other errors. Add your own `app/error.vue` to replace it.
  - `ui.body.maxWidth` and `docd.search.collections` are available in the Studio config form.
  - The landing `Hero` accepts a `logoAlt` prop. By default the logo alt text now comes from `docd.ui.header.logo.alt`, then `<siteName> logo`, instead of the hardcoded "Light Logo" and "Dark Logo".
  - `Ctrl+K` now opens search on Windows and Linux, alongside `Cmd+K`.
  - Production builds warn when no site URL is configured.
  
  **Fixes**
  
  - Sitemap: URLs are now absolute (they were relative because they read a runtime value nothing set), `sitemap: false` in frontmatter is honored, and `robots.txt` now points to `/sitemap.xml`. The duplicate `@nuxtjs/robots` module entry is gone.
  - `llms.txt` follows `site.url`. The layer's config module now runs before `nuxt-llms`, so its defaults (llms domain, site config, color mode storage key) actually apply. An explicit `http://` URL is no longer rewritten to `https://`, and the domain falls back to `http://localhost:3000` so `/llms.txt` still works locally. The starter and docs app no longer hardcode `llms.domain`.
  - Dev: code blocks rendered at runtime (such as `prose-code-snippet`) showed up unhighlighted after client-side navigation because Vite could not pre-bundle the dependencies of the layer, `@nuxtjs/mdc` and `@nuxt/content` from the app root. Entries are now resolved through the layer. This also silences most of the `NUXT_B7002` start-up warning.
  - The same page was queried many times per request (up to 32 on pages with many code blocks, because `useDocPage` ran once per component). It is now loaded once and shared. Going back to the home page after visiting a docs page no longer risks a stale "Page not found", and the `NUXT_E3004` warning for the landing key is fixed.
  - Page header: "Copy page" fetched `/raw//…` (double slash) and read `window` during server rendering. The menu labels are rendered as text instead of `v-html`, and the tooltip now says the Markdown is copied rather than a link.
  - Accessibility: icon-only header buttons (search, theme toggle, theme customizer, GitHub, mobile nav close) now have accessible names, and the mobile menu button reports `aria-expanded`.
  - Vercel Markdown negotiation sends `Vary: Accept, User-Agent`, so CDNs cache the HTML and Markdown versions of a page separately.
  - OG images keep the dots and commas in titles and descriptions. They were being stripped, which is not needed with `nuxt-og-image` 6.10.3.
  - Article structured data uses `TechArticle`, the page title and description stay in sync when the route changes, and `createError` calls use `status` and `statusText` instead of the deprecated `statusCode` and `statusMessage`.
  
  **Housekeeping**
  
  - `nuxt` `^4.0.0` is now declared as a peer dependency, and the starter uses `nuxt` `^4.6.0`.
  - The docs cover site URL setup, the `seo` config, the sitemap opt-out, the error page, search options and Vercel Markdown negotiation, and CI now builds the docs app.

## 0.3.7

### Patch Changes

- 490e1c2: Fix a production-only hydration crash when apps extending the Docd layer restored light mode from persisted color-mode state. The shared Sonner wrapper now renders the `vue-sonner` toaster client-only, avoiding the light-mode refresh failure with `Cannot read properties of null (reading 'parentNode')` while preserving normal toast behavior.
  
  Also pin `mdast-util-to-markdown` to `2.1.2` through the root package overrides so docs builds avoid the upstream markdown serialization regression seen during `llms-full.txt` generation.

## 0.3.6

### Patch Changes

- e7a3f34: Add a `theme` prop to `ProseMermaid` and update dependencies.
  
  **`@baybreezy/docd`**
  
  - `ProseMermaid` now accepts an optional `theme` prop to force a specific Mermaid theme (`base`, `default`, `dark`, `forest`, `neutral`, `neo`, `neo-dark`, `redux`, `redux-dark`, `redux-color`, `redux-dark-color`, or `null`). When it is not set, the theme still follows the color mode (`dark` / `default`).
  - Upgrade `mermaid` to v12 and `@vueuse/core` / `@vueuse/nuxt` to v15.
  - Update `@nuxt/content` (3.16.1), `@nuxtjs/mcp-toolkit` (0.21.0), `@nuxtjs/robots` (6.2.3), `@takumi-rs/core` (2.14.0), `motion-v` (2.4.4), `nuxt-og-image` (6.8.0), `reka-ui` (2.10.5), `tailwind-merge` (3.7.0), `yaml` (2.9.1) and `zod` (4.6.5).
  
  **`create-docd`**
  
  - Update `@clack/prompts` to 1.8.1.

## 0.3.5

### Patch Changes

- 076d46d: Fix `DocsThemeToggler`'s view transition animating from the wrong origin (e.g. the sidebar) instead of the toggle button by switching the clip-path animation to percentage-based coordinates. Also ports over shape variants (circle/square/triangle/diamond/hexagon/rectangle/star) and a `fromCenter` option from the latest upstream Magic UI source, and reads/writes theme state through `useColorMode` instead of duplicating it locally.

## 0.3.4

### Patch Changes

- f93cd28: Bumped dependencies

## 0.3.3

### Patch Changes

- 5ddb2c5: Fix package-manager command snippets so they are expanded before Nuxt Content parses markdown. This routes `prose-pm-*` output through the same Shiki highlighting pipeline as normal fenced code blocks, which keeps snippets highlighted consistently after client-side navigation and hard reloads.
  
  Also fix default handling for NuxtLink-backed components like `Button`, `ProseA`, and `ProseCard`, add the Nuxt Studio `slugify` optimize-dependency entry, and refresh package dependencies.

## 0.3.2

### Patch Changes

- a97f4e0: Update dependencies

## 0.3.1

### Patch Changes

- 541c6db: Fix native select's background color in different color modes.

## 0.3.0

### Minor Changes

- b38d997: Add `body.maxWidth` app-config option for controlling page content width
  - Add `NuxtAnnouncer` to the root app template.
  - Replace `ScrollArea` with a lighter `scroll-fade` utility in the docs layout and mobile nav.
  - Refactor the page transition route watcher.
  - Bump dependencies (Nuxt, Tailwind CSS, nuxt-component-meta, and related packages).

## 0.2.0

### Minor Changes

- 7bda1b0: Add `docd.css.extend` config option to merge consuming-app CSS files into the layer's Tailwind build
  - Files needing more than `@apply` (`@theme`, `@utility`, `@custom-variant`, etc.) can now be registered via `docd.css.extend` so they share a single Tailwind compilation with the layer instead of overriding its tokens/reset via a separate `@import "tailwindcss"`

## 0.1.12

### Patch Changes

- 6c3a173: Bump deps
  - Update `shadcn.css` file

## 0.1.11

### Patch Changes

- 5fc7dca: Added shadcn's new [`shimmer`](https://ui.shadcn.com/docs/utils/shimmer) and [`scroll-fade`](https://ui.shadcn.com/docs/utils/scroll-fade) styles. Some other stuff like custom variants were added as well.

## 0.1.10

### Patch Changes

- [`a4ac32b`](https://github.com/BayBreezy/docd/commit/a4ac32bf07a97e3571a48114f33c8f24fa7a3715) Thanks [@BayBreezy](https://github.com/BayBreezy)! - Bumped dependencies

## 0.1.9

### Patch Changes

- [`27ce6b2`](https://github.com/BayBreezy/docd/commit/27ce6b27b4fb644984f96ddfb1e7547e8e1617e2) Thanks [@BayBreezy](https://github.com/BayBreezy)! - Add dark mode background color for select elements

## 0.1.8

### Patch Changes

- [`f69a755`](https://github.com/BayBreezy/docd/commit/f69a7551415a0059356e2ab6b2ada414bf4265f8) Thanks [@BayBreezy](https://github.com/BayBreezy)! - - Bump dependencies in the `create-docd` package.
  - Add icons to documentation landing page CTA's
  - Update CSS to include proper color schema for slect elements in Brave browser
  - Add overflow to Theme customizer component.

## 0.1.7

### Patch Changes

- [`f199eba`](https://github.com/BayBreezy/docd/commit/f199ebaa6253df32888b37cc5a894ec298381398) Thanks [@BayBreezy](https://github.com/BayBreezy)! - Ensure that images that are not svg are handled & displayed correctly within the OgImage templates.

## 0.1.6

### Patch Changes

- [`edfb7b7`](https://github.com/BayBreezy/docd/commit/edfb7b789d8818be5d21c5e17f53bab30d73c27c) Thanks [@BayBreezy](https://github.com/BayBreezy)! - Enhance badge styling in PageHeader component

## 0.1.5

### Patch Changes

- [`e07a34e`](https://github.com/BayBreezy/docd/commit/e07a34e2c7b8601ba524510afe72cfeb06927aed) Thanks [@BayBreezy](https://github.com/BayBreezy)! - Include target field in navigation query for docs

- [`15c3111`](https://github.com/BayBreezy/docd/commit/15c3111af799f4bed0b58b68b90a59db58b9ecdc) Thanks [@BayBreezy](https://github.com/BayBreezy)! - Add missing type for page data in `useDocPage`

- [`8626a15`](https://github.com/BayBreezy/docd/commit/8626a15e20b68086159698406e21dc8cf2affb67) Thanks [@BayBreezy](https://github.com/BayBreezy)! - Add optional target field to docs schema and use it in the default navigation query for docs collections.

## 0.1.4

### Patch Changes

- [`8a839d0`](https://github.com/BayBreezy/docd/commit/8a839d0378a3e44bdb51648471086df94dd37191) Thanks [@BayBreezy](https://github.com/BayBreezy)! - Add optional label field to docs schema

## 0.1.3

### Patch Changes

- [`1b90ed9`](https://github.com/BayBreezy/docd/commit/1b90ed9af34cea5f4a10486e4484abbe8e06c3ff) Thanks [@BayBreezy](https://github.com/BayBreezy)! - Removed `line-clamp-*` styles from og image templates

## 0.1.2

### Patch Changes

- [`82ee748`](https://github.com/BayBreezy/docd/commit/82ee7481979f50b2f2dfd307ddb870cee54d386d) Thanks [@BayBreezy](https://github.com/BayBreezy)! - Inject Tailwind reference into consuming-app CSS files using @apply

## 0.1.1

### Patch Changes

- [`ef23f73`](https://github.com/BayBreezy/docd/commit/ef23f73d222041fab728c1e9ecf6a86e615a4710) Thanks [@BayBreezy](https://github.com/BayBreezy)! - Update dependencies

## 0.1.0

### Minor Changes

- [`e5f78fb`](https://github.com/BayBreezy/docd/commit/e5f78fba9b1a52540814fca4b37ce240bfc89ee2) Thanks [@BayBreezy](https://github.com/BayBreezy)! - Add `expandNav` config option to control which nav collapsibles are expanded by default. Accepts `true` to expand all, a `number` for a specific 1-based position, or `number[]` for multiple positions.

## 0.0.12

### Patch Changes

- [`b5fa40f`](https://github.com/BayBreezy/docd/commit/b5fa40f92256cb25a9324c6269fd0bf8434e107d) Thanks [@BayBreezy](https://github.com/BayBreezy)! - Add format prop to control filename formatting in `ProsePre` component

- [`ca72ce1`](https://github.com/BayBreezy/docd/commit/ca72ce18df9b5a003779511bba74a9c34e543bab) Thanks [@BayBreezy](https://github.com/BayBreezy)! - Handle empty route path in `useDocPage` for async data fetching

## 0.0.11

### Patch Changes

- [`afdee97`](https://github.com/BayBreezy/docd/commit/afdee9783bae113139610638ce0c430c00613a1e) Thanks [@BayBreezy](https://github.com/BayBreezy)! - Correct padding in base style for `ProseField` component

## 0.0.10

### Patch Changes

- [`79e1381`](https://github.com/BayBreezy/docd/commit/79e1381ea6975c951b27fbed3f84a403e5a85ed6) Thanks [@BayBreezy](https://github.com/BayBreezy)! - Remove auto-injection of component API blocks for built-in prose components

  Previously, the layer automatically appended component API sections (props, slots, events, exposed) to docs pages under `4.prose/**` based on a built-in registry and filename convention fallback. This caused unwanted component API blocks to appear in apps that extend the layer.

  The auto-injection logic has been removed entirely. Component API blocks are now only rendered when explicitly declared in a page's front matter via the `componentApi` field. The metadata generation and runtime renderers (`ProseComponentApi`, `ProseComponentProps`, etc.) remain fully functional for explicit usage.

## 0.0.9

### Patch Changes

- [`39ade50`](https://github.com/BayBreezy/docd/commit/39ade50a15c589d96084323eaa5659847ced2bbb) Thanks [@BayBreezy](https://github.com/BayBreezy)! - Add README and LICENSE to layer root

## 0.0.8

### Patch Changes

- [`1cbce30`](https://github.com/BayBreezy/docd/commit/1cbce30598061846668331a7daef7f81bd349787) Thanks [@BayBreezy](https://github.com/BayBreezy)! - Added `@iconify-json/material-icon-theme` as a dependency

## 0.0.7

### Patch Changes

- [`e91f617`](https://github.com/BayBreezy/docd/commit/e91f6178db0a06c811099a790a88d077099cf3ea) Thanks [@BayBreezy](https://github.com/BayBreezy)! - Update some doc components and change how defaults are assigned in the config module.

  - DocsGithubLink: Remove dark mode text color class.
  - DocsThemeCustomizer: Add a fallback for the popover trigger.
  - DocsThemeToggler: Add a fallback for the theme icon.
  - Use `defu` in the config module to ensure that user-provided config values are merged with defaults rather than replaced.

## 0.0.6

### Patch Changes

- [`6dc9e1e`](https://github.com/BayBreezy/docd/commit/6dc9e1e9704ff95e257bc8cbc20297584730031d) Thanks [@BayBreezy](https://github.com/BayBreezy)! - Fix Tailwind CSS source scanning for packaged layer usage

  The layer's `@source "../../../../"` was a relative path baked into `tailwind.css` that happened to resolve correctly in the local monorepo but pointed into `node_modules` when `docd` was installed as a package in a consuming app — so utility classes used in markdown content and user components were never scanned.
  The CSS module now injects `@source` paths at build time using a Vite `load` hook instead of a transform hook. The load hook runs before `@tailwindcss/vite`'s own transform, which is the only point where injected directives are actually visible to the Tailwind compiler. The injected paths are resolved to absolute filesystem paths from the module's own location, so they remain correct regardless of where the package is installed. Tailwind now scans the consuming app's full project root and the layer's `app` directory.

## 0.0.5

### Patch Changes

- [`62de337`](https://github.com/BayBreezy/docd/commit/62de337e0f37818679b7aec180750c8f3b2c75de) Thanks [@BayBreezy](https://github.com/BayBreezy)! - - Added `hasGithub` computed property and update template render conditions

## 0.0.4

### Patch Changes

- [`84a4974`](https://github.com/BayBreezy/docd/commit/84a497417c2df851e4ffcf959f61e48702197d79) Thanks [@BayBreezy](https://github.com/BayBreezy)! - ## 🚀 Features

  - Make the Theme Customizer mobile-friendly by adding a responsive design and improving the user interface for smaller screens.
  - Add Theme Customizer to the mobile navigation bar.

  ## 🐛 Bug Fixes

  - Hide DocHeader on mobile devices.

## 0.0.3

### Patch Changes

- [`6324480`](https://github.com/BayBreezy/docd/commit/63244807dd64a552c74572c64c97e002824faaa8) Thanks [@BayBreezy](https://github.com/BayBreezy)! - Add `docd:css` Vite plugin that automatically scans the consuming app's `content/` directory for Tailwind classes.

  Previously, Tailwind only scanned the layer's own source files, so utility classes used exclusively in markdown content were stripped from the production build. The new module injects an `@source` directive into the layer's Tailwind entry before `@tailwindcss/vite` compiles it — no extra configuration required.

## 0.0.2

### Patch Changes

- [`21e3c0f`](https://github.com/BayBreezy/docd/commit/21e3c0f715a141042b24cf9a8bdb56c50507ecd1) Thanks [@BayBreezy](https://github.com/BayBreezy)! - Parallelize prose component metadata generation with worker threads, reducing cold-start from ~40s to ~9s

## 0.0.2

### Patch Changes

- [`13e9fcb`](https://github.com/BayBreezy/docd/commit/13e9fcbae7682e8e75b7d523116e44983cdbaeb1) Thanks [@BayBreezy](https://github.com/BayBreezy)! - Initial release
