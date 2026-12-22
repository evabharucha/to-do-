/* Fixed questions for English and Reading. They sit in the same bank as the Math templates and share their "id~seed" form:
   seed % 1000 is the item, and the rest sets the order of the choices. Item order inside a group is permanent. */
window.ACT = window.ACT || {};
{
const G = ACT.gen, NC = 'No Change', DEL = 'Delete the underlined portion.';
const mark = s => s.replace(/\[\[/g, '<u class="ul on">').replace(/\]\]/g, '</u>');
const groups = {}, passages = ACT.PASSAGES = {}, timed = ACT.TIMED = {};
const add = g => { ACT.BANK.push(g); groups[g.id] = g; return g; };

/* English: EG(id, skill, level, seconds, trap, question, hints, items). See data/english/grammar-1.js for the item format. */
ACT.EG = (id, skill, d, t, trap, q, hints, items) => add({ id, skill, d, t, trap, fast: null, items: items.map(x => {
  const own = x[6] === 1, c = own ? x[1] : [NC, ...x[1]];
  return { ctx: mark(x[0]), c, a: x[2], why: x[3], bad: x[4], q: x[5] || q, hints, keep: !own }; }) });

/* Reading: RP(id, title, kind, paragraphs, questions, extra). Questions are grouped by skill and level. */
const R_HINT = {
  'r-detail': ['Pick an easy word in the question, and scan the passage for it.', 'Read from one sentence before that word to one sentence after.', 'The right choice usually says the same thing in new words. Point to the words that prove it.'],
  'r-main': ['Say the point of the passage in one short sentence before you look at the choices.', 'Test each choice: does every paragraph help with it?', 'Cross out choices that cover only one paragraph and choices that say more than the passage does.'],
  'r-infer': ['Find the sentence in the passage that is the clue.', 'Take only one small step from that sentence.', 'Cross out every choice that needs a story or a fact that you would have to add.'],
  'r-rel': ['Decide what the question asks for: order, cause, or comparison.', 'Look for linking words such as "had", "because", "so", "but", and "unlike".', 'Check the direction. A choice with the right details can still have them backward.'],
  'r-vocab': ['Go to the sentence and cover the word or phrase.', 'Put your own word in the blank. The sentences just before and after help.', 'Swap each choice into the sentence. The meaning should stay the same.'],
  'r-purpose': ['Ask why it is there, not what it says.', 'Read the sentence just before it. What claim or feeling does it support?', 'Check the first verb of each choice. A wrong verb makes the whole choice wrong.'],
  'r-pov': ['Is the feeling positive, negative, mixed, or neutral?', 'Find two words in the passage that show it.', 'Cross out choices that are stronger than those words.'],
  'r-arg': ['Say the claim in about five words.', 'Test each choice: does it make those words more likely, less likely, or neither?', 'A true statement can still support something else. Match it to the exact claim.'],
  'r-pair': ['Say the main point of each passage in one sentence.', 'Test each choice on Passage A, and then on Passage B.', 'Cross out choices that are true of only one passage when the question asks about both.'],
  'r-graph': ['Read the title, the row names, and the column names first.', 'Find the exact row and column that the question names.', 'Choose only what the numbers show. A table cannot show reasons or feelings.'] };
const READ = 60, ASK = 45;   /* seconds: the first question on a short passage includes reading it */
ACT.RP = (id, title, kind, paras, qs, o) => {
  passages[id] = { id, title, kind, num: !/^Paired/.test(kind), paras, fig: o && o.fig, note: `${kind}. Original passage written for this app.${o && o.fig ? ' The figures were made up for practice.' : ''}` };
  qs.forEach(([skill, d, trap, q, c, a, why, bad]) => {
    const gid = `${skill}.${d}`, g = groups[gid] || add({ id: gid, skill, d, t: READ + ASK, trap: '', fast: null, items: [] });
    g.items.push({ p: id, q, c, a, why, bad, trap, hints: R_HINT[skill] }); });
};

/* Timed passages: LP(id, section, title, kind, minutes, paragraphs, questions, extra). They stay out of quizzes and mixed practice. */
ACT.LP = (id, sec, title, kind, min, paras, qs, o) => {
  const text = paras.map(p => p.replace(/\[\[(\d+)\|/g, '{$1|').replace(/\]\]/g, '}').replace(/\{\{(\d+)\}\}/g, '{$1}'));
  passages[id] = { id, title, kind, num: sec === 'R' && !/^Paired/.test(kind), paras: text, fig: o && o.fig, note: `${kind}. Original passage written for this app.${o && o.fig ? ' The town and its figures were made up for practice.' : ''}` };
  timed[id] = groups[id] = { id, sec, title, kind, min, pass: 1, t: Math.round(min * 60 / qs.length), items: qs.map(([skill, d, trap, q, c, a, why, bad], i) => (
    { p: id, n: i + 1, skill, d, trap, q: q || (/^e-(comma|semi|runon|frag|apos|sva|verb|pron|mod|par)$/.test(skill) ? 'Which choice makes the sentence most grammatically acceptable?' : 'Which choice is best for the underlined portion?'), c, a, why, bad, keep: c[0] === NC, hints: R_HINT[skill] || ['', '', ''] })) };
};

/* Choice order. "No Change" stays first and "Delete" stays last. Yes and No choices keep their pairs. Labels such as Point A keep their order. */
const verdict = s => (s.match(/^(Yes|No|Keep|Delete)\b/) || [])[1];
function order(it, r) {
  const c = it.c, ix = [0, 1, 2, 3];
  if (c.every(x => /^(Point|After sentence|Before sentence|Sentence|Where)\b/.test(x)) || c.every(x => /^\W*\$?-?[\d.,]+/.test(x))) return ix;
  if (!it.keep && c.every(verdict) && verdict(c[0]) === verdict(c[1]) && verdict(c[2]) === verdict(c[3])) return [...r.mix([0, 1]), ...r.mix([2, 3])];
  const first = c[0] === NC ? [0] : [], last = ix.filter(i => c[i] === DEL || /^Delete the underlined/.test(c[i]));
  return [...first, ...r.mix(ix.filter(i => !first.includes(i) && !last.includes(i))), ...last];
}
function make(g, seed) {
  const i = seed % 1000, it = g.items[i]; if (!it) return null;
  const o = order(it, G.rng(Math.floor(seed / 1000) * 13 + i + 3)), bad = {}; let k = 0;
  for (let j = 0; j < 4; j++) if (j !== it.a) bad[j] = it.bad[k++];
  const no = {}; o.forEach((j, at) => { if (j !== it.a) no[at] = bad[j]; });
  return { id: `${g.id}~${seed}`, tpl: g.id, seed, item: i, fixed: 1, skill: it.skill || g.skill, d: it.d || g.d, t: g.t, trap: it.trap || g.trap, fast: null, q: it.q, ctx: it.ctx, pid: it.p, n: it.n, c: o.map(j => it.c[j]), a: o.indexOf(it.a), no, hand: it.why, hints: it.hints, hint: it.hints[0], dz: null };
}
const base = G.make, tpl = G.tpl;
G.make = (id, seed) => groups[id] ? make(groups[id], seed) : base(id, seed);
G.tpl = id => groups[id] || tpl(id);
G.get = ref => { const [id, s] = ref.split('~'); return G.make(id, +s); };
G.fixed = id => !!groups[id];
/* The practice group that brings back a question missed in a timed passage */
G.home = q => { if (!timed[q.tpl]) return q.tpl; const l = G.forSkill(q.skill).slice().sort((a, b) => Math.abs(a.d - q.d) - Math.abs(b.d - q.d)); return l[0].id; };
/* Seconds allowed: a second question on the same short passage does not include reading it again */
G.goal = (q, before) => q.pid && !timed[q.tpl] && before && before.pid === q.pid ? ASK : q.t;
}
