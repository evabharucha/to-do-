/* Saved progress.
   Shape: buckets of records. Each record is { v: value, t: time saved in ms }.
   Every change is written to this browser first, then copied to the viewer's private
   database area when the page runs on claude.ai. Two copies are merged record by record and
   the newer record wins, so neither a second device nor an app update can wipe progress.
   Rules for future versions: never rename a bucket or key, never drop a bucket you do not know. */
window.ACT = window.ACT || {};
{
const PREFIX = 'road33:1:';
const data = {}, listeners = new Set(), failed = { local: false };
let coll = null, cloudReady = false, cloud = 'connecting', lastCloud = 0;
const remote = {}, busy = {}, timers = {};

function readLocal() {
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k.startsWith(PREFIX)) continue;
      try { merge(k.slice(PREFIX.length), JSON.parse(localStorage.getItem(k))); } catch (e) { /* skip one bad record, keep the rest */ }
    }
  } catch (e) { failed.local = true; }
}
function writeLocal(b) {
  try { localStorage.setItem(PREFIX + b, JSON.stringify(data[b])); failed.local = false; }
  catch (e) { failed.local = true; }
}
/* Newest record wins. On a tie the larger JSON wins, so that all copies agree. */
function newer(a, b) {
  if (!a) return true;
  if (b.t !== a.t) return b.t > a.t;
  return JSON.stringify(b.v) > JSON.stringify(a.v);
}
function valid(r) { return r && typeof r === 'object' && typeof r.t === 'number' && 'v' in r; }
function merge(b, recs) {
  if (!recs || typeof recs !== 'object') return 0;
  const d = data[b] = data[b] || {}; let n = 0;
  for (const k of Object.keys(recs)) if (k !== '__proto__' && valid(recs[k]) && newer(d[k], recs[k])) { d[k] = { v: recs[k].v, t: recs[k].t }; n++; }
  return n;
}
function same(a, b) {
  const x = Object.keys(a || {}), y = Object.keys(b || {});
  return x.length === y.length && x.every(k => b[k] && a[k].t === b[k].t && JSON.stringify(a[k].v) === JSON.stringify(b[k].v));
}
function emit(why) { listeners.forEach(f => { try { f(why); } catch (e) { console.error(e); } }); }

async function push(b) {
  if (!cloudReady || !coll) return;
  if (busy[b]) { busy[b] = 2; return; }
  if (same(data[b], remote[b])) return;
  busy[b] = 1;
  const sent = JSON.parse(JSON.stringify(data[b]));
  try {
    await coll.doc(b).set({ schema: 1, json: JSON.stringify(sent) });
    remote[b] = sent; cloud = 'ok'; lastCloud = Date.now();
  } catch (e) {
    cloud = e && (e.code === 'revoked' || e.code === 'not_granted' || e.code === 'invalid_argument') ? 'off' : 'retry';
    if (cloud === 'retry') later(b, 15000 + Math.random() * 10000);
  }
  const again = busy[b] === 2; busy[b] = 0;
  emit('status');
  if (again) later(b, 400);
}
function later(b, ms) { clearTimeout(timers[b]); timers[b] = setTimeout(() => push(b), ms); }

function onRemote(snap) {
  let changed = 0;
  for (const d of snap.docs) {
    let recs; try { recs = JSON.parse(d.data().json); } catch (e) { continue; }
    remote[d.id] = recs;
    const n = merge(d.id, recs);
    if (n) { changed += n; writeLocal(d.id); }
  }
  if (!snap.metadata.fromCache) {
    /* Write back only after the server has answered, never over data we have not seen. */
    const first = !cloudReady; cloudReady = true; if (cloud !== 'retry') cloud = 'ok'; lastCloud = Date.now();
    for (const b of Object.keys(data)) if (!same(data[b], remote[b])) later(b, 300);
    if (first) setTimeout(() => emit('ready'));
  }
  emit(changed ? 'remote' : 'status');
}
async function connect() {
  if (!window.claude || !window.claude.use) { cloud = 'none'; emit('status'); emit('ready'); return; }
  const slow = setTimeout(() => { if (!cloudReady && cloud === 'connecting') { cloud = 'slow'; emit('status'); emit('ready'); } }, 10000);
  try {
    const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]);
    const id = db && user ? await user.id() : null;
    if (!id) { clearTimeout(slow); cloud = 'none'; emit('status'); emit('ready'); return; }
    coll = db.collection('data/users/' + id);
    coll.onSnapshot(s => { if (!s.metadata.fromCache) clearTimeout(slow); onRemote(s); },
      () => { clearTimeout(slow); cloudReady = false; cloud = 'off'; emit('status'); emit('ready'); });
  } catch (e) { clearTimeout(slow); cloud = 'none'; emit('status'); emit('ready'); }
}

ACT.store = {
  init() { readLocal(); connect(); },
  get(b, k) { const r = data[b] && data[b][k]; return r && r.v !== null ? r.v : undefined; },
  entries(b) { return Object.entries(data[b] || {}).filter(([, r]) => r.v !== null).map(([k, r]) => [k, r.v, r.t]); },
  buckets() { return Object.keys(data); },
  set(b, k, v) {
    const d = data[b] = data[b] || {};
    d[k] = { v: JSON.parse(JSON.stringify(v)), t: Math.max(Date.now(), d[k] ? d[k].t + 1 : 0) };
    writeLocal(b); later(b, 900); emit('local');
  },
  remove(b, k) { this.set(b, k, null); },
  on(f) { listeners.add(f); return () => listeners.delete(f); },
  status() { return { cloud, local: !failed.local, lastCloud }; },
  flush() { for (const b of Object.keys(data)) { clearTimeout(timers[b]); push(b); } },
  exportJSON() { return JSON.stringify({ app: 'Road to 33', schema: 1, exported: new Date().toISOString(), data }, null, 1); },
  /* Import only adds or updates; it never removes. Returns the number of records taken. */
  importJSON(text) {
    let o; try { o = JSON.parse(text); } catch (e) { throw new Error('This is not a valid backup file.'); }
    if (!o || o.app !== 'Road to 33' || typeof o.data !== 'object' || !o.data) throw new Error('This file is not a Road to 33 backup.');
    if (o.schema > 1) throw new Error('This backup comes from a newer version of the app.');
    let n = 0;
    for (const b of Object.keys(o.data)) {
      if (!/^[A-Za-z0-9_-]{1,80}$/.test(b)) continue;
      n += merge(b, o.data[b]); if (data[b]) { writeLocal(b); later(b, 500); }
    }
    emit('remote'); return n;
  }
};
if (window.addEventListener) {
  window.addEventListener('visibilitychange', () => { if (document.hidden) ACT.store.flush(); });
  /* Another tab in the same browser saved something. */
  window.addEventListener('storage', e => { if (e.key && e.key.startsWith(PREFIX) && e.newValue) { try { if (merge(e.key.slice(PREFIX.length), JSON.parse(e.newValue))) emit('remote'); } catch (x) { /* ignore */ } } });
}
}
