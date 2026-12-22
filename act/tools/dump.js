/* Prints every question, passage, card, skill, and intro page as "id<TAB>text", for tools/overlap.py. */
const path = require('path'); global.window = global;
for (const f of ['facts', 'skills', 'diagnostic-math', 'diagnostic-english', 'diagnostic-reading', 'diagnostic-science', 'intro', 'cards']) require(path.join(__dirname, '..', 'data', f + '.js'));
const out = (id, ...t) => console.log(id + '\t' + t.flat().join(' . ').replace(/<[^>]*>/g, ' ').replace(/\{\d+\|?|\}/g, ' ').replace(/\s+/g, ' '));
for (const d of Object.values(ACT.DIAG)) { for (const [k, s] of Object.entries(d.stimuli || {})) out(k, s.title, s.paras); for (const q of d.questions) out(q.id, q.q, q.c); }
ACT.SKILLS.forEach(s => out(s.id, s.what, s.rule, s.why)); ACT.CARDS.forEach(c => out(c.id, c.f, c.b)); ACT.INTRO.forEach((s, i) => out('intro' + i, s.b, s.q, s.c));
// Phase 2: lessons, Desmos lessons, and 12 versions of every question template
for (const f of ['js/gen', 'data/math/essentials', 'data/math/algebra', 'data/math/geometry', 'data/math/lessons-1', 'data/math/lessons-2', 'data/desmos']) require(path.join(__dirname, '..', f + '.js'));
for (const t of ACT.BANK) for (let s = 1; s <= 12; s++) { const q = ACT.gen.make(t.id, s); out(t.id + ':' + s, q.q, q.c); }
for (const [k, L] of Object.entries(ACT.LESSONS)) out('lesson:' + k, L.why, L.say, L.ex.q, L.ex.steps, L.ex.ans, L.fast, L.miss);
for (const d of ACT.DESMOS) out('desmos:' + d.id, d.what, d.type.flat(), d.use, d.slow, d.miss, d.chk.q);
// Phase 3: English and Reading questions, passages, lessons, and guides
for (const f of ['data/english/lessons', 'data/reading/lessons', 'data/guides', 'js/items', 'data/english/grammar-1', 'data/english/grammar-2', 'data/english/writing', 'data/reading/short-1', 'data/reading/short-2', 'data/reading/short-3', 'data/passages/english', 'data/passages/reading-1', 'data/passages/reading-2']) require(path.join(__dirname, '..', f + '.js'));
for (const g of [...ACT.BANK.filter(t => t.items), ...Object.values(ACT.TIMED)]) g.items.forEach((x, i) => out(`${g.id}#${i}`, x.ctx || '', x.q, x.c));
for (const p of Object.values(ACT.PASSAGES)) out(p.id, p.title, p.paras, p.fig || '');
for (const [k, L] of Object.entries(ACT.LESSONS)) if (/^[er]-/.test(k)) out('lesson:' + k, L.why, L.say, L.ex.q, L.ex.steps, L.ex.ans, L.fast, L.miss);
for (const g of ACT.GUIDES) out(g.id, g.lead, g.parts.flat(2), g.check.flat(2).map(String));
