#!/usr/bin/env node
// Schedules LinkedIn teasers via Publora for posts that are live on the blog.
// Runs daily at 08:00 Asia/Jakarta from .github/workflows/linkedin-publish.yml.
// A prep is eligible when: _linkedin/*.md has status: ready, its date is today or earlier (Asia/Jakarta).
// Target time: D+1 09:00 Asia/Jakarta (02:00 UTC). If that passed, next 09:00 Asia/Jakarta.
// Dedupe: existing Publora posts with the same content (scheduled or published) are skipped.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const API = 'https://api.publora.com/api/v1';
const KEY = (process.env.PUBLORA_API_KEY || '').trim();
const PLATFORM_ID = (process.env.PUBLORA_LINKEDIN_PLATFORM_ID || '').trim();
const ROOT = process.cwd();
const LINKEDIN_DIR = path.join(ROOT, '_linkedin');

if (!KEY) fail('Missing PUBLORA_API_KEY');
if (!PLATFORM_ID.startsWith('linkedin-')) fail('PUBLORA_LINKEDIN_PLATFORM_ID must look like linkedin-<id>');

const JKT_MS = 7 * 3600 * 1000;
const now = new Date();
const todayJkt = new Date(now.getTime() + JKT_MS).toISOString().slice(0, 10);

function fail(msg) {
  console.error(msg);
  process.exit(1);
}

