import { defineNuxtModule, logger } from "@nuxt/kit";
import { defu } from "defu";

import { getGitBranch, getGitEnv, getLocalGitInfo } from "../utils/git";
import { getPackageJsonMetadata, resolveSiteURL } from "../utils/meta";
import {
  getDevtoolsOptimizeDeps,
  getStudioOptimizeDeps,
  LAYER_OPTIMIZE_DEPS,
} from "../utils/optimize-deps";

export default defineNuxtModule({
  meta: {
    name: "docd:config",
  },

  async setup(_options, nuxt) {
    const dir = nuxt.options.rootDir;
    const url = resolveSiteURL(nuxt.options.site);
    if (!url && !nuxt.options.dev) {
      logger
        .withTag("Docd")
        .warn(
          "No site URL configured. The sitemap, canonical links and llms.txt will not use your real domain. " +
            "Set `site.url` in nuxt.config.ts or the NUXT_SITE_URL environment variable."
        );
    }
    const meta = await getPackageJsonMetadata(dir);
    const gitInfo = (await getLocalGitInfo(dir)) || getGitEnv();
    const siteName =
      (typeof nuxt.options.site === "object" && nuxt.options.site?.name) ||
      meta.name ||
      gitInfo?.name ||
      "";

    nuxt.options.vite.optimizeDeps = defu(nuxt.options.vite.optimizeDeps, {
      include: [
        ...LAYER_OPTIMIZE_DEPS,
        ...getDevtoolsOptimizeDeps(dir),
        ...getStudioOptimizeDeps(dir),
      ],
    });

    // nuxt-llms disables `/llms.txt` entirely when no domain is set, so fall back to localhost
    nuxt.options.llms = defu(nuxt.options.llms ?? {}, {
      domain: url || "http://localhost:3000",
      title: siteName,
      description: meta.description || "",
      full: {
        title: siteName,
        description: meta.description || "",
      },
    });

    nuxt.options.app.head = defu(nuxt.options.app.head ?? {}, {
      title: siteName,
      titleTemplate: siteName ? `%s - ${siteName}` : "%s",
    }) as typeof nuxt.options.app.head;

    nuxt.options.site = defu(nuxt.options.site ?? {}, {
      url: url || "",
      name: siteName,
      debug: false,
    }) as typeof nuxt.options.site;

    if (siteName) {
      nuxt.options.colorMode = defu(nuxt.options.colorMode ?? {}, {
        storageKey: `${siteName.toLocaleLowerCase().replace(/\s+/g, "-")}-color-mode`,
      }) as typeof nuxt.options.colorMode;
    }

    nuxt.options.appConfig.docd = defu(nuxt.options.appConfig.docd ?? {}, {
      github: {
        repo: gitInfo?.url ?? url ?? "",
        branch: getGitBranch(),
        contentDir: "content",
      },
      ui: {
        header: {
          title: siteName,
        },
      },
    });

    nuxt.options.appConfig.seo = defu(nuxt.options.appConfig.seo ?? {}, {
      titleTemplate: siteName ? `%s - ${siteName}` : "%s",
      title: siteName,
      description: meta.description || "",
    });

    const forcedColorMode = (
      nuxt.options.appConfig.docd as { ui?: { colorMode?: string } } | undefined
    )?.ui?.colorMode;
    if (forcedColorMode === "light" || forcedColorMode === "dark") {
      nuxt.options.colorMode = defu(
        { preference: forcedColorMode, fallback: forcedColorMode },
        nuxt.options.colorMode ?? {}
      ) as typeof nuxt.options.colorMode;
    }
  },
});
