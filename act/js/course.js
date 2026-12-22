/* Lessons, quizzes, mixed practice, the error log, Desmos Academy, and drills.
   app.js calls ACT.course(tools) once and merges the views, actions, and keys that it returns. */
window.ACT = window.ACT || {};
ACT.course = app => {
const { S, U, D, PL, SC, $, main, head, bub, NAME, STATUS, CAUSES, finish, logTime, go, render, toast, model } = app;
const { esc, rich, plural, letter } = U, G = ACT.gen, DZ = ACT.DESMOS, dzl = id => DZ.find(d => d.id === id);
const REAL = ACT.DESMOS_ACT.real, FAST = { mental: 'Mental math', hand: 'By hand', desmos: 'Desmos' };
let t0 = 0, liveItem = null, tickId = null, panel = false, gLines = null, pace = null, speed = null, choose = null, form = {};

/* ---------- Records ---------- */
const PASS = 4, SIZE = 5;
const srec = id => S.get('skill', id) || { tries: [] };
const good = t => t.right >= PASS && t.ms <= t.goal;
/* mastered: accurate and on time on two different days. once: one such day. slip: the last quiz went badly. */
function state(id) {
  const r = srec(id), days = new Set(r.tries.filter(good).map(t => t.d)), last = r.tries[r.tries.length - 1];
  return days.size >= 2 ? 'mastered' : days.size === 1 ? 'once' : last && last.right <= 2 ? 'slip' : last ? 'close' : null;
}
/* Adds quiz results to the diagnostic picture that the plan and the skill sheet use */
function merge(results) { const o = { ...results }; for (const [id] of S.entries('skill')) { const s = state(id); if (s === 'mastered') o[id] = 'mastered'; else if (s === 'once' && o[id] !== 'right') o[id] = 'once'; else if (s === 'slip') o[id] = 'wrong'; } return o; }
const mastery = () => Object.fromEntries(S.entries('skill').map(([id, r]) => [id, { state: state(id), last: r.tries.length ? r.tries[r.tries.length - 1].d : null }]));
const answers = () => S.buckets().filter(b => /^q-\d/.test(b)).flatMap(b => S.entries(b).map(([, v, t]) => ({ s: v[0], tpl: v[1], ok: v[2], sec: v[3], k: v[4], d: v[5], t })));
/* Quiz and mixed answers, by skill, once there are enough of them to mean something */
function evidence() { const by = {}; for (const a of answers()) if (a.k === 'quiz' || a.k === 'mixed' || a.k === 'pass') (by[a.s] = by[a.s] || []).push(a); const o = {}; for (const [s, l] of Object.entries(by)) if (l.length >= 5) { const r = l.sort((a, b) => b.t - a.t).slice(0, 20); o[s] = { n: r.length, p: r.reduce((x, a) => x + a.ok, 0) / r.length }; } return o; }
function log(q, ok, ms, k) { const d = D.today(); S.set('q-' + D.monday(d), Date.now().toString(36) + Math.random().toString(36).slice(2, 5), [q.skill, q.tpl, ok ? 1 : 0, Math.round(ms / 1000), k, d]); saw(q); }
/* Which fixed questions were answered, oldest first, so that new ones come up before repeats */
function saw(q) { if (!q.fixed || q.n) return; const l = (S.get('seen', q.tpl) || []).filter(i => i !== q.item); l.push(q.item); S.set('seen', q.tpl, l); }
function redo(q, ok) {
  const id = G.home(q), r = S.get('redo', id), today = D.today();
  if (!ok) return S.set('redo', id, { due: D.add(today, 1), n: 0, s: q.skill });
  if (r && r.due <= today) r.n >= 1 ? S.remove('redo', id) : S.set('redo', id, { due: D.add(today, 4), n: r.n + 1, s: q.skill });
}
const redoDue = () => { const t = D.today(); return S.entries('redo').filter(([id, r]) => r.due <= t && G.tpl(id)).map(([id]) => id); };
const missOpen = () => S.entries('miss').filter(([, m]) => !m.note);

/* ---------- Building sets ---------- */
/* Orders one fixed question's choices so that the right answer lands in the wanted position when its rules allow */
function place(id, item, want) { let q; for (let k = 0; k < 24; k++) { q = G.make(id, (1 + Math.floor(Math.random() * 900000)) * 1000 + item); if (q.a === want) break; } return q; }
/* Picks a fresh version of each template and spreads the right answers over the four positions. An entry can also name one item: "id#3". */
function build(ids) {
  const want = ids.map((_, i) => i % 4).sort(() => Math.random() - .5), used = new Set(ids.filter(x => x.includes('#')));
  const out = ids.map((x, i) => {
    let [id, item] = x.split('#');
    if (G.fixed(id)) {
      if (item == null) { const n = G.tpl(id).items.length, old = S.get('seen', id) || []; item = mixUp([...Array(n).keys()]).sort((a, b) => old.indexOf(a) - old.indexOf(b)).find(k => !used.has(`${id}#${k}`)); if (item == null) item = Math.floor(Math.random() * n); used.add(`${id}#${item}`); }
      return place(id, +item, want[i]);
    }
    let best = null; for (let k = 0; k < 24; k++) { const q = G.make(id, G.fresh()); if (used.has(q.q + (q.fig || ''))) continue; best = q; if (q.a === want[i]) break; } best = best || G.make(id, G.fresh()); used.add(best.q + (best.fig || '')); return best;
  });
  /* Questions on the same passage sit together */
  const at = {}; out.forEach((q, i) => { if (q.pid && at[q.pid] == null) at[q.pid] = i; });
  return out.map((q, i) => [q.pid ? at[q.pid] + i / 100 : i, { r: q.id }]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
}
const mixUp = l => { l = l.slice(); for (let j = l.length - 1; j > 0; j--) { const k = Math.floor(Math.random() * (j + 1)); [l[j], l[k]] = [l[k], l[j]]; } return l; };
/* Templates or items for one lesson step or quiz, easy to hard. Fixed questions that were never answered come first. */
function ladder(skill, n) {
  const g = G.forSkill(skill).slice().sort((a, b) => a.d - b.d), pat = { 3: [0, 1, 2], 4: [0, 1, 1, 2], 5: [0, 1, 2, 1, 2] }[n];
  if (!g[0].items) return pat.map(i => g[i % g.length].id);
  let pool = g.flatMap(t => { const old = S.get('seen', t.id) || []; return t.items.map((x, i) => ({ id: `${t.id}#${i}`, d: t.d, p: x.p, old: old.indexOf(i) < 0 ? 0 : 20 + 20 * old.indexOf(i) / old.length })); });
  const cnt = {}; return pat.map(k => { const w = x => x.old + Math.abs(x.d - 1 - k) * 4 + (cnt[x.p] || 0) * (n === 3 ? 9 : 1), best = mixUp(pool).sort((a, b) => w(a) - w(b))[0]; pool = pool.filter(x => x !== best); if (best.p) cnt[best.p] = (cnt[best.p] || 0) + 1; return best.id; });
}
const soloN = id => ACT.skill(id).sec === 'R' ? 4 : SIZE, WORD = { 4: 'Four', 5: 'Five' }, quizSec = id => { const l = G.forSkill(id); return l[0].items ? l[0].t * SIZE : ladder(id, SIZE).reduce((a, t) => a + G.tpl(t).t, 0); };
/* Target seconds for question i of a set */
const goalOf = (r, i) => G.goal(G.get(r.q[i].r), i ? G.get(r.q[i - 1].r) : null);
const run = key => S.get('runs', key), save = (key, r) => S.set('runs', key, r), drop = key => { if (run(key)) S.remove('runs', key); };
const cleared = (id, res, dn) => ['right', 'mastered', 'once'].includes(res[id]) || dn.has('learn:' + id);
const locks = (id, m) => ACT.skill(id).pre.filter(p => !cleared(p, m.results, m.done)).map(ACT.skill);

/* Mixed practice: missed types that are due come first, then weak and long-unseen skills, at a level that fits recent accuracy */
function mixed(n, sec) {
  const m = model(), hist = answers(), inSec = id => { const k = ACT.skill(id).sec; return sec && sec !== 'all' ? k === sec : 'MER'.includes(k); }, due = mixUp(redoDue().filter(id => inSec(G.tpl(id).skill))).slice(0, Math.ceil(n * .6)), last = {}, acc = {};
  for (const a of hist) { if (!last[a.s] || a.d > last[a.s]) last[a.s] = a.d; (acc[a.s] = acc[a.s] || []).push(a); }
  const all = ACT.SKILLS.filter(s => inSec(s.id)); let pool = all.filter(s => cleared(s.id, m.results, m.done)); if (pool.length < 3) pool = all.filter(s => s.level === 1); if (!pool.length) pool = all;
  const val = Object.fromEntries(m.values.map(v => [v.id, v.value])), top = Math.max(...Object.values(val), .01), out = due.slice(), cnt = {}; for (const id of out) cnt[G.tpl(id).skill] = 1;
  const w = s => (.25 + (val[s.id] || 0) / top) * (1 + Math.min(4, last[s.id] ? D.diff(last[s.id], m.today) / 4 : 2)) / (1 + 2 * (cnt[s.id] || 0));
  while (out.length < n) {
    const ws = pool.map(w); let x = Math.random() * ws.reduce((a, b) => a + b), i = 0; while ((x -= ws[i]) > 0 && i < pool.length - 1) i++;
    const s = pool[i].id, rec = (acc[s] || []).sort((a, b) => b.t - a.t).slice(0, 6), p = rec.length ? rec.reduce((a, r) => a + r.ok, 0) / rec.length : .6, lvl = p >= .8 ? 3 : p >= .5 ? 2 : 1;
    const l = mixUp(G.forSkill(s)).sort((a, b) => Math.abs(a.d - lvl) - Math.abs(b.d - lvl) + out.filter(o => o === a.id).length * 2 - out.filter(o => o === b.id).length * 2); out.push(l[0].id); cnt[s] = (cnt[s] || 0) + 1;
  }
  return build(mixUp(out));
}

/* ---------- One question on the screen ---------- */
const live = () => liveItem && { ...liveItem, run: run(liveItem.key) };
function bank() { /* add the time spent on the question now open */ if (!liveItem || !t0) return; const r = run(liveItem.key), it = r && r.q[liveItem.i]; if (it && !it.fin) { it.ms = (it.ms || 0) + Math.min(6e5, Date.now() - t0); save(liveItem.key, r); } t0 = Date.now(); }
function open(key, i, r) { liveItem = { key, i }; t0 = r.q[i].fin ? 0 : Date.now(); }
const mathTools = () => `<div class="mtools"><a class="btn alt small" href="${REAL}" target="_blank" rel="noopener">Open real Desmos</a><button type="button" class="btn alt small" data-act="panel" aria-pressed="${panel}">${panel ? 'Hide' : 'Show'} backup grapher</button></div>${panel ? '<div id="gbox"></div>' : ''}`;
function choices(q, n, it, act, lockd) { return `<div class="choices">${q.c.map((c, j) => { const cls = lockd ? (j === q.a ? 'good' : it.c === j ? 'bad' : '') : (it.out || []).includes(j) ? 'bad' : it.c === j ? 'sel' : ''; return `<button type="button" class="choice ${cls}" data-act="${act}" data-v="${j}" ${lockd || (it.out || []).includes(j) ? 'disabled' : ''} aria-pressed="${it.c === j}"><span class="b ${it.c === j && !lockd ? 'solid' : ''}">${letter(n, j)}</span><span>${rich(c)}</span></button>`; }).join('')}</div>`; }
const NAMES = q => NAME[ACT.skill(q.skill).sec];
const stem = (q, noText) => `${q.pid && !noText ? `<details class="ptext"><summary>Show the passage</summary><div class="passage flat">${U.passage(ACT.PASSAGES[q.pid], q.n)}</div></details>` : ''}${q.ctx ? `<p class="ctx">${q.ctx}</p>` : ''}${q.x ? '<p class="fine"><b>Harder than the real ACT.</b> It does not count toward your estimate.</p>' : ''}${q.fig ? `<div class="fig scroll">${rich(q.fig)}</div>` : ''}<p class="qt">${rich(q.q)}</p>`;
function explain(q, n, it, goal) {
  const T = goal || q.t, took = it.ms ? ` You took ${Math.round(it.ms / 1000)}.` : '';
  const list = `<div class="why">${q.c.map((c, j) => `<div class="${j === q.a ? 'good' : it.c === j ? 'bad' : ''}"><span class="b ${j === q.a ? 'solid' : ''}">${letter(n, j)}</span><div><div>${rich(c)} ${j === q.a ? '<b>Correct answer</b>' : it.c === j ? '<b>Your answer</b>' : ''}</div>${j === q.a ? '' : `<p>${rich(q.no[j])}</p>`}</div></div>`).join('')}</div>`;
  if (q.fixed) return `${list}<h3>Why ${letter(n, q.a)} is right</h3><p>${rich(q.hand)}</p>${q.trap ? `<p><b>Common trap:</b> ${esc(q.trap.charAt(0).toLowerCase() + q.trap.slice(1))}.</p>` : ''}<p class="fine">Target time: ${T} seconds.${took}</p><p><a href="#one-${G.home(q)}">Give me a similar question</a></p>`;
  return `${list}
    <h3>Solve it by hand</h3><p>${rich(q.hand)}</p><h3>With Desmos</h3><p>${q.dz ? rich(q.dz) : 'Desmos does not save time on this one.'}</p><p><b>${{ hand: 'By hand is faster here.', desmos: 'Desmos is faster here.', mental: 'Mental math is fastest here.' }[q.fast]}</b> <span class="fine">Target time: ${T} seconds.${took}</span></p>
    <p><a href="#one-${q.tpl}">Give me a new version of this question</a></p>`;
}
const causeForm = (q, btn, later) => { const e = S.get('miss', q.id) || {}, f = form[q.id] || {}; return `<form class="errform missform" data-id="${q.id}" data-later="${later || ''}"><fieldset><legend>What happened?</legend><div class="opts">${CAUSES.map(([v, t]) => `<label class="opt"><input type="radio" name="cause" id="mc-${v}-${q.id.replace(/\W/g, '')}" value="${v}" ${(f.cause || e.cause) === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>
  <label for="mn-${q.id.replace(/\W/g, '')}">In one sentence, what will you do differently next time?</label><textarea id="mn-${q.id.replace(/\W/g, '')}" rows="2" maxlength="300">${esc(f.note || e.note || '')}</textarea><p class="err" role="alert"></p><p class="row"><button class="btn" type="submit">${btn}</button>${later ? '<button type="button" class="link" data-act="miss-later">Skip for now</button>' : ''}</p></form>`; };
function noteMiss(q, it) { if (!S.get('miss', q.id)) S.set('miss', q.id, { s: q.skill, c: it.c ?? null, d: D.today(), cause: null, note: '' }); }
const tutorCtx = (q, n, it) => () => `Section: ACT ${NAMES(q)}. Skill: ${ACT.skill(q.skill).name}.\n${q.pid ? 'Passage:\n' + U.plain(U.passage(ACT.PASSAGES[q.pid], q.n)) + '\n' : ''}${q.ctx ? 'Text: ' + U.plain(q.ctx.replace(/<u[^>]*>/g, '[').replace(/<\/u>/g, ']')) + ' (the underlined part is in brackets)\n' : ''}${q.fig ? U.plain(q.fig) + '\n' : ''}Question: ${U.plain(q.q)}\n${q.c.map((c, i) => `${letter(n, i)}. ${U.plain(c)}`).join('\n')}\nCorrect answer: ${letter(n, q.a)}\nMy answer: ${it.c != null ? letter(n, it.c) : 'none yet'}\nExplanation I was shown: ${U.plain(q.hand)}`;
const PROMPTS = [{ label: 'Explain it more simply', text: 'Explain this question more simply. Assume I am missing some of the basics.' }, { label: 'Show another way', text: 'Show me a different way to solve or think through this question.' }, { label: 'Give me a similar question', text: 'Give me one new question that tests the same skill at the same difficulty, with four choices. Do not tell me the answer until I reply.' }];
let tut = null;

/* A question with feedback after each answer. o: { key, i, hints: how many show at the start, retry, title, back, of } */
function coach(o) {
  const r = run(o.key), it = r.q[o.i], q = G.get(it.r), n = o.i + 1, right = it.c === q.a; open(o.key, o.i, r); tut = it.fin ? [q, n, it] : null;
  const shown = Math.min(3, (o.hints || 0) + (it.h || 0)), more = shown < 3 && o.askHints;
  const goal = goalOf(r, o.i), M = !q.fixed;
  return `<div class="run ${q.pid ? 'split' : `wide ${M && panel ? 'withg' : ''}`}"><div class="runbar"><a href="#${o.back}" class="link">Save and pause</a><b>${o.title}</b><span class="fine">${n} of ${r.q.length}</span></div>${o.top ? `<div class="topbar">${o.top}</div>` : ''}${q.pid ? `<article class="passage" tabindex="0" aria-label="Passage">${U.passage(ACT.PASSAGES[q.pid], q.n)}</article>` : ''}
    <section class="q"><p class="crumb"><a href="#skill-${q.skill}">${esc(ACT.skill(q.skill).name)}</a>, ${['easy', 'medium', 'hard'][q.d - 1]}</p><h1 tabindex="-1" class="qh">${it.fin ? (right ? (it.out ? 'Right, on another try' : 'Right') : 'Not this time') : `Question ${n}`}</h1>${stem(q, 1)}
      ${it.fin ? explain(q, n, it, goal) + (right || o.soft ? `<p class="row nav"><span></span><button class="btn" data-act="c-next">${o.i + 1 >= r.q.length ? o.end || 'Finish' : 'Next question'}</button></p>` : causeForm(q, 'Save and continue', 'next')) + '<div id="tutor-box"></div>'
      : `${choices(q, n, it, 'c-pick')}${it.out ? `<p role="status"><b>${rich(q.no[it.out[it.out.length - 1]])}</b> Try again.</p>` : ''}
        ${shown ? `<div class="rule hint">${q.hints.slice(0, shown).map((h, i) => `<p><b>Hint ${i + 1}:</b> ${rich(h)}</p>`).join('')}</div>` : ''}
        <p class="row extra">${more ? `<button class="btn alt" data-act="c-hint">${shown ? 'Another hint' : 'Give me a hint'}</button>` : ''}${o.pace ? '<span class="fine" id="pace" role="status"></span>' : ''}</p>
        <p class="fine keys">Keys: ${n % 2 ? 'A to D' : 'F, G, H, or J'} to answer.</p>`}</section>${M ? `<aside class="gside">${mathTools()}</aside>` : ''}</div>`;
}
/* What to do after an answer, by kind of set */
const KIND = k => k.split(':')[0];
function answer(j) {
  const l = live(); if (!l || !l.run) return; const it = l.run.q[l.i]; if (it.fin) return; bank(); const r = run(l.key), x = r.q[l.i], q = G.get(x.r), kind = KIND(l.key), soft = kind === 'guided';
  if (kind === 'quiz' || kind === 'pass') { x.c = j; save(l.key, r); render(); const b = main.querySelectorAll('.choice')[j]; if (b) b.focus({ preventScroll: true }); return; }
  if (soft && j !== q.a && (x.out || []).length < 1) { x.out = [...(x.out || []), j]; save(l.key, r); render(); return; }
  x.c = j; x.fin = 1; save(l.key, r); const ok = j === q.a; if (soft) saw(q);
  if (!soft) { log(q, ok, x.ms || 0, kind); redo(q, ok); if (!ok) noteMiss(q, x); }
  render(true);
}
function next() {
  const l = live(); if (!l || !l.run) return; const r = l.run, kind = KIND(l.key); r.at = l.i + 1; save(l.key, r);
  if (r.at < r.q.length) return render(true);
  const sk = l.key.split(':')[1];
  if (kind === 'guided') { const L = run('lesson:' + sk) || {}; save('lesson:' + sk, { ...L, step: 3 }); return render(true); }
  if (kind === 'solo') { const ms = sum(sk); finish('learn:' + sk, Math.max(5, Math.min(60, ms))); S.set('skill', sk, { ...srec(sk), learned: D.today() }); save('lesson:' + sk, { ...(run('lesson:' + sk) || {}), step: 4 }); return render(true); }
  if (kind === 'one') { const id = r.q[0].r.split('~')[0]; r.q.push(...build([id])); save(l.key, r); return render(true); }
  if (kind === 'dzp') { finish('dz:' + sk, 10); r.end = 1; save(l.key, r); return render(true); }
  if (kind === 'mixed') { r.end = D.today(); save(l.key, r); const min = r.q.reduce((a, x) => a + (x.ms || 0), 0) / 6e4, t = 'mix:' + D.today(); S.get('done', t) ? logTime(min, 'mix', t) : finish(t, Math.max(1, min)); return render(true); }
}
/* Minutes in a lesson: reading is timed by the page, questions by their own clocks */
const sum = sk => (((run('lesson:' + sk) || {}).ms || 0) + ['guided:', 'solo:'].reduce((a, k) => a + ((run(k + sk) || { q: [] }).q).reduce((b, x) => b + (x.ms || 0), 0), 0)) / 6e4;

/* ---------- Lesson ---------- */
const STEPS = ['Read', 'Example', 'Together', 'On your own', 'Quiz'];
const stepbar = at => `<ol class="steps" aria-label="Lesson steps">${STEPS.map((s, i) => `<li class="${i < at ? 'past' : i === at ? 'cur' : ''}" ${i === at ? 'aria-current="step"' : ''}><span class="b ${i < at ? 'solid' : i === at ? 'half' : 'none'}" aria-hidden="true"></span>${s}</li>`).join('')}</ol>`;
let readFrom = 0;
function vLearn(id) {
  const k = ACT.skill(id), L = ACT.LESSONS[id]; if (!k || !L) return app.vSkill(id);
  const m = model(), lock = locks(id, m), st = run('lesson:' + id) || { step: 0 }, crumb = `<p class="crumb"><a href="#skill-${id}">${esc(k.name)}</a></p>`; readFrom = Date.now();
  if (lock.length && !st.step && !m.done.has('learn:' + id)) return `<div class="reader">${crumb}${head('Learn something else first', `${esc(k.name)} builds on ${plural(lock.length, 'skill')} you have not cleared yet.`)}<ul class="skills">${lock.map(p => `<li><a href="#learn-${p.id}">${bub(m.results[p.id])}<span>${esc(p.name)}</span><span class="fine">Open the lesson</span></a></li>`).join('')}</ul><p>If you already know ${esc(k.name.toLowerCase())}, you can skip ahead by passing its quiz.</p><p><a class="btn alt" href="#quiz-${id}">Test out of ${esc(k.name.toLowerCase())}</a></p></div>`;
  const top = stepbar(st.step);
  if (st.step === 0) return `<div class="reader read">${crumb}${top}${head(esc(k.name), rich(L.why))}<ul class="say-list">${L.say.map(p => `<li>${rich(p)}</li>`).join('')}</ul><h2>Watch out for</h2><ul>${L.miss.map(p => `<li>${rich(p)}</li>`).join('')}</ul><h2>${k.sec === 'M' ? 'Fastest method' : 'On the test'}</h2><p>${rich(kb(L.fast))}</p><p class="row nav"><a class="btn alt" href="#quiz-${id}">I know this: test out</a><button class="btn" data-act="l-step" data-id="${id}" data-v="1">See an example</button></p><div id="tutor-box"></div></div>`;
  if (st.step === 1) { const n = st.ex || 0, all = n >= L.ex.steps.length; return `<div class="reader read">${crumb}${top}${head('Worked example')}<p class="qt">${rich(L.ex.q)}</p><ol class="work">${L.ex.steps.slice(0, n).map(s => `<li><span>${rich(s)}</span></li>`).join('')}</ol>${all ? `<p class="rule"><b>Answer:</b> ${rich(L.ex.ans)}</p>` : `<p class="fine">${n ? 'Try to say the next step before you look.' : 'Think about what you would do first. Then look at step 1.'}</p>`}<p class="row nav"><button class="btn alt" data-act="l-step" data-id="${id}" data-v="0">Back to the lesson</button>${all ? `<button class="btn" data-act="l-step" data-id="${id}" data-v="2">Try some together</button>` : `<button class="btn" data-act="l-ex" data-id="${id}">Show step ${n + 1}</button>`}</p></div>`; }
  if (st.step === 2 || st.step === 3) { const kind = st.step === 2 ? 'guided' : 'solo', key = `${kind}:${id}`; let r = run(key); if (!r) { r = { q: build(ladder(id, st.step === 2 ? 3 : soloN(id))), at: 0 }; save(key, r); } const i = Math.min(r.at || 0, r.q.length - 1);
    return coach({ key, i, title: esc(k.name), back: 'skill-' + id, top: top + (r.q[i].fin || i ? '' : `<p class="lead">${st.step === 2 ? 'Three questions with help. Each one gives you fewer hints.' : `${WORD[soloN(id)]} questions without hints. You see the explanation after each one.`}</p>`), hints: st.step === 2 ? 2 - i : 0, askHints: st.step === 2, soft: st.step === 2, end: st.step === 2 ? 'Go on your own' : 'Finish the lesson' }); }
  const r = run('solo:' + id), ok = r ? r.q.filter(x => x.c === G.get(x.r).a).length : 0;
  return `<div class="reader">${crumb}${stepbar(4)}${head('Lesson finished', `You got ${ok} of ${r ? r.q.length : soloN(id)} on your own.`)}<p>${ok >= (r ? r.q.length : 5) - 1 ? 'You are ready for the mastery quiz.' : 'That is a normal start. Read the explanations for the ones you missed before you take the quiz.'}</p>${quizRule()}<p class="row"><a class="btn" href="#quiz-${id}">Take the mastery quiz</a><button class="btn alt" data-act="l-again" data-id="${id}">Repeat the lesson</button><a class="link" href="#today">Back to today</a></p></div>`;
}
const quizRule = () => `<div class="panel"><p><b>How mastery works.</b> The quiz has ${SIZE} questions and no hints. You pass with at least ${PASS} right, without guessing, inside the target time. Pass on two different days and the skill is mastered.</p></div>`;
const kb = s => s.replace(/\b((?:mean|median|stdev|total|gcd|lcm|nCr|nPr|sqrt|distance|midpoint)\([^ ]*\))/g, (m, a) => { let d = 0, i = 0; for (; i < a.length; i++) { if (a[i] === '(') d++; if (a[i] === ')' && !--d) { i++; break; } } return `<kbd>${a.slice(0, i)}</kbd>${a.slice(i)}`; });

/* ---------- Mastery quiz ---------- */
function vQuiz(id) {
  const k = ACT.skill(id); if (!k || !G.forSkill(id).length) return app.vSkill(id);
  const key = 'quiz:' + id, r = run(key), crumb = `<p class="crumb"><a href="#skill-${id}">${esc(k.name)}</a></p>`; liveItem = null; tut = null;
  if (!r) { const goal = quizSec(id); return `<div class="reader">${crumb}${head('Mastery quiz', esc(k.name))}${quizRule()}<p>Target time for this quiz: about ${Math.round(goal / 60 * 10) / 10} minutes. Answers and explanations come at the end.</p><p class="row"><button class="btn big" data-act="z-start" data-id="${id}">Start the quiz</button>${ACT.LESSONS[id] ? `<a class="btn alt" href="#learn-${id}">Open the lesson</a>` : ''}</p></div>`; }
  if (r.end) return quizResult(id, r, k, crumb);
  const i = r.at || 0;
  if (i >= r.q.length) { const blank = r.q.map((x, j) => [x, j]).filter(([x]) => x.c == null); return `<div class="reader">${head('Finish the quiz?')}<p>${blank.length ? 'Some questions have no answer. On the ACT there is no penalty for guessing, so never leave one blank.' : 'Every question has an answer.'}</p>${blank.length ? `<p class="row">${blank.map(([, j]) => `<button class="btn alt small" data-act="z-at" data-v="${j}">Question ${j + 1}</button>`).join('')}</p>` : ''}<p class="row nav"><button class="btn alt" data-act="z-at" data-v="${r.q.length - 1}">Back</button><button class="btn" data-act="z-end" data-id="${id}" ${blank.length ? 'disabled' : ''}>Finish and see results</button></p></div>`; }
  const it = r.q[i], q = G.get(it.r); open(key, i, r);
  return `<div class="run ${q.pid ? 'split' : `wide ${!q.fixed && panel ? 'withg' : ''}`}"><div class="runbar"><a href="#skill-${id}" class="link">Save and pause</a><b>Quiz: ${esc(k.name)}</b><span class="fine">${i + 1} of ${r.q.length}</span></div>${q.pid ? `<article class="passage" tabindex="0" aria-label="Passage">${U.passage(ACT.PASSAGES[q.pid], q.n)}</article>` : ''}<section class="q"><h1 tabindex="-1" class="qh">Question ${i + 1}</h1>${stem(q, 1)}${choices(q, i + 1, it, 'c-pick')}
    <div class="row extra"><label class="tick"><input type="checkbox" id="z-guess" data-act="z-guess" ${it.g ? 'checked' : ''}> I am guessing</label></div><p class="row nav"><button class="btn alt" data-act="z-at" data-v="${i - 1}" ${i ? '' : 'disabled'}>Back</button><button class="btn" data-act="z-at" data-v="${i + 1}">${i === r.q.length - 1 ? 'Review and finish' : 'Next'}</button></p><p class="fine keys">Keys: ${i % 2 ? 'F, G, H, or J' : 'A to D'} to answer, U for unsure, Enter for next.</p></section>${q.fixed ? '' : `<aside class="gside">${mathTools()}</aside>`}</div>`;
}
function quizEnd(id) {
  bank(); const key = 'quiz:' + id, r = run(key); if (!r || r.end) return; let right = 0, ms = 0, goal = 0; const d = D.today(), m = model();
  for (const [i, it] of r.q.entries()) { const q = G.get(it.r), ok = it.c === q.a, sure = ok && !it.g; it.fin = 1; right += sure ? 1 : 0; ms += it.ms || 0; goal += goalOf(r, i) * 1000; log(q, sure, it.ms || 0, 'quiz'); redo(q, sure); if (!ok) noteMiss(q, it); }
  const t = { d, right, ms, goal }, s = srec(id); S.set('skill', id, { ...s, tries: [...s.tries, t].slice(-12) }); r.end = d; r.res = t; save(key, r); liveItem = null;
  /* Close the matching plan task. Passing without the lesson counts as testing out of it. */
  const min = Math.max(1, ms / 6e4), open = m.list.find(x => x.skill === id && !x.done && (x.k === 'again' || x.k === 'final')) || m.plan.days && m.plan.days.flatMap(x => x.tasks).find(x => x.k === 'again' && x.skill === id && m.done.has('learn:' + id) && !m.done.has(x.id));
  if (good(t) && !S.get('done', 'learn:' + id)) { finish('learn:' + id, min); S.set('skill', id, { ...srec(id), out: d }); }
  else if (open && s.learned !== d) finish(open.id, min); else logTime(min, 'quiz', id);
  render(true);
}
function quizResult(id, r, k, crumb) {
  const t = r.res, st = state(id), slow = t.ms > t.goal, pass = good(t), bad = r.q.map((it, i) => ({ it, i, q: G.get(it.r) })), f = ms => `${Math.floor(ms / 6e4)}:${String(Math.round(ms % 6e4 / 1000) % 60).padStart(2, '0')}`;
  const first = !pass ? null : st === 'mastered' ? 'Mastered' : 'Passed';
  return `<div class="reader">${crumb}${head(first || (t.right >= PASS ? 'Accurate, but slow' : 'Not passed yet'), `${t.right} of ${SIZE} right, in ${f(t.ms)}. The target was ${f(t.goal)}.`)}
    <p>${st === 'mastered' ? 'You passed on two different days. This skill is mastered, and it will keep appearing in mixed practice.' : pass ? 'One pass is saved. Pass again on another day to master it. Your plan will bring it back.' : t.right >= PASS ? 'Your answers are good enough to pass. Speed comes with practice, so try again tomorrow.' : 'The question types you missed will come back in mixed practice. Read the explanations, then try again on another day.'}</p>
    <h2>Every question</h2>${bad.map(({ it, i, q }) => { const ok = it.c === q.a; return `<details class="qrev" ${!ok && !(S.get('miss', q.id) || {}).note && bad.findIndex(b => b.it.c !== b.q.a && !(S.get('miss', b.q.id) || {}).note) === i ? 'open' : ''}><summary><span class="b ${ok ? it.g ? 'half' : 'solid' : 'miss'}"></span> Question ${i + 1}: ${ok ? it.g ? 'right, but a guess' : 'right' : 'missed'}</summary><div>${stem(q)}${explain(q, i + 1, it, goalOf(r, i))}${ok ? '' : (S.get('miss', q.id) || {}).note ? `<p class="note">Next time: ${esc(S.get('miss', q.id).note)}</p>` : causeForm(q, 'Save')}</div></details>`; }).join('')}
    <p class="row"><a class="btn" href="#today">Back to today</a><button class="btn alt" data-act="z-start" data-id="${id}">Take a new quiz</button></p></div>`;
}

/* ---------- Skill page panel ---------- */
const LABEL = { mastered: 'Mastered', once: 'Passed once', close: 'Close, not passed yet', slip: 'Needs work' };
function skillPanel(id, m) {
  if (!ACT.LESSONS[id]) return null;
  const s = state(id), r = srec(id), les = run('lesson:' + id), q = run('quiz:' + id), learned = m.done.has('learn:' + id), lock = locks(id, m), going = les && les.step && les.step < 4;
  return `<div class="panel course"><h2>${learned ? 'Keep it' : 'Learn it'}</h2><p>${s ? `<b>${LABEL[s]}.</b> ` : ''}${s === 'mastered' ? 'You passed on two different days.' : s === 'once' ? 'Pass once more, on another day, to master it.' : learned ? 'You finished the lesson. The quiz shows whether it stuck.' : lock.length ? `Learn ${lock.map(l => esc(l.name.toLowerCase())).join(' and ')} first, or test out.` : 'A lesson takes about 25 minutes. You can pause at any time.'}</p>
    <p class="row"><a class="btn" href="#${learned || q && !q.end ? 'quiz' : 'learn'}-${id}">${q && !q.end ? 'Continue the quiz' : learned ? 'Take a mastery quiz' : going ? 'Continue the lesson' : lock.length ? 'See what to learn first' : 'Start the lesson'}</a>${learned ? `<a class="btn alt" href="#learn-${id}">Open the lesson</a>` : `<a class="btn alt" href="#quiz-${id}">Test out</a>`}</p>
    ${r.tries.length ? `<h3>Your quizzes</h3><ul class="miles">${r.tries.slice(-5).reverse().map(t => `<li><span class="b ${good(t) ? 'solid' : t.right >= PASS ? 'half' : 'miss'}"></span><span>${D.fmt(t.d, { month: 'short', day: 'numeric' })}: ${t.right} of ${SIZE}</span><span class="fine">${good(t) ? 'Passed' : t.right >= PASS ? 'Too slow' : 'Not passed'}</span></li>`).join('')}</ul>` : ''}</div>`;
}

/* ---------- Practice hub, mixed sets, error log ---------- */
function vPractice() {
  const m = model(), msec = secPref(), due = redoDue().length, waiting = S.entries('redo').length - due, openN = missOpen().length, r = run('mixed:set'), a = answers(), wk = a.filter(x => x.d >= D.monday(m.today)), cq = app.cardQueue(m), n = cq.due.length + Math.min(cq.allow, cq.fresh.length), best = S.get('drill', 'speed');
  const rows = Object.entries(a.reduce((o, x) => { (o[x.s] = o[x.s] || []).push(x); return o; }, {})).map(([s, l]) => ({ s, n: l.length, p: l.reduce((b, x) => b + x.ok, 0) / l.length, t: l.reduce((b, x) => b + x.sec, 0) / l.length, g: l.reduce((b, x) => b + (G.tpl(x.tpl) || { t: 60 }).t, 0) / l.length })).filter(x => ACT.skill(x.s)).sort((x, y) => x.p - y.p);
  return head('Practice', 'Mixed questions, review cards, drills, and your error log.') +
  `<div class="cols"><section class="panel"><h2>Mixed practice</h2><fieldset class="seg"><legend>Section</legend>${SEC4.map(([v, t]) => `<button type="button" data-act="m-sec" data-v="${v}" aria-pressed="${v === msec}">${t}</button>`).join('')}</fieldset><p>The set favors your weakest skills, skills you have not seen for a while, and question types you missed.${due ? ` <b>${plural(due, 'missed type')} ${due === 1 ? 'is' : 'are'} ready to come back.</b>` : waiting ? ` ${plural(waiting, 'missed type')} will come back in the next few days.` : ''}</p>
    ${r && !r.end ? `<p class="row"><a class="btn" href="#mixed">Continue your set, ${r.at || 0} of ${r.q.length} done</a><button class="link" data-act="m-new">Start over</button></p>` : `<p class="row">${[5, 10, 20].map(q => [q, Math.round(q * { M: 1.2, E: .8, R: 1.6, all: 1.2 }[msec])]).map(([q, t], i) => `<button class="btn ${i === 1 ? '' : 'alt'}" data-act="m-start" data-v="${q}">${q} questions, ${t} min</button>`).join('')}</p>`}
    <label class="tick"><input type="checkbox" id="pace-on" ${S.get('prefs', 'pace') === 0 ? '' : 'checked'}> Tell me when I pass the target time</label></section>
  <section><h2>More ways to practice</h2><ul class="skills"><li><a href="#cards"><span class="b ${n ? 'half' : 'solid'}"></span><span>Review cards</span><span class="fine">${n ? `${n} ready` : 'Up to date'}</span></a></li><li><a href="#errors"><span class="b ${openN ? 'miss' : 'none'}"></span><span>Error log</span><span class="fine">${openN ? `${openN} need a note` : plural(S.entries('miss').length, 'entry', 'entries')}</span></a></li><li><a href="#drill-choose"><span class="b none"></span><span>Desmos, by hand, or mental math?</span><span class="fine">10 quick choices</span></a></li><li><a href="#drill-speed"><span class="b none"></span><span>Desmos speed drill</span><span class="fine">${best ? `Best: ${best.n} in 3 min` : '3 minutes'}</span></a></li></ul>
</section></div>
  <section><h2>Timed passages</h2><p>Whole passages with the number of questions that the real test uses. You see no answers until the end.</p>${passList(m)}</section>
  <section><h2>Strategy guides</h2><ul class="skills">${ACT.GUIDES.map(g => `<li><a href="#guide-${g.id}"><span class="b ${m.done.has('guide:' + g.id) ? 'solid' : 'none'}"></span><span>${g.name}</span><span class="fine">${NAME[g.sec]}, ${g.min} min</span></a></li>`).join('')}</ul></section>
  <section><h2>Your practice so far</h2>${a.length ? `<p>${plural(a.length, 'question')} answered, ${wk.length} of them this week${wk.length ? `, with ${Math.round(wk.reduce((x, y) => x + y.ok, 0) / wk.length * 100)}% right` : ''}.</p><div class="scroll"><table class="data"><thead><tr><th>Skill</th><th>Section</th><th>Answered</th><th>Right</th><th>Average time</th><th>Target</th></tr></thead><tbody>${rows.map(x => `<tr><th><a href="#skill-${x.s}">${esc(ACT.skill(x.s).name)}</a></th><td>${NAME[ACT.skill(x.s).sec]}</td><td>${x.n}</td><td>${Math.round(x.p * 100)}%</td><td>${Math.round(x.t)} s</td><td>${Math.round(x.g)} s</td></tr>`).join('')}</tbody></table></div>` : '<p>Finish a lesson or a mixed set, and your accuracy and speed by skill will appear here.</p>'}</section>`;
}
function vMixed() {
  const r = run('mixed:set'); if (!r) return vPractice();
  if (r.end) { liveItem = null; tut = null; const l = r.q.map((it, i) => ({ it, i, q: G.get(it.r) })), ok = l.filter(x => x.it.c === x.q.a).length, over = l.filter(x => (x.it.ms || 0) > goalOf(r, x.i) * 1250).length;
    return `<div class="reader">${head(`${ok} of ${l.length} right`, over ? `${plural(over, 'question')} took much longer than the target time.` : 'Your pace was close to the target.')}<ul class="skills">${l.map(({ it, i, q }) => `<li><a href="#skill-${q.skill}"><span class="b ${it.c === q.a ? 'solid' : 'miss'}"></span><span>${i + 1}. ${esc(ACT.skill(q.skill).name)}</span><span class="fine">${Math.round((it.ms || 0) / 1000)} s of ${goalOf(r, i)}</span></a></li>`).join('')}</ul><p>${l.length - ok ? 'The types you missed will return as new questions, starting tomorrow.' : ''}</p><p class="row"><a class="btn" href="#today">Back to today</a><button class="btn alt" data-act="m-start" data-v="10">Do 10 more</button></p></div>`; }
  return coach({ key: 'mixed:set', i: Math.min(r.at || 0, r.q.length - 1), title: 'Mixed practice', back: 'practice', pace: S.get('prefs', 'pace') !== 0, end: 'See how you did' });
}
function vOne(id) { if (!G.tpl(id)) return vPractice(); const key = 'one:' + id; let r = run(key); if (!r || r.d !== D.today()) { r = { d: D.today(), q: build([id]), at: 0 }; save(key, r); } return coach({ key, i: Math.min(r.at, r.q.length - 1), title: 'Similar questions', back: 'practice', askHints: true, end: 'Another one' }); }
function vErrors() {
  const l = S.entries('miss').map(([id, m, t]) => ({ id, ...m, t })).filter(x => ACT.skill(x.s) && G.tpl(x.id.split('~')[0])).sort((a, b) => (!!a.note - !!b.note) || (a.d < b.d ? 1 : -1)), by = CAUSES.map(([v, t]) => [t, l.filter(x => x.cause === v).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1]);
  return `<p class="crumb"><a href="#practice">Practice</a> / Error log</p>` + head('Error log', 'Every practice question you missed, why it happened, and what you decided to do about it.') + (by.length ? `<section class="note"><p>Most common cause: <b>${by[0][0].toLowerCase()}</b> (${by[0][1]} of ${by.reduce((a, x) => a + x[1], 0)}).</p></section>` : '') +
  (l.length ? `<section>${l.slice(0, 60).map(x => { const q = G.get(x.id); return `<details class="qrev"><summary><span class="b ${x.note ? 'solid' : 'miss'}"></span> ${esc(ACT.skill(x.s).name)} <span class="fine">${D.fmt(x.d, { month: 'short', day: 'numeric' })}, ${x.note ? (CAUSES.find(c => c[0] === x.cause) || ['', ''])[1].toLowerCase() : 'needs a note'}</span></summary><div>${x.note ? `<p class="rule">Next time: ${esc(x.note)}</p>` : ''}${stem(q)}${explain(q, 1, { c: x.c })}${x.note ? '' : causeForm(q, 'Save')}</div></details>`; }).join('')}${l.length > 60 ? `<p class="fine">Showing 60 of ${l.length}.</p>` : ''}</section>` : '<p>No misses yet. Diagnostic misses are in <a href="#review">your diagnostic review</a>.</p>');
}

/* ---------- Timed passages and strategy guides ---------- */
const SEC4 = [['M', 'Math'], ['E', 'English'], ['R', 'Reading'], ['all', 'All three']], secPref = () => S.get('prefs', 'msec') || 'all';
const gans = {}, clock = ms => `${Math.floor(ms / 6e4)}:${String(Math.floor(ms % 6e4 / 1000)).padStart(2, '0')}`;
const passList = m => ['E', 'R'].map(s => `<h3>${NAME[s]}</h3><ul class="skills">${Object.values(ACT.TIMED).filter(t => t.sec === s).map(t => { const r = run('pass:' + t.id), b = S.get('pass', t.id); return `<li><a href="#pass-${t.id}"><span class="b ${b ? 'solid' : r ? 'half' : 'none'}"></span><span>${esc(t.title)}<small class="fine"> ${esc(t.kind)}</small></span><span class="fine">${r && !r.end ? 'In progress' : b ? `${b.right} of ${t.items.length}` : `${t.items.length} questions, ${t.min} min`}</span></a></li>`; }).join('')}</ul>`).join('');
function vPass(id) {
  const t = ACT.TIMED[id]; if (!t) return vPractice(); const key = 'pass:' + id, r = run(key), crumb = '<p class="crumb"><a href="#practice">Practice</a> / Timed passages</p>', n = t.items.length; liveItem = null; tut = null;
  const guide = t.sec === 'E' ? 'g-english' : 'g-pace';
  if (!r) return `<div class="reader">${crumb}${head(esc(t.title), `${NAME[t.sec]}. ${esc(t.kind)}.`)}<ul><li>${n} questions, with a target of ${t.min} minutes for reading and answering.</li><li>The clock is a guide. It tells you when you pass the target, but it does not stop you.</li><li>No hints, and no answers until the end. Answer every question, because a wrong answer costs nothing on the ACT.</li></ul><p><a href="#guide-${guide}">Read the pacing guide first</a></p><p class="row"><button class="btn big" data-act="p-start" data-id="${id}">Start the clock</button></p></div>`;
  if (r.end) return passResult(id, t, r, crumb);
  const i = Math.min(r.at || 0, n);
  if (i >= n) { const blank = r.q.map((x, j) => [x, j]).filter(([x]) => x.c == null); return `<div class="reader">${head('Finish this passage?')}<p>${blank.length ? 'Some questions have no answer. Make your best guess on each one.' : 'Every question has an answer.'}</p>${blank.length ? `<p class="row">${blank.map(([, j]) => `<button class="btn alt small" data-act="p-at" data-v="${j}">Question ${j + 1}</button>`).join('')}</p>` : ''}<p class="row nav"><button class="btn alt" data-act="p-at" data-v="${n - 1}">Back</button><button class="btn" data-act="p-end" data-id="${id}" ${blank.length ? 'disabled' : ''}>Finish and see results</button></p></div>`; }
  const it = r.q[i], q = G.get(it.r); open(key, i, r);
  return `<div class="run split"><div class="runbar"><a href="#practice" class="link">Save and pause</a><b>${esc(t.title)}</b><span class="fine">${i + 1} of ${n} &middot; <span id="p-clock" role="timer">${clock(r.q.reduce((a, x) => a + (x.ms || 0), 0))}</span> of ${t.min}:00</span></div>
    <div class="dots" role="group" aria-label="Questions">${r.q.map((x, j) => `<button type="button" data-act="p-at" data-v="${j}" class="dot ${x.c != null ? 'on' : ''} ${j === i ? 'cur' : ''}" aria-label="Question ${j + 1}${x.c != null ? ', answered' : ''}" ${j === i ? 'aria-current="true"' : ''}></button>`).join('')}</div>
    <article class="passage" tabindex="0" aria-label="Passage">${U.passage(ACT.PASSAGES[id], t.sec === 'E' ? q.n : null)}</article>
    <section class="q"><h1 tabindex="-1" class="qh">Question ${i + 1}</h1>${stem(q, 1)}${choices(q, i + 1, it, 'c-pick')}<div class="row extra"><label class="tick"><input type="checkbox" id="p-guess" data-act="p-guess" ${it.g ? 'checked' : ''}> I am guessing</label></div><p class="fine" id="p-say" role="status"></p>
    <p class="row nav"><button class="btn alt" data-act="p-at" data-v="${i - 1}" ${i ? '' : 'disabled'}>Back</button><button class="btn" data-act="p-at" data-v="${i + 1}">${i === n - 1 ? 'Review and finish' : 'Next'}</button></p><p class="fine keys">Keys: ${i % 2 ? 'F, G, H, or J' : 'A to D'} to answer, U for unsure, Enter for next.</p></section></div>`;
}
function passEnd(id) {
  bank(); const key = 'pass:' + id, r = run(key); if (!r || r.end) return; let right = 0, ms = 0;
  for (const it of r.q) { const q = G.get(it.r), ok = it.c === q.a; it.fin = 1; right += ok ? 1 : 0; ms += it.ms || 0; log(q, ok && !it.g, it.ms || 0, 'pass'); redo(q, ok && !it.g); if (!ok) noteMiss(q, it); }
  r.end = D.today(); r.res = { right, ms }; save(key, r); S.set('pass', id, { d: r.end, right, ms }); liveItem = null; S.get('done', 'pass:' + id) ? logTime(Math.max(1, ms / 6e4), 'pass', id) : finish('pass:' + id, Math.max(1, ms / 6e4)); render(true);
}
function passResult(id, t, r, crumb) {
  const l = r.q.map((it, i) => ({ it, i, q: G.get(it.r) })), slow = r.res.ms > t.min * 6e4, noted = q => (S.get('miss', q.id) || {}).note, first = l.find(x => x.it.c !== x.q.a && !noted(x.q));
  return `<div class="reader">${crumb}${head(`${r.res.right} of ${l.length} right`, `You took ${clock(r.res.ms)}. The target was ${t.min}:00.`)}<p>${slow ? 'You went past the target. Get the answers right first, and bring the time down over the next few passages.' : 'You finished inside the target.'} One passage is too short to give you a score.</p>
    <details class="ptext"><summary>Show the passage</summary><div class="passage flat">${U.passage(ACT.PASSAGES[id], null)}</div></details><h2>Every question</h2>${l.map(({ it, i, q }) => { const ok = it.c === q.a; return `<details class="qrev" ${first && first.i === i ? 'open' : ''}><summary><span class="b ${ok ? it.g ? 'half' : 'solid' : 'miss'}"></span> Question ${i + 1}: ${ok ? it.g ? 'right, but a guess' : 'right' : 'missed'} <span class="fine">${esc(ACT.skill(q.skill).name)}</span></summary><div>${stem(q, 1)}${explain(q, i + 1, it)}${ok ? '' : noted(q) ? `<p class="note">Next time: ${esc(noted(q))}</p>` : causeForm(q, 'Save')}</div></details>`; }).join('')}
    <p>${r.res.right < l.length ? 'The skills you missed will return as new questions in mixed practice, starting tomorrow.' : ''}</p><p class="row"><a class="btn" href="#today">Back to today</a><a class="btn alt" href="#practice">More practice</a><button class="link" data-act="p-start" data-id="${id}">Do this passage again</button></p></div>`;
}
function vGuide(id) {
  const g = ACT.GUIDES.find(x => x.id === id); if (!g) return vPractice(); const a = gans[id] || {}, all = g.check.every((_, i) => a[i] != null), fin = S.get('done', 'guide:' + id);
  return `<div class="reader read"><p class="crumb"><a href="#practice">Practice</a> / ${NAME[g.sec]} guide</p>${head(g.name, g.lead)}${g.parts.map(([t, l]) => `<h2>${t}</h2>${l.length > 1 ? `<ul class="say-list">${l.map(x => `<li>${x}</li>`).join('')}</ul>` : `<p>${l[0]}</p>`}`).join('')}
    <h2>Quick check</h2>${g.check.map(([q, c, k, w], i) => `<p class="qt">${q}</p><div class="choices">${c.map((x, j) => `<button type="button" class="choice ${a[i] == null ? '' : j === k ? 'good' : a[i] === j ? 'bad' : ''}" data-act="g-pick" data-id="${id}" data-i="${i}" data-v="${j}" ${a[i] != null ? 'disabled' : ''}><span class="b">${j + 1}</span><span>${x}</span></button>`).join('')}</div><p role="status">${a[i] == null ? '' : `<b>${a[i] === k ? 'Right.' : 'Not quite.'}</b> ${w}`}</p>`).join('')}
    <p class="row nav"><a class="btn alt" href="#practice">Back to practice</a>${fin ? '<span class="fine">You finished this guide.</span>' : `<button class="btn" data-act="g-done" data-id="${id}" ${all ? '' : 'disabled'}>Finish the guide</button>`}</p></div>`;
}

/* ---------- Desmos Academy ---------- */
const official = () => `<a class="btn alt" href="${REAL}" target="_blank" rel="noopener">Open the official practice calculator</a>`;
function vDesmos() {
  const m = model(), isDone = d => m.done.has('dz:' + d.id), nx = DZ.find(d => !isDone(d)), n = DZ.filter(isDone).length, best = S.get('drill', 'speed'), ch = S.get('drill', 'choose');
  return head('Desmos Academy', 'Learn the graphing calculator that is built into the online ACT, one technique at a time.') +
  `<section class="panel dzhero"><div><h2>${nx ? n ? 'Next technique' : 'Start here' : 'Every technique finished'}</h2><p>${nx ? `<b>${nx.t}</b>, about 10 minutes.` : 'Keep your skills quick with the drills below.'}</p><p class="row">${nx ? `<a class="btn" href="#dz-${nx.id}">Start</a>` : '<a class="btn" href="#drill-speed">Speed drill</a>'}${official()}</p></div><div><p><b>Work in two windows.</b> This page is not allowed to show the real Desmos calculator inside it, so open the official one beside this app. On that page, choose the ACT.</p><p>If you cannot open it, the app has a small backup grapher. It is <b>not Desmos</b>, and it looks and works differently.</p></div></section>
  ${m.p.format === 'paper' ? '<section class="note"><p><b>You chose the paper test.</b> Desmos is built into the online test only. On paper you bring your own calculator, so these lessons are optional for you.</p></section>' : ''}
  ${ACT.DESMOS_GROUPS.map(([g, t]) => `<section><h2>${t}</h2><ul class="skills">${DZ.filter(d => d.g === g).map(d => `<li><a href="#dz-${d.id}"><span class="b ${isDone(d) ? 'solid' : 'none'}"></span><span>${d.t}</span><span class="fine">${isDone(d) ? 'Done' : '10 min'}</span></a></li>`).join('')}</ul></section>`).join('')}
  <section><h2>Drills</h2><ul class="skills"><li><a href="#drill-choose"><span class="b none"></span><span>Desmos, by hand, or mental math?</span><span class="fine">${ch ? `Best: ${ch.n} of 10` : '10 quick choices'}</span></a></li><li><a href="#drill-speed"><span class="b none"></span><span>Speed drill</span><span class="fine">${best ? `Best: ${best.n} in 3 min` : '3 minutes'}</span></a></li></ul></section>
  <section class="cols"><div><h2>What is different on the ACT</h2><p>${ACT.DESMOS_ACT.on} These are turned off:</p><ul>${ACT.DESMOS_ACT.off.map(x => `<li>${x}</li>`).join('')}</ul><p class="fine">From the <a href="${ACT.DESMOS_ACT.u}" target="_blank" rel="noopener">Desmos sheet for the ACT</a>, 2026–27, checked December 22, 2026. It does not say whether Complex Mode or matrices are on, so do not count on them.</p></div><div><h2>Backup grapher</h2><p>Use it when you cannot open the real calculator.</p><p><a class="btn alt" href="#grapher">Open the backup grapher</a></p></div></section>`;
}
function vDz(id) {
  const d = dzl(id); if (!d) return vDesmos(); const i = DZ.indexOf(d), key = 'dzp:' + id, r = run(key), ck = S.get('dzcheck', id), nx = DZ[i + 1], crumb = `<p class="crumb"><a href="#desmos">Desmos Academy</a> / ${i + 1} of ${DZ.length}</p>`; liveItem = null; tut = null;
  if (r && !r.end) return coach({ key, i: Math.min(r.at || 0, r.q.length - 1), title: d.t, back: 'desmos', top: `<p class="lead">Use ${d.id === 'd26' ? 'the method you think is fastest' : 'the technique from this lesson'}, even if you know another way.</p>`, askHints: true, end: 'Finish' });
  if (r && r.end) { const ok = r.q.filter(x => x.c === G.get(x.r).a).length; return `<div class="reader">${crumb}${head('Technique learned', `${d.t}: ${ok} of ${r.q.length} right.`)}<p>${ACT.CARDS.some(c => c.dz === id) ? 'A review card for this technique now joins your daily cards.' : ''}</p><p class="row">${nx ? `<a class="btn" href="#dz-${nx.id}">Next: ${nx.t}</a>` : '<a class="btn" href="#drill-speed">Try the speed drill</a>'}<a class="btn alt" href="#today">Back to today</a><button class="link" data-act="dz-redo" data-id="${id}">Repeat this lesson</button></p></div>`; }
  return `${crumb}${head(d.t, rich(d.what))}<p class="row">${official()}</p>
  <div class="cols dzl"><section><h2>${id === 'd26' ? 'Which one to use' : 'Do this'}</h2><div class="scroll"><table class="data keys2"><thead><tr><th>${id === 'd26' ? 'Method' : 'Type or press'}</th><th>${id === 'd26' ? 'Use it when' : 'What you should see'}</th></tr></thead><tbody>${d.type.map(([a, b]) => `<tr><td>${rich(a)}</td><td>${rich(b)}</td></tr>`).join('')}</tbody></table></div></section>
  <section>${d.pic ? `<figure class="pic"><canvas id="still" role="img" aria-label="Drawing of the graph for this lesson: ${esc(d.pic.l.join('; '))}"></canvas><figcaption class="fine">Drawn by this app, not a Desmos screenshot. Colors and labels will differ.</figcaption></figure>` : ''}<h2>When to use it</h2><p>${rich(d.use)}</p><h2>When it is slower</h2><p>${rich(d.slow)}</p><h2>Common mistakes</h2><ul>${d.miss.map(x => `<li>${rich(x)}</li>`).join('')}</ul></section></div>
  <section class="check"><h2>Try it</h2><p>${rich(d.chk.q)}</p><form id="dzform" class="ask" data-id="${id}"><label class="sr" for="dz-in">Your answer</label><input id="dz-in" inputmode="text" autocomplete="off" value="${ck && ck.ok ? d.chk.a : ''}" placeholder="Type the number"><button class="btn" type="submit">Check</button></form><p role="status" id="dz-say">${ck && ck.ok ? '<b>Right.</b>' : ''}</p><p class="row"><button class="btn" data-act="dz-go" data-id="${id}" ${ck && ck.ok ? '' : 'disabled'}>Use it on 3 ACT-style questions</button>${ck && ck.n >= 2 && !ck.ok ? `<button class="link" data-act="dz-show" data-id="${id}">Show the answer</button>` : ''}</p></section>
  <section><details><summary>Practice in the backup grapher</summary><div id="gbox"></div></details></section>`;
}
const numIn = s => { try { const v = ACT.calc.value(String(s).trim().replace(/^x\s*=\s*/, '').replace(/,(?=\d{3}\b)/g, '')); return typeof v === 'number' ? v : NaN; } catch (e) { return NaN; } };
function vGrapher() { return `<p class="crumb"><a href="#desmos">Desmos Academy</a> / Backup grapher</p>` + head('Backup grapher', 'This is not Desmos. It is a simple stand-in for when you cannot open the real one.') + `<p class="row">${official()}</p><div id="gbox"></div><section><h2>What it can and cannot do</h2><p>It draws equations, inequalities, circles, and points. It knows sliders, functions such as f(x), restricted domains, lists, statistics, nCr, nPr, gcd, lcm, and trigonometry in degrees or radians. It cannot make tables or do regressions.</p></section>`; }

/* ---------- Drills ---------- */
function vDrill(k) {
  const crumb = `<p class="crumb"><a href="#desmos">Desmos Academy</a> / Drills</p>`;
  if (k === 'choose') {
    if (!choose) return `<div class="reader">${crumb}${head('Desmos, by hand, or mental math?', 'You see 10 Math questions. Do not solve them. Just pick the fastest method.')}<p>Aim for about five seconds each. This app marks one method for each question type. It is a judgment, not an ACT rule, so if you disagree, time yourself both ways.</p><p><button class="btn big" data-act="ch-start">Start</button></p></div>`;
    if (choose.i >= choose.q.length) return `<div class="reader">${crumb}${head(`You matched ${choose.n} of ${choose.q.length}`)}<p>${choose.n >= 8 ? 'Your instincts are good. Use them on the next practice set.' : 'Desmos is best when you can type the question almost as written. When the choices are expressions, or the hard part is the setup, work by hand.'}</p><ul class="skills">${choose.q.map((q, i) => `<li><a href="#skill-${q.skill}"><span class="b ${choose.a[i] === q.fast ? 'solid' : 'miss'}"></span><span>${esc(ACT.skill(q.skill).name)}</span><span class="fine">${FAST[q.fast]}</span></a></li>`).join('')}</ul><p class="row"><button class="btn" data-act="ch-start">Go again</button><a class="btn alt" href="#desmos">Desmos Academy</a></p></div>`;
    const q = choose.q[choose.i], a = choose.a[choose.i];
    return `<div class="reader">${crumb}<p class="fine">${choose.i + 1} of ${choose.q.length}</p><h1 tabindex="-1" class="qh">Which method is fastest?</h1>${stem(q)}<ul class="plainc">${q.c.map(c => `<li>${rich(c)}</li>`).join('')}</ul><div class="row">${Object.entries(FAST).map(([v, t], i) => `<button class="btn alt ${a ? v === q.fast ? 'sel' : '' : ''}" data-act="ch-pick" data-v="${v}" ${a ? 'disabled' : ''}>${i + 1}. ${t}</button>`).join('')}</div>${a ? `<div class="note" role="status"><p><b>${a === q.fast ? 'Same as the app.' : `The app picks ${q.fast === "desmos" ? "Desmos" : FAST[q.fast].toLowerCase()}.`}</b> ${rich(q.fast === 'desmos' ? q.dz : q.hand)}</p></div><p class="row nav"><span></span><button class="btn" data-act="ch-next">Next</button></p>` : ''}</div>`;
  }
  if (!speed) { const b = S.get('drill', 'speed'); return `<div class="reader">${crumb}${head('Desmos speed drill', 'Answer as many as you can in 3 minutes. Work them in the real calculator.')}<p>${b ? `Your best is <b>${b.n}</b>.` : 'Open the calculator in a second window first, and put the two side by side.'}</p><p class="row">${official()}<button class="btn big" data-act="sp-start">Start the clock</button></p></div>`; }
  if (speed.over) return `<div class="reader">${crumb}${head(`${speed.right} right in 3 minutes`, speed.best ? 'That is a new best.' : '')}<div class="scroll"><table class="data"><thead><tr><th>Task</th><th>What to type</th><th>Answer</th></tr></thead><tbody>${speed.done.map(x => `<tr><td><span class="b ${x.ok ? 'solid' : 'miss'}"></span> ${esc(x.q)}</td><td>${x.type.split(' and ').map(t => `<kbd>${esc(t)}</kbd>`).join(' and ')}</td><td>${ACT.calc.show(x.a)}</td></tr>`).join('') || '<tr><td colspan="3">No answers this time.</td></tr>'}</tbody></table></div><p class="row"><button class="btn" data-act="sp-start">Go again</button><a class="btn alt" href="#desmos">Desmos Academy</a></p></div>`;
  return `<div class="reader">${crumb}<p class="row nav"><b id="sp-clock" role="timer"></b><span class="fine">${speed.right} right</span></p><h1 tabindex="-1" class="qh sp">${esc(speed.cur.q)}</h1><form id="spform" class="ask"><label class="sr" for="sp-in">Your answer</label><input id="sp-in" autocomplete="off" inputmode="text" placeholder="Type the number"><button class="btn" type="submit">Enter</button></form><p role="status">${speed.say || ''}</p><p><button class="link" data-act="sp-skip">Skip this one</button></p></div>`;
}
function spNext() { const r = G.rng(G.fresh()), f = ACT.DRILLS[r.i(0, ACT.DRILLS.length - 1)], [e, q, type] = f(r); speed.cur = { q, type, a: ACT.calc.value(e) }; }
function spEnd() { const b = S.get('drill', 'speed'); speed.over = 1; speed.best = speed.right > 0 && (!b || speed.right > b.n); if (speed.best) S.set('drill', 'speed', { n: speed.right, d: D.today() }); logTime(3, 'drill', 'speed'); render(true); }

/* ---------- After each render ---------- */
function mounted(v, arg) {
  clearInterval(tickId); const gb = $('#gbox'), l = live();
  if (gb) { const start = v === 'dz' ? (dzl(arg).pic || { l: [''] }).l.filter(s => s.trim()) : gLines || ['']; const go2 = () => ACT.grapher.mount(gb, start, v === 'dz' && dzl(arg).pic && !dzl(arg).pic.sq ? dzl(arg).pic.w : null); const det = gb.closest('details'); if (det) det.addEventListener('toggle', () => { if (det.open && !gb.firstChild) go2(); }); else go2(); gb.addEventListener('input', () => { if (v !== 'dz') gLines = [...gb.querySelectorAll('input[data-i]')].map(x => x.value); }); }
  const st = $('#still'); if (st) { const p = dzl(arg).pic, f = () => ACT.grapher.still(st, p.l, p.w, p.pt, p.sq); requestAnimationFrame(f); if (window.ResizeObserver) new ResizeObserver(f).observe(st); if (document.fonts) document.fonts.ready.then(f); }
  const tb = $('#tutor-box'); if (tb && tut) ACT.tutor.mount(tb, { context: tutorCtx(...tut), prompts: PROMPTS });
  else if (tb && v === 'learn' && ACT.LESSONS[arg]) { const L = ACT.LESSONS[arg], k = ACT.skill(arg); ACT.tutor.mount(tb, { placeholder: 'Ask about this lesson', context: () => `Skill: ${k.name} (ACT ${NAME[k.sec]}).\nLesson I am reading:\n${L.say.map(U.plain).join('\n')}`, prompts: [{ label: 'Explain it more simply', text: `Explain "${k.name}" more simply, with an everyday example.` }, { label: 'Show another way', text: `Show me another way to think about "${k.name}".` }, { label: 'Ask me an easy question', text: `Ask me one easy question about "${k.name}" and wait for my answer.` }] }); }
  const pc = $('#pace'); if (pc && l && l.run) { const it = l.run.q[l.i], q = G.get(it.r), T = goalOf(l.run, l.i), base = it.ms || 0; tickId = setInterval(() => { if (!t0 || document.hidden) return; const s = (base + Date.now() - t0) / 1000; if (s > T * 1.25 && !pc.textContent) pc.textContent = 'You are past the target time. On the real test, make your best guess and move on.'; }, 1000); }
  const pk = $('#p-clock'); if (pk && l && l.run) { const T = ACT.TIMED[arg], base = l.run.q.reduce((a, x) => a + (x.ms || 0), 0), quiet = S.get('prefs', 'pace') === 0; tickId = setInterval(() => { if (!t0 || document.hidden) return; const s = base + Date.now() - t0; pk.textContent = clock(s); const say = $('#p-say'); if (!quiet && say && !say.textContent && s > T.min * 6e4) say.textContent = 'You are past the target time. Finish at a steady pace.'; }, 1000); }
  const sc = $('#sp-clock'); if (sc && speed && !speed.over) { const f = () => { const s = Math.max(0, Math.ceil((speed.end - Date.now()) / 1000)); sc.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; if (!s) { clearInterval(tickId); spEnd(); } }; f(); tickId = setInterval(f, 250); const i = $('#sp-in'); if (i) i.focus({ preventScroll: true }); }
}
function leaving(v) { bank(); if (v !== 'drill') { speed = null; choose = null; } liveItem = null; t0 = 0; clearInterval(tickId); }

const lesson = (id, patch) => { const L = run('lesson:' + id) || { step: 0 }; save('lesson:' + id, { ...L, ...patch, ms: (L.ms || 0) + (readFrom ? Math.min(9e5, Date.now() - readFrom) : 0) }); };
const actions = {
  'c-pick': e => answer(+e.dataset.v), 'c-next': () => next(),
  'c-hint': () => { bank(); const l = live(), x = l.run.q[l.i]; x.h = (x.h || 0) + 1; save(l.key, l.run); render(); },
  panel: () => { bank(); panel = !panel; render(); const b = $('[data-act=panel]'); if (b) b.focus({ preventScroll: true }); },
  'l-step': e => { lesson(e.dataset.id, { step: +e.dataset.v }); render(true); },
  'l-ex': e => { const L = run('lesson:' + e.dataset.id); lesson(e.dataset.id, { ex: ((L && L.ex) || 0) + 1 }); render(); const b = $('.nav .btn:last-child', main); if (b) b.focus({ preventScroll: true }); },
  'l-again': e => { const id = e.dataset.id; drop('guided:' + id); drop('solo:' + id); save('lesson:' + id, { step: 0, ex: 0 }); render(true); },
  'z-start': e => { const id = e.dataset.id; save('quiz:' + id, { d: D.today(), q: build(mixUp(ladder(id, SIZE))), at: 0 }); render(true); },
  'z-at': e => { bank(); const id = location.hash.slice(6), key = 'quiz:' + id, r = run(key); r.at = Math.max(0, +e.dataset.v); save(key, r); render(true); },
  'z-guess': () => { bank(); const l = live(), x = l.run.q[l.i]; x.g = x.g ? 0 : 1; save(l.key, l.run); render(); const g = $('#z-guess'); if (g) g.focus({ preventScroll: true }); },
  'z-end': e => quizEnd(e.dataset.id),
  'm-start': e => { save('mixed:set', { d: D.today(), q: mixed(+e.dataset.v, secPref()), at: 0 }); go('mixed'); },
  'm-sec': e => { S.set('prefs', 'msec', e.dataset.v); render(); const b = $(`[data-act=m-sec][data-v=${e.dataset.v}]`); if (b) b.focus({ preventScroll: true }); },
  'm-new': () => { drop('mixed:set'); render(); },
  'miss-later': () => next(),
  'p-start': e => { const id = e.dataset.id, t = ACT.TIMED[id], want = mixUp(t.items.map((_, i) => i % 4)); save('pass:' + id, { d: D.today(), q: t.items.map((x, i) => ({ r: place(id, i, want[i]).id })), at: 0 }); render(true); },
  'p-at': e => { bank(); const id = location.hash.slice(6), key = 'pass:' + id, r = run(key); r.at = Math.max(0, +e.dataset.v); save(key, r); render(true); },
  'p-guess': () => { bank(); const l = live(), x = l.run.q[l.i]; x.g = x.g ? 0 : 1; save(l.key, l.run); render(); const g = $('#p-guess'); if (g) g.focus({ preventScroll: true }); },
  'p-end': e => passEnd(e.dataset.id),
  'g-pick': e => { const { id, i, v } = e.dataset, a = { ...(gans[id] || {}) }; a[i] = +v; gans[id] = a; render(); const b = main.querySelectorAll(`[data-act=g-pick][data-i="${i}"]`)[+v]; if (b) b.focus({ preventScroll: true }); },
  'g-done': e => { const g = ACT.GUIDES.find(x => x.id === e.dataset.id); finish('guide:' + g.id, g.min); go('today'); toast('Guide finished.'); },
  'dz-go': e => { const d = dzl(e.dataset.id); save('dzp:' + d.id, { d: D.today(), q: build([0, 1, 2].map(i => d.tpl[i % d.tpl.length])), at: 0 }); render(true); },
  'dz-show': e => { const d = dzl(e.dataset.id); S.set('dzcheck', d.id, { ok: 1, n: 3, told: 1 }); render(); $('#dz-say').innerHTML = `The answer is <b>${d.chk.a}</b>. Try it once in the calculator before you go on.`; },
  'dz-redo': e => { drop('dzp:' + e.dataset.id); S.remove('dzcheck', e.dataset.id); render(true); },
  'ch-start': () => { const by = f => mixUp(ACT.BANK.filter(t => t.fast === f)), l = mixUp([...by('mental').slice(0, 3), ...by('hand').slice(0, 3), ...by('desmos').slice(0, 4)]); choose = { q: l.map(t => G.make(t.id, G.fresh())), a: [], i: 0, n: 0 }; render(true); },
  'ch-pick': e => { choose.a[choose.i] = e.dataset.v; if (e.dataset.v === choose.q[choose.i].fast) choose.n++; render(); const b = $('[data-act=ch-next]'); if (b) b.focus(); },
  'ch-next': () => { choose.i++; if (choose.i >= choose.q.length) { const b = S.get('drill', 'choose'); if (!b || choose.n > b.n) S.set('drill', 'choose', { n: choose.n, d: D.today() }); logTime(3, 'drill', 'choose'); } render(true); },
  'sp-start': () => { speed = { end: Date.now() + 18e4, right: 0, done: [] }; spNext(); render(true); },
  'sp-skip': () => { speed.done.push({ ...speed.cur, ok: 0 }); speed.say = ''; spNext(); render(); }
};
function submit(f) {
  if (f.classList.contains('missform')) {
    const id = f.dataset.id, c = f.querySelector('[name=cause]:checked'), ta = f.querySelector('textarea'), note = ta.value.trim(), err = f.querySelector('.err');
    if (!c) return err.textContent = 'Choose what happened.'; if (note.length < 8) { ta.focus(); return err.textContent = 'Write one short sentence about what you will do next time.'; }
    S.set('miss', id, { ...(S.get('miss', id) || { s: G.get(id).skill, c: null, d: D.today() }), cause: c.value, note }); delete form[id];
    if (f.dataset.later) next(); else { render(); toast('Saved to your error log.'); }
  }
  if (f.id === 'dzform') { const d = dzl(f.dataset.id), v = numIn($('#dz-in').value), ok = Math.abs(v - d.chk.a) < .005, was = S.get('dzcheck', d.id) || { n: 0 }; if (isNaN(v)) return $('#dz-say').textContent = 'Type a number.'; S.set('dzcheck', d.id, { ok: ok ? 1 : 0, n: was.n + 1 }); render(); $('#dz-say').innerHTML = ok ? '<b>Right.</b> Now use it on real question types.' : 'Not yet. Check the typing against the table above and try again.'; const b = ok ? $('[data-act=dz-go]') : $('#dz-in'); b.focus({ preventScroll: true }); }
  if (f.id === 'spform') { const s = $('#sp-in').value; if (!s.trim()) return; const v = numIn(s), ok = Math.abs(v - speed.cur.a) < .005; speed.done.push({ ...speed.cur, ok }); if (ok) speed.right++; speed.say = ok ? '<b>Right.</b>' : `No. The answer was ${ACT.calc.show(speed.cur.a)}. Type <kbd>${esc(speed.cur.type)}</kbd>.`; spNext(); render(); }
}
function change(t) { if (t.id === 'pace-on') S.set('prefs', 'pace', t.checked ? 1 : 0); if (t.id === 'z-guess') actions['z-guess'](); if (t.id === 'p-guess') actions['p-guess'](); }
/* Unfinished error notes survive a redraw */
document.addEventListener('input', e => { const f = e.target.closest && e.target.closest('.missform'); if (f) form[f.dataset.id] = { cause: (f.querySelector('[name=cause]:checked') || {}).value, note: f.querySelector('textarea').value }; });
document.addEventListener('visibilitychange', () => { if (!liveItem) return; if (document.hidden) { bank(); t0 = 0; } else { const l = live(); if (l.run && !l.run.q[l.i].fin) t0 = Date.now(); } });
/* Returns true when it used the key */
function key(k, v, e) {
  if (v === 'drill' && choose && !choose.a[choose.i] && '123'.includes(k)) { actions['ch-pick']({ dataset: { v: Object.keys(FAST)[+k - 1] } }); return true; }
  const l = live(); if (!l || !l.run) return false; const it = l.run.q[l.i]; if (!it) return false;
  const own = (l.i % 2 ? 'fghj' : 'abcd').indexOf(k), j = own >= 0 ? own : '1234'.indexOf(k);
  if (k.length === 1 && j >= 0 && !it.fin && !(it.out || []).includes(j)) { answer(j); return true; }
  if (KIND(l.key) === 'pass') { if (k === 'u') { actions['p-guess'](); return true; } if (k === 'arrowright' || k === 'enter' && !(e.target.closest && e.target.closest('a, .nav button, .dots button'))) { actions['p-at']({ dataset: { v: l.i + 1 } }); return true; } if (k === 'arrowleft' && l.i) { actions['p-at']({ dataset: { v: l.i - 1 } }); return true; } }
  else if (KIND(l.key) === 'quiz') { if (k === 'u') { actions['z-guess'](); return true; } if (k === 'arrowright' || k === 'enter' && !(e.target.closest && e.target.closest('a, .nav button, .mtools button'))) { actions['z-at']({ dataset: { v: l.i + 1 } }); return true; } if (k === 'arrowleft' && l.i) { actions['z-at']({ dataset: { v: l.i - 1 } }); return true; } }
  else if (it.fin && k === 'arrowright') { const b = $('[data-act=c-next]'); if (b) { next(); return true; } }
  return ['c', 'd', 's', 't', 'p', 'r', 'm'].includes(k) && !it.fin;
}
const views = { learn: vLearn, quiz: vQuiz, practice: vPractice, mixed: vMixed, one: vOne, errors: vErrors, desmos: vDesmos, dz: vDz, drill: vDrill, grapher: vGrapher, guide: vGuide, pass: vPass };
return { views, actions, submit, change, key, mounted, leaving, merge, mastery, evidence, skillPanel, state, missOpen, redoDue, busy: () => !!liveItem || !!speed || !!choose };
};
