---
"@baybreezy/docd": patch
---

**No action needed.** If you added a workaround that removes `@vue/devtools-core` and `@vue/devtools-kit` from `vite.optimizeDeps.include`, you can delete it.

**Fixes**

- Apps with `@nuxt/devtools` 4 now load in dev. The layer pre-bundled `@vue/devtools-kit` by name, which picked up the newer version that DevTools 4 installs, so the app failed to hydrate with `does not provide an export named 'addCustomCommand'`. It also logged a `NUXT_B7002` warning for `@vue/devtools-core`. Both entries are now added only when the app has an older `@nuxt/devtools`.
- Apps without `nuxt-studio` that use an isolated install (pnpm, or bun's isolated linker) no longer log a `NUXT_B7002` warning for `nuxt-studio > slugify`.
- The Shiki modules used for code highlighting in the browser are now pre-bundled, for the languages, themes and engine your app configures. Vite no longer logs `discovered new dependencies` for them or reloads the page to optimize them.
