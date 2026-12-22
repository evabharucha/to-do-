/* Run: node tools/verify.js
   Recomputes every Math answer independently of the key, checks the structure of all content,
   and tests the scoring, plan, and storage rules. Exits with an error if anything fails. */
const path = require('path'), assert = require('assert'); global.window = global;
const root = path.join(__dirname, '..');
const mem = {}; global.localStorage = { get length() { return Object.keys(mem).length; }, key: i => Object.keys(mem)[i], getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
for (const f of ['data/facts', 'data/tables', 'data/skills', 'data/diagnostic-math', 'data/diagnostic-english', 'data/diagnostic-reading', 'data/diagnostic-science', 'data/intro', 'data/cards', 'data/desmos', 'data/math/lessons-1', 'data/math/lessons-2', 'data/english/lessons', 'data/reading/lessons', 'data/guides', 'js/gen', 'js/items', 'data/english/grammar-1', 'data/english/grammar-2', 'data/english/writing', 'data/reading/short-1', 'data/reading/short-2', 'data/reading/short-3', 'data/passages/english', 'data/passages/reading-1', 'data/passages/reading-2', 'data/math/essentials', 'data/math/algebra', 'data/math/geometry', 'js/grapher', 'js/dates', 'js/store', 'js/scoring', 'js/plan']) require(path.join(root, f + '.js'));
const A = global.ACT, near = (a, b) => Math.abs(a - b) < 1e-9;

/* 1. Math: solve(q) finds the matching choice from scratch; v[i] is each choice as a value. */
const range = (a, b, s = 1) => { const o = []; for (let x = a; x <= b + 1e-9; x += s) o.push(+x.toFixed(6)); return o; };
const solve = {
  dm01: [[-13, -5, 5, 13], () => -(3 ** 2) + 4 * (5 - 7) / 2],
  dm02: [[27 / 32, 2.625, 16 / 3, 6], () => 2.25 / .375],
  dm03: [[8, 15, 24, 25], () => range(0, 40).find(b => near(b / (40 - b), 3 / 5))],
  dm04: [[76, 80, 84, 100], () => 80 * 1.25 * .8],
  dm05: [[7.5, 270, 450, 2700], () => 45 / 6 * 60],
  dm06: [[85, 88, 94, 97], () => range(0, 200).find(x => near((4 * 82 + x) / 5, 85))],
  dm07: [[42, 68, 88, 128], () => { let n = 0; for (let x = 0; x < 12; x++) for (let y = 0; y < 9; y++) if (!(x >= 7 && y < 4)) n++; return n; }],
  dm08: { choices: [x => 4 * x ** 10, x => 4 * x ** 6, x => 4 * x ** 5, x => 2 * x ** 10], target: x => (2 * x ** 3) ** 4 / (4 * x ** 2) },
  dm09: [[6, 30, 36, 216], () => range(1, 999).find(t => t % 12 === 0 && t % 18 === 0)],
  dm10: [['10,5', '12,-2', '14,5', '14,11'], () => { const [a, b, c, d] = [3, 2, 4, -1]; return `${a * c - b * d},${a * d + b * c}`; }],
  dm11: [['7,-3', '7,3', '8,-3', '9,-3'], () => [[2, 1], [0, 3]].map(r => r[0] * 4 + r[1] * -1).join()],
  dm12: [[Math.sqrt(13), Math.sqrt(26), 6, 26], () => Math.hypot(2 * 2 + 1, 2 * -1 + 3)],
  dm13: [[1 / 3, 3, 13 / 3, 7], () => range(-50, 50).find(x => 5 * (x - 2) === 2 * x + 11)],
  dm14: { choices: [x => x > -2 && x < 5, x => x > -5 && x < 2, x => x < 5, x => x < -2 || x > 5], target: x => Math.abs(2 * x - 3) < 7 },
  dm15: [[50, 57, 60, 70], () => range(0, 120).find(s => 9 * (120 - s) + 5 * s === 800)],
  dm16: { choices: [x => (3 * x + 1) * (2 * x - 3), x => (3 * x - 1) * (2 * x + 3), x => (6 * x + 1) * (x - 3), x => (3 * x - 3) * (2 * x + 1)], target: x => 6 * x * x - 7 * x - 3 },
  dm17: [[4, 8, 16, 64], () => range(1, 100).find(k => k * k - 4 * 2 * 8 === 0)],
  dm18: [['3', '-1', '-1,3', ''], () => range(-1.5, 60, .5).filter(x => near(Math.sqrt(2 * x + 3), x)).join()],
  dm19: [[3, 5, 6, 22], () => { const f = x => x * x - 3, g = x => 2 * x + 1; return f(g(2)); }],
  dm20: [[0, 1, 2, 3], () => { const l = [x => -2 * x + 7, x => 2 * x - 1, x => -x / 2 + 4, x => -2 * x - 1].map((f, i) => f(2) === 3 && f(6) === -5 ? i : -1).filter(i => i >= 0); assert(l.length === 1); return l[0]; }],
  dm21: { choices: [[3, -2], [-3, -2], [-3, 2], [-2, -3]].map(([h, k]) => x => (x - h) ** 2 + k), target: x => (x + 3) ** 2 - 2 },
  dm22b: [[2, 2.5, 28, 8], () => range(.5, 100, .5).find(x => near(Math.log2(x) + Math.log2(4), 5))],
  dm23b: [[1.5, 2, 3, 6], () => range(-20, 20, .5).find(a => a && range(-10, 10, .5).some(r => near(a * r ** 2, 12) && near(a * r ** 5, 96)))],
  dm24: [['4,180', '3,180', '4,720', '4,360'], () => { const f = d => 3 * Math.sin(2 * d * Math.PI / 180) + 1, xs = range(0, 360); const max = Math.max(...xs.map(f)); const per = range(1, 720).find(p => xs.every(x => Math.abs(f(x + p) - f(x)) < 1e-9)); return `${Math.round(max * 1e6) / 1e6},${per}`; }],
  dm25: [[60, 110 / 3, 30, 70 / 3], () => range(1, 90).find(x => (x + 10) + 2 * x + (180 - 100) === 180)],
  dm26: [[6 * Math.SQRT2, 6 * Math.sqrt(3), 12, 12 * Math.sqrt(3)], () => 6 / Math.sin(Math.PI / 6) * Math.sin(Math.PI / 3)],
  dm27b: [[36, 48, 54, 81], () => (1.5 * 4) * (1.5 * 6)],
  dm28: [[Math.sqrt(12), 5, 12, 25], () => { const at = (x, y) => x * x + y * y - 6 * x + 4 * y - 12; const xs = range(-50, 50, .5).filter(x => near(at(x, -2), 0)); return (xs[1] - xs[0]) / 2; }],
  dm29: [['-7,10', '-1,1', '4,-6', '5,-8'], () => { for (const x of range(-20, 20)) for (const y of range(-20, 20)) if ((x - 3) / 2 === 1 && (y + 4) / 2 === -2) return `${x},${y}`; }],
  dm30: [[5, 7.5, 15, 45], () => (Math.PI * 36 * 10) / (Math.PI * 9 * 8 / 3)],
  dm31b: [[15 / 17, 8 / 17, 8 / 15, 15 / 8], () => Math.sin(Math.acos(8 / 17))],
  dm32: [[5 / 16, 5 / 14, 25 / 64, 3 / 5], () => { let a = 0, n = 0; for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) if (i !== j) { n++; if (i < 5 && j < 5) a++; } return a / n; }],
  dm33: [[512, 336, 56, 24], () => { let n = 0; for (let a = 0; a < 8; a++) for (let b = a + 1; b < 8; b++) for (let c = b + 1; c < 8; c++) n++; return n; }],
  dm34: [['+,+', '=,=', '=,+', '+,='], () => { const s = [[4, 6, 7, 9, 14], [4, 6, 7, 9, 24]], mean = l => l.reduce((a, b) => a + b) / 5, d = (x, y) => y > x ? '+' : y < x ? '-' : '='; return `${d(mean(s[0]), mean(s[1]))},${d(s[0][2], s[1][2])}`; }],
  dm35: [[63 / 170, 95 / 170, 63 / 95, 63 / 90], () => 63 / (32 + 63)]
};
for (const q of A.DIAG.M.questions) {
  const s = solve[q.id]; assert(s, 'no solver for ' + q.id); let hits;
  if (Array.isArray(s)) { const v = s[1](); hits = s[0].map((c, i) => (typeof c === 'number' ? near(c, v) : c === v) ? i : -1).filter(i => i >= 0); }
  else { const xs = range(-6.25, 6.25, .5); hits = s.choices.map((f, i) => xs.every(x => typeof f(x) === 'boolean' ? f(x) === s.target(x) : Math.abs(f(x) - s.target(x)) <= 1e-6 * Math.max(1, Math.abs(s.target(x)))) ? i : -1).filter(i => i >= 0); }
  assert.deepStrictEqual(hits, [q.a], `${q.id}: computed ${hits}, key ${q.a}`);
}
/* 2. Structure */
const ids = new Set(); const spread = {};
for (const [sec, d] of Object.entries(A.DIAG)) for (const q of d.questions) {
  assert(!ids.has(q.id)); ids.add(q.id); assert(q.c.length === 4 && new Set(q.c).size === 4, q.id); assert(A.skill(q.skill) && A.skill(q.skill).sec === sec, q.id);
  assert.deepStrictEqual(Object.keys(q.no).map(Number).sort(), [0, 1, 2, 3].filter(i => i !== q.a), q.id + ' explanations');
  for (const f of ['q', 'hand', 'hint', 'trap', 'd', 't']) assert(q[f], q.id + ' ' + f); if (sec === 'M') assert(['hand', 'desmos', 'mental'].includes(q.fast) && 'dz' in q, q.id);
  if (q.st) assert(d.stimuli[q.st]); if (q.n && !q.whole) assert(d.stimuli[q.st].paras.join().includes(`{${q.n}`), q.id);
  (spread[sec] = spread[sec] || [0, 0, 0, 0])[q.a]++;
}
const tested = new Set(Object.values(A.DIAG).flatMap(d => d.questions.map(q => q.skill))); assert(A.SKILLS.every(s => tested.has(s.id)), 'a skill has no question');
A.SKILLS.forEach(s => s.pre.forEach(p => assert(A.skill(p) && A.skill(p).level <= s.level, `${s.id} needs ${p}`))); A.CARDS.forEach(c => assert(A.skill(c.skill)));
assert.strictEqual(new Set(A.CARDS.map(c => c.id)).size, A.CARDS.length); A.INTRO.forEach(s => assert(s.c[s.a] && s.w));
/* 3. Scoring */
for (const t of Object.values(A.TABLES)) for (const [s, l] of Object.entries(t)) { assert.strictEqual(l.length, A.FACTS.sections[s].scored + 1); assert(l.every((v, i) => !i || v >= l[i - 1])); }
assert.strictEqual(A.score.officialComposite({ E: 34, M: 31, R: 33 }), 33); assert.strictEqual(A.score.officialComposite({ E: 33, M: 32, R: 32 }), 32);
const fill = f => Object.fromEntries(Object.entries(A.DIAG).map(([s, d]) => [s, { done: 1, ans: Object.fromEntries(d.questions.map((q, i) => [q.id, f(q, i)])) }]));
const lo = A.score.all(fill(() => ({ n: 1 })), []), hi = A.score.all(fill(q => ({ c: q.a })), []), off = A.score.all(fill(() => ({ n: 1 })), [{ date: '2027-01-01', scores: { E: 30, M: 28, R: 29 } }]);
assert(lo.c.mid < 14 && hi.c.lo >= 33 && off.c.mid > 24 && off.c.conf === 'Medium' && lo.c.hi < hi.c.lo);
/* Published values from the official Practice Test 1 key, as listed in the project's accuracy rules */
const T1 = { E: { 40: 36, 39: 35, 38: 35, 37: 33, 36: 31 }, M: { 41: 36, 40: 36, 39: 35, 38: 34, 37: 34, 36: 33, 35: 32, 34: 31, 33: 30 }, R: { 27: 36, 26: 35, 25: 34, 24: 32, 23: 30 }, S: { 34: 36, 33: 35, 32: 34, 31: 33, 30: 32, 29: 31, 28: 30 } };
for (const [s, l] of Object.entries(T1)) for (const [raw, v] of Object.entries(l)) assert.strictEqual(A.TABLES[1][s][raw], v, `Test 1 ${s} ${raw}`);
const ex = { E: 3, M: 5, R: 3 }; assert.deepStrictEqual([A.score.fromMisses(1, ex).sum, A.score.fromMisses(1, ex).c, A.score.fromMisses(2, ex).c], [98, 33, 32]);
assert.strictEqual(A.score.officialComposite({ E: 33, M: 33, R: 32 }), 33); assert.strictEqual(A.score.officialComposite({ E: 30, M: 30, R: 31 }), 30);
/* The range spans both published tables; harder-than-ACT questions never move it; a miss of more than 2 points discounts older evidence */
for (const s of 'EMRS') { const half = fill((q, i) => i % 2 ? { n: 1 } : { c: q.a }), e = A.score.section(s, half[s], []), raw = A.score.fromDiagnostic(s, half[s]).raw; for (const t of [1, 2]) { const v = A.TABLES[t][s][Math.round(raw)]; assert(e.lo <= v && v <= e.hi, `range ${s}`); }
  const before = A.score.fromDiagnostic(s, half[s]).raw, extra = { ...A.DIAG[s].questions[0], id: 'zz', x: true }; A.DIAG[s].questions.push(extra); half[s].ans.zz = { c: 9 }; assert.strictEqual(A.score.fromDiagnostic(s, half[s]).raw, before); A.DIAG[s].questions.pop(); }
{ const dg = fill(q => ({ c: q.a })), o = pred => [{ date: '2027-01-01', scores: { E: 24 }, pred: { E: pred } }], near2 = A.score.section('E', dg.E, o(25)).mid, far = A.score.section('E', dg.E, o(34)).mid; assert(Math.abs(far - 24) < Math.abs(near2 - 24)); }
/* A question replaced after a section was finished is skipped, not counted as missed */
{ const dg = fill(q => ({ c: q.a })), q = A.DIAG.M.questions[30]; delete dg.M.ans[q.id]; dg.M.ans.old = { c: 0 }; assert(!(q.skill in A.score.skillResults({ M: dg.M }))); assert.strictEqual(A.score.fromDiagnostic('M', dg.M).n, 34); }
/* Current test format only */
const F = A.FACTS.sections; assert.deepStrictEqual(['E', 'M', 'R', 'S'].map(s => [F[s].questions, F[s].minutes, F[s].scored]), [[50, 35, 40], [45, 50, 41], [36, 40, 27], [40, 40, 34]]);
/* 4. Plan: many learners, no duplicate work, nothing on rest days, unfinished work never vanishes silently */
let plans = 0;
for (const hours of [1, 3, 6, 12, 25]) for (const days of [[6], [1, 3, 5], [0, 1, 2, 3, 4, 5, 6]]) for (const science of ['yes', 'no', 'unsure']) for (const date of [null, '2026-12-24', '2027-01-20', '2027-04-10', '2027-07-10']) for (const today of ['2026-12-22', '2026-12-23', '2027-01-15', '2027-03-30']) {
  const dg = fill((q, i) => i % 3 ? { n: 1 } : { c: q.a }), res = A.score.skillResults(dg), est = A.score.all(dg, []), values = A.score.skillValues(res, est.s, science === 'yes'), done = new Set(['intro', 'diag:M', 'diag:E', 'diag:R', 'diag:S', 'review', 'learn:e-frag']);
  const p = A.plan.build({ today, profile: { hours, days, science, testDate: date, start: '2026-12-22' }, done, doneAt: { 'learn:e-frag': '2026-12-22' }, results: res, values, frozen: null }); plans++;
  if (p.over) { assert(date <= today); continue; }
  const seen = new Set(), learned = new Set();
  for (const d of p.days) { assert(days.includes(A.D.dow(d.date)) && d.date >= today && d.date < p.end); for (const t of d.tasks) { assert(!seen.has(t.id), 'duplicate ' + t.id); assert(!done.has(t.id)); seen.add(t.id); if (t.k === 'learn') learned.add(t.skill); } }
  const need = values.filter(v => v.result !== 'right' && v.id !== 'e-frag').map(v => v.id); for (const id of need) assert(learned.has(id) || p.dropped.includes(id), 'lost ' + id);
  for (const n of [2, 3, 4]) assert(seen.has('test:' + n) || p.skippedTests.includes(n), 'test lost');
}
/* 5. Storage: merge keeps the newest, import never erases, unknown buckets survive */
const S = A.store; S.set('done', 'intro', { d: '2026-12-22' }); S.set('future', 'x', 1); const back = S.exportJSON(); S.set('done', 'learn:e-frag', { d: '2026-12-23' });
assert.strictEqual(S.importJSON(back), 0); assert(S.get('done', 'learn:e-frag') && S.get('future', 'x') === 1); S.remove('done', 'intro'); S.importJSON(back); assert.strictEqual(S.get('done', 'intro'), undefined);
assert.throws(() => S.importJSON('{}')); assert.throws(() => S.importJSON('nope'));
/* 6. Question templates: an independent solver must agree with every key */
const bank = require('./solve-bank.js')(200); { const t = [0, 0, 0, 0]; for (const p of Object.values(bank.pos)) p.forEach((n, i) => t[i] += n); assert(t.every(n => n / bank.n > .15 && n / bank.n < .35), 'answer positions ' + t); }
const math = A.SKILLS.filter(s => s.sec === 'M'); for (const s of A.SKILLS.filter(s => s.sec !== 'S')) { assert(s.sec !== 'M' || A.gen.forSkill(s.id).length >= 3, s.id); const L = A.LESSONS[s.id]; assert(L && L.why && L.say.length >= 3 && L.ex.steps.length >= 2 && L.ex.ans && L.fast && L.miss.length, 'lesson ' + s.id); }
assert.strictEqual(new Set(A.BANK.map(t => t.id)).size, A.BANK.length); for (const t of A.BANK.filter(t => !t.items)) { assert.deepStrictEqual(A.gen.make(t.id, 77), A.gen.make(t.id, 77)); assert(A.skill(t.skill) && t.trap && t.t && [1, 2, 3].includes(t.d)); assert(t.fast !== 'desmos' || A.gen.make(t.id, 5).dz, t.id + ' has no Desmos steps'); }
/* 6b. Fixed questions for English and Reading: structure, choice-order rules, and answer positions */
let fixedN = 0; { const pos = { E: [0, 0, 0, 0], R: [0, 0, 0, 0] }, texts = new Set();
  for (const g of [...A.BANK.filter(t => t.items), ...Object.values(A.TIMED)]) g.items.forEach((it, i) => { fixedN++; const at = `${g.id}#${i}`, sk = it.skill || g.skill, sec = A.skill(sk).sec; assert(sec === 'E' || sec === 'R', at);
    assert(it.c.length === 4 && new Set(it.c).size === 4 && it.a >= 0 && it.a < 4 && it.bad.length === 3 && it.bad.every(Boolean) && it.why && it.q && it.hints.length === 3, at); if (sec === 'E' && !it.p) assert(it.ctx, at); if (it.p) assert(A.PASSAGES[it.p], at); const key = (it.p || it.ctx) + it.q + it.c; assert(!texts.has(key), 'twice ' + at); texts.add(key);
    if (g.pass && sec === 'E') assert(A.PASSAGES[g.id].paras.join().match(new RegExp(`\\{${it.n}[|}]`)), at + ' mark'); if (g.pass && it.c.includes('No Change')) assert(A.PASSAGES[g.id].paras.join().includes(`{${it.n}|`) || /ends|closes/.test(it.q), at);
    for (let s = 1; s <= 40; s++) { const q = A.gen.get(`${g.id}~${s * 1000 + i}`); assert(q.c[q.a] === it.c[it.a] && Object.keys(q.no).length === 3 && !(q.a in q.no), at); const nc = q.c.indexOf('No Change'), del = q.c.indexOf('Delete the underlined portion.'); assert(nc <= 0 && (del < 0 || del === 3), at); q.c.forEach((c, j) => { if (j !== q.a) assert.strictEqual(q.no[j], it.bad[[0, 1, 2, 3].filter(k => k !== it.a).indexOf(it.c.indexOf(c))], at); }); if (!g.pass) pos[sec][q.a]++; } });
  for (const s of ['E', 'R']) { const n = pos[s].reduce((a, b) => a + b); assert(pos[s].every(x => x / n > .17 && x / n < .36), s + ' positions ' + pos[s]); } console.log('English and Reading positions if shuffled at random:', JSON.stringify(pos));
  for (const s of A.SKILLS.filter(s => 'ER'.includes(s.sec))) assert(A.gen.forSkill(s.id).reduce((a, g) => a + g.items.length, 0) >= 11, s.id + ' needs more questions');
  for (const [id, t] of Object.entries(A.TIMED)) { assert.strictEqual(t.items.length, t.sec === 'R' ? 9 : 10, id); assert(!A.BANK.includes(t)); t.items.forEach(x => assert(A.gen.forSkill(x.skill).length)); }
  for (const g of A.GUIDES) assert(g.parts.length > 2 && g.check.every(([q, c, k, w]) => q && c[k] && w), g.id); }
