/* Question generator. A template plus a seed always gives the same question, so progress can store just "id~seed".
   Template ids are permanent, like question ids. */
window.ACT = window.ACT || {};
{
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
function rng(seed) {
  let s = (seed * 2654435761) >>> 0 || 1;
  const n = () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const i = (a, b) => a + Math.floor(n() * (b - a + 1));
  const r = { n, i, p: l => l[i(0, l.length - 1)], nz: (a, b) => { let x; do x = i(a, b); while (!x); return x; },
    mix: l => { l = l.slice(); for (let j = l.length - 1; j > 0; j--) { const k = i(0, j); [l[j], l[k]] = [l[k], l[j]]; } return l; } };
  return r;
}
/* TeX helpers. Fractions reduce themselves. */
const F = (n, d) => { const g = gcd(n, d) || 1; if (d < 0) { n = -n; d = -d; } n /= g; d /= g; return { n, d, v: n / d, x: d === 1 ? `${n}` : `${n < 0 ? '-' : ''}\\frac{${Math.abs(n)}}{${d}}` }; };
const num = v => { const t = String(+v.toFixed(6)); const [a, b] = t.split('.'); return a.replace(/\B(?=(\d{3})+(?!\d))/g, '{,}') + (b ? '.' + b : ''); };
const pm = (n, s = '') => n === 0 ? '' : (n < 0 ? '-' : '+') + (s && Math.abs(n) === 1 ? '' : num(Math.abs(n))) + s;
const co = (n, s) => n === 1 ? s : n === -1 ? '-' + s : num(n) + s;
/* poly([3,-5,2]) is 3x^2-5x+2 */
const poly = (c, v = 'x') => { let o = ''; c.forEach((k, i) => { const e = c.length - 1 - i, s = e === 0 ? '' : e === 1 ? v : `${v}^${e}`; if (!k) return; o += o ? pm(k, s) : s ? co(k, s) : num(k); }); return o || '0'; };
/* Square root in simplest form: rad(12) is 2\sqrt{3} */
const rad = (n, k = 1) => { let o = 1; for (let i = Math.floor(Math.sqrt(n)); i > 1; i--) if (n % (i * i) === 0) { o = i; n /= i * i; break; } o *= k; return { v: o * Math.sqrt(n), x: n === 1 ? `${o}` : `${o === 1 ? '' : o}\\sqrt{${n}}` }; };
const H = { gcd, lcm: (a, b) => a * b / gcd(a, b), F, num, pm, co, poly, rad, usd: v => `\\$${v % 1 ? v.toFixed(2) : String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}` };

const BANK = ACT.BANK = [];
/* T(id, skill, difficulty 1-3, target seconds, trap, fastest method, make) */
ACT.T = (id, skill, d, t, trap, fast, make, o) => BANK.push({ id, skill, d, t, trap, fast, make, ...(o || {}) });
const byId = {}; const tpl = id => byId[id] || (byId[id] = BANK.find(t => t.id === id));

const shape = (c, f) => { /* number, fraction, radical, or text -> { v, s } */
  if (typeof c === 'number') return { v: c, s: f ? f(num(c), c) : `$${num(c)}$` };
  if (c && c.x != null) return { v: c.v, s: f ? f(c.x, c.v) : `$${c.x}$` };
  return { v: null, s: String(c) };
};
/* Build the question for a seed. Numbers are listed in order, as on the ACT, and the wrong answers are
   chosen so that the right answer lands in each position about equally often. */
function make(id, seed) {
  const t = tpl(id); if (!t) return null;
  for (let k = 0; k < 600; k++) {
    const r = rng(seed * 61 + k + 7), m = t.make(r, H); if (!m) continue;
    const key = shape(m.a, m.f), seen = new Set([key.s]), near = v => v != null && key.v != null && Math.abs(v - key.v) < 1e-9; let bad = [];
    for (const [c, why] of m.w) { const x = shape(c, m.f); if (seen.has(x.s) || near(x.v) || bad.some(b => b.v != null && x.v != null && Math.abs(b.v - x.v) < 1e-9) || (x.v != null && !isFinite(x.v)) || (m.pos && x.v <= 0)) continue; seen.add(x.s); bad.push({ ...x, why }); }
    if (bad.length < 3) continue;
    const ordered = key.v != null && bad.every(b => b.v != null) && !m.mix, want = r.i(0, 3); let list;
    if (ordered) {
      const lo = r.mix(bad.filter(b => b.v < key.v)), hi = r.mix(bad.filter(b => b.v > key.v)); let n = Math.min(want, lo.length); if (3 - n > hi.length) n = 3 - hi.length;
      list = [...lo.slice(0, n), ...hi.slice(0, 3 - n), key].sort((a, b) => a.v - b.v);
    } else { list = r.mix(bad).slice(0, 3); list.splice(want, 0, key); }
    const no = {}; list.forEach((c, i) => { if (c !== key) no[i] = c.why; });
    return { id: `${id}~${seed}`, tpl: id, seed, skill: t.skill, d: t.d, t: t.t, trap: t.trap, fast: t.fast, x: t.x, q: m.q, fig: m.fig, c: list.map(c => c.s), a: list.indexOf(key), no, hand: m.hand, hints: m.h, hint: m.h[0], dz: m.dz || null, p: m.p, num: key.v };
  }
  throw new Error('no question for ' + id + '~' + seed);
}
ACT.gen = { make, rng, tpl, H, forSkill: s => BANK.filter(t => t.skill === s), fresh: () => 1 + Math.floor(Math.random() * 999999),
  get: ref => { const [id, s] = ref.split('~'); return make(id, +s); } };
}
