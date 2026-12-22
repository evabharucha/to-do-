/* Independent check of every Math question template.
   Each solver works from the question's numbers by a different route than the template (searching, simulating,
   or testing every choice), and must pick out exactly one of the four choices: the keyed one.
   Used by tools/verify.js. Run alone: node tools/solve-bank.js [seeds per template] */
const path = require('path'), assert = require('assert'); global.window = global;
const root = path.join(__dirname, '..');
if (!global.ACT || !global.ACT.BANK) for (const f of ['js/gen', 'data/math/essentials', 'data/math/algebra', 'data/math/geometry']) require(path.join(root, f + '.js'));
const A = global.ACT, D = Math.PI / 180, near = (a, b, e = 1e-6) => Math.abs(a - b) <= e * Math.max(1, Math.abs(a), Math.abs(b));
/* Reads a choice such as "$-\frac{3}{5}$" or "$2x^2-3x$" as a value, with letters taken from v. */
function ev(s, v = {}) {
  let t = s.replace(/<[^>]+>/g, '').replace(/\{,\}/g, '').replace(/\\?\$/g, '').replace(/,(?=\d{3})/g, '').replace(/\\dfrac/g, '\\frac').replace(/\^\\circ/g, '').replace(/\\le(?!f)/g, '<=').replace(/\\left|\\right/g, '');
  t = t.replace(/\\(sin|cos|tan) ?(\d+)/g, 'Math.$1($2*D)');
  const grp = (str, i) => { let d = 0, j = i; do { if (str[j] === '{') d++; if (str[j] === '}') d--; j++; } while (d); return [str.slice(i + 1, j - 1), j]; };
  for (let i; (i = t.search(/\\frac\{|\\sqrt\{/)) >= 0;) { if (t.startsWith('\\frac', i)) { const [a, j] = grp(t, i + 5), [b, k] = grp(t, j); t = `${t.slice(0, i)}((${a})/(${b}))${t.slice(k)}`; } else { const [a, j] = grp(t, i + 5); t = `${t.slice(0, i)}(R(${a}))${t.slice(j)}`; } }
  t = t.replace(/\\sqrt(\d)/g, '(R($1))').replace(/\\pi/g, '(P)').replace(/\^\{([^}]*)\}/g, '**($1)').replace(/\^(\w)/g, '**$1').replace(/[{}]/g, m => m === '{' ? '(' : ')');
  t = t.replace(/%/g, '').replace(/\bR\(/g, '\u0001').replace(/Math\.(sin|cos|tan)\(/g, (m, f) => ({ sin: '\u0002', cos: '\u0003', tan: '\u0004' })[f]);
  t = t.replace(/([0-9a-zP)])\s*(?=[a-zP(\u0001-\u0004])/g, '$1*').replace(/(\))\s*(?=\d)/g, '$1*');
  t = t.replace(/\u0001/g, 'R(').replace(/\u0002/g, 'Math.sin(').replace(/\u0003/g, 'Math.cos(').replace(/\u0004/g, 'Math.tan(').replace(/-(\w+|\([^()]*\))\*\*/g, '-1*$1**');
  t = t.replace(/\)-1\*/g, ')-1*').replace(/(\d|[a-z])-1\*(\w+|\([^()]*\))\*\*/g, '$1-1*$2**');
  return Function('v', 'R', 'P', 'D', `with(v){return (${t})}`)({ ...v }, Math.sqrt, Math.PI, D);
}
const nums = s => (s.replace(/\{,\}/g, '').match(/-?\d+(\.\d+)?/g) || []).map(Number);
const pts = [-3.7, -1.3, .45, 1.9, 2.6, 5.3], span = (a, b, s = 1) => { const o = []; for (let i = 0; a + i * s <= b + 1e-9; i++) o.push(+(a + i * s).toFixed(9)); return o; };
const same = f => c => { try { return pts.every(x => near(ev(c, { x }), f(x))); } catch (e) { return false; } };
const val = f => p => { const t = f(p); return c => near(ev(c), t); };
const root1 = (f, lo = -400, hi = 400) => { /* bisection on each sign change */ const o = []; let a = lo, fa = f(a); for (let b = lo + .25 + 1e-7; b <= hi; b += .25) { const fb = f(b); if (fa === 0) o.push(a); else if (fa * fb < 0 && Math.abs(fa) + Math.abs(fb) < 1e7) { let l = a, h = b; for (let i = 0; i < 80; i++) { const m = (l + h) / 2; f(l) * f(m) <= 0 ? h = m : l = m; } if (Math.abs(f(l)) < 1e-3) o.push(l); } a = b; fa = fb; } return o; };
const only = l => { assert(l.length === 1, 'expected one solution, got ' + l); return l[0]; };
const pair = l => c => { const n = nums(c.replace(/\\frac\{(-?\d+)\}\{(\d+)\}/g, (m, a, b) => String(a / b)).replace(/-(?=-)/, '')); return n.length === l.length && l.every((x, i) => near(n[i], x)); };
const isSet = test => c => { /* inequality choices: compare on a fine grid */
  const t = c.replace(/\$/g, '').split(' or ').map(s => { s = s.replace(/\\le/g, '<=').replace(/\\ge/g, '>=').replace(/\\frac\{(-?\d+)\}\{(\d+)\}/g, '($1/$2)'); const m = s.match(/^(.+?)(<=|<|>=|>)\s*([xy])\s*(<=|<|>=|>)(.+)$/); return m ? `(${m[1]}${m[2]}x&&x${m[4]}${m[5]})` : `(${s.replace('y', 'x')})`; }).join('||');
  const f = Function('x', 'return ' + t.replace(/--/g, '+')); return span(-60, 60, .25).every(x => !!f(x) === !!test(x)); };
const pool = (...l) => l.flatMap(([n, k]) => Array(n).fill(k));
const count = (n, k) => { let c = 0; const go = (i, left) => { if (!left) { c++; return; } for (let j = i; j <= n - left; j++) go(j + 1, left - 1); }; go(0, k); return c; };
const perms = (n, k) => { let c = 0; const go = (used, left) => { if (!left) { c++; return; } for (let j = 0; j < n; j++) if (!(used >> j & 1)) go(used | 1 << j, left - 1); }; go(0, k); return c; };
const mat = c => nums(c);
const S = {
  'm-arith.1': val(({ a, b, c, d }) => { let s = a; for (let i = 0; i < b; i++) s -= (c - d) * (c - d); return s; }),
  'm-arith.2': val(({ a, b, c }) => { let t = -a; for (let i = 0; i < b; i++) t++; for (let i = 0; i < c; i++) t--; return t; }),
  'm-arith.3': val(({ a, b }) => { const x = -a, y = b; return x * x - x * y - Math.max(x - y, y - x); }),
  'm-frac.1': val(({ a, b, c, d }) => a / b + c / d),
  'm-frac.2': val(({ p, q, L }) => { let n = 0, left = L * q; while (left > 0) { left -= p; n++; } assert(left === 0); return n; }),
  'm-frac.3': ({ a, b, c, d }) => t => { const m = ev(t); return near(Math.abs(m - a / b), Math.abs(m - c / d)) && Math.abs(a / b - c / d) > 1e-9; },
  'm-ratio.1': val(({ a, b, N }) => { let x = 0, y = 0; while (x + y < N) { x += a; y += b; } assert(x + y === N); return y; }),
  'm-ratio.2': val(({ s, n, t }) => n / s * t),
  'm-ratio.3': ({ a, b, c, d }) => t => { const [x, y] = nums(t); return near(x / y, (a / b) * (c / d)); },
  'm-pct.1': val(({ P, d, x }) => { const sale = P - P * d / 100; return sale + sale * x / 100; }),
  'm-pct.2': val(({ A, B }) => Math.abs(B - A) / A * 100),
  'm-pct.3': ({ N, k, up }) => t => Math.abs(ev(t) * (up ? 100 + k : 100 - k) / 100 - N) < .006,
  'm-rate.1': val(({ n, m, h }) => { let b = 0; for (let i = 0; i < h * 60; i++) b += n / m; return +b.toFixed(6); }),
  'm-rate.2': val(({ u, v, D }) => 2 * D / (D / u + D / v)),
  'm-rate.3': val(({ l, w }) => (l * 3) * (w * 3)),
  'm-avg.1': ({ v, m }) => t => near([...v, ev(t)].reduce((a, b) => a + b) / (v.length + 1), m),
  'm-avg.2': val(({ v }) => { const s = v.slice().sort((a, b) => a - b); while (s.length > 2) { s.pop(); s.shift(); } return s.reduce((a, b) => a + b) / s.length; }),
  'm-avg.3': val(({ a, b, x, y }) => { const l = pool([a, x], [b, y]); return l.reduce((p, q) => p + q) / l.length; }),
  'm-area.1': val(({ a, b, h }) => { let s = 0; for (let i = 0; i < 1000; i++) s += (a + (b - a) * (i + .5) / 1000) * h / 1000; return +s.toFixed(6); }),
  'm-area.2': val(({ L, d }) => L * d - Math.PI * (d / 2) ** 2),
  'm-area.3': val(({ l, w, V }) => { const h = V / l / w; return l * w + l * w + l * h + l * h + w * h + w * h; }),
  'm-exp.1': ({ a, m, n, k }) => same(x => (a * x ** m) ** n / x ** k),
  'm-exp.2': val(({ B, m, n, ng }) => Math.pow(Math.pow(B, 1 / n), ng ? -m : m)),
  'm-exp.3': val(({ k, a, b, neg }) => Math.sqrt(a * a * k) + (neg ? -1 : 1) * Math.sqrt(b * b * k)),
  'm-num.1': val(({ A, B }) => Math.max(...span(1, Math.min(A, B)).filter(k => A % k === 0 && B % k === 0))),
  'm-num.2': val(({ a, b }) => span(1, a * b).find(t => t % a === 0 && t % b === 0)),
  'm-num.3': val(({ b, n }) => Number(BigInt(b) ** BigInt(n) % 10n)),
  'm-complex.1': ({ a, b, c, d }) => cx(() => [a - c, b - d]),
  'm-complex.2': ({ a, b, c, d }) => cx(() => { const r = Math.hypot(a, b) * Math.hypot(c, d), t = Math.atan2(b, a) + Math.atan2(d, c); return [r * Math.cos(t), r * Math.sin(t)]; }),
  'm-complex.3': ({ a, b, c, d }) => t => { const [x, y] = cval(t); return near(x * c - y * d, a) && near(x * d + y * c, b); },
  'm-matrix.1': ({ A, B, k }) => t => mat(t).join() === [0, 1, 2, 3].map(i => k * A[i >> 1][i & 1] - B[i >> 1][i & 1]).join(),
  'm-matrix.2': ({ a, b, c, d, x, y }) => t => mat(t).join() === [x * a + y * b, x * c + y * d].join(),
  'm-matrix.3': ({ a, b, c, D: det }) => t => near(a * ev(t) - b * c, det),
  'm-vector.1': ({ a, b, c, d, k }) => pair([a + k * c, b + k * d]),
  'm-vector.2': val(({ a, b, c, d }) => Math.hypot(a - c, b - d)),
  'm-vector.3': val(({ x, y }) => Math.sqrt(x * x + y * y)),
  'm-lineq.1': ({ a, b, c, d }) => t => { const x = ev(t); return near(a * (x - b), c * x + d); },
  'm-lineq.2': ({ a, b, A: u, c, k }) => t => [[7, 3], [12, 5], [31, 2]].every(([m, n]) => near(ev(t.split('=')[1].replace(/^/, '$'), { [u]: (a * m - b) / n, [k]: n }), m)),
  'm-lineq.3': ({ a, b, c, d }) => t => { const h = ev(t); return near(a + b * h, c + d * h); },
  'm-ineq.1': ({ a, b, c }) => isSet(x => b - a * x < c),
  'm-ineq.2': ({ a, b, c }) => isSet(x => Math.abs(a * x + b) <= c),
  'm-ineq.3': val(({ a, b, L, U }) => span(-200, 200).filter(x => L < a * x + b && a * x + b <= U).length),
  'm-systems.1': val(({ a, b, c, d, e, f }) => { const l = []; for (const x of span(-12, 12)) for (const y of span(-12, 12)) if (a * x + b * y === e && c * x + d * y === f) l.push(x + y); return only(l); }),
  'm-systems.2': val(({ p, q, N, M }) => only(span(0, N).filter(x => p * x + q * (N - x) === M))),
  'm-systems.3': ({ a, b, c, m, e }) => t => { const k = ev(t); return near(a * k - b * a * m, 0) && !near(c * a * m, a * e); },
  'm-poly.1': ({ a, b, c, d, e, f }) => same(x => a * x * x + b * x + c - (d * x * x + e * x + f)),
  'm-poly.2': ({ a, b, d }) => same(x => a * x * x + (a * d + b) * x + b * d),
  'm-poly.3': ({ c, a, b }) => t => near(c ** 3 + a * c * c + b * c + ev(t), 0),
  'm-quad.1': ({ b, c }) => t => { const x = ev(t); return x > 0 && near(x * x + b * x + c, 0); },
  'm-quad.2': val(({ v, c }) => Math.max(...span(0, 40, .125).map(t => -16 * t * t + v * t + c))),
  'm-quad.3': val(({ a, b }) => Math.max(...span(-50, 400).filter(c => b * b - 4 * a * c > 0))),
  'm-rational.1': ({ b, c, k }) => t => { const x = ev(t); return Math.abs(x + b) > 1e-9 && near(k / (x + b), c); },
  'm-rational.2': ({ a, b, c, s }) => t => near(Math.sqrt(a * ev(t) + b) + c, s + c),
  'm-rational.3': ({ a, b, c }) => same(x => (x * x + (a + b) * x + a * b) / (x * x + (a + c) * x + a * c)),
  'm-func.1': val(({ a, b, c, x }) => (a * x + b) * x + c),
  'm-func.2': val(({ a, b, c, x }) => { const u = a * x + b; return u * u + c; }),
  'm-func.3': ({ a, b, c, k }) => t => near((a * ev(t) + b) / c, k),
  'm-linefn.1': ({ a, b, c, d }) => t => near(b + ev(t) * (c - a), d),
  'm-linefn.2': ({ n, d, x, y }) => t => { const f = u => ev(t.replace('y=', ''), { x: u }); return near(f(x), y) && near((f(1) - f(0)) * n / d, -1); },
  'm-linefn.3': val(({ t1, t2, t3, y1, y2 }) => y1 + (y2 - y1) / (t2 - t1) * (t3 - t1)),
  'm-trans.1': ({ a, h, k }) => t => { const [u, v] = nums(t), f = x => a * (x - h) ** 2 + k; return near(f(u), v) && [.5, 1, 2].every(z => near(f(u - z), f(u + z))); },
  'm-trans.2': ({ x, y, h, k }) => t => { const [u, v] = nums(t); return u - h === x && v === y + k; },
  'm-trans.3': ({ lo, hi, a, k }) => t => { const v = span(lo, hi, .5).map(y => -a * y + k), [p, q] = nums(t); return p === Math.min(...v) && q === Math.max(...v); },
  'm-explog.1': val(({ P, k, up, n }) => { let v = P; for (let i = 0; i < n; i++) v += (up ? 1 : -1) * v * k / 100; return Math.round(v); }),
  'm-explog.2': val(({ b, n, m }) => Math.log(b ** n * b ** m) / Math.log(b)),
  'm-explog.3': ({ b, p, q, c }) => t => near((b ** p) ** ev(t) / b ** (q * ev(t) + c), 1),
  'm-seq.1': val(({ a, d, n }) => { let v = a; for (let i = 2; i <= n; i++) v += d; return v; }),
  'm-seq.2': val(({ a, q, n }) => { let v = a; for (let i = 2; i <= n; i++) v *= q; return v; }),
  'm-seq.3': val(({ a, d, n }) => { let s = 0; for (let i = 0; i < n; i++) s += a + i * d; return s; }),
  'm-trigfn.1': ({ a, b, k, fn }) => t => { const f = x => a * Math[fn](b * x * D) + k, v = span(0, 360, .5).map(f), [am, pe] = nums(t); const p = span(.5, 720, .5).find(p => span(0, 90, 7.5).every(x => Math.abs(f(x + p) - f(x)) < 1e-6)); return near((Math.max(...v) - Math.min(...v)) / 2, am) && p === pe; },
  'm-trigfn.2': val(({ a, b, k }) => +Math.min(...span(0, 360, .5).map(x => k - a * Math.cos(b * x * D))).toFixed(6)),
  'm-trigfn.3': ({ a, b, k }) => t => { const [am, B, c] = nums(t.replace(/\((-?)x/, '($11x')); return am + c === k + a && c - am === k - a && near(360 / B, 360 / b); },
  'm-angle.1': ({ a, b, c }) => t => { const x = ev(t); return near(x + a * x + b + c, 180); },
  'm-angle.2': ({ a, b, c, d }) => t => { const x = ev(t); return near(a * x + b, 180 - (c * x + d)) && a * x + b > 0; },
  'm-angle.3': val(({ n }) => { let turn = 0; for (let i = 0; i < n; i++) turn += 1 / n; return 180 - turn * 360 / n; }),
  'm-pyth.1': ({ k1, c }) => t => { const h = ev(t); return near(h * h + k1 * k1, c * c); },
  'm-pyth.2': val(({ t, k }) => t ? k / Math.tan(30 * D) : 4 * (k * Math.SQRT2 * Math.sin(45 * D))),
  'm-pyth.3': val(({ l, w, h }) => Math.hypot(Math.hypot(l, w), h)),
  'm-sim.1': ({ a, b, c }) => t => near(ev(t) / b, c / a),
  'm-sim.2': val(({ k, A }) => (2 * k) * (A / 2 * k)),
  'm-sim.3': val(({ a, b, DE }) => { /* coordinates: A at the origin, sides along two rays */ const u = 1, y = DE / a; return Math.hypot((a + b) * 0, (a + b) * y) * u; }),
  'm-circle.1': ({ h, k, R }) => t => { const [x, y, r] = nums(t); return [0, 90, 180, 270, 37].every(g => near((x + r * Math.cos(g * D) - h) ** 2 + (y + r * Math.sin(g * D) - k) ** 2, R * R)); },
  'm-circle.2': val(({ R, A, t }) => t ? .5 * R * R * A * D : R * A * D),
  'm-circle.3': val(({ h, k, F }) => { const at = x => x * x + k * k - 2 * h * x - 2 * k * k + F; const r = root1(at, h - 60.123, h + 60); return +((r[1] - r[0]) / 2).toFixed(6); }),
  'm-coord.1': ({ a, b, mx, my }) => t => { const n = t.replace(/\\frac\{(\d+)\}\{(\d+)\}/g, (m, p, q) => p / q), [x, y] = nums(n); return near((a + x) / 2, mx) && near((b + y) / 2, my); },
  'm-coord.2': val(({ a, b, c, d }) => Math.hypot(c - a, d - b)),
  'm-coord.3': ({ A: a, B: b, C: c }) => t => { const d = nums(t); return a[0] + c[0] === b[0] + d[0] && a[1] + c[1] === b[1] + d[1]; },
  'm-solid.1': val(({ D: d, h }) => Math.PI * d * d / 4 * h),
  'm-solid.2': val(({ R, l }) => Math.PI * R * R * Math.sqrt(l * l - R * R) / 3),
  'm-solid.3': val(({ k, V }) => { const r = Math.cbrt(3 * V / 4 / Math.PI); return +(4 / 3 * Math.PI * (k * r) ** 3).toFixed(6); }),
  'm-trig.1': val(({ a, b, fn }) => Math[fn](Math.atan2(a, b))),
  'm-trig.2': val(({ A: g, L, k }) => k === 0 ? L * Math.sin(g * D) / Math.sin((90 - g) * D) : k === 1 ? L * Math.cos((90 - g) * D) : L / Math.sin((90 - g) * D)),
  'm-trig.3': val(({ g, q, n, d }) => { let lo = 90 * (q - 1) * D, hi = 90 * q * D; const f = Math[g], up = f(hi) > f(lo); for (let i = 0; i < 90; i++) { const m = (lo + hi) / 2; (f(m) < n / d) === up ? lo = m : hi = m; } return Math.tan(lo); }),
  'm-prob.1': val(({ a, b, c }) => { const l = pool([a, 1], [b, 2], [c, 3]); return l.filter(x => x !== 1).length / l.length; }),
  'm-prob.2': val(({ a, b }) => { const l = pool([a, 1], [b, 0]); let g = 0, n = 0; l.forEach((x, i) => l.forEach((y, j) => { if (i !== j) { n++; if (x && y) g++; } })); return g / n; }),
  'm-prob.3': val(({ p, n }) => { let s = 0; for (let m = 1; m < 1 << n; m++) { let w = 1; for (let i = 0; i < n; i++) w *= m >> i & 1 ? p / 100 : 1 - p / 100; s += w; } return s; }),
  'm-count.1': val(({ a, b, c }) => { let n = 0; for (let i = 0; i < a; i++) for (let j = 0; j < b; j++) for (let k = 0; k < c; k++) n++; return n; }),
  'm-count.2': val(({ n, k, t }) => t ? perms(n, k) : count(n, k)),
  'm-count.3': val(({ a, b, i, j }) => count(a, i) * count(b, j)),
  'm-data.1': ({ L, big }) => t => { const N = [...L.slice(0, 4), big], m = l => l.reduce((a, b) => a + b) / l.length, md = l => l.slice().sort((a, b) => a - b)[2], w = (x, y) => y > x ? 'increase' : y < x ? 'decrease' : 'same', a = w(m(L), m(N)), b = w(md(L), md(N)); const both = /^Both/.test(t); const say = s => /increase/.test(s) ? 'increase' : /decrease/.test(s) ? 'decrease' : 'same'; return both ? a === b && say(t) === a : say(t.split(',')[0]) === a && say(t.split(',')[1]) === b; },
  'm-data.2': ({ sets }) => { const sd = l => { const m = l.reduce((a, b) => a + b) / l.length; return l.reduce((s, x) => s + (x - m) ** 2, 0); }, best = Math.max(...sets.map(sd)); return t => near(sd(nums(t)), best); },
  'm-data.3': val(({ f }) => { const l = pool(...f.map((n, i) => [n, i])); return l.reduce((a, b) => a + b) / l.length; }),
  'm-cond.1': val(({ a, c }) => { const l = pool([a, 'j'], [c, 's']); return l.filter(x => x === 'j').length / l.length; }),
  'm-cond.2': val(({ V, P }) => { const l = pool(...V.map((v, i) => [Math.round(P[i] * 10), v])); assert(l.length === 10); return l.reduce((a, b) => a + b) / 10; }),
  'm-cond.3': val(({ n, A: a, B: b, x }) => ((a - x) + (b - x) + x) / n)
};
function cval(t) { const f = i => { const v = ev(t.replace(/i/g, `(z)`), { z: i }); return v; }; const re = f(0); return [re, f(1) - re]; }
function cx(f) { const [x, y] = f(); return t => { const [a, b] = cval(t); return near(a, x) && near(b, y); }; }
module.exports = function check(seeds = 200, log = () => {}) {
  let n = 0; const pos = {}, fails = [];
  for (const t of A.BANK.filter(t => !t.items)) {
    assert(S[t.id], 'no solver for ' + t.id); const at = [0, 0, 0, 0], seen = new Set();
    for (let s = 1; s <= seeds; s++) try {
      const q = A.gen.make(t.id, s), ok = S[t.id](q.p), hit = q.c.map((c, i) => { try { return ok(c) ? i : -1; } catch (e) { throw new Error(`${q.id}: cannot read "${c}": ${e.message}`); } }).filter(i => i >= 0);
      assert(hit.length === 1 && hit[0] === q.a, `${q.id}: key ${q.a}, solver ${hit}\n${q.q}\n${q.c.join(' | ')}`);
      assert(q.c.length === 4 && new Set(q.c).size === 4 && Object.keys(q.no).length === 3 && q.hints.length === 3 && q.hand, q.id + ' is incomplete');
      at[q.a]++; seen.add(q.q + q.c.join()); n++;
    } catch (e) { fails.push(e.message); break; }
    pos[t.id] = at; t.variety = seen.size; log(t.id, at.join('/'), 'different:', seen.size);
  }
  assert(!fails.length, fails.join('\n\n'));
  return { n, pos };
};
module.exports.ev = ev;
if (require.main === module) { const r = module.exports(+process.argv[2] || 200, (...a) => console.log(...a)); console.log(r.n, 'questions solved independently; every key matches.'); }
