---
"@baybreezy/docd": patch
---

Stop querying the `landing` collection when the app has its own `app/pages/index.vue`. That collection is not defined in this case, so the search dialog's page query on `/` failed with a 404 (`POST /__nuxt_content/landing/query`) that was logged as a server error on every visit to the home page.

This also fixes the type errors those apps saw in the layer's `docPage.ts` (`LandingCollectionItem` not exported, and `"landing"` not assignable to `"docs"`).
