/* Prints every question, passage, card, skill, and intro page as "id<TAB>text", for tools/overlap.py. */
const path = require('path'); global.window = global;
for (const f of ['facts', 'skills', 'diagnostic-math', 'diagnostic-english', 'diagnostic-reading', 'diagnostic-science', 'intro', 'cards']) require(path.join(__dirname, '..', 'data', f + '.js'));
const out = (id, ...t) => console.log(id + '\t' + t.flat().join(' . ').replace(/<[^>]*>/g, ' ').replace(/\{\d+\|?|\}/g, ' ').replace(/\s+/g, ' '));
for (const d of Object.values(ACT.DIAG)) { for (const [k, s] of Object.entries(d.stimuli || {})) out(k, s.title, s.paras); for (const q of d.questions) out(q.id, q.q, q.c); }
ACT.SKILLS.forEach(s => out(s.id, s.what, s.rule, s.why)); ACT.CARDS.forEach(c => out(c.id, c.f, c.b)); ACT.INTRO.forEach((s, i) => out('intro' + i, s.b, s.q, s.c));
