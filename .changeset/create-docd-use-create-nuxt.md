---
"create-docd": patch
---

Fix `create-docd` failing to scaffold a project. `@nuxt/cli` 4.1.1 turned `init` into a stub that only prints "moved to create-nuxt" and exits, so 0.0.12 created nothing. The scaffolder now uses `create-nuxt` directly.
