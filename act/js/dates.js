/* Local-date helpers. Dates are 'YYYY-MM-DD' strings in the learner's own time zone. */
window.ACT = window.ACT || {};
ACT.D = {
  str: d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
  obj: s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); },
  today: () => ACT.D.str(new Date()),
  add: (s, n) => { const d = ACT.D.obj(s); d.setDate(d.getDate() + n); return ACT.D.str(d); },
  diff: (a, b) => Math.round((ACT.D.obj(b) - ACT.D.obj(a)) / 864e5),
  dow: s => ACT.D.obj(s).getDay(),
  monday: s => ACT.D.add(s, -((ACT.D.dow(s) + 6) % 7)),
  fmt: (s, o) => ACT.D.obj(s).toLocaleDateString(undefined, o || { weekday: 'short', month: 'short', day: 'numeric' }),
  valid: s => /^\d{4}-\d\d-\d\d$/.test(s) && ACT.D.str(ACT.D.obj(s)) === s
};
