#!/usr/bin/env node
// Link checker: node tools/check_links.mjs [--changed-only]. YouTube via oEmbed; others via GET with a browser UA.
// 404/410/DNS failures = dead (exit 1). 401/403/429 = bot-blocked, reported as warnings (verify by hand in a browser).
import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const J = p => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36';
const v = J('content/videos.json'), r = J('content/resources.json'), cur = J('content/curriculum.json');
const urls = new Map();
v.videos.forEach(x => urls.set(`https://www.youtube.com/oembed?format=json&url=https://www.youtube.com/watch?v=${x.id}`, `video ${x.id} ${x.title}`));
v.courses.forEach(x => urls.set(x.url, `course ${x.id}`)); r.resources.forEach(x => urls.set(x.url, `resource ${x.id}`));
cur.weeks.flatMap(w => w.lessons).forEach(l => (l.outline?.resources || []).filter(u => u.startsWith('http')).forEach(u => { if (!urls.has(u)) urls.set(u, `outline ${l.id}`); }));
const dead = [], warn = []; let okN = 0; const list = [...urls]; let i = 0;
async function worker() { while (i < list.length) { const [u, label] = list[i++]; try { const res = await fetch(u, { headers: { 'user-agent': UA }, redirect: 'follow', signal: AbortSignal.timeout(20000) }); if (res.ok) okN++; else if ([401, 403, 429, 999].includes(res.status)) warn.push(`${res.status} ${label} ${u}`); else dead.push(`${res.status} ${label} ${u}`); } catch (e) { dead.push(`ERR ${label} ${u} ${e.cause?.code || e.message}`); } } }
await Promise.all(Array.from({ length: 8 }, worker));
warn.forEach(x => console.log('WARN ' + x)); dead.forEach(x => console.log('DEAD ' + x));
console.log(`\n${okN} ok, ${warn.length} blocked (warn), ${dead.length} dead of ${list.length}`); process.exit(dead.length ? 1 : 0);
