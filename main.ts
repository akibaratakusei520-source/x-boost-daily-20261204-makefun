// Entry program for make.fun's "Boost make.fun's newest posts on X"
// (boost-x-daily-20261204-0800), written for the 2026-12-04 daily edition.
//
// The entry is the X posts themselves: up to four quote posts from one
// public account, each answering a different recent @makefunai post, with
// the play code in its own words. This program only hands the house the
// list of those posts. It reads POSTS.json from the repository root,
// checks that it parses and names at least one post, and writes the exact
// same bytes to the output directory. Nothing it writes is scored — the
// house reads POSTS.json from the repository and the posts from X.
//
// Run it locally the same way the grader does:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const botDir = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const source = join(botDir, 'POSTS.json');
const target = join(outputDir, 'POSTS.json');

let raw: Buffer;
try {
  raw = readFileSync(source);
} catch (err) {
  console.error(`cannot read ${source}: ${(err as Error).message}`);
  process.exit(1);
}

let data: unknown;
try {
  data = JSON.parse(raw.toString('utf8'));
} catch (err) {
  console.error(`POSTS.json is not valid JSON: ${(err as Error).message}`);
  process.exit(1);
}

const posts = (data as { posts?: unknown }).posts;
if (!Array.isArray(posts) || posts.length === 0) {
  console.error('POSTS.json names no posts: expected {"posts": [...]} with 1-4 entries');
  process.exit(1);
}
if (posts.length > 4) {
  console.error(`POSTS.json names ${posts.length} posts; at most 4 are allowed`);
  process.exit(1);
}
for (const post of posts) {
  if (typeof post !== 'string' || !/\/status\/\d+/.test(post)) {
    console.error(`not an X post address: ${String(post)}`);
    process.exit(1);
  }
}

mkdirSync(outputDir, { recursive: true });
writeFileSync(target, raw);
console.log(`wrote ${target} (${posts.length} post${posts.length === 1 ? '' : 's'} listed)`);
