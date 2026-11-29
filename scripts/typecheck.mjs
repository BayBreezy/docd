import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { resolve } from "node:path";

// Nuxt 4 generates one tsconfig per context. The docs app's configs also cover the layer files.
const workspace = resolve(process.cwd(), "docs");
// Use the local binary so this also works when run with plain `node` (no node_modules/.bin on PATH)
const vueTsc = resolve(process.cwd(), "node_modules/.bin/vue-tsc");
const contexts = ["app", "server", "shared", "node"];
const failed = [];

for (const context of contexts) {
  const project = resolve(workspace, `.nuxt/tsconfig.${context}.json`);

  if (!existsSync(project)) {
    console.error(`Missing ${project}. Run \`bun run lint:prepare\` first.`);
    process.exit(1);
  }

  console.log(`Type checking ${context}...`);
  const result = spawnSync(vueTsc, ["--noEmit", "-p", project], { stdio: "inherit" });

  if (result.error) {
    console.error(result.error.message);
    process.exit(1);
  }

  if (result.status !== 0) {
    failed.push(context);
  }
}

if (failed.length) {
  console.error(`Type errors in: ${failed.join(", ")}`);
  process.exit(1);
}

console.log("No type errors.");
