import type { Collections, DocsCollectionItem } from "@nuxt/content";
import { kebabCase } from "lodash-es";

import type { AsyncDataOptions, NuxtApp } from "#app";

type DocCollection = "docs" | "landing";
/**
 * `content.config.ts` only defines the landing collection when the app has no `pages/index.vue`,
 * so Nuxt Content does not generate `LandingCollectionItem` for apps that own their index page.
 */
type LandingCollectionItem = Collections extends { landing: infer Item } ? Item : never;
/** A page from either collection. Both share the frontmatter schema from `content.config.ts`. */
export type DocPageItem = DocsCollectionItem | LandingCollectionItem;
type DocPage = DocPageItem | null;
/** The third argument Nuxt passes to `getCachedData`. */
type CachedDataContext = Parameters<NonNullable<AsyncDataOptions<unknown>["getCachedData"]>>[2];

/** Keys of pages the layout middleware loaded for the current navigation. */
const seeded = new WeakMap<NuxtApp, Set<string>>();

/** The `useAsyncData` key used for a page, shared so every caller reads the same payload entry. */
export const docPageKey = (collection: DocCollection, path: string) =>
  collection === "landing" ? "landing" : kebabCase(path) || "root";

/**
 * Queries a single page of a collection by path. The cast keeps this compiling when `landing` is
 * missing from `Collections`; `useDocPageData` never queries it in that case.
 */
export const fetchDocPage = (collection: DocCollection, path: string): Promise<DocPage> =>
  (
    queryCollection(collection as keyof Collections)
      .path(path)
      .first() as Promise<DocPage>
  ).then((page) => page ?? null);

/**
 * Data that is safe to reuse for a first `useAsyncData` call: what the server rendered (while
 * hydrating), what the server already loaded for this request, a page the layout middleware just
 * loaded for this navigation, or a prerendered payload. Anything else is fetched again.
 */
const readCachedData = (key: string, nuxtApp: NuxtApp): unknown => {
  const usePayload = import.meta.server || nuxtApp.isHydrating || seeded.get(nuxtApp)?.has(key);
  if (usePayload && key in nuxtApp.payload.data) return nuxtApp.payload.data[key];
  return nuxtApp.static.data[key];
};

/**
 * `getCachedData` for page data that many components request through `useDocPage`.
 * Without it every call re-runs its queries, once per component (including every code block).
 * Refreshes, such as route changes, always fetch again.
 */
export const getSharedCachedData = <T>(
  key: string,
  nuxtApp: NuxtApp,
  ctx: CachedDataContext
): T | undefined => (ctx.cause === "initial" ? (readCachedData(key, nuxtApp) as T) : undefined);

/**
 * Used by route middleware to read the page before render, e.g. to pick its layout.
 * The page is stored under the key `useDocPage` uses, so the page component and the other
 * components reading it find it there instead of querying the collection again.
 */
export const prefetchDocPage = async (
  nuxtApp: NuxtApp,
  collection: DocCollection,
  path: string
): Promise<DocPage> => {
  const key = docPageKey(collection, path);

  // While hydrating, the server already rendered this page and its data is in the payload.
  // Reading it from there avoids loading the client-side content database just to pick a layout.
  if (import.meta.client && nuxtApp.isHydrating && key in nuxtApp.payload.data) {
    return nuxtApp.payload.data[key] as DocPage;
  }

  const page = await fetchDocPage(collection, path);
  nuxtApp.payload.data[key] = page;
  let keys = seeded.get(nuxtApp);
  if (!keys) seeded.set(nuxtApp, (keys = new Set()));
  keys.add(key);
  return page;
};
