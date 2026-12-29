// Boost-X28 entry copier: validates the posted quote links and mirrors
// POSTS.json into the grader output directory.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const repoDir = dirname(fileURLToPath(import.meta.url));
const sourcePath = join(repoDir, "POSTS.json");
const raw = readFileSync(sourcePath, "utf8");
const parsed: unknown = JSON.parse(raw);

if (typeof parsed !== "object" || parsed === null || !("posts" in parsed)) {
  throw new Error("POSTS.json must be an object with a posts array");
}
const posts = (parsed as { posts: unknown }).posts;
if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  throw new Error("posts must contain between 1 and 4 entries");
}
for (const entry of posts) {
  if (typeof entry !== "string") {
    throw new Error("every post entry must be a URL string");
  }
  const url = new URL(entry);
  if (
    url.protocol !== "https:" ||
    url.hostname !== "x.com" ||
    !/^\/[^/]+\/status\/\d+$/.test(url.pathname)
  ) {
    throw new Error(`not an https x.com status URL: ${entry}`);
  }
}
if (new Set(posts).size !== posts.length) {
  throw new Error("posts must not contain duplicate links");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), JSON.stringify({ posts }, null, 2) + "\n");
console.log(`wrote ${posts.length} post link(s) to ${join(outDir, "POSTS.json")}`);
