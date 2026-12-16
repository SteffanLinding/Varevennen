// Fælles liste mellem to telefoner.
// Appen er stadig offline-først: alt ligger på telefonen, og en lille server (Supabase, gratis) holder en kopi,
// så to telefoner kan flette deres ændringer. Serveren kender kun et hashet husstands-id, aldrig koden.
//
// Fletning pr. felt (3-vejs): hver telefon husker, hvordan data så ud ved sidste synkronisering ("base").
// Det, der er ændret siden da, lægges ovenpå serverens version. To telefoner kan derfor ændre hver sin ting
// samtidig uden at overskrive hinanden. Lister af tekster (fx ugens retter) flettes som mængder.
(() => {
  const CFG_KEY = 'drv-sync-cfg', ST_KEY = 'drv-sync-v1', BACKUP_KEY = 'drv-backup-before-join', KEY = 'drv-design-v1';
  const EXCLUDE = new Set(['week', 'v', 'introSet', 'nytSet', 'dishFoto', 'shop', 'katKat']); // hører til den enkelte telefon
  const SEP = '\u0001';
  const App = () => window.DRV_APP;
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const jget = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const jset = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* full or blocked */ } };

  // ---- configuration (committed in sync-config.js, or typed in on the phone)
  const cfg = () => { const f = window.DRV_SYNC_CFG || {}; const l = jget(CFG_KEY) || {}; const url = (f.url || l.url || '').replace(/\/+$/, ''); const key = f.key || l.key || ''; return url && key ? { url, key, fromFile: !!(f.url && f.key) } : null; };
  const state = () => jget(ST_KEY) || null;               // { code, base, rev, last }
  const setState = (s) => { if (s) jset(ST_KEY, s); else localStorage.removeItem(ST_KEY); };

  // ---- ids and codes
  const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const newCode = () => { const b = new Uint8Array(16); crypto.getRandomValues(b); const c = [...b].map((x) => ALPHA[x % ALPHA.length]).join(''); return c.match(/.{4}/g).join('-'); };
  const normCode = (c) => String(c || '').toUpperCase().replace(/[^A-Z0-9]/g, '').replace(/[OI01L]/g, (m) => ({ O: '0', I: '1', L: '1' }[m] || m));
  const prettyCode = (c) => normCode(c).match(/.{1,4}/g)?.join('-') || '';
  async function idOf(code) {
    const data = new TextEncoder().encode('drv1:' + normCode(code));
    const h = await crypto.subtle.digest('SHA-256', data);
    return [...new Uint8Array(h)].map((x) => x.toString(16).padStart(2, '0')).join('');
  }

  // ---- server (two functions, see delt-liste/supabase.sql)
  async function rpc(fn, args) {
    const c = cfg(); if (!c) throw new Error('nocfg');
    const r = await fetch(`${c.url}/rest/v1/rpc/${fn}`, { method: 'POST', headers: { 'Content-Type': 'application/json', apikey: c.key, Authorization: `Bearer ${c.key}` }, body: JSON.stringify(args) });
    if (!r.ok) throw new Error('http ' + r.status);
    const j = await r.json(); return Array.isArray(j) ? j[0] : j;
  }

  // ---- flatten / diff / apply
  const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
  const strArr = (v) => Array.isArray(v) && v.every((x) => typeof x === 'string');
  const keep = (v) => !(typeof v === 'string' && v.startsWith('data:') && v.length > 2000);
  function flat(o) {
    const out = new Map();
    const walk = (v, path) => {
      if (isObj(v)) { Object.keys(v).forEach((k) => { if (!path.length && EXCLUDE.has(k)) return; walk(v[k], [...path, k]); }); }
      else if (keep(v) && v !== undefined) out.set(path.join(SEP), v);
    };
    walk(o, []); return out;
  }
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  // lister, hvor rækkefølgen betyder noget (opskriftens trin): fletning pr. plads, aldrig som mængde
  const ordered = (p) => /(^|\u0001)trin$/.test(p);
  const setPath = (root, path, v) => { let o = root; for (let i = 0; i < path.length - 1; i++) { if (!isObj(o[path[i]])) o[path[i]] = {}; o = o[path[i]]; } o[path[path.length - 1]] = v; };
  const getPath = (root, path) => { let o = root; for (const k of path) { if (!isObj(o) || !(k in o)) return undefined; o = o[k]; } return o; };
  const delPath = (root, path) => { let o = root; for (let i = 0; i < path.length - 1; i++) { if (!isObj(o) || !isObj(o[path[i]])) return; o = o[path[i]]; } if (isObj(o)) delete o[path[path.length - 1]]; };
  const val = (x) => (x && x.empty ? {} : x);

  // what changed between two flat maps (b = older)
  function changes(a, b) {
    const ch = [];
    for (const [p, v] of a) { const o = b.get(p); if (o === undefined) { ch.push(strArr(v) && !ordered(p) ? { p, k: 'add', v: [...v] } : { p, k: 'set', v: val(v) }); continue; } if (same(o, v)) continue; if (strArr(v) && strArr(o) && ordered(p)) ch.push({ p, k: 'ord', v: [...v], b: [...o] }); else if (strArr(v) && strArr(o)) { const add = v.filter((x) => !o.includes(x)), rem = o.filter((x) => !v.includes(x)); if (add.length) ch.push({ p, k: 'add', v: add }); if (rem.length) ch.push({ p, k: 'rem', v: rem }); } else ch.push({ p, k: 'set', v: val(v) }); }
    for (const [p] of b) if (!a.has(p)) ch.push({ p, k: 'del' });
    return ch;
  }
  function applyChanges(root, ch) {
    ch.forEach((c) => {
      const path = c.p.split(SEP);
      if (c.k === 'set') setPath(root, path, clone(c.v));
      else if (c.k === 'del') delPath(root, path);
      else if (c.k === 'ord') { const cur = getPath(root, path); if (Array.isArray(cur) && cur.length === c.b.length && c.v.length === c.b.length) { const nx = [...cur]; c.v.forEach((x, i) => { if (x !== c.b[i]) nx[i] = x; }); setPath(root, path, nx); } else setPath(root, path, [...c.v]); }
      else { let cur = getPath(root, path); if (!Array.isArray(cur)) cur = []; cur = c.k === 'add' ? [...cur, ...c.v.filter((x) => !cur.includes(x))] : cur.filter((x) => !c.v.includes(x)); setPath(root, path, cur); }
    });
    return root;
  }
  const filtered = (o) => { const f = {}; flat(o).forEach((v, p) => setPath(f, p.split(SEP), val(v))); return f; };

  // kort besked om, hvad der kom fra den anden telefon
  function summary(chs) {
    const n = { t: 0, d: 0, x: 0, o: 0, k: 0 };
    const rec = new Set(); chs.forEach((c) => { const p = c.p.split(SEP), m = Array.isArray(c.v) ? c.v.length : 1; if (p[0] === 'weeks') { if (p[2] === 'ticks') n.t++; else if (p[2] === 'dishes') n.d += m; else n.x++; } else if (p[0] === 'opskrifter') rec.add(p[1]); else n.k++; }); n.o = rec.size;
    const pl = (k, a, b) => `${k} ${k === 1 ? a : b}`; const parts = [];
    if (n.t) parts.push(pl(n.t, 'flueben', 'flueben')); if (n.d) parts.push(`ændret i ugens retter`); if (n.x) parts.push(pl(n.x, 'vare ændret', 'varer ændret')); if (n.o) parts.push(pl(n.o, 'opskrift', 'opskrifter')); if (n.k) parts.push('varekort og indstillinger');
    return parts.join(', ') || 'noget nyt';
  }
  const badge = () => { const st = state(); if (!st || !cfg()) return ''; return `<a class="syncline no-print" href="#/profil?vis=p-sync"><span class="syncline__dot${status.ok ? '' : ' is-off'}" aria-hidden="true"></span><span>Fælles liste</span><span class="meta" data-sync-status>${esc(status.text || 'Forbundet')}</span></a>`; };

  // ---- one synchronisation
  let busy = false, again = false, timer = 0, poll = 0, applying = false;
  const status = { text: '', ok: true };
  const setStatus = (text, ok = true) => { status.text = text; status.ok = ok; document.querySelectorAll('[data-sync-status]').forEach((el) => { el.textContent = text; }); };
  const hhmm = () => new Date().toLocaleTimeString('da-DK', { hour: '2-digit', minute: '2-digit' });

  async function run() {
    const st = state(); if (!st || !cfg()) return;
    if (busy) { again = true; return; }
    busy = true;
    try {
      const id = await idOf(st.code);
      for (let attempt = 0; attempt < 5; attempt++) {
        const local1 = filtered(App().db());
        const baseFlat = flat(st.base || {}); const local1Flat = flat(local1);
        const ch = changes(local1Flat, baseFlat);
        const row = await rpc('drv_hent', { p_id: id });
        const remote = row && row.data ? row.data : {}; const rrev = row && row.rev != null ? Number(row.rev) : 0;
        const merged = applyChanges(clone(remote), ch);
        let rev = rrev, final = merged;
        if (ch.length && !same(merged, remote)) {
          const res = await rpc('drv_gem', { p_id: id, p_data: merged, p_base: rrev });
          if (!res || !res.o_ok) continue;           // someone else saved in between: try again on top of theirs
          rev = Number(res.o_rev);
        }
        // bring what is new from the other phone into this one (never over something changed while we waited)
        const mergedFlat = flat(merged); const toLocal = changes(mergedFlat, local1Flat);
        const nowFlat = flat(App().db()); const live = toLocal.filter((c) => same(nowFlat.get(c.p), local1Flat.get(c.p)) || (c.k !== 'del' && c.k !== 'set' ? true : false));
        let got = 0;
        if (live.length) { applying = true; try { applyChanges(App().db(), live); App().afterRemote(); App().save(true); got = live.length; } finally { applying = false; } }
        setState({ ...st, base: clone(final), rev, last: Date.now() });
        setStatus(`Synkroniseret kl. ${hhmm()}`);
        if (got) { App().refresh(); App().toast(`Opdateret fra den anden telefon: ${summary(live)}.`); }
        break;
      }
    } catch (e) {
      setStatus(navigator.onLine === false || /Failed to fetch|NetworkError|Load failed/.test(String(e)) ? 'Ingen forbindelse. Ændringer sendes, når der er net.' : 'Kunne ikke synkronisere lige nu. Prøver igen.', false);
    } finally { busy = false; if (again) { again = false; touch(); } }
  }

  function touch() { if (applying || !state() || !cfg()) return; clearTimeout(timer); timer = setTimeout(run, 1200); }
  function start() {
    clearInterval(poll); if (!state() || !cfg()) return;
    poll = setInterval(() => { if (!document.hidden && navigator.onLine !== false) run(); }, 6000);
    run();
  }
  document.addEventListener('visibilitychange', () => { if (!document.hidden) run(); });
  window.addEventListener('online', () => run());

  // ---- start / join / leave
  async function create() {
    const code = newCode(); setState({ code, base: {}, rev: 0, last: 0 });
    setStatus('Opretter…'); await run(); start(); return code;
  }
  async function join(codeRaw) {
    const code = prettyCode(codeRaw); if (normCode(code).length < 16) throw new Error('kort');
    const row = await rpc('drv_hent', { p_id: await idOf(code) });
    if (!row || !row.data || !Object.keys(row.data).length) throw new Error('findes ikke');
    try { localStorage.setItem(BACKUP_KEY, localStorage.getItem(KEY) || ''); } catch (e) { /* ignore */ } try { App().backup && App().backup('Før I sluttede jer til den fælles liste'); } catch (e) { /* ignore */ }
    const mine = App().db(); const next = { ...clone(row.data) };
    EXCLUDE.forEach((k) => { if (mine[k] !== undefined) next[k] = mine[k]; });
    localStorage.setItem(KEY, JSON.stringify(next));
    setState({ code, base: clone(filtered(next)), rev: Number(row.rev), last: Date.now() });
    return true;
  }
  function leave() { clearInterval(poll); setState(null); setStatus(''); }

  // ---- screens
  const inviteLink = () => { const st = state(); const c = cfg(); const base = location.href.split('#')[0]; return `${base}#/join?kode=${encodeURIComponent(st.code)}${c && !c.fromFile ? `&u=${encodeURIComponent(c.url)}&k=${encodeURIComponent(c.key)}` : ''}`; };

  function section() {
    const c = cfg(), st = state();
    let body;
    if (!c) body = `<p class="meta">Den fælles liste kræver en lille gratis server, der sættes op én gang. Vejledningen ligger i mappen <b>delt-liste</b> i appens projekt. Når den er sat op, skriver du adressen og nøglen her.</p>
      <div class="field"><label for="sy-url">Serveradresse</label><input class="input" id="sy-url" inputmode="url" autocomplete="off" placeholder="https://xxxx.supabase.co"></div>
      <div class="field"><label for="sy-key">Offentlig nøgle (anon)</label><input class="input" id="sy-key" autocomplete="off" placeholder="eyJ…"></div>
      <div class="actions"><button class="btn btn--quiet" type="button" data-sync-cfg>Gem opsætning</button></div>`;
    else if (!st) body = `<p class="meta">Del ugens lister, varekort og opskrifter mellem to telefoner. Den ene starter, den anden slutter sig til med en kode eller et link.</p>
      <div class="actions"><button class="btn btn--primary" type="button" data-sync-create>Start fælles liste</button></div>
      <div class="field"><label for="sy-code">Har du fået en kode?</label><div class="inline"><input class="input" id="sy-code" autocomplete="off" autocapitalize="characters" placeholder="XXXX-XXXX-XXXX-XXXX"><button class="btn btn--quiet" type="button" data-sync-join>Slut mig til</button></div></div>`;
    else body = `<p class="meta" data-sync-status aria-live="polite">${esc(status.text || 'Forbundet')}</p>
      <p class="meta">Jeres kode: <b class="synccode">${esc(prettyCode(st.code))}</b></p>
      <div class="actions"><button class="btn btn--primary" type="button" data-sync-invite>Send invitation</button><button class="btn btn--quiet" type="button" data-sync-now>Synkronisér nu</button><button class="btn btn--quiet" type="button" data-sync-leave>Forlad</button></div>
      <p class="meta">Koden er nøglen til jeres data. Del den kun med dem, I vil dele listen med.</p>`;
    return `<section class="section" id="p-sync" aria-labelledby="psy"><h2 id="psy">Del med en anden telefon</h2>${body}<p class="help" id="sync-help" aria-live="polite"></p></section>`;
  }

  function joinPage(q) {
    const code = prettyCode(q.get('kode') || ''); const u = q.get('u'), k = q.get('k');
    if (u && k && !(window.DRV_SYNC_CFG && window.DRV_SYNC_CFG.url)) jset(CFG_KEY, { url: u, key: k });
    return `${App().back('#/profil', 'Profil')}<div class="screen-head"><h1 tabindex="-1">Slut dig til den fælles liste</h1></div>
      <div class="notice"><p>Alt på denne telefon (retter, lister, varekort) bliver erstattet af jeres fælles liste. Der gemmes en sikkerhedskopi på telefonen først.</p></div>
      <div class="field"><label for="sy-code">Kode</label><input class="input" id="sy-code" autocomplete="off" autocapitalize="characters" value="${esc(code)}"></div>
      <div class="actions"><button class="btn btn--primary" type="button" data-sync-join>Slut mig til</button><a class="btn btn--quiet" href="#/profil">Annullér</a></div><p class="help" id="sync-help" aria-live="polite"></p>`;
  }

  const help = (t) => { const h = document.getElementById('sync-help'); if (h) h.textContent = t; };
  document.addEventListener('click', async (e) => {
    const t = e.target.closest('[data-sync-cfg],[data-sync-create],[data-sync-join],[data-sync-invite],[data-sync-now],[data-sync-leave]'); if (!t) return;
    try {
      if (t.matches('[data-sync-cfg]')) { const url = document.getElementById('sy-url').value.trim(), key = document.getElementById('sy-key').value.trim(); if (!/^https:\/\//.test(url) || key.length < 20) { help('Skriv adressen (starter med https://) og nøglen.'); return; } jset(CFG_KEY, { url, key }); App().refresh(); return; }
      if (t.matches('[data-sync-create]')) { t.disabled = true; help('Opretter…'); await create(); App().refresh(); return; }
      if (t.matches('[data-sync-join]')) { const code = document.getElementById('sy-code').value; if (!code.trim()) { help('Skriv koden.'); return; } t.disabled = true; help('Henter…'); try { await join(code); location.hash = '#/indkob'; location.reload(); } catch (err) { t.disabled = false; help(err.message === 'findes ikke' ? 'Koden findes ikke. Tjek, at den er skrevet rigtigt.' : err.message === 'kort' ? 'Koden er for kort.' : 'Kunne ikke nå serveren. Tjek nettet, og prøv igen.'); } return; }
      if (t.matches('[data-sync-invite]')) { const link = inviteLink(); const text = `Slut dig til vores fælles liste i Varevennen. Kode: ${prettyCode(state().code)}`; if (navigator.share) { try { await navigator.share({ title: 'Varevennen', text, url: link }); return; } catch (err) { if (err && err.name === 'AbortError') return; } } try { await navigator.clipboard.writeText(`${text}\n${link}`); help('Invitationen er kopieret. Send den til den anden telefon.'); } catch (err) { help(link); } return; }
      if (t.matches('[data-sync-now]')) { help(''); const lbl = t.textContent; t.disabled = true; t.setAttribute('aria-busy', 'true'); t.innerHTML = '<span class="spin" aria-hidden="true"></span>Synkroniserer…'; try { await run(); } finally { if (t.isConnected) { t.disabled = false; t.removeAttribute('aria-busy'); t.textContent = lbl; } } return; }
      if (t.matches('[data-sync-leave]')) { if (!confirm('Stop med at dele? Dataene bliver på denne telefon, men følger ikke længere med.')) return; leave(); App().refresh(); }
    } catch (err) { help('Noget gik galt. Prøv igen.'); }
  });

  window.Sync = { badge, section, joinPage, touch, start, create, join, leave, state, cfg, run, prettyCode, _flat: flat, _changes: changes, _apply: applyChanges };
  window.addEventListener('load', () => setTimeout(start, 800));
})();
