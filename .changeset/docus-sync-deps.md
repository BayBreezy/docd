---
"@baybreezy/docd": minor
"create-docd": patch
---

Update dependencies and port recent Docus changes.

- Upgrade `nuxt-og-image` to v7. Server deployments now need a `NUXT_APP_SECRET` environment variable (at least 32 characters, generate one with `npx nuxt-og-image generate-secret`) to sign OG image URLs. Without it, pages still render but OG image requests return 500. Static sites built with `nuxt generate` are not affected.
- Upgrade `nuxt-llms` to 0.3, `tailwind-variants` to v4, `@nuxt/content` to 3.17, Nuxt to 4.7 and other dependencies.
- Hydrate the page footer only when it scrolls into view, and the page header links when the browser is idle.
- Mark `yaml` as external in the server build so Nitro does not bundle a second copy.
- Remove the legacy `nuxt.schema.ts`. Nuxt Studio 1.x never read it. App config types now come from the `AppConfigInput` and `CustomAppConfig` augmentations in the layer's `app.config.ts`.
- Fix the built-in MCP tools (`list-pages`, `get-page`), which failed with "Nitro request context is not available": the layer now enables `nitro.experimental.asyncContext`. `list-pages` no longer lists `.navigation` folder files.
- Fix type checking in consuming apps installed with bun or pnpm: collection types such as `DocsCollectionItem` now resolve in layer files, and the layer type-checks without errors.
- Point the clickable callout example at `/` so `nuxt generate` no longer fails on a missing `/docs` page.
- Fix `seo.titleTemplate: ""` removing the `<title>` tag. An empty template now falls back to `%s - <site name>` as documented. Use `"%s"` for page titles without a suffix.
