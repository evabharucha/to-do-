/* Backup grapher. This is NOT Desmos. It is a small panel for when the real calculator cannot be opened.
   ACT.calc: reads typed math and evaluates it (no DOM). ACT.grapher.mount(el, lines, view): draws the panel. */
window.ACT = window.ACT || {};
{
const FN1 = ['arcsin', 'arccos', 'arctan', 'sin', 'cos', 'tan', 'sqrt', 'cbrt', 'abs', 'ln', 'log', 'floor', 'ceil', 'round', 'exp'];
const FNL = ['mean', 'median', 'min', 'max', 'total', 'count', 'stdevp', 'stdev', 'gcd', 'lcm', 'nCr', 'nPr', 'mod', 'distance', 'midpoint', 'nthroot', 'length'];
const WORDS = [...FN1, ...FNL, 'pi', 'theta'].sort((a, b) => b.length - a.length);
const fact = n => { if (n < 0 || n % 1 || n > 170) return NaN; let r = 1; for (let i = 2; i <= n; i++) r *= i; return r; };
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
const isL = Array.isArray, isP = v => v && v.pt, map1 = (f, a) => isL(a) ? a.map(x => map1(f, x)) : f(a);
const map2 = (f, a, b) => isP(a) || isP(b) ? pts(f, a, b) : isL(a) ? (isL(b) ? a.slice(0, b.length).map((x, i) => map2(f, x, b[i])) : a.map(x => map2(f, x, b))) : isL(b) ? b.map(x => map2(f, a, x)) : f(a, b);
const pts = (f, a, b) => ({ pt: 1, x: f(isP(a) ? a.x : a, isP(b) ? b.x : b), y: f(isP(a) ? a.y : a, isP(b) ? b.y : b) });
const nice = v => Math.abs(v - Math.round(v)) < 1e-9 ? Math.round(v) : v;
const flat = a => a.length === 1 && isL(a[0]) ? a[0] : a.flat();
const LISTF = {
  total: a => a.reduce((x, y) => x + y, 0), count: a => a.length, length: a => a.length, mean: a => LISTF.total(a) / a.length, min: a => Math.min(...a), max: a => Math.max(...a),
  median: a => { const s = a.slice().sort((x, y) => x - y), n = s.length; return (s[(n - 1) >> 1] + s[n >> 1]) / 2; },
  stdevp: a => { const m = LISTF.mean(a); return Math.sqrt(a.reduce((s, x) => s + (x - m) ** 2, 0) / a.length); }, stdev: a => LISTF.stdevp(a) * Math.sqrt(a.length / (a.length - 1)),
  gcd: a => a.reduce(gcd), lcm: a => a.reduce((x, y) => x * y / gcd(x, y))
};
const ARGF = { nCr: (n, k) => k > n || k < 0 ? 0 : Math.round(fact(n) / fact(k) / fact(n - k)), nPr: (n, k) => k > n ? 0 : Math.round(fact(n) / fact(n - k)), mod: (a, b) => a - b * Math.floor(a / b), nthroot: (a, n) => a < 0 && n % 2 ? -Math.pow(-a, 1 / n) : nice(Math.pow(a, 1 / n)) };
const GREEK = { '\u03c0': 'pi', '\u2212': '-', '\u00d7': '*', '\u00b7': '*', '\u00f7': '/', '\u2264': '<=', '\u2265': '>=', '\u221a': 'sqrt' };

function lex(src) {
  let s = src.replace(/[\u03c0\u2212\u00d7\u00b7\u00f7\u2264\u2265\u221a]/g, c => GREEK[c]); const out = []; let i = 0;
  while (i < s.length) {
    const r = s.slice(i); let m;
    if (/^\s/.test(r)) { i++; continue; }
    if ((m = r.match(/^\.\.\./))) { out.push({ k: '...' }); i += 3; continue; }
    if ((m = r.match(/^(\d+(\.(?!\.\.)\d*)?|\.\d+)/))) { out.push({ k: 'n', v: +m[0] }); i += m[0].length; continue; }
    if ((m = r.match(/^(<=|>=|[-+*/^()[\]{},|!=<>~%:])/))) { out.push({ k: m[0] }); i += m[0].length; continue; }
    const w = WORDS.find(x => r.startsWith(x)); if (w) { out.push({ k: 'w', v: w }); i += w.length; if (s[i] === '_') { out.push({ k: '_' }); i++; } continue; }
    if ((m = r.match(/^[a-zA-Z](_[a-zA-Z0-9]+)?/))) { out.push({ k: 'id', v: m[0] }); i += m[0].length; continue; }
    throw new Error(`"${s[i]}" is not something this grapher can read.`);
  }
  return out;
}
/* Returns a function env => value. fns: names defined as functions. */
function parser(tk, fns) {
  let p = 0, bars = 0; const at = k => tk[p] && tk[p].k === k, eat = k => { if (!at(k)) throw new Error(k === ')' ? 'A closing parenthesis is missing.' : `Expected ${k}.`); return tk[p++]; }, uses = new Set();
  const starts = () => { const t = tk[p]; return t && (['n', 'w', 'id', '(', '['].includes(t.k) || (t.k === '|' && !bars)); };
  function expr() { let a = term(); while (at('+') || at('-')) { const o = tk[p++].k, l = a, r = term(); a = o === '+' ? e => map2((x, y) => x + y, l(e), r(e)) : e => map2((x, y) => x - y, l(e), r(e)); } return a; }
  function term() {
    let a = unary();
    for (;;) { if (at('*')) { p++; const l = a, r = unary(); a = e => map2((x, y) => x * y, l(e), r(e)); } else if (at('/')) { p++; const l = a, r = unary(); a = e => map2((x, y) => x / y, l(e), r(e)); } else if (starts()) { const l = a, r = power(); a = e => map2((x, y) => x * y, l(e), r(e)); } else return a; }
  }
  function unary() { if (at('-')) { p++; const a = unary(); return e => map1(x => isP(x) ? { pt: 1, x: -x.x, y: -x.y } : -x, a(e)); } if (at('+')) { p++; return unary(); } return power(); }
  function power() { let a = atom(); for (;;) { if (at('!')) { p++; const l = a; a = e => map1(fact, l(e)); } else if (at('%')) { p++; const l = a; a = e => map1(x => x / 100, l(e)); } else break; } if (at('^')) { p++; const l = a, r = unary(); a = e => map2((x, y) => x < 0 && y % 1 ? oddRoot(x, y) : Math.pow(x, y), l(e), r(e)); } return a; }
  const oddRoot = (x, y) => { for (const d of [3, 5, 7, 9]) { const n = y * d; if (Math.abs(n - Math.round(n)) < 1e-9) return (Math.round(n) % 2 ? -1 : 1) * Math.pow(-x, y); } return NaN; };
  const args = () => { eat('('); const b = bars; bars = 0; const l = [expr()]; while (at(',')) { p++; l.push(expr()); } eat(')'); bars = b; return l; };
  function word(w) {
    if (w === 'pi') return () => Math.PI; if (w === 'theta') { uses.add('x'); return e => e.x; }
    if (w === 'log') { let base = null; if (at('_')) { p++; if (at('n')) { const v = tk[p++].v; base = () => v; } else if (at('id')) { const n = tk[p++].v; uses.add(n); base = e => look(e, n); } else { eat('{'); base = expr(); eat('}'); } } const a = args()[0]; return base ? e => map1(x => nice(Math.log(x) / Math.log(base(e))), a(e)) : e => map1(x => nice(Math.log10(x)), a(e)); }
    let pw = null; if (at('^') && ['sin', 'cos', 'tan'].includes(w)) { p++; pw = unary(); }
    if (FNL.includes(w)) { const l = args(); if (w === 'distance' || w === 'midpoint') return e => { const [a, b] = l.map(f => f(e)); return w === 'distance' ? Math.hypot(a.x - b.x, a.y - b.y) : { pt: 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }; if (ARGF[w]) return e => map2(ARGF[w], l[0](e), l[1](e)); return e => LISTF[w](flat(l.map(f => f(e)))); }
    const a = at('(') ? args()[0] : power();
    const F = { sin: e => x => clean(Math.sin(x * e.deg)), cos: e => x => clean(Math.cos(x * e.deg)), tan: e => x => { const c = clean(Math.cos(x * e.deg)); return c === 0 ? NaN : clean(Math.sin(x * e.deg)) / c; }, arcsin: e => x => Math.asin(x) / e.deg, arccos: e => x => Math.acos(x) / e.deg, arctan: e => x => Math.atan(x) / e.deg, sqrt: () => Math.sqrt, cbrt: () => Math.cbrt, abs: () => Math.abs, ln: () => Math.log, floor: () => Math.floor, ceil: () => Math.ceil, round: () => Math.round, exp: () => Math.exp }[w];
    return pw ? e => map2(Math.pow, map1(F(e), a(e)), pw(e)) : e => map1(F(e), a(e));
  }
  const clean = v => Math.abs(v) < 1e-15 ? 0 : v;
  const look = (e, n) => { if (n in e) return e[n]; if (n === 'e') return Math.E; throw new Error(`"${n}" has no value yet. Type a line such as ${n}=1.`); };
  function atom() {
    const t = tk[p]; if (!t) throw new Error('This line is not finished.');
    if (t.k === 'n') { p++; return () => t.v; }
    if (t.k === '(') { p++; const b = bars; bars = 0; const a = expr(); if (at(',')) { p++; const c = expr(); eat(')'); bars = b; return e => ({ pt: 1, x: a(e), y: c(e) }); } eat(')'); bars = b; return a; }
    if (t.k === '|') { p++; bars++; const a = expr(); eat('|'); bars--; return e => map1(Math.abs, a(e)); }
    if (t.k === '[') { p++; const l = []; let dots = -1; const b = bars; bars = 0; while (!at(']')) { if (at('...')) { p++; dots = l.length; } else if (at(',')) p++; else l.push(expr()); if (p >= tk.length) throw new Error('A closing bracket is missing.'); } p++; bars = b;
      if (dots < 0) return e => l.map(f => f(e)); return e => { const v = l.map(f => f(e)), end = v[v.length - 1], a = v[0], d = dots > 1 ? v[1] - a : end >= a ? 1 : -1, o = []; for (let i = 0; i < 2000 && (d > 0 ? a + i * d <= end + 1e-9 : a + i * d >= end - 1e-9) && d; i++) o.push(a + i * d); return o; }; }
    if (t.k === 'w') { p++; return word(t.v); }
    if (t.k === 'id') { p++; if (fns.has(t.v)) { uses.add(t.v); const a = args(); return e => { const f = e.fn[t.v]; return map1(x => f(x), a[0](e)); }; } uses.add(t.v); return e => look(e, t.v); }
    throw new Error('Check the symbols near the end of this line.');
  }
  return { expr, uses, more: () => p < tk.length, at, next: () => tk[p++], peek: () => tk[p] };
}
const REL = ['=', '<', '>', '<=', '>='];
function cond(ps) { const l = [ps.expr()], r = []; while (ps.peek() && REL.includes(ps.peek().k)) { r.push(ps.next().k); l.push(ps.expr()); } if (!r.length) throw new Error('A restriction needs a sign such as < inside the braces.'); return e => r.every((o, i) => test(l[i](e), o, l[i + 1](e))); }
const test = (a, o, b) => o === '=' ? Math.abs(a - b) < 1e-9 : o === '<' ? a < b : o === '>' ? a > b : o === '<=' ? a <= b : a >= b;

/* Reads every line. Returns [{ kind, ... }] and a shared environment. */
function read(lines, o = {}) {
  const env = { deg: o.rad ? 1 : Math.PI / 180, fn: {} }, fns = new Set(), out = [];
  for (const s of lines) { const m = s.match(/^\s*([a-zA-Z](?:_[a-zA-Z0-9]+)?)\s*\(\s*([a-z])\s*\)\s*=/); if (m && !['x', 'y'].includes(m[1])) fns.add(m[1]); }
  const defs = [];
  lines.forEach((s, i) => { const L = { s, i, kind: 'none' }; out.push(L); if (!s.trim()) return;
    try {
      let tk = lex(s); if (tk.some(t => t.k === '~')) throw new Error('This backup cannot do regressions. Open the real Desmos calculator for that.');
      if (tk[0].k === 'id' && fns.has(tk[0].v) && tk[1] && tk[1].k === '(' && tk[2] && tk[2].k === 'id' && tk[3] && tk[3].k === ')' && tk[4] && tk[4].k === '=') { L.fname = tk[0].v; L.arg = tk[2].v; tk = tk.slice(5); }
      const ps = parser(tk, fns), sides = [ps.expr()], rel = []; L.uses = ps.uses; const one = tk.length > 2 && tk[0].k === 'id' && tk[1].k === '=' ? tk[0].v : null;
      while (ps.peek() && REL.includes(ps.peek().k)) { rel.push(ps.next().k); sides.push(ps.expr()); }
      const conds = []; while (ps.at('{')) { ps.next(); conds.push(cond(ps)); if (!ps.at('}')) throw new Error('A closing brace is missing.'); ps.next(); if (ps.at(',')) ps.next(); }
      if (ps.more()) throw new Error('Check the symbols near the end of this line.');
      const ok = e => conds.every(c => c(e)), wrap = f => conds.length ? e => ok(e) ? f(e) : NaN : f; Object.assign(L, { sides, rel, ok, conds: conds.length });
      if (L.fname) { const f = wrap(sides[0]), a = L.arg; env.fn[L.fname] = v => f(Object.assign(Object.create(env), { [a]: v })); L.kind = 'curve'; L.f = env.fn[L.fname]; L.lazy = 1; }
      else if (one && one !== 'x' && one !== 'y' && rel.length === 1 && !ps.uses.has('x') && !ps.uses.has('y')) { L.kind = 'def'; L.name = one; defs.push(L); }
      else if (one === 'y' && rel.length === 1 && tk.filter(t => t.k === 'id' && t.v === 'y').length === 1) { const f = wrap(sides[1]); L.kind = 'curve'; L.f = v => f(Object.assign(Object.create(env), { x: v })); }
      else if (!rel.length && ps.uses.has('x') && !ps.uses.has('y')) { const f = wrap(sides[0]); L.kind = 'curve'; L.f = v => f(Object.assign(Object.create(env), { x: v })); }
      else if (rel.length) { L.kind = rel.every(r => r === '=') ? 'eq' : 'ineq'; const E = () => Object.create(env); L.g = (x, y) => { const e = E(); e.x = x; e.y = y; if (!ok(e)) return NaN; return sides[0](e) - sides[1](e); }; L.t = (x, y) => { const e = E(); e.x = x; e.y = y; return ok(e) && rel.every((r, k) => test(sides[k](e), r, sides[k + 1](e))); }; L.noY = !ps.uses.has('y'); L.gs = rel.map((r, k) => (x, y) => { const e = E(); e.x = x; e.y = y; return sides[k](e) - sides[k + 1](e); }); }
      else L.kind = 'value';
    } catch (e) { L.kind = 'error'; L.msg = e.message; }
  });
  for (let pass = 0; pass <= defs.length; pass++) for (const L of defs) try { env[L.name] = L.sides[1](env); L.value = env[L.name]; L.msg = null; L.kind = 'def'; } catch (e) { if (pass === defs.length) { L.kind = 'error'; L.msg = e.message; } }
  for (const L of out) try { if (L.kind === 'value') L.value = L.sides[0](env); if (L.kind === 'curve') L.f(.731); if (L.kind === 'eq' || L.kind === 'ineq') L.g(.731, .417); } catch (e) { L.kind = 'error'; L.msg = /has no value/.test(e.message) ? e.message : 'This line cannot be worked out.'; }
  return { lines: out, env };
}
const show = v => isP(v) ? `(${show(v.x)}, ${show(v.y)})` : isL(v) ? `[${v.slice(0, 12).map(show).join(', ')}${v.length > 12 ? ', …' : ''}]` : typeof v !== 'number' || isNaN(v) ? 'undefined' : !isFinite(v) ? 'infinity' : String(Math.abs(v) >= 1e10 || (v && Math.abs(v) < 1e-6) ? v.toExponential(5) : +v.toFixed(Math.abs(v) < 1 ? 8 : 6));

/* Zeros of g on [a, b], ignoring jumps */
function zeros(g, a, b, n = 900) { const o = [], h = (b - a) / n; let x0 = a, y0 = g(a); for (let i = 1; i <= n; i++) { const x1 = a + i * h, y1 = g(x1); if (y0 === 0) o.push(x0); else if (y0 * y1 < 0) { let l = x0, r = x1, fl = y0; for (let k = 0; k < 60; k++) { const m = (l + r) / 2, fm = g(m); if (fl * fm <= 0) r = m; else { l = m; fl = fm; } } if (Math.abs(g(l)) < Math.max(1e-6, Math.min(Math.abs(y0), Math.abs(y1)))) o.push((l + r) / 2); } x0 = x1; y0 = y1; } if (y0 === 0) o.push(x0); return o.filter((x, i) => !i || x - o[i - 1] > h / 3); }
/* High and low points, including ones that only touch the axis */
function turns(f, a, b, n = 900) { const o = [], h = (b - a) / n; for (let i = 1; i < n; i++) { const x = a + i * h, y0 = f(x - h), y = f(x), y1 = f(x + h); if (![y0, y, y1].every(isFinite)) continue; const s = y > y0 && y >= y1 ? 1 : y < y0 && y <= y1 ? -1 : 0; if (!s) continue; let l = x - h, r = x + h; for (let k = 0; k < 70; k++) { const m1 = l + (r - l) / 3, m2 = r - (r - l) / 3; if (s * f(m1) < s * f(m2)) l = m1; else r = m2; } const X = (l + r) / 2, Y = f(X); if (Math.abs(Y - y) < 50 * Math.abs(h) + Math.abs(y) && isFinite(Y)) o.push([X, Y]); } return o; }
/* Points of interest for the lines in a window [x0, x1] */
function interest(R, x0, x1) {
  const cs = R.lines.filter(l => l.kind === 'curve' && !l.off).slice(0, 6), o = [], add = (x, y, t) => { if (!isFinite(x) || !isFinite(y)) return; x = Math.abs(x) < 1e-9 ? 0 : x; y = Math.abs(y) < 1e-9 ? 0 : y; if (!o.some(p => Math.abs(p.x - x) < (x1 - x0) * 1e-5 && Math.abs(p.y - y) < 1e-5 * (1 + Math.abs(y)))) o.push({ x, y, t }); };
  cs.forEach((c, i) => { cs.slice(i + 1).forEach(d => zeros(x => c.f(x) - d.f(x), x0, x1).forEach(x => add(x, c.f(x), 'crossing point'))); });
  for (const c of cs) { turns(c.f, x0, x1).forEach(([x, y]) => add(+x.toFixed(6), y, 'high or low point')); zeros(c.f, x0, x1).forEach(x => add(x, 0, 'x-intercept')); if (x0 <= 0 && x1 >= 0) add(0, c.f(0), 'y-intercept'); }
  for (const l of R.lines) if (l.kind === 'eq' && l.noY && !l.off) { l.roots = zeros(x => l.g(x, 0), x0, x1); if (!l.roots.length) l.roots = turns(x => Math.abs(l.g(x, 0)), x0, x1).filter(t => t[1] < 1e-9).map(t => +t[0].toFixed(6)); }
  return o.slice(0, 40);
}
ACT.calc = { read, show, zeros, turns, interest, value: (s, o) => { const l = read([].concat(s), o).lines, x = l[l.length - 1]; if (x.kind === 'error') throw new Error(x.msg); return x.value; } };

/* ---------- Panel ---------- */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const step = r => { const p = Math.pow(10, Math.floor(Math.log10(r))), m = r / p; return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p; };
/* Draws lines on a canvas. Used by the panel and by the small pictures in Desmos Academy. */
function draw(cv, R, w, hot) {
  const r = cv.getBoundingClientRect(), W = r.width, H = r.height, dpr = Math.min(3, window.devicePixelRatio || 1); if (!W) return; cv.width = W * dpr; cv.height = H * dpr;
  const g = cv.getContext('2d'), cs = getComputedStyle(cv), v = n => { const d = document.createElement('i'); d.style.color = `var(${n})`; cv.parentNode.append(d); const c = getComputedStyle(d).color; d.remove(); return c; }, ink = cs.color, rule = v('--rule'), cols = [v('--act'), v('--g2'), v('--good'), v('--g4')];
  const X = x => (x - w[0]) / (w[1] - w[0]) * W, Y = y => H - (y - w[2]) / (w[3] - w[2]) * H, ix = p => w[0] + p / W * (w[1] - w[0]), iy = p => w[2] + (H - p) / H * (w[3] - w[2]);
  g.scale(dpr, dpr); g.clearRect(0, 0, W, H); g.font = `13px ${cs.fontFamily}`;
  const sx = step((w[1] - w[0]) / Math.max(3, W / 75)), sy = step((w[3] - w[2]) / Math.max(3, H / 55)), lab = x => String(+x.toPrecision(10));
  g.lineWidth = 1; g.strokeStyle = rule; g.beginPath(); for (let x = Math.ceil(w[0] / sx) * sx; x <= w[1]; x += sx) { g.moveTo(X(x), 0); g.lineTo(X(x), H); } for (let y = Math.ceil(w[2] / sy) * sy; y <= w[3]; y += sy) { g.moveTo(0, Y(y)); g.lineTo(W, Y(y)); } g.stroke();
  g.strokeStyle = ink; g.lineWidth = 1.5; g.beginPath(); g.moveTo(X(0), 0); g.lineTo(X(0), H); g.moveTo(0, Y(0)); g.lineTo(W, Y(0)); g.stroke();
  let n = 0;
  for (const L of R.lines) {
    if (L.off || !['curve', 'eq', 'ineq', 'value'].includes(L.kind)) continue; const c = L.color = cols[n++ % cols.length]; g.strokeStyle = g.fillStyle = c; g.lineWidth = 2.6; g.setLineDash([]);
    if (L.kind === 'value') { const l = isL(L.value) ? L.value : [L.value]; l.filter(isP).forEach(p => { g.beginPath(); g.arc(X(p.x), Y(p.y), 5, 0, 7); g.fill(); }); continue; }
    if (L.kind === 'curve') { g.beginPath(); let on = false, py = 0; for (let p = 0; p <= W; p += .5) { const y = L.f(ix(p)), q = Y(y); if (!isFinite(y) || isL(y)) { on = false; continue; } if (on && Math.abs(q - py) > H * 1.5 && (q < 0) !== (py < 0)) on = false; on ? g.lineTo(p, Math.max(-1e4, Math.min(1e4, q))) : g.moveTo(p, Math.max(-1e4, Math.min(1e4, q))); on = true; py = q; } g.stroke(); continue; }
    if (L.kind === 'ineq') { g.globalAlpha = .2; const k = 3; for (let a = 0; a < W; a += k) for (let b = 0; b < H; b += k) if (L.t(ix(a + k / 2), iy(b + k / 2))) g.fillRect(a, b, k, k); g.globalAlpha = 1; }
    (L.gs || [L.g]).forEach((f, k) => { const strict = L.kind === 'ineq' && L.rel[k].length === 1; g.setLineDash(strict ? [7, 6] : []);
      if (L.noY) { g.beginPath(); (L.kind === 'eq' && L.roots || zeros(x => f(x, 0), w[0], w[1])).forEach(x => { g.moveTo(X(x), 0); g.lineTo(X(x), H); }); g.stroke(); return; }
      march(f, W, H, ix, iy, strict, g); });
    g.setLineDash([]);
  }
  g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'top'; const ay = Math.max(2, Math.min(H - 16, Y(0) + 4)), ax = Math.max(26, Math.min(W - 4, X(0) - 5)); const halo = (t, x, y) => { g.lineWidth = 4; g.strokeStyle = v2; g.strokeText(t, x, y); g.fillText(t, x, y); }, v2 = v('--bg');
  for (let x = Math.ceil(w[0] / sx) * sx; x <= w[1]; x += sx) if (Math.abs(x) > sx / 2 && X(x) > 14 && X(x) < W - 14) halo(lab(x), X(x), ay);
  g.textAlign = 'right'; g.textBaseline = 'middle'; for (let y = Math.ceil(w[2] / sy) * sy; y <= w[3]; y += sy) if (Math.abs(y) > sy / 2 && Y(y) > 8 && Y(y) < H - 8) halo(lab(y), ax, Y(y));
  (R.poi || []).forEach((p, i) => { const a = X(p.x), b = Y(p.y); if (a < 0 || a > W || b < 0 || b > H) return; g.beginPath(); g.arc(a, b, i === hot ? 6.5 : 4.5, 0, 7); g.fillStyle = i === hot ? ink : v('--mute'); g.fill(); if (i === hot) { const t = `(${show(+p.x.toFixed(3))}, ${show(+p.y.toFixed(3))})`; g.font = `600 15px ${cs.fontFamily}`; const tw = g.measureText(t).width, tx = Math.max(6, Math.min(W - tw - 6, a + 10)), ty = b < 34 ? b + 22 : b - 18; g.textAlign = 'left'; g.fillStyle = ink; halo(t, tx, ty); g.font = `13px ${cs.fontFamily}`; } });
}
function march(f, W, H, ix, iy, dash, g) { g.setLineDash([]);
  const k = 4, nx = Math.ceil(W / k) + 1, ny = Math.ceil(H / k) + 1; let prev = null; g.beginPath();
  for (let j = 0; j < ny; j++) { const row = new Float64Array(nx); for (let i = 0; i < nx; i++) row[i] = f(ix(i * k + .01), iy(j * k + .01)); if (prev) for (let i = 0; i + 1 < nx; i++) { const a = prev[i], b = prev[i + 1], c = row[i + 1], d = row[i], P = []; if (a * b < 0) P.push([i + a / (a - b), j - 1]); if (b * c < 0) P.push([i + 1, j - 1 + b / (b - c)]); if (d * c < 0) P.push([i + d / (d - c), j]); if (a * d < 0) P.push([i, j - 1 + a / (a - d)]); if (Math.max(Math.abs(a), Math.abs(b), Math.abs(c), Math.abs(d)) > 1e7) continue; for (let q = 0; q + 1 < P.length; q += 2) { /* dashes for a strict edge */ if (dash && (P[q][0] * k + P[q][1] * k * .37 + 1e4) % 15 > 8) continue; g.moveTo(P[q][0] * k, P[q][1] * k); g.lineTo(P[q + 1][0] * k, P[q + 1][1] * k); } } prev = row; }
  g.stroke();
}
let nth = 0;
function mount(el, start, view) {
  const id = 'g' + ++nth; let lines = (start && start.length ? start : ['']).slice(0, 8), w = (view || [-10, 10, -10, 10]).slice(), rad = false, hot = -1, R = null, cv, raf = 0; const slid = {};
  const W0 = w.slice();
  el.className = 'grapher';
  el.innerHTML = `<div class="g-head"><b>Backup grapher</b><span>This is not Desmos.</span></div><div class="g-body"><div class="g-lines"></div><div class="g-view"><div class="g-stage"><canvas role="img" aria-label="Graph of the lines you typed" tabindex="0"></canvas></div><div class="g-tools"><button type="button" data-g="in" aria-label="Zoom in">+</button><button type="button" data-g="out" aria-label="Zoom out">&minus;</button><button type="button" data-g="home">Reset view</button><button type="button" data-g="deg"></button></div></div></div><p class="fine g-poi" role="status"></p>`;
  cv = el.querySelector('canvas'); const box = el.querySelector('.g-lines'), say = el.querySelector('.g-poi');
  const fit = () => { const r = cv.getBoundingClientRect(); if (r.width && !view) { const h = (w[1] - w[0]) * r.height / r.width / 2, m = (w[2] + w[3]) / 2; w[2] = m - h; w[3] = m + h; } };
  function rows() {
    box.innerHTML = lines.map((s, i) => `<div class="g-line"><label class="sr" for="${id}-${i}">Line ${i + 1}</label><span class="g-dot" data-dot="${i}"></span><input id="${id}-${i}" data-i="${i}" value="${esc(s)}" placeholder="${i ? '' : 'Type y=2x+1'}" autocomplete="off" autocapitalize="off" spellcheck="false" inputmode="text"><button type="button" data-g="del" data-i="${i}" aria-label="Delete line ${i + 1}">&times;</button><output data-out="${i}"></output></div>`).join('') + (lines.length < 8 ? '<button type="button" class="link" data-g="add">Add a line</button>' : '');
  }
  function calc() { R = read(lines, { rad }); R.poi = interest(R, w[0], w[1]); hot = -1; paint(); }
  function paint() {
    cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { draw(cv, R, w, hot);
      R.lines.forEach((L, i) => { const o = box.querySelector(`[data-out="${i}"]`), d = box.querySelector(`[data-dot="${i}"]`); if (!o) return; d.style.background = ['curve', 'eq', 'ineq'].includes(L.kind) || L.kind === 'value' && (isP(L.value) || isL(L.value) && isP(L.value[0])) ? L.color : 'transparent';
        const slide = L.kind === 'def' && /^\s*[a-zA-Z]\w*\s*=\s*-?[\d.]+\s*$/.test(L.s); if (slide && !o.querySelector('input')) o.innerHTML = `<input type="range" data-slide="${i}" aria-label="Value of ${esc(L.name)}" min="${Math.min(-10, Math.floor(L.value * 2))}" max="${Math.max(10, Math.ceil(L.value * 2))}" step="0.1" value="${L.value}">`;
        else if (!slide) o.textContent = L.kind === 'error' ? L.msg : L.kind === 'value' || L.kind === 'def' ? '= ' + show(L.value) : L.kind === 'eq' && L.noY ? (L.roots && L.roots.length ? 'x = ' + L.roots.slice(0, 6).map(x => show(+x.toFixed(5))).join(', ') : 'No solution in this window') : ''; });
      const p = R.poi[hot]; say.textContent = p ? `${p.t[0].toUpperCase() + p.t.slice(1)}: (${show(+p.x.toFixed(4))}, ${show(+p.y.toFixed(4))})` : R.poi.length ? 'Click a gray point to see its coordinates. Drag to move. Use + and - to zoom.' : 'Drag to move. Use + and - to zoom.';
      el.querySelector('[data-g=deg]').textContent = rad ? 'Radians' : 'Degrees'; });
  }
  function zoom(k, cx, cy) { cx = cx ?? (w[0] + w[1]) / 2; cy = cy ?? (w[2] + w[3]) / 2; const n = [cx + (w[0] - cx) * k, cx + (w[1] - cx) * k, cy + (w[2] - cy) * k, cy + (w[3] - cy) * k]; if (n[1] - n[0] < 1e-3 || n[1] - n[0] > 1e6) return; w = n; calc(); }
  el.addEventListener('click', e => { const b = e.target.closest('[data-g]'); if (!b) return; const k = b.dataset.g; if (k === 'in') zoom(.5); if (k === 'out') zoom(2); if (k === 'home') { w = W0.slice(); fit(); calc(); } if (k === 'deg') { rad = !rad; calc(); } if (k === 'add') { lines.push(''); rows(); calc(); box.querySelectorAll('.g-line input[data-i]')[lines.length - 1].focus(); } if (k === 'del') { lines.splice(+b.dataset.i, 1); if (!lines.length) lines = ['']; rows(); calc(); } });
  el.addEventListener('input', e => { const t = e.target; if (t.dataset.slide != null) { const i = +t.dataset.slide; lines[i] = lines[i].replace(/=.*/, '=' + t.value); box.querySelector(`#${id}-${i}`).value = lines[i]; calc(); return; } if (t.dataset.i != null) { lines[+t.dataset.i] = t.value; const o = box.querySelector(`[data-out="${t.dataset.i}"]`); o.innerHTML = ''; calc(); } });
  el.addEventListener('keydown', e => { if (e.target.dataset.i != null && e.key === 'Enter') { e.preventDefault(); const i = +e.target.dataset.i; if (lines.length < 8) { lines.splice(i + 1, 0, ''); rows(); calc(); box.querySelector(`#${id}-${i + 1}`).focus(); } } if (e.target === cv) { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key]; if (d) { e.preventDefault(); e.stopPropagation(); const a = (w[1] - w[0]) / 10 * d[0], b = (w[3] - w[2]) / 10 * d[1]; w = [w[0] + a, w[1] + a, w[2] + b, w[3] + b]; calc(); } else if (e.key === '+' || e.key === '=') zoom(.5); else if (e.key === '-') zoom(2); } });
  let drag = null; const pos = e => { const r = cv.getBoundingClientRect(); return [w[0] + (e.clientX - r.left) / r.width * (w[1] - w[0]), w[3] - (e.clientY - r.top) / r.height * (w[3] - w[2]), r]; };
  cv.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, w: w.slice(), moved: false }; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (!drag) return; const r = cv.getBoundingClientRect(), dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.hypot(dx, dy) > 4) drag.moved = true; if (!drag.moved) return; const a = -dx / r.width * (drag.w[1] - drag.w[0]), b = dy / r.height * (drag.w[3] - drag.w[2]); w = [drag.w[0] + a, drag.w[1] + a, drag.w[2] + b, drag.w[3] + b]; hot = -1; paint(); });
  cv.addEventListener('pointerup', e => { if (!drag) return; const m = drag.moved; drag = null; if (m) return calc(); const r = cv.getBoundingClientRect(); let b = 26, h = -1; R.poi.forEach((p, i) => { const d = Math.hypot((p.x - w[0]) / (w[1] - w[0]) * r.width - (e.clientX - r.left), (w[3] - p.y) / (w[3] - w[2]) * r.height - (e.clientY - r.top)); if (d < b) { b = d; h = i; } }); hot = h; paint(); });
  cv.addEventListener('wheel', e => { if (!e.ctrlKey && document.activeElement !== cv) return; e.preventDefault(); const [x, y] = pos(e); zoom(e.deltaY > 0 ? 1.25 : .8, x, y); }, { passive: false });
  rows(); requestAnimationFrame(() => { fit(); calc(); });
  if (window.ResizeObserver) new ResizeObserver(() => R && paint()).observe(cv);
}
/* A still picture of what a set of lines looks like */
function still(cv, lines, w, pt, sq) { if (sq) { const r = cv.getBoundingClientRect(), h = (w[3] - w[2]) / 2 * r.width / r.height, m = (w[0] + w[1]) / 2; w = [m - h, m + h, w[2], w[3]]; } const R = read(lines, {}); R.poi = pt ? [{ x: pt[0], y: pt[1], t: '' }] : []; interest(R, w[0], w[1]); draw(cv, R, w, pt ? 0 : -1); }
ACT.grapher = { mount, still };
}