function parsePrep(file) {
  const raw = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const parts = raw.split(/^---\s*$/m);
  if (parts.length < 3) return null;
  const fm = parts[1];
  const body = parts.slice(2).join('\n---\n');
  const get = (re) => (fm.match(re) || [])[1]?.trim();
  const title = get(/^title:\s*"?(.*?)"?\s*$/m);
  const date = get(/^date:\s*(\d{4}-\d{2}-\d{2})\s*$/m);
  const status = get(/^status:\s*(\S+)\s*$/m);
  let blogUrl = get(/^blog_post:\s*(\S+)\s*$/m);
  if (!blogUrl) {
    const m = fm.match(/linked_posts:\s*\n\s*-\s*(\/posts\/[^\s]+)/);
    if (m) blogUrl = 'https://vianhanif.link' + m[1];
  }
  // teaser: text under "# LinkedIn Post" heading, up to the next `---` or `# Comment`
  const m = body.match(/#\s*LinkedIn Post[^\n]*\n([\s\S]*?)(?=\n---\s*\n|\n#\s*Comment|$)/i);
  let teaser = (m ? m[1] : body).trim();
  teaser = teaser
    .replace(/^\s*---\s*$/gm, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return { file: path.basename(file), title, date, status, blogUrl, teaser };
}

function norm(s) {
  return (s || '').replace(/\s+/g, ' ').trim().toLowerCase();
}

function nextTarget(dateStr, occupied) {
  // D+1 09:00 Asia/Jakarta = (date+1) 02:00 UTC; date is a JKT calendar date.
  let t = Date.parse(`${dateStr}T00:00:00+07:00`) + 86400000 + 9 * 3600 * 1000;
  if (t <= now.getTime() + 60 * 1000) {
    // missed slot: next 09:00 JKT (today if still ahead, else tomorrow)
    const jkt = new Date(now.getTime() + JKT_MS);
    t = Date.parse(`${jkt.toISOString().slice(0, 10)}T09:00:00+07:00`);
    if (t <= now.getTime() + 60 * 1000) t += 86400000;
  }
  // never clash: skip any slot already taken (Publora scheduled) or reserved (future posts' D+1)
  while (occupied.has(t)) t += 86400000;
  occupied.add(t);
  return new Date(t);
}

const SITE = 'https://vianhanif.link';

// LinkedIn gets the post's image (diagram or card) as media. Resolve the matching
// _posts file's frontmatter image.path to a public https URL for Publora mediaUrls.
function postImageUrl(p) {
  const slug = slugFromUrl(p.blogUrl);
  if (!slug) return null;
  const postsDir = path.join(ROOT, '_posts');
  if (!fs.existsSync(postsDir)) return null;
  const file = fs
    .readdirSync(postsDir)
    .find((f) => f.endsWith(`-${slug}.md`) || f === `${slug}.md`);
  if (!file) return null;
  const raw = fs.readFileSync(path.join(postsDir, file), 'utf8');
  const m = raw.match(/^image:\s*\n\s*path:\s*(\S+)\s*$/m);
  if (!m) return null;
  return `${SITE}/${m[1].replace(/^\/+/, '')}`;
}

function slugFromUrl(u) {
  try {
    return new URL(u).pathname.replace(/^\/posts\//, '').replace(/\/$/, '');
  } catch {
    return null;
  }
}

// The post must be publicly live, not merely renderable: a future-dated post renders at its
// permalink but stays in "Drafted" until a build happens after its date. Require:
//  - permalink 200 with a canonical pointing at itself
//  - NOT listed in the /drafted/ content list
async function blogLive(p) {
  const slug = slugFromUrl(p.blogUrl);
  if (!slug) return { ok: false, reason: 'bad blog URL' };
  const postUrl = `${SITE}/posts/${slug}/`;
  const [postRes, draftedRes] = await Promise.all([
    fetch(postUrl, { redirect: 'follow' }),
    fetch(`${SITE}/drafted/`, { redirect: 'follow' }),
  ]);
  if (!postRes.ok) return { ok: false, reason: `permalink HTTP ${postRes.status}` };
  const html = await postRes.text();
  if (!html.includes(`rel="canonical" href="${postUrl}"`)) {
    return { ok: false, reason: 'canonical mismatch' };
  }
  if (draftedRes.ok) {
    const d = await draftedRes.text();
    const m = d.match(/Drafted Posts<\/h1><div class="content">([\s\S]*?)<\/div>/);
    if ((m ? m[1] : '').includes(`href="/posts/${slug}/"`)) {
      return { ok: false, reason: 'still listed on /drafted/ (site not rebuilt since post date)' };
    }
  }
  return { ok: true };
}

async function listExisting() {
  const all = [];
  for (let page = 1; page <= 10; page++) {
    const r = await fetch(`${API}/list-posts?limit=100&page=${page}`, {
      headers: { 'x-publora-key': KEY },
    });
    if (!r.ok) {
      console.error(`list-posts failed: ${r.status} ${await r.text()}`);
      break;
    }
    const j = await r.json();
    const posts = j.posts || j.data || [];
    all.push(...posts);
    if (posts.length < 100) break;
  }
  return all;
}

const files = fs.existsSync(LINKEDIN_DIR)
  ? fs.readdirSync(LINKEDIN_DIR).filter((f) => f.endsWith('.md') && f !== 'template.md').sort()
  : [];

const preps = files.map((f) => parsePrep(path.join(LINKEDIN_DIR, f))).filter(Boolean);
const ONLY = (process.env.INPUT_SLUG || '').trim();
let eligible;
if (ONLY) {
  const want = ONLY.replace(/^_linkedin\//, '').replace(/\.md$/, '');
  eligible = preps.filter((p) => {
    const slug = p.file.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.md$/, '');
    return (
      slug === want ||
      p.file === want ||
      p.file === `${want}.md` ||
      (p.blogUrl || '').replace(/\/$/, '').endsWith(`/${want}`)
    );
  });
  if (eligible.length === 0) {
    const postsDir = path.join(ROOT, '_posts');
    const posts = fs.existsSync(postsDir) ? fs.readdirSync(postsDir) : [];
    const hasPost = posts.some(
      (f) => f.endsWith('.md') && f.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.md$/, '') === want
    );
    fail(
      hasPost
        ? `No _linkedin prep found for "${want}". Add the LinkedIn prep first, then re-dispatch.`
        : `No LinkedIn prep or post found for "${want}".`
    );
  }
  console.log(`manual input slug=${want} -> ${eligible.map((p) => p.file).join(', ')}`);
} else {
  eligible = preps.filter(
    (p) => p.status === 'ready' && p.date && p.date <= todayJkt && p.blogUrl && p.teaser
  );
}
console.log(`today(JKT)=${todayJkt} preps=${preps.length} eligible=${eligible.length}`);
for (const p of eligible) console.log(`- ${p.file} date=${p.date} blog=${p.blogUrl}`);

if (eligible.length === 0) {
  console.log('Nothing to schedule.');
  process.exit(0);
}

const existing = await listExisting();
const existingNorm = new Set(existing.map((p) => norm(p.content)));
console.log(`existing publora posts checked: ${existing.length}`);

// Slots already taken: scheduled Publora posts + D+1 09:00 JKT slots of future-dated posts on main.
const occupied = new Set();
for (const p of existing) {
  if (['scheduled', 'publishing', 'retrying'].includes(p.status) && p.scheduledTime) {
    const t = Date.parse(p.scheduledTime);
    if (!Number.isNaN(t) && t > now.getTime()) occupied.add(t);
  }
}
const postsDir = path.join(ROOT, '_posts');
if (fs.existsSync(postsDir)) {
  for (const f of fs.readdirSync(postsDir)) {
    const m = f.match(/^(\d{4}-\d{2}-\d{2})-/);
    if (m && m[1] > todayJkt) {
      occupied.add(Date.parse(`${m[1]}T00:00:00+07:00`) + 86400000 + 9 * 3600 * 1000);
    }
  }
}
console.log(`reserved slots: ${[...occupied].map((t) => new Date(t).toISOString()).join(', ') || 'none'}`);

// Publora free plan: 15 posts per calendar month (Asia/Jakarta). Guard locally before scheduling.
const MONTHLY_LIMIT = Number(process.env.PUBLORA_MONTHLY_LIMIT || 15);
const monthStart = new Date(`${todayJkt.slice(0, 7)}-01T00:00:00+07:00`).getTime();
const usedThisMonth = existing.filter((p) => {
  const t = p.createdAt ? Date.parse(p.createdAt) : NaN;
  return !Number.isNaN(t) && t >= monthStart;
}).length;
let remainingThisMonth = Math.max(0, MONTHLY_LIMIT - usedThisMonth);
console.log(`publora month=${todayJkt.slice(0, 7)} used=${usedThisMonth} remaining=${remainingThisMonth}/${MONTHLY_LIMIT}`);

let failures = 0;
for (const p of eligible) {
  if (existingNorm.has(norm(p.teaser))) {
    console.log(`SKIP ${p.file}: already scheduled/published on Publora`);
    continue;
  }
  if (remainingThisMonth <= 0) {
    failures++;
    console.error(`LIMIT ${p.file}: Publora monthly limit reached (${MONTHLY_LIMIT}/month, used ${usedThisMonth}) — not scheduled`);
    continue;
  }
  const live = await blogLive(p);
  if (!live.ok) {
    failures++;
    console.error(`NOT LIVE ${p.file}: ${live.reason} — skipping (do not schedule LinkedIn before the blog post is live)`);
    continue;
  }
  const scheduledTime = nextTarget(p.date, occupied).toISOString();
  const slug = p.file.replace(/^\d{4}-\d{2}-\d{2}-/, '').replace(/\.md$/, '');
  // Content-hash in the key: retries of the same content replay safely, while an edited
  // teaser gets a fresh key (Publora keeps idempotency keys forever; a changed body with
  // the old key returns 422 IDEMPOTENCY_KEY_CONFLICT).
  const mediaUrl = postImageUrl(p);
  const contentHash = crypto
    .createHash('sha256')
    .update(`${p.teaser}\n${p.blogUrl}\n${mediaUrl || ''}`)
    .digest('hex')
    .slice(0, 12);
  const idem = `gha-linkedin-${p.date}-${slug}-${contentHash}`.slice(0, 200);
  const payload = {
    content: p.teaser,
    platforms: [PLATFORM_ID],
    scheduledTime,
    requireFutureSchedule: true,
    firstComment: { text: `Full story → ${p.blogUrl}`, platforms: ['linkedin'] },
    ...(mediaUrl ? { mediaUrls: [mediaUrl], expectedMediaType: 'image' } : {}),
  };
  if (mediaUrl) console.log(`MEDIA ${p.file} -> ${mediaUrl}`);
  const r = await fetch(`${API}/create-post`, {
    method: 'POST',
    headers: {
      'x-publora-key': KEY,
      'Content-Type': 'application/json',
      'Idempotency-Key': idem,
    },
    body: JSON.stringify(payload),
  });
  const text = await r.text();
  let j = {};
  try { j = JSON.parse(text); } catch {}
  if (r.ok && j.success !== false) {
    remainingThisMonth--;
    console.log(`SCHEDULED ${p.file} at ${scheduledTime} -> ${j.postGroupId || j.post?.postGroupId || 'ok'} (remaining this month: ${remainingThisMonth})`);
  } else {
    failures++;
    console.error(`FAILED ${p.file}: HTTP ${r.status} ${text.slice(0, 500)}`);
  }
}
if (process.env.GITHUB_STEP_SUMMARY) {
  fs.appendFileSync(
    process.env.GITHUB_STEP_SUMMARY,
    `### LinkedIn Publora\n- eligible: ${eligible.length}\n- failures: ${failures}\n`
  );
}
if (failures) process.exit(1);
