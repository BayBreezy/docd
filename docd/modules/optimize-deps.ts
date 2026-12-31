import { readFileSync } from "node:fs";

import { defineNuxtModule, extendViteConfig } from "@nuxt/kit";

import {
  getShikiOptimizeDeps,
  LAYER_NESTED_OPTIMIZE_DEPS_PARENTS,
  LAYER_OPTIMIZE_DEPS,
} from "../utils/optimize-deps";

const layerName: string = JSON.parse(
  readFileSync(new URL("../package.json", import.meta.url), "utf-8")
).name;

/**
 * Vite resolves `optimizeDeps.include` entries from the app root. With isolated installs (bun, pnpm)
 * the layer's dependencies, and those of the modules it brings in, are not reachable from there, so
 * they are never pre-bundled and break in dev (for example `remark-emoji`, which stops Markdown from
 * being highlighted in the browser). Prefixing the entries with the layer name makes Vite resolve
 * them through the layer instead.
 *
 * It also adds the Shiki modules of the MDC highlighter, which Vite would otherwise discover while
 * the app is running and reload the page for.
 *
 * This module must be registered after the modules that add their own entries.
 */
export default defineNuxtModule({
  meta: {
    name: "docd:optimize-deps",
  },
  setup(_options, nuxt) {
    const layerDeps = new Set(LAYER_OPTIMIZE_DEPS);
    let shikiDeps: string[] = [];

    // Once every module is set up, so the languages and themes they add are included
    nuxt.hook("modules:done", async () => {
      const template = nuxt.options.build.templates.find(
        (item) => item.filename === "mdc-highlighter.mjs"
      );
      const highlighter = await template?.getContents?.({
        nuxt,
        app: nuxt.apps.default!,
        options: template.options!,
      });
      shikiDeps = getShikiOptimizeDeps(highlighter ?? "", layerName);
    });

    extendViteConfig((config) => {
      const include = config.optimizeDeps?.include;
      if (!include) return;

      config.optimizeDeps!.include = include.map((id) => {
        if (id.startsWith(`${layerName} > `)) return id;
        const isLayerDep = layerDeps.has(id);
        const isNestedLayerDep = LAYER_NESTED_OPTIMIZE_DEPS_PARENTS.some((parent) =>
          id.startsWith(`${parent} > `)
        );
        return isLayerDep || isNestedLayerDep ? `${layerName} > ${id}` : id;
      });
      config.optimizeDeps!.include.push(...shikiDeps);
    });
  },
});
