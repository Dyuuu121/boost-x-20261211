// Boost X entry program: validate POSTS.json and copy it to the output dir.
// The entry itself is the X posts named in POSTS.json; this program only
// checks their shape (1-4 public post addresses, one account, no duplicates)
// and writes the same list to /output for the grader.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const here = new URL(".", import.meta.url).pathname;
const raw = readFileSync(join(here, "POSTS.json"), "utf8");
const data = JSON.parse(raw);
const posts = data.posts;

if (!Array.isArray(posts)) {
  throw new Error("POSTS.json must hold {\"posts\": [...]}");
}
if (posts.length > 4) {
  throw new Error("at most 4 posts");
}

const pattern = /^https:\/\/(x\.com|twitter\.com)\/([A-Za-z0-9_]+)\/status\/(\d+)$/;
const seen = new Set();
let handle = null;
for (const post of posts) {
  const match = pattern.exec(post);
  if (!match) {
    throw new Error("not an X post address: " + post);
  }
  if (seen.has(match[3])) {
    throw new Error("duplicate post: " + post);
  }
  seen.add(match[3]);
  if (handle === null) {
    handle = match[2].toLowerCase();
  } else if (handle !== match[2].toLowerCase()) {
    throw new Error("posts must all come from one X account");
  }
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || join(here, "out");
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "posts.json"), JSON.stringify({ posts }, null, 2) + "\n", {
  mode: 0o644,
});
console.log("posts:", posts.length, handle ? "account: " + handle : "(placeholder, none yet)");
