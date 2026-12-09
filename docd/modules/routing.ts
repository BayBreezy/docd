import { createResolver, defineNuxtModule, extendPages } from "@nuxt/kit";

import { landingPageExists } from "../utils/pages";

export default defineNuxtModule({
  meta: {
    name: "docd:routing",
  },
  setup(_options, nuxt) {
    const { resolve } = createResolver(import.meta.url);
    const hasOwnLandingPage = landingPageExists(nuxt.options.rootDir);

    // `content.config.ts` only defines the landing collection when the app has no index.vue.
    // Components that stay mounted on `/` (like the search dialog) read this to skip querying it.
    nuxt.options.runtimeConfig.public.docd = {
      ...nuxt.options.runtimeConfig.public.docd,
      landingCollection: !hasOwnLandingPage,
    };

    if (!hasOwnLandingPage) {
      extendPages((pages) => {
        pages.push({
          name: "index",
          path: "/",
          file: resolve("../app/templates/landing.vue"),
        });
      });
    }
  },
});
