import type { ContentNavigationItem } from "@nuxt/content";
import { findPageHeadline } from "@nuxt/content/utils";
import { kebabCase } from "lodash-es";

import type { DocPageItem } from "../utils/docPage";

export const useSearchModal = () => useState("docSearchModal", () => false);

/**
 * Loads the page for the current route. Every caller goes through here so calls sharing a key
 * also share options, which Nuxt requires, and so the data is reused instead of queried again.
 *
 * The landing collection only holds the home page, so it always loads `/` and never follows the
 * route. Otherwise a component that stays mounted while you navigate (like the search dialog)
 * would refresh the shared `landing` entry with another page's path and store `null` in it.
 *
 * When the app has its own `pages/index.vue`, the landing collection does not exist, so `/` has
 * no content page and querying it would fail with a 404.
 */
export const useDocPageData = <T = DocPageItem>(collection: "docs" | "landing") => {
  const route = useRoute();
  const isLanding = collection === "landing";
  const hasCollection = !isLanding || useRuntimeConfig().public.docd?.landingCollection !== false;

  return useAsyncData<T | null>(
    docPageKey(collection, route.path),
    () =>
      hasCollection
        ? (fetchDocPage(collection, isLanding ? "/" : route.path) as Promise<T | null>)
        : Promise.resolve(null),
    { watch: isLanding ? [] : [() => route.path], getCachedData: getSharedCachedData }
  );
};

export const useDocPage = async () => {
  const route = useRoute();
  const isLandingRoute = route.path === "/";
  const pageCollection = isLandingRoute ? "landing" : "docs";

  const [{ data: page }, { data: surround }, { data: navigation }] = await Promise.all([
    useDocPageData(pageCollection),
    useAsyncData(
      `${kebabCase(route.path) || "root"}-surround`,
      () => {
        if (isLandingRoute) {
          return Promise.resolve(null);
        }

        return queryCollectionItemSurroundings("docs", route.path, {
          fields: ["title", "description", "path"],
        }).where("path", "NOT LIKE", "%/.navigation");
      },
      { watch: [() => route.path], getCachedData: getSharedCachedData }
    ),
    useAsyncData(
      () => `navigation_docs`,
      () => queryCollectionNavigation("docs", ["label", "target"]),
      {
        watch: [() => route.path],
        getCachedData: getSharedCachedData<ContentNavigationItem[]>,
        transform: (data: ContentNavigationItem[]) =>
          data.find((item) => item.path === "/docs")?.children || data,
      }
    ),
  ]);

  /**
   * The headline for the current page, derived from the navigation structure.
   */
  const headline = ref(findPageHeadline(navigation?.value, page.value?.path));
  /**
   * The breadcrumbs for the current page, derived from the navigation structure.
   */
  const breadcrumbs = computed(() =>
    findPageBreadcrumbs(navigation?.value, page.value?.path || "")
  );
  /**
   * The previous and next pages in the collection, if available.
   */
  const prev = computed(() => surround.value?.[0]);
  /** The next page in the collection, if available. */
  const next = computed(() => surround.value?.[1]);

  return { page, surround, navigation, headline, breadcrumbs, prev, next };
};
