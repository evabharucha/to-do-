/* Score estimates and skill status. Pure functions: no DOM, no storage. */
window.ACT = window.ACT || {};
{
const Z = 1.28;                 /* about an 80% band if the simple model held */
const OFFICIAL_SD = 2;          /* ACT's framework cites about 2 points of error per section */
const F = () => ACT.FACTS;
const CREDIT = { right: 1, guess: .5, wrong: 0, blank: 0, new: .25 };
/* What one diagnostic answer suggests about the chance of a right answer on that skill. */
const P = { right: .85, guess: .5, wrong: .35, blank: .35, new: .25, once: .7, mastered: .9 };

function result(q, a) {
  if (!a) return 'blank';
  if (a.n) return 'new';
  if (a.c == null) return 'blank';
  if (a.c !== q.a) return 'wrong';
  return a.g ? 'guess' : 'right';
}
/* A finished section has a record for every question it asked. A question without one was added or replaced later, so skip it. */
const asked = (sec, rec) => ACT.DIAG[sec].questions.filter(q => rec.ans[q.id]);
/* answers: { E: {done, ans}, ... } -> { skillId: result } with the weaker result kept */
function skillResults(diag) {
  const order = ['new', 'wrong', 'blank', 'guess', 'right'], out = {};
  for (const sec of Object.keys(ACT.DIAG)) {
    const r = diag[sec]; if (!r || !r.done) continue;
    for (const q of asked(sec, r)) {
      const s = result(q, r.ans[q.id]);
      if (!out[q.skill] || order.indexOf(s) < order.indexOf(out[q.skill])) out[q.skill] = s;
    }
  }
  return out;
}
function cats(sec) { return Object.entries(F().categories).filter(([, c]) => c.sec === sec); }
function share(sec, id) { const cs = cats(sec), tot = cs.reduce((s, [, c]) => s + c.mid, 0); return F().categories[id].mid / tot; }

/* Diagnostic -> expected raw score with an error band. Questions tagged x (harder than the real ACT) never count. */
function fromDiagnostic(sec, rec, practice) {
  if (!rec || !rec.done) return null;
  const qs = asked(sec, rec).filter(q => !q.x), scored = F().sections[sec].scored;
  const credit = {}; let sum = 0;
  for (const q of qs) {
    const c = ACT.skill(q.skill).cat, e = practice && practice[q.skill], own = CREDIT[result(q, rec.ans[q.id])];
    /* Five or more quiz or mixed answers on a skill outweigh its one diagnostic question */
    const v = e ? .25 * own + .75 * Math.min(.9, e.p) : own;
    (credit[c] = credit[c] || []).push(v); sum += v;
  }
  const secP = (sum + .4) / (qs.length + 1);
  let p = 0, noise = 0;
  for (const [id] of cats(sec)) {
    const l = credit[id] || [], w = share(sec, id);
    const pc = Math.max(.25, (l.reduce((a, b) => a + b, 0) + 2 * secP) / (l.length + 2));
    p += w * pc; noise += w * w * pc * (1 - pc) / (l.length + 2);
  }
  const raw = scored * p, sd = Math.sqrt(scored * p * (1 - p) + scored * scored * noise);
  return { raw, sd, scored, n: qs.length, p };
}
const interp = (t, x) => { x = Math.max(0, Math.min(t.length - 1, x)); const i = Math.floor(x); return i === t.length - 1 ? t[i] : t[i] + (t[i + 1] - t[i]) * (x - i); };
const forms = sec => [ACT.TABLES[1][sec], ACT.TABLES[2][sec]]; /* tests 2-4 publish the same table */
const rawToScale = (sec, raw) => { const f = forms(sec); return f.reduce((s, t) => s + interp(t, raw), 0) / f.length; };
const rawFor = (sec, scale) => { const f = forms(sec); return f.map(t => t.findIndex(v => v >= scale)); };

/* Points between an official section score and what the app predicted just before it was entered */
const missedBy = (o, sec) => o.pred && o.pred[sec] != null && o.scores[sec] != null ? o.scores[sec] - o.pred[sec] : null;
const OFF_BY = 2, DISCOUNT = .25;   /* a prediction wrong by more than 2 points makes older evidence count one quarter as much */

/* officials: [{date, scores:{E,M,R,S}, pred:{E,M,R,S,C}}]. The two published tables differ, so the low end of the
   range uses the harsher table and the high end uses the kinder one. */
function section(sec, rec, officials, practice) {
  const d = fromDiagnostic(sec, rec, practice), parts = [];
  if (d) {
    const at = (raw, pick) => pick(...forms(sec).map(t => interp(t, raw)));
    const mid = rawToScale(sec, d.raw), lo = at(d.raw - Z * d.sd, Math.min), hi = at(d.raw + Z * d.sd, Math.max);
    parts.push({ mid, sd: Math.max(OFFICIAL_SD, (hi - lo) / (2 * Z)), w: 1 });
  }
  const off = officials.filter(o => o.scores[sec] != null).sort((a, b) => b.date < a.date ? -1 : b.date > a.date ? 1 : 0).slice(0, 3);
  off.forEach((o, i) => parts.push({ mid: o.scores[sec], sd: OFFICIAL_SD, w: [3, 1.5, .75][i] }));
  if (!parts.length) return null;
  const gap = off.length ? missedBy(off[0], sec) : null, wrong = gap != null && Math.abs(gap) > OFF_BY;
  if (wrong) for (const x of parts.slice(0, d ? 1 : 0).concat(parts.slice(d ? 2 : 1))) x.w *= DISCOUNT;
  let W = 0, m = 0; for (const x of parts) { const w = x.w / (x.sd * x.sd); W += w; m += w * x.mid; }
  m /= W;
  const sd = off.length ? OFFICIAL_SD : parts[0].sd;
  const lo = Math.max(1, Math.floor(m - Z * sd + .5)), hi = Math.min(36, Math.ceil(m + Z * sd - .5));
  return { mid: m, sd, lo, hi: Math.max(hi, lo), n: d ? d.n : 0, official: off.length, conf: off.length >= 3 ? 'Higher' : off.length ? 'Medium' : 'Low' };
}
function composite(s) {
  const l = ['E', 'M', 'R'].map(k => s[k]); if (l.some(x => !x)) return null;
  const mid = l.reduce((a, x) => a + x.mid, 0) / 3, sd = Math.sqrt(l.reduce((a, x) => a + x.sd * x.sd, 0)) / 3;
  const rank = ['Low', 'Medium', 'Higher'];
  return { mid, sd, lo: Math.max(1, Math.round(mid - Z * sd)), hi: Math.min(36, Math.round(mid + Z * sd)), conf: rank[Math.min(...l.map(x => rank.indexOf(x.conf)))] };
}
/* Exact Composite of real scores, by ACT's rule */
/* Wrong answers allowed: the scale scores and Composite that a set of misses gives on one published table */
function fromMisses(test, miss) { const s = {}; for (const k of ['E', 'M', 'R']) s[k] = ACT.TABLES[test][k][F().sections[k].scored - miss[k]]; return { ...s, sum: s.E + s.M + s.R, c: officialComposite(s) }; }
const officialComposite = s => ['E', 'M', 'R'].every(k => s[k] != null) ? Math.round((s.E + s.M + s.R) / 3) : null;

/* Points available by skill. lost = expected scored questions missed on one test.
   value = rough Composite points, using the slope of the published tables near the current estimate.
   Science is not in the Composite, so its skills rank well below the others. */
function skillValues(results, est, includeScience) {
  const out = [];
  for (const s of ACT.SKILLS) {
    if (s.sec === 'S' && !includeScience) continue;
    const mates = ACT.SKILLS.filter(x => x.cat === s.cat), w = s.w / mates.reduce((a, x) => a + x.w, 0);
    const scored = F().sections[s.sec].scored, r = results[s.id] || 'untested';
    const p = P[r] || .4, q = scored * share(s.sec, s.cat) * w;
    const e = est[s.sec], at = e ? e.mid : 18, need = Math.max(...rawFor(s.sec, 33)), have = Math.max(0, ACT.TABLES[2][s.sec].findIndex(v => v >= at));
    const slope = need > have ? Math.max(.3, (33 - at) / (need - have)) : .5;
    const lost = q * (1 - p);
    out.push({ id: s.id, sec: s.sec, result: r, questions: q, lost, value: lost * slope * (s.sec === 'S' ? .15 : 1) / 3 });
  }
  return out.sort((a, b) => b.value - a.value || (a.id < b.id ? -1 : 1));
}
ACT.score = { result, asked, skillResults, fromDiagnostic, section, composite, officialComposite, fromMisses, missedBy, OFF_BY, skillValues, rawToScale, rawFor, share, cats,
  all(diag, officials, practice) { const s = {}; for (const k of ['E', 'M', 'R', 'S']) s[k] = section(k, diag[k], officials, practice); return { s, c: composite(s) }; } };
}
