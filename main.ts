// Boost X entry: POSTS.json names up to four public X posts by one account.
// This program validates that list and copies it to the output directory,
// where the grader reads it. The posts themselves are the entry; nothing
// here talks to X or make.fun.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

// Load the post list sitting beside this file.
const raw = readFileSync(join(here, "POSTS.json"), "utf8");
const data = JSON.parse(raw);
if (!data || !Array.isArray(data.posts)) {
  throw new Error('POSTS.json must hold {"posts": [...]}');
}
const posts = data.posts;
if (posts.length === 0 || posts.length > 4) {
  throw new Error("POSTS.json must name between 1 and 4 posts");
}

// Every entry must be an X post address, all from the same account,
// with no post named twice.
const postAddress = /^https:\/\/(?:x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15})\/status\/(\d+)$/;
const seenIds = new Set<string>();
let account: string | null = null;
for (const post of posts) {
  if (typeof post !== "string") {
    throw new Error("each post must be an address string");
  }
  const match = postAddress.exec(post);
  if (!match) {
    throw new Error("not an X post address: " + post);
  }
  const handle = match[1].toLowerCase();
  const id = match[2];
  if (seenIds.has(id)) {
    throw new Error("duplicate post: " + post);
  }
  seenIds.add(id);
  if (account === null) {
    account = handle;
  } else if (account !== handle) {
    throw new Error("posts must all come from one X account");
  }
}

// Write the validated list where the grader expects it. The output keeps
// the original order and addresses exactly as POSTS.json named them.
const outDir = process.env.MAKEFUN_OUTPUT_DIR || join(here, "out");
mkdirSync(outDir, { recursive: true });
const outFile = join(outDir, "posts.json");
writeFileSync(outFile, JSON.stringify({ posts }, null, 2) + "\n", { mode: 0o644 });
console.log(`posts: ${posts.length} account: ${account} wrote: ${outFile}`);
