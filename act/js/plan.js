/* Study plan. Pure: given today's facts it lays every unfinished task over the study days that are left.
   Missed days therefore reschedule themselves, because unfinished tasks are always laid out from today. */
window.ACT = window.ACT || {};
{
const D = ACT.D, N = { E: 'English', M: 'Math', R: 'Reading', S: 'Science' };
const LEN = { intro: 10, diag: { M: 45, E: 15, R: 30, S: 10 }, review: 25, learn: 25, again: 10, cards: 5, dz: 10, mix: 15, guide: 6, pass: { E: 12, R: 15 }, testReview: 60, final: 20 };
const PRACTICE = 90;   /* planning assumption: extra practice each unfinished skill needs beyond its lesson and follow-up */
const HAS = sec => 'MER'.includes(sec);   /* sections whose lessons and quizzes are built */
const SOLID = ['right', 'mastered'];
const secMin = s => ACT.FACTS.sections[s].minutes;

function task(id) {
  const [k, a, b] = id.split(':'), s = ACT.skill(a) || null;
  switch (k) {
    case 'intro': return { id, k, min: LEN.intro, title: 'What is the ACT?', why: 'Ten minutes on how the test works and how scoring works.', go: 'intro' };
    case 'diag': return { id, k, sec: a, min: LEN.diag[a], title: `${N[a]} diagnostic`, why: 'Shows the app where to start. You can pause at any time.', go: 'run-' + a };
    case 'review': return { id, k, min: LEN.review, title: 'Review your diagnostic misses', why: 'Learn why each answer was wrong and what to do next time.', go: 'review' };
    case 'cards': return { id, k, min: LEN.cards, title: 'Review cards', why: 'Short daily recall keeps formulas and rules in memory.', go: 'cards' };
    case 'learn': return s && { id, k, sec: s.sec, skill: a, min: LEN.learn, title: s.name, why: s.why, go: (HAS(s.sec) ? 'learn-' : 'skill-') + a, tag: 'Learn' };
    case 'again': return s && { id, k, sec: s.sec, skill: a, min: LEN.again, title: s.name, why: HAS(s.sec) ? 'A short quiz on a different day. Two passes on two days master the skill.' : 'A second look on a different day helps it stick.', go: (HAS(s.sec) ? 'quiz-' : 'skill-') + a, tag: 'Return' };
    case 'final': return s && { id, k, sec: s.sec, skill: a, min: LEN.final, title: s.name, why: 'One of your highest-value skills, one last time before the test.', go: (HAS(s.sec) ? 'quiz-' : 'skill-') + a, tag: 'Final review' };
    case 'dz': { const d = (ACT.DESMOS || []).find(x => x.id === a); return d ? { id, k, min: LEN.dz, title: d.t, why: d.use, go: 'dz-' + a, tag: 'Desmos' } : null; }
    case 'mix': return { id, k, min: LEN.mix, title: 'Mixed practice', why: 'Questions from different skills, with the ones you missed coming back.', go: 'practice' };
    case 'guide': { const g = (ACT.GUIDES || []).find(x => x.id === a); return g ? { id, k, sec: g.sec, min: LEN.guide, title: g.name, why: 'A short strategy lesson with a two-question check.', go: 'guide-' + a, tag: 'Guide' } : null; }
    case 'pass': { const t = (ACT.TIMED || {})[a]; return t ? { id, k, sec: t.sec, min: LEN.pass[t.sec], title: t.title, why: `One full ${N[t.sec]} passage on the clock, with a review at the end.`, go: 'pass-' + a, tag: 'Timed passage' } : null; }
    case 'timed': return { id, k, sec: b, min: secMin(b) + 5, title: `Timed ${N[b]} section, Practice Test ${a}`, why: 'One official section on the clock, to build pacing.', go: `timer-${a}-${b}` };
    case 'test': return { id, k, min: 140, title: `Full official test, Practice Test ${a}`, why: 'The best evidence of your real score. Take it in one sitting.', go: `timer-${a}-all` };
    case 'testrev': return { id, k, min: LEN.testReview, title: `Review Practice Test ${a}`, why: 'Enter your scores, then work out why you missed each question.', go: 'scores' };
  }
  return null;
}

/* Skills in learning order: prerequisites first, then highest value, mixing sections. */
function order(values, results, level) {
  const solid = id => SOLID.includes(results[id]);
  const pool = values.filter(v => (level === 1) === (ACT.skill(v.id).level === 1) && !solid(v.id));
  return pool;
}
function sequence(values, results, studied) {
  const ready = new Set(ACT.SKILLS.filter(s => SOLID.includes(results[s.id]) || studied.has(s.id)).map(s => s.id));
  const known = new Set(values.map(v => v.id)), out = [];
  for (const lvl of [1, 2]) {
    let pool = order(values, results, lvl).filter(v => !studied.has(v.id)), last = '';
    while (pool.length) {
      const open = pool.filter(v => ACT.skill(v.id).pre.every(p => ready.has(p) || !known.has(p)));
      const from = open.length ? open : pool;
      let best = from[0], bs = -1;
      for (const v of from) { const sc = v.value * (v.sec === last ? .45 : 1); if (sc > bs) { bs = sc; best = v; } }
      out.push({ id: best.id, stage: lvl === 1 ? 'Foundations' : 'Core skills' });
      ready.add(best.id); last = best.sec; pool = pool.filter(v => v !== best);
    }
  }
  return out;
}

/* o: { today, profile:{testDate,hours,days,science,start}, done:Set, results, values, diagDone:{}, frozen:[ids]|null, reviewed } */
function build(o) {
  const { today, profile: P, done } = o, days = P.days.length ? P.days : [1, 2, 3, 4, 6];
  const perDay = P.hours * 60 / days.length, sci = P.science === 'yes';
  const has = id => done.has(id), secs = ['M', 'E', 'R'].concat(sci ? ['S'] : []);
  const studied = new Set([...done].filter(x => x.startsWith('learn:')).map(x => x.slice(6)));
  const isDay = d => days.includes(D.dow(d));

  const start = [];
  if (!has('intro')) start.push('intro');
  for (const s of secs) if (!has('diag:' + s)) start.push('diag:' + s);
  if (!has('review') && !(secs.every(s => has('diag:' + s)) && o.nothingToReview)) start.push('review');
  const seq = sequence(o.values, o.results, studied);
  const pending = [];
  for (const s of studied) if (!has('again:' + s)) { const t = o.doneAt['learn:' + s]; pending.push({ id: 'again:' + s, due: t ? D.add(t, 2) : today }); }
  /* A studied skill keeps coming back until it is mastered */
  const mast = o.mastery || {};
  for (const s of studied) if (has('again:' + s) && mast[s] && mast[s].last && mast[s].state !== 'mastered') { const n = 2 + [...done].filter(x => x.startsWith('again:' + s + ':r')).length; pending.push({ id: `again:${s}:r${n}`, due: D.add(mast[s].last, mast[s].state === 'once' ? 4 : 2) }); }
  const dzAll = P.format === 'paper' ? [] : (ACT.DESMOS || []).map(d => 'dz:' + d.id).filter(x => !has(x));

  /* Strategy guides come just before lessons in their section. Timed passages start after three lessons in theirs. */
  const guides = (ACT.GUIDES || []).filter(g => !has('guide:' + g.id)).map(g => ({ id: 'guide:' + g.id, sec: g.sec })), passes = Object.values(ACT.TIMED || {}).filter(t => !has('pass:' + t.id)).map(t => ({ id: 'pass:' + t.id, sec: t.sec }));

  /* Work left, in minutes. Timed passages count as part of the practice allowance. */
  const m = ids => ids.reduce((a, id) => a + task(id).min, 0);
  const weak = seq.length + studied.size;
  const skillMin = seq.length * (LEN.learn + LEN.again) + pending.length * LEN.again;
  const timedIds = secs.map(s => 'timed:1:' + s).filter(x => !has(x));
  const testAll = [2, 3, 4].filter(n => !has('test:' + n));
  const testRevs = [2, 3, 4].filter(n => has('test:' + n) && !has('testrev:' + n)).map(n => 'testrev:' + n);
  const testLen = 140 + (sci ? 45 : 0);
  const baseMin = m(start) + skillMin + guides.length * LEN.guide;
  const goalMin = baseMin + dzAll.length * LEN.dz + m(timedIds) + testAll.length * (testLen + LEN.testReview) + weak * PRACTICE;

  /* End date: the booked date, or the first date by which the goal workload fits */
  let end = P.testDate, booked = !!end;
  if (!booked) {
    const needDays = Math.ceil(goalMin / Math.max(1, perDay)); let d = today, c = 0;
    while (c < needDays && D.diff(today, d) < 730) { if (isDay(d)) c++; d = D.add(d, 1); }
    const floor = D.add(P.start, 70); end = d > floor ? d : floor; if (end <= today) end = D.add(today, 14);
  }
  const left = D.diff(today, end), from = P.start <= today ? P.start : today, span = Math.max(1, D.diff(from, end));
  if (left <= 0) return { over: true, end, booked, days: [], notes: [], stages: [], dropped: [] };

  /* Fixed points: full tests and timed sections, measured from the plan's start so they do not drift */
  const lead = D.add(end, -3), at = f => D.add(from, Math.round(span * f));
  const n = span >= 56 ? 3 : span >= 28 ? 2 : span >= 9 ? 1 : 0;
  const spots = [[], [.65], [.5, .82], [.5, .7, .88]][n];
  const fixed = {}, skippedTests = []; let prev = null;
  const seek = (d, ok) => { for (let i = 0; i < 14; i++) { const x = D.add(d, i); if (x > lead) break; if (ok(x)) return x; } return null; };
  const used = 3 - testAll.length;
  testAll.forEach((num, i) => {
    const spot = spots[i + used]; if (spot == null) { skippedTests.push(num); return; }
    let want = at(spot); if (want < today) want = today;
    if (prev && D.diff(prev, want) < 5) want = D.add(prev, 5);
    const free = x => isDay(x) && !fixed[x];
    const wk = seek(want, x => free(x) && [0, 6].includes(D.dow(x)) && D.diff(want, x) < 7), d = wk || seek(want, free);
    if (!d) { skippedTests.push(num); return; }
    fixed[d] = ['test:' + num]; prev = d;
  });
  const firstTest = Object.keys(fixed).sort()[0];
  const timedFrom = span >= 9 ? timedIds.map((id, i) => ({ id, due: [at(.33 + i * .04), today].sort()[1] })) : [];

  /* Lay out the days */
  const out = [], q = start.slice(), again = pending.slice(), learn = seq.slice(), timed = timedFrom.slice(), revs = testRevs.slice(), dz = dzAll.slice(), finals = o.values.slice(0, 8).map(v => 'final:' + v.id).filter(x => !has(x));
  const finalFrom = D.add(end, -Math.min(10, Math.max(3, Math.round(span * .1)))); let debt = 0, haveMin = 0, sinceMix = 0, sinceDz = 1, math = [...studied].filter(s => HAS(ACT.skill(s).sec)).length, turn = 0; const known2 = { E: 0, R: 0, M: 0, S: 0 }; for (const s of studied) known2[ACT.skill(s).sec]++;
  const extra = o.values.map(v => v.id);
  for (let d = today, i = 0; d < end; d = D.add(d, 1), i++) {
    if (!isDay(d) && !(d === today && o.frozen && o.frozen.length)) continue;
    let budget = perDay; haveMin += isDay(d) ? perDay : 0;
    const tasks = []; const put = id => { const t = task(id); if (t) { tasks.push(t); budget -= t.min; } };
    if (d === today && o.frozen) {
      o.frozen.forEach(id => { put(id); const drop = (a, f) => { const j = a.findIndex(f); if (j >= 0) a.splice(j, 1); };
        drop(q, x => x === id); drop(again, x => x.id === id); drop(learn, x => 'learn:' + x.id === id); drop(timed, x => x.id === id); drop(revs, x => x === id); drop(dz, x => x === id); drop(finals, x => x === id); drop(guides, x => x.id === id); drop(passes, x => x.id === id);
        if (id.startsWith('learn:') && !has(id)) again.push({ id: 'again:' + id.slice(6), due: D.add(d, 2) });
        for (const k of Object.keys(fixed)) if (fixed[k][0] === id && k !== d) delete fixed[k]; });
      if (fixed[d]) { /* today's list was already set; move the test to the next study day */
        const id = fixed[d][0]; if (!o.frozen.includes(id)) { const nx = seek(D.add(d, 1), x => isDay(x) && !fixed[x]); if (nx) fixed[nx] = [id]; } delete fixed[d]; }
      out.push({ date: d, tasks, stage: stageOf(tasks) }); continue;
    }
    if (fixed[d]) {
      const id = fixed[d][0], t = task(id); if (sci) t.min = testLen; tasks.push(t); revs.push('testrev:' + id.slice(5));
      debt += Math.max(0, t.min - perDay); out.push({ date: d, tasks, stage: 'Full tests' }); continue;
    }
    const pay = Math.min(debt, budget * .5); debt -= pay; budget -= pay;
    if ((i > 0 || has('intro')) && !has('cards:' + d)) put('cards:' + d);
    const spent = i === 0 ? o.spent || 0 : 0; budget -= spent;
    const room = t => t <= budget + 5 || (!spent && tasks.filter(x => x.k !== 'cards').length === 0);
    while (revs.length && room(LEN.testReview)) put(revs.shift());
    while (q.length && room(task(q[0]).min)) put(q.shift());
    if (!q.length) {
      while (timed.length && timed[0].due <= d && room(task(timed[0].id).min)) put(timed.shift().id);
      if (d >= finalFrom) while (finals.length && room(LEN.final)) put(finals.shift());
      for (let j = 0; j < again.length;) { if (again[j].due <= d && budget >= LEN.again) put(again.splice(j, 1)[0].id); else j++; }
      /* Every third study day opens with mixed practice or a timed passage, once two skills are studied. A Desmos technique follows every second lesson. */
      if (math >= 2 && ++sinceMix >= 3 && budget >= LEN.mix - 5) {
        const pi = passes.findIndex(p => known2[p.sec] >= 3);
        if (pi >= 0 && turn % 2) { put(passes.splice(pi, 1)[0].id); sinceMix = 0; turn++; } else if (!has('mix:' + d)) { put('mix:' + d); sinceMix = 0; turn++; } }
      if (sinceDz >= 2 && dz.length && budget >= LEN.dz - 5) { put(dz.shift()); sinceDz = 0; }
      if (d < finalFrom || !finals.length) while (learn.length && room(LEN.learn)) { const s = learn.shift(), sc = ACT.skill(s.id).sec, gi = guides.findIndex(g => g.sec === sc); known2[sc]++; if (gi >= 0 && (sc === 'E' || known2[sc] === 1 || known2[sc] % 2)) put(guides.splice(gi, 1)[0].id); put('learn:' + s.id); tasks[tasks.length - 1].stage = s.stage; again.push({ id: 'again:' + s.id, due: D.add(d, 2) }); sinceDz++; if (HAS(ACT.skill(s.id).sec)) math++; if (sinceDz >= 2 && dz.length && budget >= LEN.dz - 5) { put(dz.shift()); sinceDz = 0; } }
      if (!learn.length) while (dz.length && budget >= LEN.dz) put(dz.shift());
      /* Nothing new left: return to the highest-value skills */
      let guard = 0; while (!learn.length && extra.length && budget >= LEN.again && guard++ < 6) { const s = extra.shift(); extra.push(s); if (!tasks.some(t => t.skill === s)) put('again:' + s + ':' + d); }
    }
    out.push({ date: d, tasks, stage: d >= finalFrom ? 'Final review' : stageOf(tasks) });
  }
  function stageOf(ts) { if (ts.some(t => t.k === 'test')) return 'Full tests'; if (ts.some(t => ['intro', 'diag', 'review'].includes(t.k))) return 'Getting started';
    if (ts.some(t => t.k === 'timed')) return 'Timed practice'; const l = ts.find(t => t.k === 'learn'); return l ? (ACT.skill(l.skill).level === 1 ? 'Foundations' : 'Core skills') : ts.some(t => t.k === 'testrev') ? 'Full tests' : 'Core skills'; }

  /* Stage summary with real dates */
  const span2 = f => { const ds = out.filter(f).map(x => x.date); return ds.length ? [ds[0], ds[ds.length - 1]] : null; };
  const learnIn = lvl => x => x.tasks.some(t => t.k === 'learn' && (ACT.skill(t.skill).level === 1) === (lvl === 1));
  const all = o.values.map(v => v.id), cnt = lvl => { const ids = all.filter(id => (ACT.skill(id).level === 1) === (lvl === 1)); return [ids.filter(id => SOLID.includes(o.results[id]) || studied.has(id)).length, ids.length]; };
  const stages = [
    { name: 'Foundations', what: 'Basic math, grammar, and reading for evidence', when: span2(learnIn(1)), n: cnt(1), unit: 'skills' },
    { name: 'Core skills', what: 'Everything else the test covers', when: span2(learnIn(2)), n: cnt(2), unit: 'skills' },
    { name: 'Timed practice', what: 'Official sections, one at a time, on the clock', when: span2(x => x.tasks.some(t => t.k === 'timed')), n: [secs.length - timedIds.length, secs.length], unit: 'sections' },
    { name: 'Full tests', what: 'Complete official tests, each followed by a review', when: span2(x => x.tasks.some(t => t.k === 'test')), n: [3 - testAll.length, 3], unit: 'tests' },
    { name: 'Final review', what: 'Your highest-value skills, one last time', when: span2(x => x.date >= finalFrom), n: null }
  ];
  const ratio = haveMin / Math.max(1, goalMin);
  return { over: false, end, booked, days: out, stages, dropped: learn.map(s => s.id), droppedDz: dz.length, dzLeft: dzAll.length, skippedTests, firstTest, finalFrom,
    haveMin, baseMin, goalMin, perDay, verdict: ratio >= 1 ? 'fits' : ratio >= .75 ? 'tight' : 'short', weak, left };
}
ACT.plan = { build, task, LEN, PRACTICE, SOLID };
}
