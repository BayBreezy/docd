import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";

/**
 * The entries Nuxt DevTools needs pre-bundled, which DevTools 3 and older do not add themselves.
 *
 * DevTools 4 no longer uses `@vue/devtools-core`, and installs a `@vue/devtools-kit` that is newer than
 * the one `@vue/devtools-api` (used by Vue Router) needs. Pre-bundling it by name makes the app fail to
 * load, so the entries are only returned for an older DevTools installed in the app.
 */
export function getDevtoolsOptimizeDeps(rootDir: string): string[] {
  try {
    const require = createRequire(join(rootDir, "package.json"));
    const path = require.resolve("@nuxt/devtools/package.json");
    const { version } = JSON.parse(readFileSync(path, "utf-8"));
    return Number.parseInt(version, 10) < 4 ? ["@vue/devtools-core", "@vue/devtools-kit"] : [];
  } catch {
    // DevTools is not installed
    return [];
  }
}

/**
 * The entries Nuxt Studio needs pre-bundled, only when the app has it: it is optional, and an entry
 * that cannot be resolved logs a `NUXT_B7002` warning.
 */
export function getStudioOptimizeDeps(rootDir: string): string[] {
  try {
    createRequire(join(rootDir, "package.json")).resolve("nuxt-studio");
    // CJS
    return ["nuxt-studio > slugify"];
  } catch {
    return [];
  }
}

/**
 * The `optimizeDeps` entries for the Shiki modules imported by the highlighter file that
 * `@nuxtjs/mdc` generates. They are read from the file because they depend on the languages, themes
 * and engine of the app. Each entry resolves through the package that depends on it.
 */
export function getShikiOptimizeDeps(highlighter: string, layerName: string): string[] {
  const imports = highlighter.matchAll(
    /(?:from\s*|import\s*\(\s*)["']((?:@shikijs|shiki)\/[^"']+)["']/g
  );
  const ids = new Set(Array.from(imports, (match) => match[1]!));

  return Array.from(ids, (id) => {
    if (id.startsWith("shiki/")) return `${layerName} > ${id}`;
    const parent = id === "@shikijs/transformers" ? "@nuxtjs/mdc" : "shiki";
    return `${layerName} > ${parent} > ${id}`;
  });
}

/**
 * Dependencies of the layer that Vite should pre-bundle in dev.
 * Listed here so the config module and the optimize-deps module agree on which entries are the layer's.
 */
export const LAYER_OPTIMIZE_DEPS = [
  "mermaid",
  "lodash-es",
  "tailwind-variants",
  "@baybreezy/file-extension-icon",
  "@iconify/utils",
  "vaul-vue",
];

/**
 * Packages whose own `optimizeDeps` entries (`<pkg> > <dep>`) are installed under the layer rather
 * than under the app root.
 */
export const LAYER_NESTED_OPTIMIZE_DEPS_PARENTS = ["@nuxtjs/mdc", "@nuxt/content"];
