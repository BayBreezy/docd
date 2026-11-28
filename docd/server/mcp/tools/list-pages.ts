import { queryCollection } from "@nuxt/content/server";
import { z } from "zod";

import { inferSiteURL } from "../../../utils/meta";

export default defineMcpTool({
  description: `Lists all available documentation pages with their categories and basic information.

WHEN TO USE: Use this tool when you need to EXPLORE or SEARCH for documentation about a topic but don't know the exact page path. Common scenarios:
- "Find documentation about markdown features" - explore available guides
- "Show me all getting started guides" - browse introductory content
- "Search for advanced configuration options" - find specific topics
- User asks general questions without specifying exact pages
- You need to understand the overall documentation structure

WHEN NOT TO USE: If you already know the specific page path (e.g., "/getting-started/installation"), use get-page directly instead.

WORKFLOW: This tool returns page titles, descriptions, and paths. After finding relevant pages, use get-page to retrieve the full content of specific pages that match the user's needs.

OUTPUT: Returns a structured list with:
- title: Human-readable page name
- path: Exact path for use with get-page
- description: Brief summary of page content
- url: Full URL for reference`,
  annotations: {
    readOnlyHint: true,
    destructiveHint: false,
    idempotentHint: true,
    openWorldHint: false,
  },
  inputSchema: {
    section: z
      .string()
      .optional()
      .describe("Optional path prefix to filter pages by section, such as '/getting-started'"),
  },
  inputExamples: [{ section: "/getting-started" }, {}],
  cache: "1h",
  handler: async ({ section }) => {
    const event = useEvent();
    const siteUrl = getRequestURL(event).origin || inferSiteURL();

    try {
      const pages = await queryCollection(event, "docs")
        // Skip the `.navigation` files that only hold folder titles and icons
        .where("path", "NOT LIKE", "%/.navigation")
        .select("title", "path", "description")
        .all();

      return pages
        .filter((page) => !section || page.path.startsWith(section))
        .map((page) => ({
          title: page.title,
          path: page.path,
          description: page.description,
          url: `${siteUrl}${page.path}`,
        }));
    } catch {
      throw createError({ status: 500, message: "Failed to list pages" });
    }
  },
});
