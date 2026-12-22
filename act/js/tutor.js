/* Live tutor. Uses Claude through the page when that is allowed; otherwise offers the same request to copy. */
window.ACT = window.ACT || {};
{
const { esc, md } = ACT.ui;
let sample = null, state = 'wait';
const RULES = `You are a patient ACT tutor inside a study app. The student is a complete beginner who may have gaps in basic math and grammar, is taking the current ACT (four answer choices, no guessing penalty), and is aiming for a 33.
Rules:
- Use plain English and short sentences. Define any term the first time you use it.
- Keep each reply under 180 words unless the student asks for more.
- Write math as $...$ with LaTeX inside, and write money as \\$5 with a backslash.
- For a practice question, give four choices labeled A to D, do NOT reveal the answer, and wait for the student's reply. When the student asks for help, give a hint before the answer.
- Work out every answer carefully before you state it. If you are unsure of something, say so.
- Never copy real ACT questions. Never promise a score.
- When you mention Desmos, use the ACT version: it starts in degrees and has no csc, sec, or cot.`;
const ready = (async () => {
  try { sample = window.claude && window.claude.use ? await window.claude.use('sample') : null; } catch (e) { sample = null; }
  state = sample ? 'on' : 'off'; document.querySelectorAll('.tutor').forEach(t => t._sync && t._sync());
})();

/* mount(el, { context, prompts:[{label, text}], placeholder }) */
function mount(el, o) {
  const turns = []; let ctl = null, run = 0;
  el.className = 'tutor';
  el.innerHTML = `<h3>Tutor</h3><p class="fine tnote"></p><div class="chips">${o.prompts.map((p, i) => `<button type="button" class="chip" data-p="${i}">${esc(p.label)}</button>`).join('')}</div>
    <div class="talk" aria-live="polite"></div>
    <form class="ask"><label class="sr" for="tutor-in">Ask the tutor</label><textarea id="tutor-in" rows="2" placeholder="${esc(o.placeholder || 'Ask anything about this')}"></textarea><button class="btn" type="submit">Ask</button></form>
    <div class="row"><button type="button" class="link" data-copy>Copy this to paste into a Claude chat</button><span class="fine" data-said role="status"></span></div>`;
  const talk = el.querySelector('.talk'), ta = el.querySelector('textarea'), form = el.querySelector('form'), said = el.querySelector('[data-said]');
  el._sync = () => {
    const off = state === 'off';
    form.hidden = off;
    el.querySelector('.tnote').textContent = off ? 'The live tutor is not available here. Each button copies a ready-made request that you can paste into a Claude chat.'
      : 'Written live by Claude, so it can make mistakes. If an answer looks wrong, check it against the explanation above.';
  };
  el._sync();
  const full = text => `${RULES}\n\n${o.context()}\n\nStudent: ${text}`;
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); said.textContent = 'Copied. Paste it into a Claude chat.'; }
    catch (e) {
      let box = el.querySelector('.copybox'); if (!box) { box = document.createElement('textarea'); box.className = 'copybox'; box.rows = 6; box.readOnly = true; box.setAttribute('aria-label', 'Text to copy'); el.append(box); }
      box.value = text; box.focus(); box.select(); said.textContent = 'Select the text below and copy it.';
    }
  }
  function bubble(who, html) { const d = document.createElement('div'); d.className = 'say ' + who; d.innerHTML = html; talk.append(d); return d; }
  async function ask(text) {
    await ready;
    if (!sample) return copy(full(text));
    if (ctl) ctl.abort();
    const mine = ++run; ctl = new AbortController();
    bubble('me', `<p>${esc(text)}</p>`);
    turns.push({ role: 'user', content: turns.length ? text : full(text) });
    const d = bubble('claude', '<p class="fine">Thinking…</p>');
    d.scrollIntoView({ block: 'nearest' });
    try {
      const r = await sample(turns.slice(), { signal: ctl.signal, modelTier: 'complex', cache: false, onText: t => { if (mine === run && t.text) d.innerHTML = md(t.text); } });
      if (mine !== run) return;
      d.innerHTML = md(r.text) + (r.truncated ? '<p class="fine">This reply was cut short. Ask the tutor to continue.</p>' : '');
      turns.push({ role: 'assistant', content: r.text });
    } catch (e) {
      if (mine !== run) { d.remove(); return; }
      turns.pop();
      if (e && e.code === 'not_granted') { state = 'off'; sample = null; el._sync(); }
      d.innerHTML = `<p>${e && e.code === 'rate_limited' ? 'The tutor has reached its limit for now. Try again in a little while.' : 'The tutor could not answer just now.'} You can also copy this question into a Claude chat with the button below.</p>`;
    }
  }
  el.addEventListener('click', e => {
    const p = e.target.closest('[data-p]'); if (p) return void ask(o.prompts[+p.dataset.p].text);
    if (e.target.closest('[data-copy]')) copy(full(ta.value.trim() || (turns.length ? turns.filter(t => t.role === 'user').slice(-1)[0].content.split('\nStudent: ').pop() : o.prompts[0].text)));
  });
  form.addEventListener('submit', e => { e.preventDefault(); const v = ta.value.trim(); if (v) { ta.value = ''; ask(v); } });
  ta.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); form.requestSubmit(); } });
}
ACT.tutor = { mount };
}
