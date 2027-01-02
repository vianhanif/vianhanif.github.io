#!/usr/bin/env node
// Weekly refresh of the About page "Latest writing" list.
// Reads local _posts, keeps posts whose date is today or earlier (Asia/Jakarta),
// and rewrites only the region between the BEGIN/END markers.
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const ABOUT = path.join(ROOT, '_tabs', 'about.md');
const POSTS = path.join(ROOT, '_posts');
const LIMIT = 3;

const todayJkt = new Date(Date.now() + 7 * 3600 * 1000).toISOString().slice(0, 10);

const posts = fs
  .readdirSync(POSTS)
  .filter((f) => /^\d{4}-\d{2}-\d{2}-.+\.md$/.test(f))
  .map((f) => {
    const m = f.match(/^(\d{4}-\d{2}-\d{2})-(.+)\.md$/);
    const raw = fs.readFileSync(path.join(POSTS, f), 'utf8');
    const t = raw.match(/^title:\s*(?:"([^"]+)"|'([^']+)'|(.+?))\s*$/m);
    return {
      date: m[1],
      slug: m[2],
      title: ((t && (t[1] || t[2] || t[3])) || '').trim(),
    };
  })
  .filter((p) => p.title && p.date <= todayJkt)
  .sort((a, b) => b.date.localeCompare(a.date) || b.slug.localeCompare(a.slug))
  .slice(0, LIMIT);

if (posts.length === 0) {
  console.error('No published posts found');
  process.exit(1);
}

const block = posts
  .map((p) => `- [${p.title}](https://vianhanif.link/posts/${p.slug}/) — ${p.date}`)
  .join('\n');

let about = fs.readFileSync(ABOUT, 'utf8');
const re = /(<!-- BEGIN:writing -->)([\s\S]*?)(<!-- END:writing -->)/;
if (!re.test(about)) {
  console.error('Missing BEGIN/END:writing markers in _tabs/about.md');
  process.exit(1);
}
const next = about.replace(re, `$1\n\n${block}\n\n$3`);

if (next !== about) {
  fs.writeFileSync(ABOUT, next);
  console.log('about.md updated');
} else {
  console.log('about.md already up to date');
}
