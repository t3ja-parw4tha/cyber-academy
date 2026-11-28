/* Local progress store (localStorage). Nothing leaves the device. */
(function () {
  const KEY = 'cyber-academy-v2', OLD = 'cyber-academy-v1';
  const blank = () => ({ v: 2, completed: {}, watched: {}, quiz: {}, cards: {}, labs: {}, milestones: {}, studyLog: [], notes: {}, bookmarks: {}, interview: {}, settings: { theme: 'system', mode: 'standard', startDate: null, familiarity: {} } });
  let s;
  try { s = Object.assign(blank(), JSON.parse(localStorage.getItem(KEY) || 'null') || {}); } catch { s = blank(); }
  s.settings = Object.assign(blank().settings, s.settings || {});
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
    const keys = ['completed', 'watched', 'quiz', 'cards', 'labs', 'milestones', 'notes', 'bookmarks', 'interview'];
    keys.forEach(k => { if (o[k] != null && (typeof o[k] !== 'object' || Array.isArray(o[k]))) throw new Error('Bad field ' + k); });
    if (o.studyLog != null && !Array.isArray(o.studyLog)) throw new Error('Bad studyLog');
    return true;
  }
  window.CAStore = {
    get: () => s, save,
    replace(o) { validate(o); s = Object.assign(blank(), o); s.settings = Object.assign(blank().settings, o.settings || {}); save(); },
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
    }
  };
})();
