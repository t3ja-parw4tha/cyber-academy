#!/usr/bin/env node
// Content validator - no dependencies. Usage: node tools/validate.mjs [--strict]
// Checks every lesson file against schema/lesson.schema.json (subset of JSON Schema) plus cross-file integrity.
import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const J = p => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const errors = [], warns = []; const err = (f, m) => errors.push(`${f}: ${m}`); const warn = (f, m) => warns.push(`${f}: ${m}`);
const schema = J('schema/lesson.schema.json');
const typeOf = v => v === null ? 'null' : Array.isArray(v) ? 'array' : Number.isInteger(v) ? 'integer' : typeof v;
function check(v, s, at, f) {
  if (s.$ref) s = s.$ref.split('/').slice(1).reduce((o, k) => o[k], schema);
  if (s.const !== undefined && v !== s.const) return err(f, `${at} must be ${s.const}`);
  if (s.enum && !s.enum.includes(v)) return err(f, `${at} must be one of ${s.enum.join('|')} (got ${JSON.stringify(v)})`);
  if (s.type) { const ts = [].concat(s.type), t = typeOf(v); if (!ts.includes(t) && !(t === 'integer' && ts.includes('number'))) return err(f, `${at} should be ${ts.join('|')}, got ${t}`); }
  if (typeof v === 'string') { if (s.minLength && v.length < s.minLength) err(f, `${at} too short (${v.length} < ${s.minLength})`); if (s.maxLength && v.length > s.maxLength) err(f, `${at} too long`); if (s.pattern && !new RegExp(s.pattern).test(v)) err(f, `${at} "${v}" does not match ${s.pattern}`); }
  if (typeof v === 'number') { if (s.minimum !== undefined && v < s.minimum) err(f, `${at} < ${s.minimum}`); if (s.maximum !== undefined && v > s.maximum) err(f, `${at} > ${s.maximum}`); }
  if (Array.isArray(v)) { if (s.minItems && v.length < s.minItems) err(f, `${at} needs at least ${s.minItems} items (has ${v.length})`); if (s.items) v.forEach((x, i) => check(x, s.items, `${at}[${i}]`, f)); }
  if (typeOf(v) === 'object') {
    (s.required || []).forEach(k => { if (!(k in v)) err(f, `${at}.${k} is required`); });
    if (s.oneOf && s.oneOf.filter(o => (o.required || []).every(k => k in v)).length !== 1) err(f, `${at} must have exactly one of ${s.oneOf.map(o => o.required).join(' / ')}`);
    for (const [k, x] of Object.entries(v)) { if (s.properties && s.properties[k]) check(x, s.properties[k], `${at}.${k}`, f); else if (s.additionalProperties === false) err(f, `${at}.${k} is not a known field`); }
  }
}
const cur = J('content/curriculum.json'), vids = J('content/videos.json'), res = J('content/resources.json'), labs = J('labs/labs.json'), projects = J('projects/projects.json');
const vidIds = new Set([...vids.videos.map(v => v.id), ...vids.courses.map(c => c.id)]);
const resIds = new Set(res.resources.map(r => r.id)); const labIds = new Set(labs.labs.map(l => l.id)); const projIds = new Set(projects.projects.map(p => p.id));
const seen = new Set(), legacy = new Set(); let complete = 0, outline = 0;
const COMPONENTS = schema.$defs.visual.properties.component.enum;
if (cur.weeks.length !== 13) err('curriculum', 'must have 13 weeks');
for (const w of cur.weeks) for (const l of w.lessons) {
  const f = `curriculum ${l.id}`;
  if (seen.has(l.id)) err(f, 'duplicate id'); seen.add(l.id);
  if (!new RegExp(schema.properties.id.pattern).test(l.id)) err(f, 'bad id format');
  if (!l.id.startsWith(`w${String(w.week).padStart(2, '0')}-`)) err(f, `id does not match week ${w.week}`);
  if (l.legacyId) { if (legacy.has(l.legacyId)) err(f, 'duplicate legacyId'); legacy.add(l.legacyId); }
  (l.outline?.resources || []).forEach(r => { if (!resIds.has(r) && !/^https:\/\//.test(r)) err(f, `outline resource "${r}" must be a resources.json id or an https URL`); });
  if (l.status === 'complete') {
    complete++;
    const file = l.file || `content/lessons/${l.id.slice(0, 3)}/${l.id}.json`;
    if (!fs.existsSync(path.join(root, file))) { err(f, `marked complete but ${file} missing`); continue; }
    let d; try { d = J(file); } catch (e) { err(file, 'invalid JSON: ' + e.message); continue; }
    check(d, schema, '$', file);
    if (d.id !== l.id) err(file, `id "${d.id}" != curriculum id "${l.id}"`);
    if (d.week !== w.week) err(file, 'week mismatch'); if (d.title !== l.title) warn(file, 'title differs from curriculum');
    if (d.status !== 'complete') err(file, 'curriculum says complete but file status is ' + d.status);
    (d.videos || []).forEach(v => { if (!vidIds.has(v.ref)) err(file, `video ref "${v.ref}" not in content/videos.json`); });
    (d.docs || []).forEach(r => { if (!resIds.has(r)) err(file, `doc "${r}" not in content/resources.json`); });
    (d.projectRefs || []).forEach(p => { if (!projIds.has(p.project)) err(file, `project "${p.project}" unknown`); });
    (d.exercises || []).forEach(x => { if (!labIds.has(x.id)) warn(file, `exercise ${x.id} has no entry in labs/labs.json`); (x.datasets || []).forEach(ds => { if (!fs.existsSync(path.join(root, ds))) err(file, `dataset ${ds} missing`); }); });
    if (!(d.videos || []).some(v => v.role === 'intro')) warn(file, 'no intro video');
    (d.visuals || []).forEach((v, i) => {
      if (!COMPONENTS.includes(v.component)) return; const c = v.config || {}, at = `visuals[${i}] (${v.component})`;
      if (['flow', 'attackpath'].includes(v.component) && v.component === 'flow') { const ids = new Set((c.nodes || []).map(n => n.id)); if (!ids.size) err(file, at + ' has no nodes'); (c.edges || []).forEach(e => { if (!ids.has(e.source) || !ids.has(e.target)) err(file, `${at} edge ${e.source}->${e.target} references unknown node`); }); }
      if (v.component === 'chart' && !(c.series || []).length) err(file, at + ' has no series');
      if (v.component === 'traffic' && !(c.modes || []).length) err(file, at + ' has no modes');
      if (v.component === 'sequence' && !(c.actors || []).length) err(file, at + ' has no actors');
      if (v.component === 'timeline' && !(c.events || []).length) err(file, at + ' has no events');
    });
    (d.assessments || []).forEach((a, i) => {
      const at = `assessments[${i}] (${a.type})`;
      if (a.type === 'mcq' && !(Number.isInteger(a.answer) && a.options && a.answer >= 0 && a.answer < a.options.length)) err(file, at + ' answer index out of range');
      if (a.visualRef !== undefined && !(d.visuals || [])[a.visualRef]) err(file, at + ' visualRef points to missing visual');
      if (a.type === 'order' && !(a.items || []).length) err(file, at + ' needs items');
      if (a.type === 'label') { const ids = new Set((a.config?.nodes || []).filter(n => n.blank).map(n => n.id)); Object.keys(a.answers || {}).forEach(k => { if (!ids.has(k)) err(file, `${at} answer for non-blank node ${k}`); }); Object.values(a.answers || {}).forEach(v => { if (!(a.choices || []).includes(v)) err(file, `${at} answer "${v}" not in choices`); }); }
      if (a.type === 'spotpath' && !(Array.isArray(a.answer) && a.answer.every(x => x >= 0 && x < (a.steps || []).length))) err(file, at + ' answer indices invalid');
    });
    if (/\bTeja\b/i.test(JSON.stringify(d))) err(file, 'must not mention the learner by name or assert personal experience');
  } else outline++;
}
const main = cur.weeks.flatMap(w => w.lessons).filter(l => /-d\d$/.test(l.id)).length;
if (main !== 78) err('curriculum', `expected 78 daily lessons, found ${main}`);
// orphan lesson files
for (const dir of fs.readdirSync(path.join(root, 'content/lessons'))) for (const f of fs.readdirSync(path.join(root, 'content/lessons', dir))) { const id = f.replace('.json', ''); if (!seen.has(id)) err(`content/lessons/${dir}/${f}`, 'file not listed in curriculum.json'); else if (cur.weeks.flatMap(w => w.lessons).find(l => l.id === id).status !== 'complete') warn(`content/lessons/${dir}/${f}`, 'file exists but curriculum status is not complete (not shown in app)'); }
// videos / resources shape
for (const v of vids.videos) { if (!/^[\w-]{11}$/.test(v.id)) err('videos.json', `bad YouTube id ${v.id}`); ['title', 'creator', 'duration', 'url', 'reason', 'week'].forEach(k => { if (!v[k]) err('videos.json', `${v.id} missing ${k}`); }); }
for (const c of vids.courses) if (!/^https:\/\/www\.linkedin\.com\/learning\//.test(c.url)) err('videos.json', `course ${c.id} url must be a linkedin.com/learning course page`);
for (const r of res.resources) if (!/^https:\/\//.test(r.url)) err('resources.json', `${r.id} url must be https`);
// service worker precaches every complete lesson
const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
cur.weeks.flatMap(w => w.lessons).filter(l => l.status === 'complete').forEach(l => { const f = l.file || `content/lessons/${l.id.slice(0, 3)}/${l.id}.json`; if (!sw.includes('./' + f)) warn('sw.js', `${f} not precached (still loads online; add for offline)`); });
// secret / private-data scan of tracked text files
const SECRET = [/AKIA[0-9A-Z]{16}/, /-----BEGIN [A-Z ]*PRIVATE KEY-----/, /gh[pousr]_[A-Za-z0-9]{30,}/, /xox[baprs]-[A-Za-z0-9-]{10,}/, /\b\d{3}-\d{2}-\d{4}\b/];
(function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (['.git', 'node_modules'].includes(e.name)) continue; const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(json|js|mjs|md|html|csv|yaml|yml|txt|css)$/.test(e.name)) { const t = fs.readFileSync(p, 'utf8'); SECRET.forEach(re => { if (re.test(t) && !p.endsWith('validate.mjs')) err(path.relative(root, p), 'possible secret / private identifier: ' + re); }); } } })(root);
// task manifest
const STATUSES = ['pending', 'assigned', 'in_progress', 'completed', 'validation', 'accepted', 'blocked'];
// Historical task files live in archive/collab. The live queue is TASK_QUEUE.md.
const tdir = path.join(root, 'archive/collab/tasks'); const tids = new Set(); const tdeps = [];
if (!fs.existsSync(tdir)) err('archive/collab/tasks', 'missing historical task manifest');
else for (const f of fs.readdirSync(tdir).filter(f => f.endsWith('.yaml'))) {
  const t = fs.readFileSync(path.join(tdir, f), 'utf8'); const get = k => (t.match(new RegExp(`^${k}:\\s*"?([^"\\n]*)"?`, 'm')) || [])[1];
  ['id', 'title', 'owner', 'depends_on', 'status', 'inputs', 'outputs', 'acceptance'].forEach(k => { if (!new RegExp(`^${k}:`, 'm').test(t)) err('archive/collab/tasks/' + f, `missing ${k}`); });
  if (!STATUSES.includes(get('status'))) err('archive/collab/tasks/' + f, `status must be one of ${STATUSES.join('|')}`);
  if (get('id') + '.yaml' !== f) err('archive/collab/tasks/' + f, 'file name must equal id');
  tids.add(get('id')); const dm = t.match(/^depends_on:\n((?:  - .*\n)*)/m); if (dm) dm[1].split('\n').filter(Boolean).forEach(l => tdeps.push([f, l.replace(/^\s*- "?|"?$/g, '')]));
}
tdeps.forEach(([f, d]) => { if (!tids.has(d)) err('archive/collab/tasks/' + f, `depends_on unknown task ${d}`); });
if (!fs.existsSync(path.join(root, 'TASK_QUEUE.md'))) warn('TASK_QUEUE.md', 'live task queue is missing');
console.log(`Lessons: ${complete} complete, ${outline} outline. Videos: ${vids.videos.length} YouTube + ${vids.courses.length} LinkedIn Learning. Resources: ${res.resources.length}. Labs: ${labs.labs.length}.`);
warns.forEach(w => console.log('WARN  ' + w)); errors.forEach(e => console.log('ERROR ' + e));
const strict = process.argv.includes('--strict');
console.log(errors.length ? `\n${errors.length} error(s)` : '\nValidation passed' + (warns.length ? ` with ${warns.length} warning(s)` : ''));
process.exit(errors.length || (strict && warns.length) ? 1 : 0);
