export default defineNuxtRouteMiddleware(async (to) => {
  const page = (await prefetchDocPage(useNuxtApp(), "docs", to.path)) as { layout?: string } | null;

  // Frontmatter `layout` is a plain string, so it is not checked against the known layouts
  setPageLayout((page?.layout || "docs") as Parameters<typeof setPageLayout>[0]);
});
