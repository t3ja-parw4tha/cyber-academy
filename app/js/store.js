/* Local progress store (localStorage). Nothing leaves the device. */
(function () {
  const KEY = 'cyber-academy-v2', OLD = 'cyber-academy-v1';
  const blank = () => ({ v: 2, completed: {}, progress: {}, watched: {}, quiz: {}, cards: {}, labs: {}, milestones: {}, studyLog: [], notes: {}, bookmarks: {}, interview: {}, settings: { theme: 'system', mode: 'standard', startDate: null, familiarity: {} } });
  let s;
  try { s = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || 'null') || {}); } catch { s = blank(); }
  s.settings = Object.assign(blank().settings, s.settings || {});
  if (!s.progress || typeof s.progress !== 'object' || Array.isArray(s.progress)) s.progress = {};
  // migrate the original single-file app's progress (numeric lesson ids 1..78)
  try {
    const old = JSON.parse(localStorage.getItem(OLD) || 'null');
    if (old && !s._migrated) {
      s._legacy = old; s._migrated = new Date().toISOString();
    }
  } catch {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { alert('Could not save progress on this device (storage full or private mode). Export a backup from Settings.'); return false; } }
  function validate(o) {
    if (!o || typeof o !== 'object') throw new Error('Not an object');
    const keys = ['completed', 'progress', 'watched', 'quiz', 'cards', 'labs', 'milestones', 'notes', 'bookmarks', 'interview'];
    keys.forEach(k => { if (o[k] != null && (typeof o[k] !== 'object' || Array.isArray(o[k]))) throw new Error('Bad field ' + k); });
    if (o.studyLog != null && !Array.isArray(o.studyLog)) throw new Error('Bad studyLog');
    return true;
  }
  window.CAStore = {
    get: () => s, save,
    replace(o) { validate(o); s = Object.assign(blank(), o); s.settings = Object.assign(blank().settings, o.settings || {}); if (!s.progress || typeof s.progress !== 'object' || Array.isArray(s.progress)) s.progress = {}; save(); },
    reset() { s = blank(); save(); },
    exportJSON() { return JSON.stringify(Object.assign({ exportedAt: new Date().toISOString(), app: 'cyber-academy' }, s), null, 2); },
    validate,
    applyLegacy(curriculum) { // map original numeric ids to stable ids once
      if (!s._legacy || s._legacyApplied) return 0;
      const map = {}; curriculum.weeks.forEach(w => w.lessons.forEach(l => { if (l.legacyId) map[l.legacyId] = l.id; }));
      let n = 0; (s._legacy.done || []).forEach(id => { if (map[id] && !s.completed[map[id]]) { s.completed[map[id]] = Date.now(); n++; } });
      (s._legacy.bookmarks || []).forEach(id => { if (map[id]) s.bookmarks['lesson:' + map[id]] = { route: '#/lesson/' + map[id], title: map[id], ts: Date.now() }; });
      Object.entries(s._legacy.notes || {}).forEach(([id, t]) => { if (map[id] && t && !s.notes['lesson:' + map[id]]) s.notes['lesson:' + map[id]] = String(t); });
      s._legacyApplied = true; save(); return n;
    },
    // SM-2-lite. Grades: 0 Again, 1 Hard, 2 Good, 3 Easy. Existing card fields (due, ease, ivl, reps, lapses, topic) are unchanged.
    scheduleCard(card, grade) {
      const q = Number(grade);
      if (!card || typeof card !== 'object') throw new Error('Bad card');
      if (![0, 1, 2, 3].includes(q)) throw new Error('Bad grade');
      if (q === 0) {
        card.lapses = (card.lapses || 0) + 1; card.reps = 0; card.ivl = 0; card.due = Date.now() + 60e3;
      } else {
        card.reps = (card.reps || 0) + 1;
        card.ease = Math.max(1.3, (typeof card.ease === 'number' ? card.ease : 2.5) + [0, -0.15, 0, 0.15][q]);
        const ivl = typeof card.ivl === 'number' ? card.ivl : 0;
        card.ivl = card.reps === 1 ? (q === 3 ? 3 : 1) : card.reps === 2 ? (q === 1 ? 3 : 6) : Math.round((ivl || 1) * card.ease * (q === 1 ? 0.8 : q === 3 ? 1.3 : 1));
        card.due = Date.now() + card.ivl * 864e5;
      }
      return card;
    },
    ensureCard(id, topic) {
      if (!s.cards[id]) s.cards[id] = { due: Date.now(), ease: 2.5, ivl: 0, reps: 0, lapses: 0, topic: topic || '' };
      return s.cards[id];
    },
    touchLesson(id, patch) {
      if (!id) return null;
      const cur = s.progress[id] && typeof s.progress[id] === 'object' ? s.progress[id] : {};
      s.progress[id] = Object.assign({ opened: cur.opened || Date.now(), status: cur.status || 'in_progress' }, cur, patch || {}, { updated: Date.now() });
      save(); return s.progress[id];
    },
    setLessonComplete(id, done) {
      if (done) s.completed[id] = Date.now(); else delete s.completed[id];
      return this.touchLesson(id, { status: done ? 'complete' : 'in_progress', mode: (s.settings && s.settings.mode) || 'standard' });
    }
  };
})();
