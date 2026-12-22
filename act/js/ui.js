/* Small rendering helpers shared by every screen. */
window.ACT = window.ACT || {};
{
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tex = t => { try { return window.katex.renderToString(t, { throwOnError: false, output: 'htmlAndMathml', trust: false }); } catch (e) { return '<code>' + esc(t) + '</code>'; } };
/* App-authored text: may hold HTML, $math$, and \$ for a dollar sign. */
function rich(s) {
  return String(s).replace(/\\\$/g, '\uE000').split('$').map((p, i) => i % 2 ? tex(p) : p).join('').replace(/\uE000/g, '$');
}
/* Text from Claude or the learner: escaped first, then a few safe formats. */
function md(s) {
  const math = []; const keep = t => { math.push(tex(t)); return `\uE001${math.length - 1}\uE002`; };
  let t = String(s).replace(/[\uE000-\uE002]/g, '').replace(/\\\$/g, '\uE000')
    .replace(/\$\$([\s\S]+?)\$\$/g, (_, m) => keep(m)).replace(/\\\[([\s\S]+?)\\\]/g, (_, m) => keep(m)).replace(/\\\(([\s\S]+?)\\\)/g, (_, m) => keep(m))
    .replace(/\$(?=\S)([^$\n]*?\S)\$(?!\d)/g, (_, m) => keep(m));
  t = esc(t).replace(/`([^`\n]+)`/g, '<kbd>$1</kbd>').replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>').replace(/(^|[\s(])\*([^*\n]+)\*/g, '$1<i>$2</i>');
  const out = []; let list = null;
  for (const line of t.split('\n')) {
    const li = line.match(/^\s*(?:[-*•]|(\d+)[.)])\s+(.*)/);
    if (li) { const k = li[1] ? 'ol' : 'ul'; if (list !== k) { if (list) out.push(`</${list}>`); out.push(li[1] ? `<ol start="${li[1]}">` : '<ul>'); list = k; } out.push(`<li>${li[2]}</li>`); continue; }
    if (!line.trim()) continue;
    if (list) { out.push(`</${list}>`); list = null; }
    out.push(/^#{1,4}\s/.test(line) ? `<p><b>${line.replace(/^#+\s*/, '')}</b></p>` : `<p>${line}</p>`);
  }
  if (list) out.push(`</${list}>`);
  return out.join('').replace(/\uE001(\d+)\uE002/g, (_, i) => math[i]).replace(/\uE000/g, '$');
}
/* Plain text for prompts and copying */
function plain(s) {
  const d = new DOMParser().parseFromString(String(s).replace(/<svg[^>]*aria-label="([^"]*)"[\s\S]*?<\/svg>/g, '[Figure: $1]').replace(/<\/(p|tr|caption|table|div)>/g, '\n').replace(/<\/t[dh]>/g, ' | '), 'text/html');
  return d.body.textContent.replace(/\\\$/g, '$').replace(/\n{3,}/g, '\n\n').trim();
}
/* Passage text with {n|marked portions} and {n} locations */
function passage(st, n, whole) {
  let i = 0;
  const paras = st.paras.map(p => {
    const h = p.replace(/\{(\d+)\|([^}]*)\}/g, (_, k, t) => `<span class="ul${+k === n ? ' on' : ''}"${+k === n ? ' id="cur-mark"' : ''}>${t}<sup>${k}</sup></span>`)
      .replace(/\{(\d+)\}/g, (_, k) => `<span class="spot${+k === n ? ' on' : ''}"${+k === n ? ' id="cur-mark"' : ''}>${k}</span>`);
    if (/^<(div|table)/.test(h)) return h.startsWith('<table') ? `<div class="scroll">${h}</div>` : h;
    return st.num ? `<p class="np"><span class="pn" aria-label="Paragraph ${++i}">${i}</span>${h}</p>` : `<p>${h}</p>`;
  }).join('');
  return `<h2>${esc(st.title)}</h2>${paras}${st.fig ? `<div class="scroll">${st.fig}</div>` : ''}${st.note ? `<p class="fine">${esc(st.note)}</p>` : ''}`;
}
const mins = m => m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`;
const plural = (n, w, p) => `${n} ${n === 1 ? w : p || w + 's'}`;
const L = ['A', 'B', 'C', 'D'];
/* The printed ACT letters odd questions A to D and even questions F, G, H, J. n is the question number from 1. */
const letter = (n, i) => (n % 2 ? 'ABCD' : 'FGHJ')[i];
ACT.ui = { esc, rich, md, plain, passage, mins, plural, L, letter };
}
