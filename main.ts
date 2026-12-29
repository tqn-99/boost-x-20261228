import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoDir = dirname(fileURLToPath(import.meta.url));
const parsed = JSON.parse(readFileSync(join(repoDir, "POSTS.json"), "utf8")) as {
  posts?: unknown;
};
const posts = parsed.posts;
if (!Array.isArray(posts) || posts.length !== 4) {
  throw new Error("POSTS.json must list exactly four quote posts");
}
const pattern = /^https:\/\/x\.com\/Anusahaa\/status\/\d+$/;
for (const post of posts) {
  if (typeof post !== "string" || !pattern.test(post)) {
    throw new Error(`unexpected post url: ${String(post)}`);
  }
}
if (new Set(posts).size !== posts.length) {
  throw new Error("quote posts must all be different");
}
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "POSTS.json"), JSON.stringify({ posts }, null, 2) + "\n");
console.log("boost-x-20261228 ok: 4 quote posts validated and copied to output");
