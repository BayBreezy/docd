---
"@baybreezy/docd": patch
---

**No action needed.**

**Fixes**

- A docs page no longer shows "Page not found" when you return to it after visiting the home page. This affected the page you first loaded: hard-load a docs page, navigate to `/`, then navigate back to it (production builds, client-side navigation). The search dialog and the docs layout loaded the current page only to read the navigation tree, and refreshed it with the home page's path, which left an empty result under the first page's key. They now load the navigation on its own with the new `useDocNavigation()` composable.
