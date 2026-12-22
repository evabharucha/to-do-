/* Screens, navigation, and actions. */
window.ACT = window.ACT || {};
{
const { D, store: S, ui: U, score: SC, plan: PL } = ACT;
const { esc, rich, mins, plural, L, letter } = U;
const SECS = ACT.FACTS.sections, NAME = { E: 'English', M: 'Math', R: 'Reading', S: 'Science' };
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const $ = (q, el = document) => el.querySelector(q);
const main = $('#main');
let C = null;   /* lessons, practice, and Desmos Academy: see course.js */
let route = '', timerTick = null, runState = null, cardRun = null, budget = 0, tries = {}, toastT = null, studyFrom = 0;

/* ---------- Data access ---------- */
const profile = () => S.get('profile', 'main');
const doneMap = () => Object.fromEntries(S.entries('done'));
const diag = () => Object.fromEntries(['E', 'M', 'R', 'S'].map(s => [s, S.get('diag', s)]).filter(x => x[1]));
const officials = () => S.entries('official').map(([id, v]) => ({ id, ...v })).sort((a, b) => a.date < b.date ? 1 : -1);
const logs = () => S.buckets().filter(b => b.startsWith('log-')).flatMap(b => S.entries(b).map(([, v]) => v));
const wantsSci = p => p && p.science !== 'no';
const misses = () => { const d = diag(), out = []; for (const s of ['M', 'E', 'R', 'S']) if (d[s] && d[s].done) for (const q of SC.asked(s, d[s])) { const r = SC.result(q, d[s].ans[q.id]); out.push({ q, sec: s, r, a: d[s].ans[q.id] || {} }); } return out; };
const needsWork = () => misses().filter(m => m.r !== 'right');
const qnum = (sec, id) => ACT.DIAG[sec].questions.findIndex(q => q.id === id) + 1;
const reviewed = id => !!S.get('errors', id);

function model() {
  const p = profile(); if (!p) return null;
  const dm = doneMap(), dg = diag(), off = officials(), est = SC.all(dg, off, C.evidence()), results = C.merge(SC.skillResults(dg));
  const values = SC.skillValues(results, est.s, p.science === 'yes'), today = D.today();
  const done = new Set(Object.keys(dm)), doneAt = Object.fromEntries(Object.entries(dm).map(([k, v]) => [k, v.d]));
  const nothingToReview = Object.keys(dg).length > 0 && !needsWork().length;
  const spent = logs().filter(l => l.d === today).reduce((a, l) => a + l.min, 0);
  const sig = [p.testDate, p.hours, p.days.join(''), p.science, Object.values(dg).filter(x => x.done).length, done.has('review'), p.format, 'phase3'].join('|');
  const args = { today, profile: p, done, doneAt, results, values, nothingToReview, spent, mastery: C.mastery() };
  let fr = S.get('today', today);
  if (!fr || fr.sig !== sig) {
    const fresh = PL.build({ ...args, frozen: null }), first = fresh.days && fresh.days[0] && fresh.days[0].date === today ? fresh.days[0].tasks.map(t => t.id) : [];
    const keep = fr ? fr.ids.filter(id => done.has(id)) : [];
    fr = { sig, ids: [...new Set([...keep, ...first])] };
    S.set('today', today, fr);
  }
  const plan = PL.build({ ...args, frozen: fr.ids });
  const list = fr.ids.map(id => PL.task(id)).filter(Boolean).map(t => ({ ...t, done: done.has(t.id) }));
  return { p, done, dm, dg, off, est, results, values, today, plan, list, spent, fr };
}
function finish(id, min) {
  if (S.get('done', id)) return;
  const d = D.today(); S.set('done', id, { d, min: Math.round(min) });
  logTime(min, PL.task(id) ? PL.task(id).k : 'other', id);
}
function logTime(min, k, id) { const d = D.today(); S.set('log-' + d.slice(0, 7), Date.now().toString(36) + Math.random().toString(36).slice(2, 6), { d, min: Math.max(1, Math.round(min)), k, id }); }

function streak(p) {
  const days = new Set(logs().map(l => l.d)); let n = 0, d = D.today(); const grace = {};
  for (let i = 0; i < 1000 && d >= p.start; i++, d = D.add(d, -1)) {
    if (days.has(d)) { n++; continue; }
    if (!p.days.includes(D.dow(d)) || i === 0) continue;
    const w = D.monday(d); if (grace[w]) break; grace[w] = 1;
  }
  return n;
}
function missedDays(p) {
  const days = new Set(logs().map(l => l.d)); let n = 0, since = null;
  for (let d = D.add(D.today(), -1), i = 0; i < 60 && d >= p.start; i++, d = D.add(d, -1)) { if (days.has(d)) break; if (p.days.includes(D.dow(d))) { n++; since = d; } }
  return { n, since };
}

/* ---------- Pieces ---------- */
const STATUS = { right: ['Solid', 'solid'], guess: ['Unsure', 'half'], wrong: ['Missed', 'miss'], blank: ['Left blank', 'miss'], new: ['Not learned yet', 'fresh'], once: ['Passed once', 'half'], mastered: ['Mastered', 'solid'], untested: ['Not checked', 'none'] };
const bub = r => `<span class="b ${STATUS[r || 'untested'][1]}"></span>`;
function skillMap(m, link) {
  const secs = ['M', 'E', 'R'].concat(wantsSci(m.p) ? ['S'] : []);
  const row = s => { const l = ACT.SKILLS.filter(k => k.sec === s), ok = l.filter(k => PL.SOLID.includes(m.results[k.id])).length, tested = l.some(k => m.results[k.id]);
    return `<div class="sheet-row"><span class="sheet-name">${NAME[s]}</span><span class="bubbles" role="img" aria-label="${NAME[s]}: ${tested ? `${ok} of ${l.length} skills solid` : `${l.length} skills, not checked yet`}">${l.map(k => `<span title="${esc(k.name)}: ${STATUS[m.results[k.id] || 'untested'][0]}">${bub(m.results[k.id])}</span>`).join('')}</span><span class="sheet-n">${tested ? `${ok}/${l.length}` : `${l.length}`}</span></div>`; };
  return `<div class="sheet"><h2>${link ? '<a href="#skills">Your skill sheet</a>' : 'Your skill sheet'}</h2>${secs.map(row).join('')}<p class="key">${['right', 'guess', 'wrong', 'new', 'untested'].map(r => `<span>${bub(r)} ${STATUS[r][0]}</span>`).join('')}</p></div>`;
}
const pct = v => (v - 1) / 35 * 100;
function bar(name, e, note) {
  return `<div class="est"><div class="est-h"><b>${name}</b><span>${e ? `<strong>${e.lo === e.hi ? e.lo : `${e.lo} to ${e.hi}`}</strong> <span class="fine">${e.conf} confidence</span>` : `<span class="fine">${note || 'No estimate yet'}</span>`}</span></div>
    <div class="track" role="img" aria-label="${e ? `${name}: estimated range ${e.lo} to ${e.hi} on a scale of 1 to 36. The goal line is at 33.` : `${name}: no estimate yet`}">${e ? `<i style="left:${pct(e.lo)}%;width:${Math.max(1.5, pct(e.hi) - pct(e.lo))}%"></i>` : ''}<u style="left:${pct(33)}%"></u></div></div>`;
}
const taskRow = (t, next) => `<li class="${t.done ? 'done' : ''}"><a href="#${t.go}"><span class="b ${t.done ? 'solid' : 'none'}" aria-hidden="true"></span><span class="t-main"><b>${t.tag ? `<span class="tag">${t.tag}</span> ` : ''}${esc(t.title)}</b>${t.skill ? `<span class="fine"> ${NAME[t.sec]}</span>` : ''}</span><span class="fine">${t.done ? 'Done' : t.part ? `${t.part} of ${t.min} min` : mins(t.min)}</span></a></li>`;
const head = (h, p) => `<header class="top"><h1 tabindex="-1">${h}</h1>${p ? `<p class="lead">${p}</p>` : ''}</header>`;
const verdictText = m => {
  const { plan: P, est, p } = m, h = x => Math.round(x / 60), out = [];
  if (P.verdict === 'fits') out.push(`You have about <b>${h(P.haveMin)} hours</b> before ${P.booked ? 'your test' : 'the target date'}. This plan's full workload is about ${h(P.goalMin)} hours, so it fits.`);
  else if (P.verdict === 'tight') out.push(`<b>This is tight.</b> You have about ${h(P.haveMin)} hours, and the full workload is about ${h(P.goalMin)} hours. Adding ${plural(Math.max(1, Math.ceil((P.goalMin - P.haveMin) / 60 / Math.max(1, P.left / 7))), 'hour')} a week would cover the gap.`);
  else { const e = D.add(m.today, Math.ceil(P.goalMin / 60 / p.hours * 7)); out.push(`<b>Your timeline is too short for this goal.</b> You have about ${h(P.haveMin)} hours, and the full workload is about ${h(P.goalMin)} hours. At ${p.hours} hours a week you would need until about ${D.fmt(e, { month: 'long', year: 'numeric' })}. ${P.booked ? 'Consider a later test date, more hours each week, or treating this test as a first attempt.' : ''}`); }
  const c = est.c; if (c && p.goal - c.mid >= 6) out.push(`Your current estimate is ${c.lo} to ${c.hi}, so a ${p.goal} is a jump of roughly ${Math.round(p.goal - c.mid)} points. That is very large. Finishing this plan makes it possible to try, but it does not guarantee it. Your official practice tests will show whether you are on pace.`);
  if (P.dropped.length) out.push(`${plural(P.dropped.length, 'skill')} will not fit before the test. The plan leaves out the lowest-value ones: ${P.dropped.slice(0, 5).map(i => esc(ACT.skill(i).name)).join('; ')}${P.dropped.length > 5 ? '; and others' : ''}.`);
  if (P.droppedDz) out.push(`${plural(P.droppedDz, 'Desmos lesson')} will not fit either. You can still open any of them from the Desmos tab.`);
  return out;
};

/* ---------- Setup ---------- */
function vSetup() {
  if (!profile() && S.status().cloud === 'connecting') return head('Road to 33', 'Loading your saved progress…');
  const p = profile() || { testDate: null, hours: 6, days: [1, 2, 3, 4, 6], format: 'online', science: 'unsure', goal: 33 }, first = !profile();
  const dates = ACT.FACTS.testDates.filter(t => t.date > D.today()), known = dates.some(t => t.date === p.testDate), pick = p.testDate ? (known ? p.testDate : 'other') : 'none';
  const opt = (n, v, t, on) => `<label class="opt"><input type="radio" name="${n}" id="${n}-${v}" value="${v}" ${on ? 'checked' : ''}><span>${t}</span></label>`;
  return (first && S.status().cloud === 'slow' ? '<section class="note"><p><b>Your saved progress has not loaded yet.</b> If you have used this app before, wait a moment or reload the page before you fill this in.</p></section>' : '') + head(first ? 'Road to 33' : 'Your study setup', first ? 'Your daily ACT study plan, starting from zero. Answer five quick questions and the app builds a plan around them. You can change any answer later.' : 'Change anything here and the plan rebuilds itself. Your progress stays.') +
  `<form id="setup" class="form" novalidate>
    <fieldset><legend>When is your test?</legend><div class="opts">${opt('date', 'none', 'Not booked yet', pick === 'none')}${dates.map(t => opt('date', t.date, `${D.fmt(t.date, { month: 'long', day: 'numeric', year: 'numeric' })}<small>Register by ${D.fmt(t.register, { month: 'short', day: 'numeric' })}${t.register < D.today() ? ', now past; late deadline ' + D.fmt(t.late, { month: 'short', day: 'numeric' }) : ''}</small>`, pick === t.date)).join('')}${opt('date', 'other', 'Another date', pick === 'other')}</div>
      <label class="inline" id="other-wrap" ${pick === 'other' ? '' : 'hidden'}>Test date <input type="date" id="other-date" min="${D.add(D.today(), 1)}" value="${pick === 'other' ? p.testDate : ''}"></label>
      <p class="fine">National dates come from act.org, checked December 22, 2026. Confirm them there before you register.</p></fieldset>
    <fieldset><legend>How many hours can you study each week?</legend><div class="range"><input type="range" id="hours" min="1" max="25" step="1" value="${p.hours}" aria-label="Hours each week"><output id="hours-out" for="hours">${plural(p.hours, 'hour')}</output></div></fieldset>
    <fieldset><legend>Which days will you study?</legend><div class="days">${[1, 2, 3, 4, 5, 6, 0].map(d => `<label><input type="checkbox" name="day" id="day-${d}" value="${d}" ${p.days.includes(d) ? 'checked' : ''}><span>${DOW[d]}</span></label>`).join('')}</div><p class="fine">Days you leave out are rest days. They never break your streak. Full practice tests go on a weekend study day when you have one.</p></fieldset>
    <fieldset><legend>Will you take it online or on paper?</legend><div class="opts two">${opt('format', 'online', 'Online<small>Desmos calculator built in</small>', p.format !== 'paper')}${opt('format', 'paper', 'Paper<small>Bring your own calculator</small>', p.format === 'paper')}</div></fieldset>
    <fieldset><legend>Will you take the optional Science section?</legend><div class="opts three">${opt('science', 'yes', 'Yes', p.science === 'yes')}${opt('science', 'no', 'No', p.science === 'no')}${opt('science', 'unsure', 'Not sure', p.science === 'unsure')}</div><p class="fine">Science does not affect your Composite, but some colleges ask for it. If you are not sure, the plan leaves it out and you can still take the short Science diagnostic.</p></fieldset>
    <fieldset><legend>What Composite are you aiming for?</legend><label class="inline">Goal <select id="goal">${[33, 34, 35, 36].map(g => `<option ${g === p.goal ? 'selected' : ''}>${g}</option>`).join('')}</select></label></fieldset>
    <p class="err" id="setup-err" role="alert"></p>
    <button class="btn big" type="submit">${first ? 'Build my plan' : 'Save changes'}</button></form>
    ${first ? '<p class="fine">Already have a backup? <a href="#backup">Import it here</a>.</p>' : ''}
    <p class="fine">Road to 33 is an independent study app. It is not affiliated with or endorsed by ACT or Desmos, and its scores are unofficial estimates.</p>`;
}

/* ---------- Today ---------- */
function chooseTasks(m) {
  const left = m.list.filter(t => !t.done); if (!budget) return left;
  const out = []; let t = budget;
  for (const x of left) if (x.min <= t) { out.push(x); t -= x.min; }
  /* With 10 minutes or more to spare, start a longer task that saves as it goes */
  if (t >= 10) { const x = left.find(y => !out.includes(y) && ['learn', 'diag', 'review', 'dz', 'pass'].includes(y.k)); if (x) out.push({ ...x, part: t }); }
  if (!out.length) out.push({ ...PL.task('cards:' + m.today), extra: true });
  return out;
}
function vToday() {
  const m = model(), P = m.plan, pick = chooseTasks(m), next = pick[0], nm = missedDays(m.p), st = streak(m.p);
  const h = new Date().getHours(), hi = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  if (P.over) return head('Test day has arrived', 'Your saved test date is today or already past.') + `<section class="panel"><p>If you have taken the test, enter your scores. If you are testing again, choose your next date and the plan will rebuild around it.</p><p class="row"><a class="btn" href="#scores">Enter scores</a><a class="btn alt" href="#setup">Choose a new date</a></p></section>`;
  const wk = D.monday(m.today), wkm = logs().filter(l => l.d >= wk).reduce((a, l) => a + l.min, 0), all = m.list.length && m.list.every(t => t.done);
  const diagDone = ['M', 'E', 'R'].every(s => m.dg[s] && m.dg[s].done);
  const notes = [];
  if (nm.n >= 1) notes.push(`<p><b>Welcome back.</b> You missed ${plural(nm.n, 'study day')}. The unfinished work has moved forward, starting today. ${P.verdict === 'fits' ? 'Everything still fits.' : ''}</p>`);
  if (P.verdict !== 'fits' && diagDone) notes.push(`<p>${verdictText(m)[0]} <a href="#plan">See your plan</a></p>`);
  return `<section class="hero"><div class="now"><p class="lead">${hi}. ${D.fmt(m.today, { weekday: 'long', month: 'long', day: 'numeric' })}</p>
    ${next && !(all && !next.extra) ? `<h1 tabindex="-1">${all ? 'Today is done' : 'Do this next'}</h1><div class="next"><h2>${next.tag ? `<span class="tag">${next.tag}</span> ` : ''}${esc(next.title)}</h2><p>${next.part ? `This takes about ${next.min} minutes. Start now and finish it later.` : rich(next.why)}</p><p class="row"><a class="btn big" href="#${next.go}">Start, ${mins(next.part || next.min)}</a></p></div>` : `<h1 tabindex="-1">Today is done</h1><div class="next"><h2>Rest is part of the plan</h2><p>You finished everything set for today. Stop here, or keep going if you still feel fresh.</p><p><button class="btn alt" data-act="more">Bring a task forward</button></p></div>`}
    <fieldset class="seg"><legend>How long do you have?</legend>${[[5, '5 min'], [15, '15 min'], [45, '45 min'], [0, 'Full plan']].map(([v, t]) => `<button type="button" data-act="budget" data-v="${v}" aria-pressed="${budget === v}">${t}</button>`).join('')}</fieldset></div>
    <div class="picture">${skillMap(m, true)}</div></section>
  ${notes.length ? `<section class="note">${notes.join('')}</section>` : ''}
  <div class="cols"><section><h2>${budget ? `Your ${budget}-minute session` : 'Today'}</h2><ul class="tasks">${(budget ? pick : m.list).map(taskRow).join('') || '<li class="fine">Nothing is scheduled today. It is a rest day.</li>'}</ul><p><button class="link" data-act="more">Add another task to today</button></p></section>
  <section><h2>Estimated Composite</h2>${m.est.c ? bar('Composite', m.est.c) + `<p class="fine">Unofficial. The mark on the bar is 33. <a href="#scores">How this is worked out</a></p>` : `<p>${diagDone ? '' : 'Finish the Math, English, and Reading diagnostics to see your first estimate.'}</p>`}
    <dl class="facts"><div><dt>This week</dt><dd>${mins(wkm)} <span class="fine">of ${m.p.hours} h</span></dd></div><div><dt>Study streak</dt><dd>${plural(st, 'day')}</dd></div><div><dt>${P.booked ? 'Until your test' : 'Until target date'}</dt><dd>${plural(P.left, 'day')}</dd></div></dl></section></div>
  ${diagDone ? `<section><h2>Where your points are</h2><p>These skills are worth the most to you right now, based on how often they are tested and on your diagnostic and quizzes.</p>${valueList(m, 5)}</section>` : ''}
  <div class="cols"><section><h2>Milestones</h2>${milestones(m)}</section><section><h2>Weekly summary</h2>${weekly(m)}</section></div>`;
}
function valueList(m, n) {
  const l = m.values.filter(v => !PL.SOLID.includes(v.result)).slice(0, n), max = l.length ? l[0].value : 1;
  return l.length ? `<ol class="vals">${l.map(v => { const s = ACT.skill(v.id); return `<li><a href="#skill-${v.id}"><span><b>${esc(s.name)}</b> <span class="fine">${NAME[s.sec]}, ${STATUS[v.result][0].toLowerCase()}</span></span><span class="vbar" aria-hidden="true"><i style="width:${v.value / max * 100}%"></i></span><span class="fine">about ${v.questions.toFixed(1)} scored ${v.questions.toFixed(1) === '1.0' ? 'question' : 'questions'} per test</span></a></li>`; }).join('')}</ol><p class="fine">ACT publishes how often each category is tested, not each skill. The app splits each category among its skills, so treat these counts as estimates.</p>` : '<p>No weak skills showed up in the diagnostic. Timed official tests will find the next ones.</p>';
}
function milestones(m) {
  const learned = [...m.done].filter(x => x.startsWith('learn:')).length, kept = S.entries('cards').filter(([, c]) => c.box >= 3).length, rev = S.entries('errors').length, offs = m.off.filter(o => o.full).length, need = needsWork().length;
  const l = [['Learn how the ACT works', +m.done.has('intro'), 1], ['Finish the diagnostic', ['M', 'E', 'R'].filter(s => m.dg[s] && m.dg[s].done).length, 3], ['Review every diagnostic miss', Math.min(rev, need), need || 1], ['Study 10 skills', Math.min(learned, 10), 10], ['Master 5 skills', Math.min(5, Object.values(C.mastery()).filter(x => x.state === 'mastered').length), 5], ['Learn 10 Desmos techniques', Math.min(10, [...m.done].filter(x => x.startsWith('dz:')).length), 10], ['Remember 25 cards for a week or longer', Math.min(kept, 25), 25], ['Take 3 full official tests', Math.min(offs, 3), 3]];
  return `<ul class="miles">${l.map(([t, a, b]) => `<li class="${a >= b ? 'done' : ''}"><span class="b ${a >= b ? 'solid' : a ? 'half' : 'none'}" aria-hidden="true"></span><span>${t}</span><span class="fine">${a >= b ? 'Done' : `${a} of ${b}`}</span></li>`).join('')}</ul>`;
}
function weekly(m) {
  const w0 = D.monday(m.today), w1 = D.add(w0, -7), sum = (a, b) => { const l = logs().filter(x => x.d >= a && x.d < b); return { min: l.reduce((s, x) => s + x.min, 0), days: new Set(l.map(x => x.d)).size, learn: l.filter(x => ['learn', 'again', 'final', 'quiz', 'dz', 'pass', 'guide'].includes(x.k)).length, cards: l.filter(x => x.k === 'cards').reduce((s, x) => s + (x.n || 0), 0) }; };
  const a = sum(w0, D.add(w0, 7)), b = sum(w1, w0), had = b.min > 0;
  return `<table class="data"><thead><tr><th></th><th>This week</th>${had ? '<th>Last week</th>' : ''}</tr></thead><tbody>${[['Study time', mins(a.min), mins(b.min)], ['Days studied', a.days, b.days], ['Skill sessions', a.learn, b.learn], ['Cards recalled', a.cards, b.cards]].map(r => `<tr><th>${r[0]}</th><td>${r[1]}</td>${had ? `<td>${r[2]}</td>` : ''}</tr>`).join('')}</tbody></table>`;
}

/* ---------- Plan ---------- */
function vPlan() {
  const m = model(), P = m.plan; if (P.over) return vToday();
  const weeks = {}; for (const d of P.days) (weeks[D.monday(d.date)] = weeks[D.monday(d.date)] || []).push(d);
  const nx = !P.booked && ACT.FACTS.testDates.find(t => t.date >= P.end);
  return head('Your study plan', P.booked ? `${plural(P.left, 'day')} until your test on ${D.fmt(P.end, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}.` : `No test is booked, so this plan aims for ${D.fmt(P.end, { month: 'long', day: 'numeric', year: 'numeric' })}, when the full workload would be finished.`) +
  `<section class="note ${P.verdict}">${['M', 'E', 'R'].every(s => (m.dg[s] || {}).done) ? '' : '<p>You have not finished the diagnostic, so this plan assumes that every skill needs work. It will adjust when you finish.</p>'}${verdictText(m).map(t => `<p>${t}</p>`).join('')}${!P.booked ? `<p>${nx ? `The first national test after that is ${D.fmt(nx.date, { month: 'long', day: 'numeric', year: 'numeric' })}. Register by ${D.fmt(nx.register, { month: 'long', day: 'numeric' })}.` : 'That is after the last national date ACT has listed in this app. Check act.org for the next school year.'}</p>` : ''}
    <details><summary>How the workload is estimated</summary><p>${plural(P.weak, 'skill')} still need work. The app allows ${PL.LEN.learn} minutes to learn each, ${PL.LEN.again} minutes to return to it, and ${PL.PRACTICE} minutes of practice, then adds ${PL.LEN.dz} minutes for each Desmos lesson, official timed sections and three full tests with reviews. These allowances are this app's planning assumptions. ACT does not publish how many hours a given score takes.</p></details><p><a href="#setup">Change your date, hours, or days</a></p></section>
  <section><h2>Five stages</h2><ol class="stages">${P.stages.map(s => `<li><div><b>${s.name}</b><p>${s.what}</p></div><div class="stage-r"><span>${s.when ? (s.when[0] === s.when[1] ? D.fmt(s.when[0], { month: 'short', day: 'numeric' }) : `${D.fmt(s.when[0], { month: 'short', day: 'numeric' })} to ${D.fmt(s.when[1], { month: 'short', day: 'numeric' })}`) : (s.n && s.n[0] >= s.n[1] ? 'Finished' : 'Does not fit yet')}</span>${s.n ? `<span class="fine">${s.n[0]} of ${s.n[1]} ${s.unit}</span>` : ''}</div></li>`).join('')}</ol>${P.skippedTests.length ? `<p>${plural(P.skippedTests.length, 'full official test')} will not fit before the test date.</p>` : ''}</section>
  <section><h2>Week by week</h2><p>If you miss a day, the unfinished work moves forward by itself.</p>${Object.entries(weeks).map(([w, ds], i) => `<details class="week" ${i === 0 ? 'open' : ''}><summary><b>Week of ${D.fmt(w, { month: 'long', day: 'numeric' })}</b><span class="fine">${[...new Set(ds.map(d => d.stage))].join(', ')}, ${mins(Math.round(ds.reduce((a, d) => a + d.tasks.reduce((x, t) => x + t.min, 0), 0)))}</span></summary>${ds.map(d => `<div class="day"><h3>${d.date === m.today ? 'Today' : D.fmt(d.date)}</h3><ul>${d.tasks.map(t => `<li class="${m.done.has(t.id) ? 'done' : ''}"><a href="#${t.go}">${t.tag ? t.tag + ': ' : ''}${esc(t.title)}</a> <span class="fine">${m.done.has(t.id) ? 'done' : mins(t.min)}</span></li>`).join('')}</ul></div>`).join('')}</details>`).join('')}</section>`;
}

/* ---------- Skills ---------- */
function vSkills() {
  const m = model(), secs = ['M', 'E', 'R'].concat(wantsSci(m.p) ? ['S'] : []);
  return head('Skills', 'Every skill the test covers, grouped the way ACT groups them. Open one to learn it.') + `<section class="picture wide">${skillMap(m)}</section>` +
  secs.map(s => `<section><h2>${NAME[s]}</h2>${SC.cats(s).map(([id, c]) => `<h3>${c.name} <span class="fine">${c.range} of the section</span></h3><ul class="skills">${ACT.SKILLS.filter(k => k.cat === id).map(k => { const n = +m.done.has('learn:' + k.id) + [...m.done].filter(x => x.startsWith('again:' + k.id)).length; return `<li><a href="#skill-${k.id}">${bub(m.results[k.id])}<span>${esc(k.name)}</span><span class="fine">${STATUS[m.results[k.id] || 'untested'][0]}${n ? `, studied ${n === 1 ? 'once' : n + ' times'}` : ''}</span></a></li>`; }).join('')}</ul>`).join('')}</section>`).join('');
}
const taskFor = (m, id) => { const t = m.list.find(t => t.skill === id && !t.done); return t ? t.id : !m.done.has('learn:' + id) ? 'learn:' + id : 'again:' + id + ':' + m.today; };
function vSkill(id) {
  const k = ACT.skill(id); if (!k) return vSkills();
  const m = model(), r = m.results[id], pre = k.pre.map(ACT.skill), qs = misses().filter(x => x.q.skill === id), cards = ACT.CARDS.filter(c => c.skill === id), t = taskFor(m, id), n = m.done.has(t);
  const course = C.skillPanel(id, m);
  studyFrom = Date.now();
  return `<p class="crumb"><a href="#skills">Skills</a> / ${NAME[k.sec]}</p>` + head(esc(k.name), `${bub(r)} ${STATUS[r || 'untested'][0]}`) +
  `<div class="cols lesson"><section><h2>What it is</h2><p>${rich(k.what)}</p><h2>Remember this</h2><p class="rule">${rich(k.rule)}</p><h2>On the test</h2><p>${rich(k.why)}</p>
    ${pre.length ? `<h2>Know these first</h2><ul class="skills">${pre.map(p => `<li><a href="#skill-${p.id}">${bub(m.results[p.id])}<span>${esc(p.name)}</span><span class="fine">${STATUS[m.results[p.id] || 'untested'][0]}</span></a></li>`).join('')}</ul>` : ''}
    ${cards.length ? `<h2>Quick recall</h2>${cards.map(c => `<details class="qa"><summary>${rich(c.f)}</summary><p>${rich(c.b)}</p></details>`).join('')}` : ''}
    ${qs.length ? `<h2>From your diagnostic</h2><p><a href="#review-${qs[0].q.id}">See the question, your answer, and the explanation</a></p>` : ''}</section>
  <section>${course || ''}<div id="tutor-box"></div>${course ? '' : `<div class="panel"><p>${n ? 'You finished a session on this skill today.' : 'When you can explain the rule in your own words and get two tutor questions right, mark this session done.'}</p>${n ? '' : `<button class="btn" data-act="study-done" data-id="${t}">Mark session done</button>`}<p class="fine">A session shows that you studied. It does not mark the skill as solid.</p></div>`}</section></div>`;
}
function mountSkill(id) {
  const k = ACT.skill(id), box = $('#tutor-box'); if (!k || !box) return;
  const r = model().results[id];
  ACT.tutor.mount(box, { placeholder: 'Ask about this skill',
    context: () => `Skill: ${k.name} (ACT ${NAME[k.sec]}).\nWhat it is: ${U.plain(k.what)}\nKey rule: ${U.plain(k.rule)}\nDiagnostic result for this skill: ${STATUS[r || 'untested'][0]}.`,
    prompts: [{ label: 'Teach me from zero', text: `Teach me "${k.name}" from the very beginning. Start with one small idea and one worked example, then ask me one easy question and wait for my answer.` }, { label: 'Show a worked example', text: `Show me one worked example of "${k.name}" at ACT level, one step at a time.` }, { label: 'Give me a practice question', text: `Give me one ACT-style practice question on "${k.name}". Wait for my answer before you explain.` }, { label: 'Explain it more simply', text: `Explain "${k.name}" more simply, with an everyday example.` }] });
}

/* ---------- Intro ---------- */
function factsTable() { return `<div class="scroll"><table class="data"><thead><tr><th>Section</th><th>Questions</th><th>Scored</th><th>Minutes</th></tr></thead><tbody>${['E', 'M', 'R', 'S'].map(s => `<tr><th>${NAME[s]}${SECS[s].optional ? ' (optional)' : ''}</th><td>${SECS[s].questions}</td><td>${SECS[s].scored}</td><td>${SECS[s].minutes}</td></tr>`).join('')}</tbody></table></div>`; }
function vIntro() {
  const i = Math.min(S.get('intro', 'at') || 0, ACT.INTRO.length - 1), s = ACT.INTRO[i], a = S.get('intro', 'a' + i), ok = a != null, last = i === ACT.INTRO.length - 1;
  return `<div class="reader"><p class="crumb">What is the ACT? Part ${i + 1} of ${ACT.INTRO.length}</p><div class="prog" role="progressbar" aria-label="Introduction progress" aria-valuemin="0" aria-valuemax="${ACT.INTRO.length}" aria-valuenow="${i + 1}"><i style="width:${(i + 1) / ACT.INTRO.length * 100}%"></i></div>
  <h1 tabindex="-1">${s.t}</h1>${s.b.replace('{FACTS}', factsTable())}
  <div class="check"><h2>Quick check</h2><p>${s.q}</p><div class="choices">${s.c.map((c, j) => `<button type="button" data-act="intro-a" data-v="${j}" class="choice ${ok ? j === s.a ? 'good' : j === a ? 'bad' : '' : ''}" ${ok ? 'disabled' : ''}><span class="b">${L[j]}</span><span>${c}</span></button>`).join('')}</div><p role="status">${ok ? `<b>${a === s.a ? 'Right.' : 'Not quite.'}</b> ${s.w}` : ''}</p></div>
  <p class="row nav"><button class="btn alt" data-act="intro-go" data-v="-1" ${i ? '' : 'disabled'}>Back</button><button class="btn" data-act="intro-go" data-v="1" ${ok ? '' : 'disabled'}>${last ? 'Finish' : 'Next'}</button></p></div>`;
}

/* ---------- Diagnostic ---------- */
function vDiag() {
  const m = model(), secs = ['M', 'E', 'R'].concat(wantsSci(m.p) ? ['S'] : []);
  return head('Diagnostic', 'Find out what you already know, one section at a time. It is untimed, and every answer saves as you go.') +
  `<section class="panel"><ul><li>Work on your own, without notes. Scratch paper is fine.</li><li>For Math you may use a calculator, including the <a href="https://www.desmos.com/testing" target="_blank" rel="noopener">official Desmos ACT practice calculator</a>.</li><li>If you have never been taught something, press <b>I have not learned this</b>.</li><li>If you are unsure, answer and tick <b>I am guessing</b>, so a lucky guess does not hide a gap.</li></ul></section>
  <ul class="diag">${secs.map(s => { const r = m.dg[s], n = ACT.DIAG[s].questions.length, a = r ? Object.values(r.ans).filter(x => x.c != null || x.n).length : 0; return `<li><div><h2>${NAME[s]}${s === 'S' ? ' <span class="fine">optional</span>' : ''}</h2><p class="fine">${r && r.done ? 'Finished' : r ? `${a} of ${n} answered` : `${n} questions, about ${PL.LEN.diag[s]} minutes`}</p></div><a class="btn ${r && r.done ? 'alt' : ''}" href="#${r && r.done ? 'result' : 'run'}-${s}">${r && r.done ? 'See results' : r ? 'Continue' : 'Start'}</a></li>`; }).join('')}</ul>`;
}
function rec(sec) { return S.get('diag', sec) || { ans: {}, at: 0, done: null, started: D.today() }; }
function saveRun() { if (!runState || !runState.live) return; const { sec, r } = runState; const q = ACT.DIAG[sec].questions[r.at]; if (q) { const a = r.ans[q.id] = r.ans[q.id] || {}; a.ms = (a.ms || 0) + Math.min(6e5, Date.now() - runState.t0); } runState.t0 = Date.now(); S.set('diag', sec, r); }
function vRun(sec) {
  if (!ACT.DIAG[sec]) return vDiag();
  const saved = S.get('diag', sec); if (saved && saved.done) return vResult(sec);
  if (!runState || runState.sec !== sec) runState = { sec, r: JSON.parse(JSON.stringify(rec(sec))), t0: Date.now(), live: true };
  runState.live = true;
  const { r } = runState, qs = ACT.DIAG[sec].questions, ansd = q => { const a = r.ans[q.id]; return a && (a.c != null || a.n); };
  if (r.at >= qs.length) {
    const open = qs.map((q, i) => [q, i]).filter(([q]) => !ansd(q));
    return `<div class="reader">${head(`Finish ${NAME[sec]}?`)}<p>${open.length ? `${plural(open.length, 'question')} still ${open.length === 1 ? 'has' : 'have'} no answer. On the real test you should never leave a blank. Here, answer each one or press "I have not learned this".` : 'Every question has a response. After you finish, you will see your results and can read every explanation.'}</p>${open.length ? `<p class="row">${open.map(([, i]) => `<button class="btn alt small" data-act="run-at" data-v="${i}">Question ${i + 1}</button>`).join('')}</p>` : ''}<p class="row nav"><button class="btn alt" data-act="run-at" data-v="${qs.length - 1}">Back</button><button class="btn" data-act="run-end" ${open.length ? 'disabled' : ''}>Finish and see results</button></p></div>`;
  }
  const q = qs[r.at], a = r.ans[q.id] || {}, st = q.st && ACT.DIAG[sec].stimuli[q.st];
  return `<div class="run ${st ? 'split' : ''}"><div class="runbar"><a href="#diagnostic" class="link">Save and pause</a><b>${NAME[sec]} diagnostic</b><span class="fine">${r.at + 1} of ${qs.length}</span></div>
    <div class="dots" role="group" aria-label="Questions">${qs.map((x, i) => `<button type="button" data-act="run-at" data-v="${i}" class="dot ${ansd(x) ? 'on' : ''} ${i === r.at ? 'cur' : ''}" aria-label="Question ${i + 1}${ansd(x) ? ', answered' : ''}" ${i === r.at ? 'aria-current="true"' : ''}></button>`).join('')}</div>
    ${st ? `<article class="passage" tabindex="0" aria-label="Passage">${U.passage(st, q.n)}</article>` : ''}
    <section class="q"><h1 tabindex="-1" class="qh">Question ${r.at + 1}</h1>${q.x ? '<p class="fine"><b>Harder than the real ACT.</b> It does not count toward your estimate.</p>' : ''}${q.fig ? `<div class="fig scroll">${q.fig}</div>` : ''}<p class="qt">${rich(q.q)}</p>
      <div class="choices">${q.c.map((c, j) => `<button type="button" class="choice ${a.c === j ? 'sel' : ''}" data-act="pick" data-v="${j}" aria-pressed="${a.c === j}"><span class="b ${a.c === j ? 'solid' : ''}">${letter(r.at + 1, j)}</span><span>${rich(c)}</span></button>`).join('')}</div>
      <div class="row extra"><label class="tick"><input type="checkbox" id="guess" data-act="guess" ${a.g ? 'checked' : ''} ${a.n ? 'disabled' : ''}> I am guessing</label><button type="button" class="btn alt ${a.n ? 'sel' : ''}" data-act="nolearn" aria-pressed="${!!a.n}">I have not learned this</button></div>
      <p class="row nav"><button class="btn alt" data-act="run-at" data-v="${r.at - 1}" ${r.at ? '' : 'disabled'}>Back</button><button class="btn" data-act="run-at" data-v="${r.at + 1}">${r.at === qs.length - 1 ? 'Review and finish' : 'Next'}</button></p>
      <p class="fine keys">Keys: ${r.at % 2 ? 'F, G, H, or J' : 'A to D'} to answer, N for not learned, U for unsure, Enter for next.</p></section></div>`;
}
function vResult(sec) {
  const m = model(), r = m.dg[sec]; if (!r || !r.done) return vDiag();
  const l = misses().filter(x => x.sec === sec), by = k => l.filter(x => x.r === k), secs = ['M', 'E', 'R'].concat(wantsSci(m.p) ? ['S'] : []), nxt = secs.find(s => !(m.dg[s] && m.dg[s].done));
  const time = Object.values(r.ans).reduce((a, x) => a + (x.ms || 0), 0) / l.length / 1000, target = l.reduce((a, x) => a + x.q.t, 0) / l.length;
  return head(`${NAME[sec]} results`, `${by('right').length} solid, ${by('guess').length} guessed right, ${by('wrong').length} missed, ${by('new').length} not learned yet.`) +
  `<div class="cols"><section>${bar(`Estimated ${NAME[sec]} score`, m.est.s[sec])}<p class="fine">Based on ${l.length} questions, so the range is wide. It is unofficial, and it will narrow when you enter official practice scores.</p>
    <p>You averaged ${Math.round(time)} seconds a question. The real test allows about ${Math.round(SECS[sec].minutes * 60 / SECS[sec].questions)}. ${time > target * 1.4 ? 'Accuracy comes first, so do not rush yet.' : ''}</p>
    <p class="row">${nxt ? `<a class="btn" href="#run-${nxt}">Continue to ${NAME[nxt]}</a>` : `<a class="btn" href="#today">See your plan for today</a>`}${l.some(x => x.r !== 'right') ? `<a class="btn alt" href="#review">Review your misses</a>` : ''}</p></section>
  <section><h2>Skill by skill</h2><ul class="skills">${l.map(x => `<li><a href="#review-${x.q.id}">${bub(x.r)}<span>${esc(ACT.skill(x.q.skill).name)}</span><span class="fine">${STATUS[x.r][0]}</span></a></li>`).join('')}</ul></section></div>`;
}

/* ---------- Review ---------- */
const CAUSES = [['gap', 'I did not know this yet'], ['careless', 'Careless slip'], ['misread', 'I misread it'], ['timing', 'I rushed or ran short of time'], ['trap', 'I fell for a trap answer']];
function vReview(id) {
  const all = misses(); if (!all.length) return head('Review', 'Finish a diagnostic section first. Then every question and explanation will be here.') + '<p><a class="btn" href="#diagnostic">Go to the diagnostic</a></p>';
  const work = needsWork(), list = id && !work.some(x => x.q.id === id) ? all : work;
  if (!work.length && !id) return head('Nothing to review', 'You got every diagnostic question right without guessing.') + '<p><a class="btn" href="#today">Back to today</a></p>';
  const i = Math.max(0, id ? list.findIndex(x => x.q.id === id) : list.findIndex(x => !reviewed(x.q.id))), x = list[i], q = x.q, no = qnum(x.sec, q.id), st = q.st && ACT.DIAG[x.sec].stimuli[q.st], k = ACT.skill(q.skill), er = S.get('errors', q.id), left = work.filter(w => !reviewed(w.q.id)).length;
  const hold = x.r !== 'right' && !er && !(tries[q.id] || {}).show, tr = tries[q.id] || {};
  const fast = { hand: 'By hand is faster here.', desmos: 'Desmos is faster here.', mental: 'Mental math is fastest here.' }[q.fast];
  return `<div class="run ${st ? 'split' : ''}"><div class="runbar"><a href="#today" class="link">Close</a><b>Diagnostic review</b><span class="fine">${work.length ? `${work.length - left} of ${work.length} reviewed` : ''}</span></div>
    <div class="dots" role="group" aria-label="Questions to review">${list.map((w, j) => `<a href="#review-${w.q.id}" class="dot ${reviewed(w.q.id) ? 'on' : ''} ${j === i ? 'cur' : ''}" aria-label="Question ${j + 1}${reviewed(w.q.id) ? ', reviewed' : ''}"></a>`).join('')}</div>
    ${st ? `<article class="passage" tabindex="0" aria-label="Passage">${U.passage(st, q.n)}</article>` : ''}
    <section class="q"><p class="crumb"><a href="#skill-${k.id}">${esc(k.name)}</a>, ${NAME[x.sec]}, ${['easy', 'medium', 'hard'][q.d - 1]}${q.x ? ', harder than the real ACT' : ''}</p><h1 tabindex="-1" class="qh">${bub(x.r)} ${{ right: 'You got this one', guess: 'Right, but you were guessing', wrong: 'You missed this one', blank: 'You left this blank', new: 'You have not learned this yet' }[x.r]}</h1>
      ${q.fig ? `<div class="fig scroll">${q.fig}</div>` : ''}<p class="qt">${rich(q.q)}</p>
      ${hold ? `<p><b>Try it again before you see the answer.</b></p><div class="choices">${q.c.map((c, j) => `<button type="button" class="choice" data-act="retry" data-id="${q.id}" data-v="${j}"><span class="b">${letter(no, j)}</span><span>${rich(c)}</span></button>`).join('')}</div>${tr.hint ? `<p class="rule hint" role="status"><b>Hint:</b> ${rich(q.hint)}</p>` : ''}<p class="row nav">${tr.hint ? '<span></span>' : `<button class="btn alt" data-act="hint" data-id="${q.id}">Give me a hint</button>`}<button class="btn alt" data-act="reveal" data-id="${q.id}">Show the answer</button></p></section></div>` : `${tr.c != null ? `<p role="status"><b>${tr.c === q.a ? 'Right this time.' : `Not yet. You chose ${letter(no, tr.c)}.`}</b> ${tr.c === q.a ? 'Check that your reasoning matches the explanation.' : 'Read why below.'}</p>` : ''}
      <div class="why">${q.c.map((c, j) => `<div class="${j === q.a ? 'good' : x.a.c === j ? 'bad' : ''}"><span class="b ${j === q.a ? 'solid' : ''}">${letter(no, j)}</span><div><div>${rich(c)} ${j === q.a ? '<b>Correct answer</b>' : x.a.c === j ? '<b>Your answer</b>' : ''}</div>${j === q.a ? '' : `<p>${rich(q.no[j])}</p>`}</div></div>`).join('')}</div>
      <h2>${x.sec === 'M' ? 'Solve it by hand' : 'Why the answer is right'}</h2><p>${rich(q.hand)}</p>
      ${x.sec === 'M' ? `<h2>With Desmos</h2><p>${q.dz ? rich(q.dz) : 'Desmos does not save time on this one.'}</p><p><b>${fast}</b></p>` : ''}
      <p class="fine">Common trap: ${esc(q.trap.toLowerCase())}. You spent ${Math.round((x.a.ms || 0) / 1000)} seconds; the target is ${q.t}.</p>
      ${x.r !== 'right' ? `<form id="errform" class="errform" data-id="${q.id}"><fieldset><legend>What happened?</legend><div class="opts">${CAUSES.map(([v, t]) => `<label class="opt"><input type="radio" name="cause" id="cause-${v}" value="${v}" ${(er ? er.cause : x.r === 'new' ? 'gap' : '') === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}</div></fieldset>
        <label for="errnote">In one sentence, what will you do differently next time?</label><textarea id="errnote" rows="2" maxlength="300">${esc(er ? er.note : '')}</textarea><p class="err" role="alert"></p><p class="row"><button class="btn" type="submit">${er ? 'Update and continue' : 'Save and continue'}</button></p></form>` : `<p class="row"><a class="btn alt" href="#review">Go to questions that need work</a></p>`}
      <div id="tutor-box"></div></section></div>`}`;
}
function mountReview() {
  const box = $('#tutor-box'), f = location.hash.match(/^#review-(\w+)/); if (!box) return;
  const id = f ? f[1] : ($('#errform') || { dataset: {} }).dataset.id, x = misses().find(m => m.q.id === id); if (!x) return;
  const q = x.q, no = qnum(x.sec, q.id), st = q.st && ACT.DIAG[x.sec].stimuli[q.st];
  const ctx = () => `Section: ACT ${NAME[x.sec]}. Skill: ${ACT.skill(q.skill).name}.\n${st ? `Passage or data:\n${U.plain(st.paras.join('\n').replace(/\{(\d+)\|([^}]*)\}/g, '[$1: $2]').replace(/\{(\d+)\}/g, '[location $1]') + (st.fig || ''))}\n\n` : ''}${q.fig ? U.plain(q.fig) + '\n' : ''}${q.n ? `This question is about marked portion ${q.n}.\n` : ''}Question: ${U.plain(q.q)}\n${q.c.map((c, i) => `${letter(no, i)}. ${U.plain(c)}`).join('\n')}\nCorrect answer: ${letter(no, q.a)}\nMy answer: ${x.a.n ? 'I said I had not learned this' : x.a.c != null ? letter(no, x.a.c) + (x.a.g ? ' (a guess)' : '') : 'blank'}\nExplanation I was shown: ${U.plain(q.hand)}`;
  ACT.tutor.mount(box, { context: ctx, prompts: [{ label: 'Explain it more simply', text: 'Explain this question more simply. Assume I am missing some of the basics.' }, { label: 'Show another way', text: 'Show me a different way to solve or think through this question.' }, { label: 'Give me a similar question', text: 'Give me one new question that tests the same skill at the same difficulty, with four choices. Do not tell me the answer until I reply.' }] });
}

/* ---------- Cards: spaced repetition ---------- */
const GAPS = [0, 1, 3, 7, 14, 30, 60];
function cardQueue(m) {
  const t = m.today, st = Object.fromEntries(S.entries('cards')), okSec = c => (wantsSci(m.p) || ACT.skill(c.skill).sec !== 'S') && (!c.dz || m.done.has('dz:' + c.dz));
  const due = ACT.CARDS.filter(c => st[c.id] && st[c.id].due <= t && okSec(c)).sort((a, b) => st[a.id].due < st[b.id].due ? -1 : 1);
  const newToday = Object.values(st).filter(c => c.first === t).length, rank = Object.fromEntries(m.values.map((v, i) => [v.id, i])), lvl = c => ACT.skill(c.skill).level;
  const fresh = ACT.CARDS.filter(c => !st[c.id] && okSec(c)).sort((a, b) => !!b.dz - !!a.dz || lvl(a) - lvl(b) || (rank[a.skill] ?? 99) - (rank[b.skill] ?? 99));
  return { due, fresh, allow: Math.max(0, 6 - newToday), st };
}
function startCards(m, more) { const q = cardQueue(m), ids = [...q.due, ...q.fresh.slice(0, more ? 6 : q.allow)].slice(0, 30).map(c => c.id); cardRun = { q: ids, flip: false, n: 0, right: 0, t0: Date.now(), date: m.today }; }
function vCards() {
  const m = model(); if (!cardRun || cardRun.date !== m.today) startCards(m);
  const c = cardRun, card = ACT.CARDS.find(x => x.id === c.q[0]), st = cardQueue(m);
  if (!card) {
    const seen = Object.keys(st.st).length, next = Object.values(st.st).map(x => x.due).filter(d => d > m.today).sort()[0];
    return `<div class="reader">${head(c.n ? 'Cards done' : 'No cards due')}<p>${c.n ? `You recalled ${c.right} of ${c.n} on the first try.` : 'You are up to date.'} ${next ? `The next cards are due ${next === D.add(m.today, 1) ? 'tomorrow' : D.fmt(next)}.` : ''}</p><p>You have met ${seen} of ${ACT.CARDS.length} cards. Desmos cards unlock as you finish Desmos lessons.</p><p class="row"><a class="btn" href="#today">Back to today</a>${st.fresh.length ? '<button class="btn alt" data-act="cards-more">Learn 6 more</button>' : ''}</p></div>`;
  }
  const k = ACT.skill(card.skill);
  return `<div class="reader cardview">${head('Review cards', 'Say the answer before you turn the card. Cards you know come back later; cards you miss come back today.')}<p class="fine">${plural(c.q.length, 'card')} left</p>
    <div class="flash"><p class="crumb">${NAME[k.sec]}: ${esc(k.name)}</p><p class="face">${rich(card.f)}</p>${c.flip ? `<hr><p class="face back">${rich(card.b)}</p>` : ''}</div>
    <p class="row nav">${c.flip ? '<button class="btn alt" data-act="card" data-v="0">I missed it</button><button class="btn" data-act="card" data-v="1">I knew it</button>' : '<button class="btn big" data-act="flip">Show the answer</button>'}</p><p class="fine keys">Keys: Space to turn, 1 for missed, 2 for knew it.</p></div>`;
}
function answerCard(ok) {
  const c = cardRun, id = c.q.shift(), old = S.get('cards', id), today = D.today(), again = old && old.missed === today;
  c.flip = false;
  if (!again) { c.n++; if (ok) c.right++; }
  const box = ok ? (again ? 1 : Math.min(GAPS.length - 1, (old ? old.box : 0) + 1)) : 0;
  S.set('cards', id, { box, due: ok ? D.add(today, GAPS[box]) : today, first: old ? old.first : today, ...(ok ? (again ? { missed: today } : {}) : { missed: today }) });
  if (!ok) c.q.push(id);
  if (!c.q.length) {
    const min = Math.max(1, (Date.now() - c.t0) / 6e4), t = 'cards:' + today;
    if (!S.get('done', t)) S.set('done', t, { d: today, min: Math.round(min) });
    S.set('log-' + today.slice(0, 7), Date.now().toString(36) + 'c', { d: today, min: Math.round(Math.min(min, 60)), k: 'cards', id: t, n: c.n });
  }
}

/* ---------- Scores ---------- */
/* Mistakes allowed: starts at the practice test 1 example of 37 English, 36 Math, 24 Reading */
let miss = { E: 3, M: 5, R: 3 };
function missResult() {
  const row = (t, name) => { const x = SC.fromMisses(t, miss); return `<tr><th>${name}</th><td>${x.E}</td><td>${x.M}</td><td>${x.R}</td><td>${x.sum}</td><td><b>${x.c}</b></td></tr>`; };
  const a = SC.fromMisses(1, miss).c, b = SC.fromMisses(2, miss).c, g = profile().goal;
  return `<div class="scroll"><table class="data"><thead><tr><th>Scoring table</th><th>English</th><th>Math</th><th>Reading</th><th>Sum</th><th>Composite</th></tr></thead><tbody>${row(1, 'Practice Test 1')}${row(2, 'Practice Tests 2 to 4')}</tbody></table></div><p>${Math.min(a, b) >= g ? `These misses reach your goal of ${g} on both published tables.` : Math.max(a, b) >= g ? `These misses reach ${g} on one table but not the other. Aim for one or two fewer, so that a harder scoring table does not cost you the goal.` : `These misses do not reach ${g} on either table.`}</p>`;
}
function vMisses() {
  return `<section><h2>Mistakes you can afford</h2><p>Choose how many <b>scored</b> questions you might miss in each section and see what ACT's own tables give.</p><div class="grid4">${['E', 'M', 'R'].map(s => `<label>${NAME[s]} misses, of ${SECS[s].scored}<select id="miss-${s}" data-miss="${s}">${[...Array(16).keys()].map(n => `<option ${n === miss[s] ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`).join('')}</div><div id="miss-out" aria-live="polite">${missResult()}</div><p class="fine">You will not know which questions are unscored, so your total misses on a real test can be a little higher than these numbers.</p></section>`;
}
/* How each official result compared with the estimate the app showed just before it */
function predictionCheck(m, secs) {
  const rows = m.off.filter(o => o.pred).flatMap(o => secs.filter(s => SC.missedBy(o, s) != null).map(s => ({ o, s, d: Math.round(SC.missedBy(o, s)) , far: Math.abs(SC.missedBy(o, s)) > SC.OFF_BY })));
  if (!rows.length) return '';
  const latest = s => { const l = m.off.find(o => o.scores[s] != null); return l && l.pred && l.pred[s] != null && Math.abs(SC.missedBy(l, s)) > SC.OFF_BY; }, bad = secs.filter(latest);
  return `<section><h2>Did the app predict it?</h2>${bad.length ? `<p><b>The estimate was wrong by more than 2 points in ${bad.map(s => NAME[s]).join(', ').replace(/, ([^,]*)$/, bad.length > 2 ? ', and $1' : ' and $1')}.</b> The app has adjusted: older evidence for ${bad.length > 1 ? 'those sections' : 'that section'} now counts one quarter as much, and your official result leads.</p>` : '<p>The latest estimates were within 2 points of your official results, so nothing was adjusted.</p>'}
    <div class="scroll"><table class="data"><thead><tr><th>Date</th><th>Section</th><th>Predicted</th><th>Official</th><th>Difference</th></tr></thead><tbody>${rows.map(({ o, s, d, far }) => `<tr><th>${D.fmt(o.date, { month: 'short', day: 'numeric' })}</th><td>${NAME[s]}</td><td>about ${Math.round(o.pred[s])}</td><td>${o.scores[s]}</td><td>${far ? '<b>' : ''}${d > 0 ? '+' : ''}${d}${far ? '</b>' : ''}</td></tr>`).join('')}</tbody></table></div></section>`;
}
function vScores() {
  const m = model(), sci = wantsSci(m.p), secs = ['E', 'M', 'R'].concat(sci ? ['S'] : []), full = m.off.filter(o => o.full && o.test !== 'real' && SC.officialComposite(o.scores) != null);
  const ready = new Set(full.filter(o => SC.officialComposite(o.scores) >= 33).map(o => o.test)).size, e = m.est;
  const gap = secs.filter(s => s !== 'S' && e.s[s]).map(s => { const x = e.s[s], f = SC.rawFor(s, 33), t = ACT.TABLES[2][s], have = t.reduce((b, v, i) => Math.abs(v - x.mid) < Math.abs(t[b] - x.mid) ? i : b, 0); return { s, more: Math.max(0, Math.max(...f) - have), need: f[0] === f[1] ? f[0] : `${Math.min(...f)} or ${Math.max(...f)}`, miss: f[0] === f[1] ? SECS[s].scored - f[0] : `${SECS[s].scored - Math.max(...f)} or ${SECS[s].scored - Math.min(...f)}` }; });
  const revs = [2, 3, 4].filter(n => m.done.has('test:' + n) && !m.done.has('testrev:' + n));
  return head('Scores', 'Unofficial estimates. They get better as you add official practice results.') +
  `<div class="cols"><section class="panel"><h2>Where you are now</h2>${bar('Composite', e.c, 'Needs English, Math, and Reading')}${secs.map(s => bar(NAME[s] + (s === 'S' ? ' (separate)' : ''), e.s[s])).join('')}<p class="fine">The mark on each bar is 33.</p></section>
  <section><h2>What stands between you and a 33</h2>${gap.length ? `<ul class="gaps">${gap.map(g => `<li><b>${NAME[g.s]}</b> ${g.more ? `needs about ${plural(g.more, 'more right answer')} per test.` : 'is around the 33 mark.'} <span class="fine">A 33 takes ${g.need} of ${SECS[g.s].scored} scored questions on ACT's published tables, so you can miss ${g.miss}.</span></li>`).join('')}</ul><p>The three scores must add up to at least 98, so a higher score in one section can make up for a lower one in another.</p>` : '<p>Finish the diagnostic and this will show how many more right answers you need in each section.</p>'}
    <h2>Are you 33-ready?</h2><p>${ready >= 2 ? '<b>Yes. You are 33-ready.</b> You have scored 33 or higher on two official, full-length, timed practice tests.' : `<b>Not yet: ${ready} of 2.</b> The app will say "33-ready" only after you score 33 or higher on two different official, full-length, timed practice tests.`}</p></section></div>
  ${vMisses()}${predictionCheck(m, secs)}
  ${revs.length ? `<section class="note">${revs.map(n => `<p><b>Review Practice Test ${n}.</b> Go through each miss with the answer key and write down why it happened. <button class="btn small" data-act="rev-done" data-v="${n}">Mark review done</button></p>`).join('')}</section>` : ''}
  <section><h2>Official practice tests</h2><p>These are free from ACT. Save them for the dates in your plan, because each one works only once.</p><ul class="tests">${ACT.OFFICIAL.map(t => `<li><div><b>${t.name}</b><p class="fine">${t.n === 1 ? 'Used one section at a time for timed practice. ' : ''}${t.where}</p></div><span class="row"><a class="btn alt small" href="${t.u}" target="_blank" rel="noopener">Open PDF</a><a class="btn alt small" href="#timer-${t.n}-all">Test timer</a></span></li>`).join('')}</ul></section>
  <section><h2>Enter a result</h2>${scoreForm(sci)}</section>
  <section><h2>Results so far</h2>${m.off.length ? `<div class="scroll"><table class="data"><thead><tr><th>Date</th><th>Test</th>${secs.map(s => `<th>${NAME[s]}</th>`).join('')}<th>Composite</th><th></th></tr></thead><tbody>${m.off.map(o => `<tr><th>${D.fmt(o.date, { month: 'short', day: 'numeric', year: 'numeric' })}</th><td>${o.test === 'real' ? 'Real ACT' : 'Practice ' + o.test}${o.full ? ', full' : ''}</td>${secs.map(s => `<td>${o.scores[s] ?? ''}</td>`).join('')}<td><b>${SC.officialComposite(o.scores) ?? ''}</b></td><td><button class="link" data-act="score-del" data-id="${o.id}">Remove</button></td></tr>`).join('')}</tbody></table></div>` : '<p>No official results yet.</p>'}</section>
  <section><h2>How the estimate works</h2><p>The diagnostic gives each reporting category a chance of a right answer. "I have not learned this" counts as the 1 in 4 chance you would get by guessing, and a right guess counts as half. The app weights categories by ACT's published mix, turns that into an expected number of scored questions right, and converts it with ACT's published tables for Practice Tests 1 to 4. Test 1 uses one table and Tests 2 to 4 share another. The low end of the range uses the harsher table and the high end uses the kinder one.</p><p>The range is meant to hold your score about 8 times in 10 if this simple model were exactly right. It has not been checked against real test-takers, so treat it as a rough guide. After five or more quiz or mixed answers on a Math skill, those answers count three times as much as its diagnostic question, up to a ceiling of 90%, because practice questions repeat the same types. Once you enter official results, they carry far more weight than the diagnostic. If a result differs from the estimate by more than 2 points, the app says so and cuts the weight of older evidence to one quarter. Questions tagged "harder than the real ACT" never count toward an estimate.</p>
    <details><summary>Sources</summary><ul>${ACT.SOURCES.map(s => `<li><a href="${s.u}" target="_blank" rel="noopener">${s.t}</a></li>`).join('')}</ul><p class="fine">Checked December 22, 2026.</p></details></section>`;
}
function scoreForm(sci) {
  const pre = (location.hash.match(/^#scores-(\d)/) || [])[1] || '2';
  return `<form id="scoreform" class="form"><div class="grid4"><label>Test<select id="sc-test">${ACT.OFFICIAL.map(t => `<option value="${t.n}" ${String(t.n) === pre ? 'selected' : ''}>${t.name}</option>`).join('')}<option value="real">Real ACT (scale scores)</option></select></label><label>Date<input type="date" id="sc-date" max="${D.today()}" value="${D.today()}"></label></div>
    <p class="fine" id="sc-help"></p><div class="grid4">${['E', 'M', 'R'].concat(sci ? ['S'] : []).map(s => `<label>${NAME[s]} <span class="fine" data-max="${s}"></span><input type="number" inputmode="numeric" id="sc-${s}" min="0" step="1"></label>`).join('')}</div>
    <label class="tick"><input type="checkbox" id="sc-full"> I took the whole test in one sitting with official timing</label><p class="err" role="alert"></p><button class="btn" type="submit">Save result</button></form>`;
}
function syncScoreForm() {
  const t = $('#sc-test'); if (!t) return; const real = t.value === 'real';
  $('#sc-help').textContent = real ? 'Enter the scale scores from your ACT score report, from 1 to 36.' : 'Enter how many scored questions you got right. The answer key marks some questions "Not Scored"; leave those out. Leave a section empty if you did not take it.';
  document.querySelectorAll('[data-max]').forEach(x => { x.textContent = real ? '1 to 36' : `of ${SECS[x.dataset.max].scored}`; });
}
function saveScore(f) {
  const test = $('#sc-test').value, date = $('#sc-date').value, err = $('.err', f), real = test === 'real', raw = {}, scores = {};
  if (!D.valid(date) || date > D.today()) return err.textContent = 'Choose the date you took it. It cannot be in the future.';
  for (const s of ['E', 'M', 'R', 'S']) { const i = $('#sc-' + s); if (!i || i.value === '') continue; const v = Number(i.value), max = real ? 36 : SECS[s].scored, min = real ? 1 : 0;
    if (!Number.isInteger(v) || v < min || v > max) { i.focus(); return err.textContent = `${NAME[s]} must be a whole number from ${min} to ${max}.`; }
    raw[s] = v; scores[s] = real ? v : ACT.TABLES[test][s][v]; }
  if (!Object.keys(scores).length) return err.textContent = 'Enter at least one section.';
  const full = $('#sc-full').checked && SC.officialComposite(scores) != null;
  if ($('#sc-full').checked && !full) return err.textContent = 'A full test needs English, Math, and Reading.';
  const was = model().est, pred = { ...Object.fromEntries(Object.entries(was.s).filter(([, e]) => e).map(([k, e]) => [k, +e.mid.toFixed(1)])), ...(was.c ? { C: +was.c.mid.toFixed(1) } : {}) };
  const far = Object.keys(scores).filter(s => pred[s] != null && Math.abs(scores[s] - pred[s]) > SC.OFF_BY);
  S.set('official', Date.now().toString(36), { pred, test: real ? 'real' : Number(test), date, raw, scores, full });
  if (!real) { if (test === '1') for (const s of Object.keys(scores)) finish('timed:1:' + s, SECS[s].minutes); if (full && test !== '1') finish('test:' + test, 125 + (scores.S != null ? 40 : 0)); }
  const c = SC.officialComposite(scores); go('scores'); toast(`${c != null ? `Saved. Composite: ${c}.` : `Saved. ${Object.entries(scores).map(([s, v]) => `${NAME[s]} ${v}`).join(', ')}.`} ${far.length ? 'The app\'s estimate was off by more than 2 points, so it has been adjusted.' : ''}`.trim());
}

/* ---------- Timer for official tests ---------- */
function steps(sec, sci) { return sec === 'all' ? [['E', 35], ['M', 50], ['break', 10], ['R', 40]].concat(sci ? [['S', 40]] : []) : [[sec, SECS[sec].minutes]]; }
function vTimer(n, sec) {
  const t = ACT.OFFICIAL.find(x => x.n === +n); if (!t || (sec !== 'all' && !SECS[sec])) return vScores();
  const p = profile(), r = S.get('timer', 'run'), on = r && r.n === +n && r.sec === sec, st = steps(sec, p.science === 'yes');
  if (!on) return `<div class="reader">${head(sec === 'all' ? `Full test: ${t.name}` : `Timed ${NAME[sec]}: ${t.name}`, 'The questions are in the official PDF. This timer keeps the real section times.')}
    <ol>${st.map(([s, m]) => `<li>${s === 'break' ? `Break, ${m} minutes` : `${NAME[s]}, ${SECS[s].questions} questions, ${m} minutes`}</li>`).join('')}</ol><p>Use a quiet room, scratch paper, and your calculator for Math only. Put your phone away. Answer every question, even if you have to guess.</p>
    <p class="row"><a class="btn alt" href="${t.u}" target="_blank" rel="noopener">Open the PDF</a><button class="btn" data-act="timer-start" data-n="${n}" data-sec="${sec}">Start the clock</button></p>${sec === 'all' && +n === 1 ? '<p class="fine">Your plan uses Practice Test 1 one section at a time. Taking it whole is fine too.</p>' : ''}</div>`;
  if (r.i >= st.length) return `<div class="reader">${head('Time. Well done.')}<p>Check your answers with the key at the back of the PDF. Count only questions that are not marked "Not Scored".</p><p class="row"><button class="btn" data-act="timer-stop" data-v="scores-${n}">Enter your score</button></p></div>`;
  const [s] = st[r.i];
  return `<div class="reader clock">${head(s === 'break' ? 'Break' : NAME[s], sec === 'all' ? `Part ${r.i + 1} of ${st.length}` : t.name)}<p class="time" id="clock" role="timer" ${r.hide ? 'hidden' : ''}></p><p id="clock-msg" role="status">${r.hide ? 'Time is hidden.' : ''}</p><p class="row"><button class="btn alt" data-act="timer-hide">${r.hide ? 'Show time' : 'Hide time'}</button><button class="btn alt" data-act="timer-next">${r.i === st.length - 1 ? 'I am finished' : s === 'break' ? 'End break' : 'Finish this section'}</button><button class="link" data-act="timer-stop" data-v="scores">Cancel this test</button></p></div>`;
}
function tick() {
  const r = S.get('timer', 'run'), el = $('#clock'); if (!r || !el) { clearInterval(timerTick); return; }
  const s = Math.max(0, Math.round((r.end - Date.now()) / 1000)); el.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  if (s <= 300 && s > 295) $('#clock-msg').textContent = 'Five minutes remaining.';
  if (s <= 0) timerNext();
}
function timerNext() { const r = S.get('timer', 'run'); if (!r) return; const st = steps(r.sec, profile().science === 'yes'), i = r.i + 1; S.set('timer', 'run', { ...r, i, end: Date.now() + (st[i] ? st[i][1] * 6e4 : 0) }); render(); }

/* ---------- Backup ---------- */
function vBackup() {
  const st = S.status(), p = profile();
  return head('Backup and data', 'Where your progress lives, and how to keep a copy.') + `<section class="panel"><h2>${saveText(st)[0]}</h2><p>${{ ok: 'Every change is saved to your private space on Claude and to this browser. You can open the app on another device with the same Claude account and carry on.', connecting: 'Connecting to your saved progress.', slow: 'Your saved progress on Claude cannot be reached yet. Changes are kept in this browser and will be copied when the connection returns.', retry: 'The last save to Claude did not go through. The app will try again. Your changes are safe in this browser.', none: 'Progress is saved only in this browser. Clearing browser data or changing devices would lose it, so export a backup often.', off: 'This view cannot save to Claude, so progress is saved only in this browser. Export a backup often.' }[st.cloud]}</p>${st.local ? '' : '<p><b>This browser is blocking storage.</b> If the cloud copy is also unavailable, progress will be lost when you close the page.</p>'}
    <p>Progress could be lost if you delete this app from your Claude account, or if you clear your browser while it is the only copy. A backup file protects you in both cases.</p></section>
  <div class="cols"><section><h2>Export</h2><p>Save everything to one file. Doing this about once a week is a good habit.</p><p class="row"><button class="btn" data-act="export">Download backup</button><button class="btn alt" data-act="export-copy">Copy as text</button></p><div id="export-box"></div></section>
  <section><h2>Import</h2><p>Importing adds to what is here. If both copies have the same item, the newer one is kept. Nothing is erased.</p><label class="filebtn">Backup file <input type="file" id="import-file" accept=".json,application/json"></label><label for="import-text">Or paste backup text</label><textarea id="import-text" rows="3"></textarea><p class="row"><button class="btn alt" data-act="import-text">Import text</button></p><p class="err" id="import-msg" role="status"></p></section></div>
  ${p ? `<section><h2>Keyboard shortcuts</h2>${shortcuts()}</section><section><h2>Study setup</h2><p><a href="#setup">Change your test date, hours, days, or Science choice</a></p></section>` : '<p><a href="#setup">Back to setup</a></p>'}`;
}
const shortcuts = () => `<table class="data"><tbody>${[['T, P, S, D, M, C, R', 'Today, Plan, Skills, Desmos, Mixed practice, Cards, Scores'], ['A to D, or F, G, H, J', 'Choose an answer (1 to 4 always work)'], ['N', 'I have not learned this'], ['U', 'Unsure: I am guessing'], ['Enter, or right arrow', 'Next question'], ['Left arrow', 'Previous question'], ['Space, then 1 or 2', 'Turn a card, then missed or knew it']].map(([k, t]) => `<tr><th>${k}</th><td>${t}</td></tr>`).join('')}</tbody></table>`;
const saveText = st => st.cloud === 'ok' ? ['Saved to your Claude account', 'ok'] : st.cloud === 'connecting' ? ['Connecting', ''] : !st.local ? ['Not being saved', 'bad'] : ['Saved in this browser only', 'warn'];
function syncSave() { const el = $('#save'), [t, c] = saveText(S.status()); el.textContent = t; el.className = 'save ' + c; }

/* ---------- Router ---------- */
const NAV = [['today', 'Today'], ['plan', 'Plan'], ['skills', 'Skills'], ['desmos', 'Desmos'], ['practice', 'Practice'], ['scores', 'Scores']];
function render(focus) {
  let h = decodeURIComponent(location.hash.slice(1)) || 'today'; if (!profile() && h !== 'backup') h = 'setup';
  clearInterval(timerTick); route = h;
  const [v, a, b] = [h.split('-')[0], h.slice(h.indexOf('-') + 1), h.split('-')[2]], arg = h.includes('-') ? a : null;
  if (v !== 'run' && runState) { runState.live = false; runState = null; }
  if (v !== 'cards') cardRun = null;
  C.leaving(v);
  const views = { setup: vSetup, today: vToday, plan: vPlan, skills: vSkills, skill: () => vSkill(arg), intro: vIntro, diagnostic: vDiag, run: () => vRun(arg), result: () => vResult(arg), review: () => vReview(arg), cards: vCards, scores: vScores, timer: () => vTimer(h.split('-')[1], b), backup: vBackup, ...C.views };
  main.innerHTML = (views[v] || vToday)(arg); main.className = 'v-' + v;
  const tab = { skill: 'skills', result: 'today', run: 'today', diagnostic: 'today', review: 'today', intro: 'today', timer: 'scores', learn: 'skills', quiz: 'skills', dz: 'desmos', drill: 'desmos', grapher: 'desmos', mixed: 'practice', one: 'practice', errors: 'practice', pass: 'practice', guide: 'practice', cards: 'practice' }[v] || v;
  $('#nav').innerHTML = profile() ? NAV.map(([k, t]) => `<a href="#${k}" ${k === tab ? 'aria-current="page"' : ''}>${t}</a>`).join('') : '';
  $('#more').hidden = !profile();
  if (v === 'skill') mountSkill(arg); if (v === 'review') mountReview(); if (v === 'scores') syncScoreForm();
  C.mounted(v, arg);
  if (v === 'timer' && $('#clock')) { tick(); timerTick = setInterval(tick, 500); }
  const mk = $('#cur-mark'), ps = $('.passage'); if (mk && ps && ps.scrollHeight > ps.clientHeight) ps.scrollTop = Math.max(0, mk.offsetTop - ps.clientHeight / 3);
  if (focus) { scrollTo(0, 0); const t = $('h1', main); if (t) t.focus({ preventScroll: true }); }
  syncSave();
}
function go(h) { if (location.hash === '#' + h) render(true); else location.hash = h; }
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 4000); }

/* ---------- Actions ---------- */
function runAt(i) { saveRun(); const n = ACT.DIAG[runState.sec].questions.length; runState.r.at = Math.max(0, Math.min(n, i)); S.set('diag', runState.sec, runState.r); render(true); }
function curAns() { const q = ACT.DIAG[runState.sec].questions[runState.r.at]; return q && (runState.r.ans[q.id] = runState.r.ans[q.id] || {}); }
function pick(j) { const a = curAns(); if (!a) return; if (a.c != null && a.c !== j) a.ch = (a.ch || 0) + 1; a.c = j; delete a.n; saveRun(); render(); const b = main.querySelectorAll('.choice')[j]; if (b) b.focus({ preventScroll: true }); }
const actions = {
  budget: e => { budget = +e.dataset.v; render(); },
  more: () => { const m = model(), nx = m.plan.days.filter(d => d.date > m.today).flatMap(d => d.tasks).find(t => !['cards', 'test', 'timed', 'testrev'].includes(t.k) && !m.fr.ids.includes(t.id) && !m.done.has(t.id)); if (!nx) return toast('There is nothing left to bring forward.'); S.set('today', m.today, { ...m.fr, ids: [...m.fr.ids, nx.id] }); budget = 0; render(); toast(`Added: ${nx.title}`); },
  'intro-a': e => { const i = S.get('intro', 'at') || 0; S.set('intro', 'a' + i, +e.dataset.v); if (i === 0) S.set('intro', 't0', Date.now()); render(); },
  'intro-go': e => { const i = (S.get('intro', 'at') || 0) + +e.dataset.v; if (i >= ACT.INTRO.length) { finish('intro', 10); S.set('intro', 'at', 0); go('diagnostic'); return toast('Introduction finished. Next, the diagnostic.'); } S.set('intro', 'at', Math.max(0, i)); render(true); },
  pick: e => pick(+e.dataset.v),
  guess: () => { const a = curAns(); a.g = !a.g; saveRun(); render(); $('#guess').focus({ preventScroll: true }); },
  nolearn: () => { const a = curAns(); if (a.n) delete a.n; else { a.n = 1; delete a.c; delete a.g; } saveRun(); if (a.n) runAt(runState.r.at + 1); else render(); },
  'run-at': e => runAt(+e.dataset.v),
  'run-end': () => { const { sec, r } = runState; r.done = D.today(); r.at = 0; S.set('diag', sec, r); runState = null; finish('diag:' + sec, Math.min(120, Object.values(r.ans).reduce((a, x) => a + (x.ms || 0), 0) / 6e4)); go('result-' + sec); },
  'study-done': e => { const id = e.dataset.id, t = PL.task(id); finish(id, Math.max(1, Math.min(t.min * 2, (Date.now() - studyFrom) / 6e4))); go('today'); toast('Session saved. It will come back in a few days.'); },
  hint: e => { tries[e.dataset.id] = { hint: 1 }; render(); },
  retry: e => { tries[e.dataset.id] = { show: 1, c: +e.dataset.v }; render(true); },
  reveal: e => { tries[e.dataset.id] = { show: 1 }; render(true); },
  flip: () => { cardRun.flip = true; render(); const b = $('[data-act="card"][data-v="1"]'); if (b) b.focus({ preventScroll: true }); },
  card: e => { answerCard(+e.dataset.v); render(); const b = $('.nav .btn, .row .btn', main); if (b) b.focus({ preventScroll: true }); },
  'cards-more': () => { startCards(model(), true); render(); },
  'rev-done': e => { finish('testrev:' + e.dataset.v, 60); render(); toast('Review saved.'); },
  'score-del': e => { const v = S.get('official', e.dataset.id); S.remove('official', e.dataset.id); render(); toast('Result removed.'); const b = document.createElement('button'); b.className = 'link'; b.textContent = 'Undo'; b.onclick = () => { S.set('official', e.dataset.id, v); render(); toast('Result restored.'); }; $('#toast').append(' ', b); },
  'timer-start': e => { const sec = e.dataset.sec, st = steps(sec, profile().science === 'yes'); S.set('timer', 'run', { n: +e.dataset.n, sec, i: 0, end: Date.now() + st[0][1] * 6e4 }); render(true); },
  'timer-hide': () => { const r = S.get('timer', 'run'); S.set('timer', 'run', { ...r, hide: !r.hide }); render(); },
  'timer-next': () => timerNext(),
  'timer-stop': e => { S.remove('timer', 'run'); go(e.dataset.v); },
  export: async () => { const name = `road-to-33-backup-${D.today()}.json`, data = S.exportJSON(); let d = null; try { d = window.claude && window.claude.use ? await window.claude.use('downloads') : null; } catch (x) { d = null; }
    if (d) { try { await d.save({ filename: name, data }); toast('Backup saved.'); } catch (x) { showExport('The download did not finish. Copy the text below and keep it somewhere safe.'); } return; }
    if (window.claude) return showExport('Downloads are not available in this view. Copy the text below and keep it somewhere safe.');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([data], { type: 'application/json' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); },
  'export-copy': async () => { try { await navigator.clipboard.writeText(S.exportJSON()); toast('Backup copied.'); } catch (x) { showExport('Select the text below and copy it.'); } },
  'import-text': () => doImport($('#import-text').value)
};
function showExport(msg) { $('#export-box').innerHTML = `<p>${msg}</p><textarea rows="6" readonly aria-label="Backup text"></textarea>`; const t = $('#export-box textarea'); t.value = S.exportJSON(); t.focus(); t.select(); }
function doImport(text) { const el = $('#import-msg'); try { const had = !!profile(), n = S.importJSON(text); if (!had && profile()) { go('today'); return toast('Backup imported.'); } el.className = ''; el.textContent = n ? `Imported ${plural(n, 'item')}.` : 'Everything in that backup is already here.'; } catch (e) { el.className = 'err'; el.textContent = e.message; } }

document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b || b.disabled || b.type === 'checkbox') return; const f = actions[b.dataset.act] || C.actions[b.dataset.act]; if (f) { e.preventDefault(); f(b); } });
document.addEventListener('change', e => {
  const t = e.target;
  C.change(t);
  if (t.id === 'guess') return actions.guess(t);
  if (t.name === 'date') $('#other-wrap').hidden = t.value !== 'other';
  if (t.id === 'sc-test') syncScoreForm();
  if (t.dataset.miss) { miss[t.dataset.miss] = +t.value; $('#miss-out').innerHTML = missResult(); }
  if (t.id === 'import-file' && t.files[0]) t.files[0].text().then(doImport);
});
document.addEventListener('input', e => { if (e.target.id === 'hours') $('#hours-out').textContent = plural(+e.target.value, 'hour'); });
document.addEventListener('submit', e => {
  const f = e.target; e.preventDefault();
  if (f.id === 'setup') {
    const err = $('#setup-err'), pick = f.querySelector('[name=date]:checked').value, date = pick === 'none' ? null : pick === 'other' ? $('#other-date').value : pick, days = [...f.querySelectorAll('[name=day]:checked')].map(x => +x.value);
    if (pick === 'other' && (!D.valid(date) || date <= D.today())) { $('#other-date').focus(); return err.textContent = 'Choose a test date in the future.'; }
    if (!days.length) return err.textContent = 'Choose at least one study day.';
    const old = profile(); S.set('profile', 'main', { ...(old || {}), testDate: date, hours: +$('#hours').value, days, format: f.querySelector('[name=format]:checked').value, science: f.querySelector('[name=science]:checked').value, goal: +$('#goal').value, start: old ? old.start : D.today() });
    go(old ? 'plan' : 'today'); toast(old ? 'Plan rebuilt.' : 'Your plan is ready.');
  }
  C.submit(f);
  if (f.id === 'scoreform') saveScore(f);
  if (f.id === 'errform') {
    const c = f.querySelector('[name=cause]:checked'), note = $('#errnote').value.trim(), err = $('.err', f);
    if (!c) return err.textContent = 'Choose what happened.'; if (note.length < 8) { $('#errnote').focus(); return err.textContent = 'Write one short sentence about what you will do next time.'; }
    S.set('errors', f.dataset.id, { cause: c.value, note, d: D.today() });
    const left = needsWork().filter(w => !reviewed(w.q.id)); logTime(2, 'review', f.dataset.id);
    const wantsAll = ['M', 'E', 'R'].every(s => (diag()[s] || {}).done);
    if (left.length) return go('review-' + left[0].q.id);
    if (wantsAll && !S.get('done', 'review')) S.set('done', 'review', { d: D.today(), min: 0 }); go('today'); toast('Every miss reviewed.');
  }
});
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.target.type !== 'checkbox') return;
  const k = e.key.toLowerCase(), v = route.split('-')[0];
  if (v === 'run' && runState && runState.r.at < ACT.DIAG[runState.sec].questions.length) {
    const own = (runState.r.at % 2 ? 'fghj' : 'abcd').indexOf(k), j = own >= 0 ? own : '1234'.indexOf(k);
    if (k.length === 1 && j >= 0) { e.preventDefault(); return pick(j); }
    if (k === 'n') return actions.nolearn(); if (k === 'u' && !$('#guess').disabled) return actions.guess();
    if (k === 'arrowright' || k === 'enter' && !(e.target.closest && e.target.closest('a, .nav button, .dot, .extra button'))) { e.preventDefault(); return runAt(runState.r.at + 1); }
    if (k === 'arrowleft' && runState.r.at) return runAt(runState.r.at - 1);
    return;
  }
  if (v === 'run') return;
  if (C.key(k, v, e)) return e.preventDefault();
  if (v === 'cards' && cardRun && cardRun.q.length) {
    if (k === ' ') { e.preventDefault(); if (!cardRun.flip) return actions.flip(); return; }
    if (cardRun.flip && (k === '1' || k === '2')) return actions.card({ dataset: { v: k === '2' ? 1 : 0 } });
  }
  const m = { t: 'today', p: 'plan', s: 'skills', d: 'desmos', m: 'practice', c: 'cards', r: 'scores' }[k]; if (m && profile()) go(m);
});
document.addEventListener('visibilitychange', () => { if (runState && runState.live) { if (document.hidden) saveRun(); else runState.t0 = Date.now(); } });
window.addEventListener('hashchange', () => { if (runState && runState.live && !location.hash.startsWith('#run-' + runState.sec)) saveRun(); render(true); });

/* Data arriving from another device: refresh, but never under a question in progress or a form being filled in. */
S.on(why => {
  if (why === 'status' || why === 'local') return syncSave();
  if (why === 'ready') { if (!profile() && !$('#setup')) render(); return syncSave(); }
  const v = route.split('-')[0], typing = /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '');
  if ((v === 'run' && runState && Object.keys(runState.r.ans).length) || typing || ['cards', 'skill', 'review', 'learn', 'quiz', 'mixed', 'one', 'errors', 'dz', 'drill', 'grapher', 'pass', 'guide'].includes(v)) return syncSave();
  if (v === 'run') runState = null;
  render();
});
C = ACT.course({ S, U, D, PL, SC, $, main, head, bub, NAME, STATUS, CAUSES, finish, logTime, go, render, toast, model, cardQueue, vSkill });
S.init(); render();
let dayNow = D.today(); setInterval(() => { if (D.today() !== dayNow) { dayNow = D.today(); if (['today', 'plan'].includes(route)) render(); } }, 60000);
ACT.app = { model, render };
}