/* 7. Desmos Academy: every check value, picture, and drill is worked out by the calculator engine */
const C = A.calc; for (const d of A.DESMOS) { const k = d.chk, v = k.z ? C.zeros(C.read(['y=' + k.z]).lines[0].f, .001, 100, 4000)[0] : C.value(k.v); assert(Math.abs(v - k.a) < 1e-6, `${d.id}: ${v}`); d.tpl.forEach(t => assert(A.gen.tpl(t), d.id + ' ' + t)); if (d.pic) C.read(d.pic.l).lines.forEach(l => assert(l.kind !== 'error', d.id + ' ' + l.s)); }
for (let s = 1; s < 1500; s++) { const [e, q, type] = A.DRILLS[s % A.DRILLS.length](A.gen.rng(s)), v = C.value(e); assert(isFinite(v) && !/undefined|NaN/.test(q)); const eq = type.split(' and '); if (/^y=/.test(type)) { const R = C.read([type]), P = C.interest(R, -30, 30); assert(P.some(p => Math.abs((/zero/.test(q) ? p.x : p.y) - v) < 1e-4), q); } else if (eq.length === 1 && /=/.test(type)) { const R = C.read([type]); C.interest(R, -50, 50); assert(Math.abs(R.lines[0].roots[0] - v) < 1e-5, q); } }
for (const c of A.CARDS) if (c.dz) assert(A.DESMOS.some(d => d.id === c.dz), c.id);
/* 8. Plan with mastery and Desmos lessons */
{ const dg = fill(() => ({ n: 1 })), res = { ...A.score.skillResults(dg), 'm-arith': 'mastered', 'm-frac': 'once' }, est = A.score.all(dg, []), values = A.score.skillValues(res, est.s, false), done = new Set(['intro', 'diag:M', 'diag:E', 'diag:R', 'review', 'learn:m-arith', 'again:m-arith', 'learn:m-frac', 'again:m-frac', 'dz:d01']), base = { today: '2027-01-04', done, doneAt: {}, results: res, values, frozen: null, mastery: { 'm-arith': { state: 'mastered', last: '2027-01-02' }, 'm-frac': { state: 'once', last: '2027-01-02' } } }, prof = { hours: 6, days: [1, 2, 3, 4, 6], science: 'no', testDate: '2027-07-10', start: '2026-12-22' };
  const on = A.plan.build({ ...base, profile: { ...prof, format: 'online' } }).days.flatMap(d => d.tasks.map(t => ({ ...t, date: d.date }))), pa = A.plan.build({ ...base, profile: { ...prof, format: 'paper' } }).days.flatMap(d => d.tasks); const dzs = on.filter(t => t.k === 'dz').map(t => t.id);
  assert.deepStrictEqual(dzs, A.DESMOS.slice(1).map(d => 'dz:' + d.id)); assert(!pa.some(t => t.k === 'dz')); assert(on.some(t => t.id === 'again:m-frac:r2' && t.date >= '2027-01-06')); assert(!on.some(t => /^again:m-arith:r/.test(t.id))); assert(on.filter(t => t.k === 'mix').length > 10); assert(on.filter(t => t.k === 'pass').length === 7 && on.filter(t => t.k === 'guide').length === 4); assert(on.findIndex(t => t.k === 'guide' && t.sec === 'E') < on.findIndex(t => t.k === 'learn' && t.sec === 'E')); on.filter(t => t.k === 'learn').forEach(t => assert(t.go === (t.sec !== 'S' ? 'learn-' : 'skill-') + t.skill)); }
/* 9. Practice evidence moves an estimate, within limits */
{ const dg = fill(() => ({ n: 1 })), ev = Object.fromEntries(math.map(s => [s.id, { n: 10, p: 1 }])), a = A.score.section('M', dg.M, []), b = A.score.section('M', dg.M, [], ev), c = A.score.section('M', dg.M, [], {}); assert(b.mid > a.mid && b.hi <= 36 && a.mid === c.mid); }
console.log(`OK: ${A.DIAG.M.questions.length} Math answers recomputed; ${ids.size} questions, ${A.SKILLS.length} skills, ${A.CARDS.length} cards; ${plans} plans checked; ${A.BANK.length} question groups, ${fixedN} English and Reading questions, ${bank.n} Math versions solved independently; ${A.DESMOS.length} Desmos lessons.`); console.log('Answer positions (A B C D):', JSON.stringify(spread));
process.exit(0);
