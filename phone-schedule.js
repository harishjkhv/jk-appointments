/* JK Institute - "My schedule" for the doctor's phone app (Patient Search phone page on Netlify).
 * Loaded by the phone page from GitHub Pages, so it updates over the air like the booking site.
 * Same rules as Patient Search on the PC (schedule_dialog.py) and the same booking sheet:
 *   leave from-to (leaveRange, Undo), cancel afternoon / evening (block / unblock), finish early (block), limit (stopAt),
 *   calendar: leave red, cancelled afternoon = top half, evening = bottom half, Sundays rose, public holidays yellow.
 *   Today: the day's appointments with red N / green R and a one-tap "Seen".
 */
/* Obsidian Aurora theme: also styles the Netlify copy of the phone page, which has no theme of its own. */
(function(){try{if(document.getElementById('jk-theme'))return;var d=document.createElement('div');d.innerHTML="<link href=\"https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;700&family=Google+Sans+Code:wght@400;500;700&display=swap\" rel=\"stylesheet\">\n<style id=\"jk-theme\">\n/* Obsidian Aurora theme (Design 1): near-black page, emerald aurora, bright glass cards, Google Sans */\nhtml{background:#040807}\nbody{background:radial-gradient(900px 520px at 12% -6%,rgba(18,163,122,.32) 0,transparent 62%),radial-gradient(760px 480px at 96% 0%,rgba(64,120,200,.20) 0,transparent 60%),radial-gradient(700px 600px at 50% 110%,rgba(18,163,122,.12) 0,transparent 60%),#040807 fixed!important}\n.card,.tab,.panel{backdrop-filter:blur(6px) saturate(1.25);-webkit-backdrop-filter:blur(6px) saturate(1.25);box-shadow:inset 0 1px 0 rgba(255,255,255,.9),inset 0 0 0 1px rgba(255,255,255,.4),0 0 0 1px rgba(18,163,122,.18),0 24px 48px -28px rgba(0,0,0,.85)}\n.btn{border-radius:999px!important;letter-spacing:.01em}\n.b-pri{box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 10px 24px -12px #12A37A!important}\nh1,h2{letter-spacing:-.01em}\nh2:not(.card h2):not(.card *){color:rgba(255,255,255,.94)!important}\nh2:not(.card h2) small{color:rgba(255,255,255,.6)!important}\n.demo{background:rgba(255,255,255,.07)!important;color:rgba(255,255,255,.78)!important;border-color:rgba(240,179,74,.45)!important}\n@media (prefers-reduced-motion:no-preference){\n .jkw{display:inline-block;opacity:0;filter:blur(10px);transform:translateY(24px);animation:jkIn .7s cubic-bezier(.2,.7,.2,1) forwards}\n .jkfade{opacity:0;filter:blur(10px);animation:jkIn .6s ease forwards;animation-delay:.8s}\n}\n@keyframes jkIn{to{opacity:1;filter:none;transform:none}}\n:root{--bg:#040807;--surface:rgba(255,255,255,.95);--green:#12A37A;--green-h:#18B98B;--green-d:#0B6E52;--tonal:#D8F1E7;--beige:#E6ECE9;--beige2:#D2DCD7;--text:#071711;--muted:#56645E}\nhtml,body,button,input,select,textarea{font-family:'Google Sans',system-ui,sans-serif!important}\n</style>\n";[].slice.call(d.children).forEach(function(n){document.head.appendChild(n)});var m=document.querySelector('meta[name=theme-color]');if(m)m.content='#040807'}catch(e){}})();
(function () {
  'use strict';
  const CFG_URL = 'https://harishjkhv.github.io/jk-appointments/config.json';
  const LS = {
    get: (k, d) => { try { const v = localStorage.getItem('jks_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: (k, v) => { try { localStorage.setItem('jks_' + k, JSON.stringify(v)); } catch (e) {} }
  };
  const C = { LEAVE: '#E2725B', OFF: '#EFA08C', SUN: '#F4D9D3', HOL: '#F9E08B', OPD: '#E7F0E8', NO: '#EFE9DC' };
  const st = { api: LS.get('api', ''), pin: LS.get('pin', ''), doc: LS.get('doc', 'HJ'), data: null, month: null, day: null, tab: 'today', busy: false };
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const fromIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const addD = (s, n) => { const d = fromIso(s); d.setDate(d.getDate() + n); return iso(d); };
  const tm = s => { const [h, m] = String(s).split(':').map(Number); return h * 60 + m; };
  const hm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const fmt = m => { m = Math.round(m); let h = Math.floor(m / 60), mi = m % 60; const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return `${h}:${String(mi).padStart(2, '0')} ${ap}`; };
  const nice = s => fromIso(s).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });
  const today = () => iso(new Date());

  /* ---------------- styles ---------------- */
  const css = `
  #jks{position:fixed;inset:0;background:var(--bg,#F6F1E6);z-index:30;transform:translateY(100%);transition:transform .28s cubic-bezier(.2,.8,.2,1);overflow-y:auto;overscroll-behavior:contain}
  #jks.open{transform:none}
  .jks-h{position:sticky;top:0;z-index:3;background:var(--bg,#F6F1E6);padding:calc(8px + env(safe-area-inset-top)) 10px 6px;display:flex;align-items:center;gap:8px}
  .jks-h h2{margin:0;font-size:20px;flex:1;color:var(--green-d,#1F5C42)}
  .jks-h select{height:38px;border-radius:12px;border:1px solid #E2D6BC;background:#fff;padding:0 8px;font:inherit;font-size:14px;max-width:46vw}
  .jks-x{width:40px;height:40px;border-radius:50%;border:0;background:var(--beige,#EDE4D0);font-size:20px}
  .jks-tabs{display:flex;gap:6px;padding:0 12px 8px}
  .jks-tabs button{flex:1;height:40px;border-radius:999px;border:0;background:var(--beige,#EDE4D0);font:inherit;font-weight:700;color:#4a473f}
  .jks-tabs button.on{background:var(--green,#2F7D5B);color:#fff}
  .jks-b{padding:2px 12px calc(40px + env(safe-area-inset-bottom))}
  .jks-card{background:#fff;border-radius:18px;box-shadow:0 1px 2px rgba(60,50,20,.08),0 4px 14px rgba(60,50,20,.08);padding:12px;margin-bottom:12px}
  .jks-card h3{margin:0 0 6px;font-size:16px;color:var(--green-d,#1F5C42)}
  .jks-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
  .jks-in{height:42px;border-radius:12px;border:1px solid #E2D6BC;padding:0 10px;font:inherit;font-size:15px;background:#fff;flex:1;min-width:0}
  .jks-btn{height:40px;border-radius:999px;border:0;padding:0 14px;font:inherit;font-weight:700;font-size:14px;background:var(--beige,#EDE4D0);color:#26241F}
  .jks-btn.p{background:var(--green,#2F7D5B);color:#fff}.jks-btn.w{background:#FBE3DC;color:#8A2A1C}.jks-btn.s{height:32px;font-size:13px;padding:0 11px}
  .jks-btn:disabled{opacity:.5}
  .jks-mut{color:var(--muted,#6F695C);font-size:12.5px}
  .jks-cal{display:grid;grid-template-columns:repeat(7,1fr);gap:4px}
  .jks-wd{text-align:center;font-size:11px;font-weight:700;color:var(--muted,#6F695C)}.jks-wd.sun{color:#B5523F}
  .jks-c{position:relative;aspect-ratio:1/1.05;border-radius:10px;overflow:hidden;border:0;padding:0;font:inherit;text-align:left}
  .jks-c i{position:absolute;left:0;right:0;font-style:normal}
  .jks-c b{position:absolute;left:5px;top:3px;font-size:14px}
  .jks-c small{position:absolute;right:3px;bottom:2px;font-size:8.5px;font-weight:700;max-width:95%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
  .jks-c.out{visibility:hidden}.jks-c.sel{outline:3px solid var(--green,#2F7D5B);outline-offset:-3px}.jks-c.tod{box-shadow:inset 0 0 0 2px #9FC7AE}
  .jks-c.lv{box-shadow:0 2px 0 #C9A49A}
  .jks-leg{display:flex;flex-wrap:wrap;gap:4px 10px;margin-top:8px;font-size:11px;color:var(--muted,#6F695C)}
  .jks-leg span::before{content:"";display:inline-block;width:11px;height:11px;border-radius:3px;margin-right:4px;vertical-align:-1px;background:var(--c)}
  .jks-sess{border-radius:14px;padding:10px;margin-top:8px;border:1px solid #DCCFB5}
  .jks-chips{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}
  .jks-chips button{height:30px;border-radius:999px;border:1px solid #CFC2A6;background:#fff;font:inherit;font-size:12.5px;font-weight:700;padding:0 9px}
  .jks-lv{display:flex;justify-content:space-between;align-items:center;background:#FFF4F1;border-radius:12px;padding:8px 10px;margin-top:6px;font-weight:700;font-size:14px}
  .jks-pt{display:flex;gap:10px;align-items:center;padding:9px 2px;border-top:1px solid #EFE7D6}
  .jks-pt:first-child{border-top:0}
  .jks-nr{flex:none;width:26px;height:26px;border-radius:50%;color:#fff;font-weight:800;font-size:12px;display:grid;place-items:center;box-shadow:inset 0 -2px 0 rgba(0,0,0,.2)}
  .jks-pt .nm{font-weight:700;font-size:15px}.jks-pt .mt{font-size:12px;color:var(--muted,#6F695C)}
  .jks-pt.wd{background:#E7F0E8;border-radius:12px;padding:9px 8px}
  .jks-pt.done{opacity:.55}
  .jks-cf{height:28px!important;font-size:12px!important;padding:0 9px!important;margin:0 2px;vertical-align:1px}.jks-fin{background:#B5523F!important;color:#fff!important}
  .jks-c .q{position:absolute;top:2px;right:5px;color:#C0392B;font-weight:900;font-size:14px}
  .jks-wa{white-space:pre-wrap;font:13.5px/1.45 system-ui,sans-serif;background:#E7F6E4;border-radius:12px;padding:10px 12px;margin:8px 0;max-height:320px;overflow:auto;border:1px solid #CFE6CA}
  .jks-seg{display:inline-flex;background:#EDE4D0;border-radius:999px;padding:3px}.jks-seg button{border:0;background:none;border-radius:999px;height:30px;padding:0 12px;font:inherit;font-weight:700;font-size:13px}.jks-seg button[aria-pressed=true]{background:#fff;color:#1F5C42}
  .jks-badge{display:inline-block;border-radius:999px;color:#fff;font-weight:800;font-size:12px;padding:2px 8px;margin-left:4px}
  .jks-tap{cursor:pointer;text-decoration:underline dotted #9FC7AE;text-underline-offset:3px}
  .jks-pbar{background:#EAF4EE;border:1px solid #CFE6CA;border-radius:12px;padding:8px 10px;margin:-2px 0 8px}
  .jks-toast{position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translateX(-50%);background:#1F4A36;color:#fff;padding:10px 16px;border-radius:14px;z-index:40;font-size:14px;max-width:90vw}
  `;

  function toast(t) { const d = document.createElement('div'); d.className = 'jks-toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 3200); }

  /* ---------------- data ---------------- */
  async function api(params, body) {
    if (!st.api) {
      try { st.api = (await (await fetch(CFG_URL, { cache: 'no-store' })).json()).apiUrl || ''; LS.set('api', st.api); } catch (e) {}
    }
    if (!st.api) throw new Error('Booking sheet address not found');
    const url = st.api + '?' + new URLSearchParams(params);
    const r = await fetch(url, body ? { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ...body, pin: st.pin }) } : {});
    return r.json();
  }
  // days already seen on this phone open at once from the saved copy; the fresh list replaces it a moment later
  const dayCache = () => LS.get('cacheD', {}) || {};
  function keepDay(d, r) { const c = dayCache(); c[d] = r; const ks = Object.keys(c).sort(); while (ks.length > 8) delete c[ks.shift()];
    try { LS.set('cacheD', c); } catch (e) { LS.set('cacheD', { [d]: r }); } }
  async function load(quiet) {
    if (!st.pin) return askPin();
    const d = st.tab === 'today' ? (st.viewDate || today()) : today(), saved = dayCache()[d];
    if (!quiet) { if (saved) { st.data = saved; draw(); quiet = true; } else setBody('<p class="jks-mut" style="padding:20px">Loading…</p>'); }
    const ticket = st.ticket = (st.ticket || 0) + 1;
    try {
      const r = await api({ action: 'day', pin: st.pin, date: d });
      if (!r.ok) { if (r.error === 'pin') { st.pin = ''; LS.set('pin', ''); return askPin('Wrong PIN.'); } throw new Error(r.error); }
      keepDay(d, r); LS.set('cache', r);
      if (ticket !== st.ticket) return;                    // the doctor moved to another day meanwhile
      st.data = r;
      if (!st.openBar) draw();                             // don't close a patient's bar while it is open
      if (!st.pre) { st.pre = 1; const y = addD(today(), -1); if (!dayCache()[y]) api({ action: 'day', pin: st.pin, date: y }).then(x => x && x.ok && keepDay(y, x)).catch(() => {}); }
    } catch (e) {
      const c = LS.get('cache', null);
      if (c && !st.data) { st.data = c; draw(); toast('Offline - showing the last saved schedule'); }
      else if (!st.data) setBody(`<p class="jks-mut" style="padding:20px">Couldn't reach the booking sheet (${esc(e.message)}). Check the internet.</p>`);
    }
  }
  async function post(msg, body) {
    if (st.busy) return; st.busy = true;
    try {
      const r = await api({}, body);
      if (!r.ok) throw new Error(r.error || r.status || 'not saved');
      let extra = '';
      if (r.toInform && r.toInform.length) extra = ` · ${r.toInform.length} patient(s) to inform at the desk`;
      if (r.callAgain && r.callAgain.length) extra += ` · desk to call back ${r.callAgain.length}`;
      toast(msg + extra);
      await load(true);
    } catch (e) { toast('Not saved: ' + e.message); }
    st.busy = false;
  }

  /* ---------------- helpers (same rules as the PC) ---------------- */
  const docs = () => Object.fromEntries(Object.entries((st.data && st.data.consultants) || {}).filter(([, v]) => v.mode === 'token'));
  const leaves = () => (((st.data || {}).leaves || {})[st.doc] || []);
  const doubts = () => (((st.data || {}).doubts || {})[st.doc] || []);
  const daySet = d => ((((st.data || {}).daysets || {})[st.doc]) || {})[d] || {};
  const hol = d => ((st.data || {}).holidays || {})[d];
  const sums = () => (((st.data || {}).summaries || {})[st.doc] || []);
  async function copyText(t) {
    try { await navigator.clipboard.writeText(t); return true; } catch (e) {}
    const ta = document.createElement('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select();
    let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ta.remove(); return ok;
  }
  function sessions(d) {
    const doc = docs()[st.doc] || {}, ss = doc.sessions || {}, wd = fromIso(d).getDay();
    return ss[wd] || ss[String(wd)] || [];
  }
  function sessState(d) {
    const blocks = daySet(d).blocks || [];
    return sessions(d).map((s, i) => {
      const A = tm(s[0]), Z = tm(s[1]), name = i === 1 ? 'Evening' : A >= 720 ? 'Afternoon' : 'Morning';
      const mine = blocks.filter(b => b.from < Z && b.to > A);
      if (mine.some(b => b.from <= A && b.to >= Z)) return { name, A, Z, state: 'cancelled' };
      if (mine.length) return { name, A, Z, state: 'early', cut: Math.min(...mine.map(b => b.from)) };
      return { name, A, Z, state: 'open' };
    });
  }
  function ranges(list) {
    const out = [];
    [...list].sort().forEach(d => { const l = out[out.length - 1]; if (l && addD(l[1], 1) === d) l[1] = d; else out.push([d, d]); });
    return out;
  }

  /* ---------------- UI ---------------- */
  function setBody(h) { $('#jksBody').innerHTML = h; $$('.jks-tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === st.tab)); }
  function open() {
    $('#jks').classList.add('open'); history.pushState({ jks: 1 }, '');
    if (!st.month) { const t = new Date(); st.month = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}`; st.day = today(); }
    const c = dayCache()[st.tab === 'today' ? (st.viewDate || today()) : today()];
    if (c && st.pin) { st.data = c; draw(); load(true); } else load();
  }
  function close() { $('#jks').classList.remove('open'); }
  function askPin(msg) {
    setBody(`<div class="jks-card"><h3>Front-desk PIN</h3><p class="jks-mut">Asked once on this phone. It is the same PIN as the front-desk app.</p>
      <div class="jks-row"><input class="jks-in" id="jksPin" type="password" inputmode="numeric" placeholder="PIN"><button class="jks-btn p" id="jksPinGo">Open</button></div>
      <p style="color:#B3541E;font-weight:700">${esc(msg || '')}</p></div>`);
    $('#jksPinGo').onclick = () => { st.pin = $('#jksPin').value.trim(); LS.set('pin', st.pin); load(); };
  }
  function draw() {
    const ds = docs(), ids = Object.keys(ds);
    if (!ids.includes(st.doc) && ids.length) st.doc = ids[0];
    $('#jksDoc').innerHTML = ids.map(k => `<option value="${k}" ${k === st.doc ? 'selected' : ''}>${esc(ds[k].name)}</option>`).join('');
    $$('.jks-tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === st.tab));
    st.tab === 'today' ? drawToday() : drawLeave();
  }

  const SHARE_MSG = "*Dear Patients & Well-wishers,* 🙏\n\nThank you for your patience and trust. We value your time just as much as your health, so our *Online Appointment System is now LIVE!*\n\n⚡ *Priority Access:* Priority will be given to those who book in advance online.\n\n👇 *CLICK HERE TO BOOK YOUR APPOINTMENT:* 👇\n🔗 https://harishjkhv.github.io/jk-appointments/\n\n📲 *QR Code:* You can also scan the QR code or click the QR code in the PDF to book your appointment.\n\n📢 _Follow our WhatsApp Channel for updates:_\nhttps://whatsapp.com/channel/0029VaU9DcH7j6g3MkkRvt1X\n\n---------------------------\n\n*அன்புள்ள நலன் விரும்பிகளுக்கு,* 🙏\n\nஉங்கள் பொறுமைக்கும் நம்பிக்கைக்கும் மனமார்ந்த நன்றி. உங்கள் உடல்நலம் போலவே உங்கள் நேரத்தையும் நாங்கள் மதிக்கிறோம். எங்களது *ஆன்லைன் அப்பாயின்ட்மென்ட் சேவை இப்போது செயல்பாட்டிற்கு வந்துவிட்டது!*\n\n⚡ *முன்னுரிமை:* ஆன்லைனில் முன்பதிவு செய்பவர்களுக்கு முன்னுரிமை வழங்கப்படும்.\n\n👇 *அப்பாயின்ட்மென்ட் முன்பதிவு செய்ய இங்கே கிளிக் செய்யவும்:* 👇\n🔗 https://harishjkhv.github.io/jk-appointments/\n\n📲 *QR குறியீடு:* உங்கள் அப்பாயின்ட்மென்ட்டை முன்பதிவு செய்ய QR குறியீட்டை ஸ்கேன் செய்யலாம் அல்லது PDF-இல் உள்ள QR குறியீட்டை கிளிக் செய்யலாம்.\n\n📢 _புதிய தகவல்களுக்கு எங்கள் வாட்ஸ்அப் சேனலைப் பின்தொடரவும்:_\nhttps://whatsapp.com/channel/0029VaU9DcH7j6g3MkkRvt1X";
  const shareCard = () => `<div class="jks-card"><h3>Share booking link</h3>
      <div class="jks-row"><input class="jks-in" id="jksShPh" type="tel" inputmode="numeric" placeholder="Patient mobile (10 digits)">
      <button class="jks-btn p s" id="jksShGo">WhatsApp</button></div>
      <p class="jks-mut" style="margin:6px 0 0">Sends the booking link + WhatsApp channel. Leave the number empty to pick a chat or group.</p></div>`;
  function wireShare() {
    const go = $('#jksShGo'); if (!go) return;
    go.onclick = () => { let d = ($('#jksShPh').value || '').replace(/\D/g, ''); if (d.length === 12 && d.startsWith('91')) d = d.slice(2); if (d.length === 11 && d.startsWith('0')) d = d.slice(1);
      if (d && !/^[6-9]\d{9}$/.test(d)) return toast('Type the 10-digit mobile number');
      window.open((d ? `https://wa.me/91${d}` : 'https://wa.me/') + '?text=' + encodeURIComponent(SHARE_MSG), '_blank'); $('#jksShPh').value = ''; };
  }

  /* ---- Google review links: who opened / rated / went to Google (same list as the desk) ---- */
  const reviewCard = () => `<div class="jks-card"><button class="jks-btn s" id="jksRvT">⭐ Review links (30 days) ${st.showRv ? '▲' : '▼'}</button><div id="jksRvB"></div></div>`;
  async function drawReviews() {
    const box = $('#jksRvB'); if (!box || !st.showRv) return;
    box.innerHTML = '<p class="jks-mut">Loading…</p>';
    try {
      const r = await api({}, { action: 'reviewList', days: 30 }), all = (r && r.rows) || [];
      const f = st.rvF || 'all', rows = all.filter(x => f === 'no' ? !x.opened : f === 'op' ? (x.opened && !x.google) : f === 'g' ? !!x.google : true);
      const nO = all.filter(x => x.opened).length, rated = all.filter(x => x.stars), nG = all.filter(x => x.google).length;
      const avg = rated.length ? (rated.reduce((a, x) => a + x.stars, 0) / rated.length).toFixed(1) : '';
      const hm = t => t ? String(t).slice(5, 16).replace(/^(\d\d)-(\d\d) /, '$2/$1 ') : '';
      box.innerHTML = `<p class="jks-mut" style="margin:8px 0 6px"><b>${all.length}</b> sent · <b>${nO}</b> opened · <b>${rated.length}</b> rated${avg ? ` (avg ${avg}★)` : ''} · <b style="color:#1F5C42">${nG}</b> Google · <b style="color:#B5523F">${all.length - nO}</b> not opened</p>
        <div class="jks-row" style="flex-wrap:wrap;gap:4px;margin-bottom:6px">${[['all', 'All'], ['no', 'Not opened'], ['op', 'Opened, no Google'], ['g', 'Went to Google']].map(([k, l]) =>
          `<button class="jks-btn s${f === k ? ' p' : ''}" data-rvf="${k}">${l}</button>`).join('')}</div>` +
        (rows.length ? rows.map((x, i) => `<div class="jks-pt"><div style="flex:1;min-width:0"><div class="nm jks-tap" data-pt="${-(i + 1)}" style="cursor:pointer">${esc(x.name || x.phone)} <span class="jks-mut" style="font-weight:400">›</span></div>
          <div class="mt">${esc(x.phone)} · sent ${hm(x.sent)} · ${x.opened ? 'opened ' + hm(x.opened) : '<b style="color:#B5523F">not opened</b>'}${x.stars ? ` · <span style="color:#E8A317">${'★'.repeat(x.stars)}${'☆'.repeat(5 - x.stars)}</span>` : ''}${x.google ? ` · <b style="color:#1F5C42">Google ${hm(x.google)}</b>` : ''}</div>
          ${x.comment ? `<div class="mt"><i>"${esc(x.comment)}"</i></div>` : ''}</div></div>`).join('') : '<p class="jks-mut">Nobody in this list.</p>') +
        `<a class="jks-btn s" style="display:inline-block;margin-top:6px;text-decoration:none" target="_blank" rel="noopener" href="https://search.google.com/local/reviews?placeid=ChIJx0fvRL3FADsR2hYGjhLB_9Q">Open our Google reviews</a>`;
      $$('[data-rvf]').forEach(b => b.onclick = () => { st.rvF = b.dataset.rvf; drawReviews(); });
      // tap a reviewer's name: Case sheet / Prescription / Visits / Call (same bar as the day list)
      wirePatientBar(rows.map((x, i) => ({ row: -(i + 1), name: x.name, phone: x.phone, hosp: x.hosp, status: 'review' })), box);
    } catch (e) { box.innerHTML = '<p class="jks-mut">Could not load. Check the internet.</p>'; }
  }

  /* ---- tap a patient's name: Case sheet / Prescription / Visits (from the phone's copy of Patient Search) ---- */
  function findRec(b) {
    let idx = []; try { idx = (typeof S !== 'undefined' && S.index) || []; } catch (e) {}
    if (!idx.length) return null;
    const hd = String(b.hosp || '').replace(/\D/g, '').replace(/^0+/, ''), jk = /^JKION/i.test(b.hosp || ''), ph = String(b.phone || '').replace(/\D/g, '').slice(-10);
    const nm = String(b.name || '').toLowerCase().replace(/[^a-z]/g, '');
    const latest = a => a.sort((x, y) => (y.l || '').localeCompare(x.l || ''))[0];
    // name + hospital number decide; a mobile alone never picks (shared / changed mobiles)
    const nmOk = p => { const a = String(p._n || p.n || '').toLowerCase().replace(/[^a-z]/g, ''); if (!nm || !a) return false;
      return a.slice(0, 4) === nm.slice(0, 4) || a.indexOf(nm.slice(0, 5)) >= 0 || nm.indexOf(a.slice(0, 5)) >= 0; };
    let hit = hd ? idx.filter(p => p._hd && p._hd.replace(/^0+/, '') === hd && (!jk || /jk/i.test(p.h || ''))) : [];
    if (hit.length) { const ok = hit.filter(nmOk); hit = ok.length ? ok : (nm ? [] : hit); }     // number of someone else: do not open it
    if (!hit.length && ph) hit = idx.filter(p => (p._ph || '').endsWith(ph) && nmOk(p));
    if (!hit.length && nm.length >= 5) { const h3 = idx.filter(p => String(p._n || p.n || '').toLowerCase().replace(/[^a-z]/g, '') === nm);
      if (h3.length && new Set(h3.map(p => p._hd || p._ph || '')).size === 1) hit = h3; }
    return hit.length ? latest(hit.slice()) : null;
  }
  function openRec(p, tab) {
    st.inDetail = true; $('#detail').style.zIndex = 35; const ed = $('#editor'); if (ed) ed.style.zIndex = 36;
    Promise.resolve(openPatient(p, [])).then(() => { if (tab && tab !== 'cs') { curTab = tab; buildTabs([]); } }).catch(() => {});
  }
  /* Google review link from this phone: 'Send' makes the personal link, then the button opens WhatsApp with the message ready.
     Again on a later day is fine; the server refuses a second one on the same day. */
  const RV_GOOGLE = 'https://search.google.com/local/writereview?placeid=ChIJx0fvRL3FADsR2hYGjhLB_9Q', RV_MSG = "*Thank you for visiting JK Institute of Neurology* 🙏\n\nWe hope you are feeling better. Your feedback helps other patients find the right care.\n\n⭐ *Please share your experience on Google (takes 1 minute):*\nhttps://search.google.com/local/writereview?placeid=ChIJx0fvRL3FADsR2hYGjhLB_9Q\n\n---------------------------\n\n*JK இன்ஸ்டிடியூட் ஆஃப் நியூராலஜிக்கு வருகை தந்தமைக்கு நன்றி* 🙏\n\nநீங்கள் நலமாக இருப்பீர்கள் என நம்புகிறோம். உங்கள் கருத்து மற்ற நோயாளிகளுக்கு சரியான சிகிச்சையைக் கண்டறிய உதவும்.\n\n⭐ *உங்கள் அனுபவத்தை Google-இல் பகிரவும் (1 நிமிடம் மட்டுமே):*\nhttps://search.google.com/local/writereview?placeid=ChIJx0fvRL3FADsR2hYGjhLB_9Q";
  const SEND = t => `<button class="jks-btn s" data-rvsend="1">📨 ${t}</button>`;
  function wireSend(root, b) {
    const x = root.querySelector('[data-rvsend]'); if (!x || !b.phone) { if (x) x.remove(); return; }
    x.onclick = async () => {
      x.disabled = true; x.textContent = 'Preparing…';
      try {
        const r = await api({}, { action: 'reviewLinks', people: [{ phone: b.phone, name: b.name, hosp: b.hosp || '', again: 1 }] }), l = r && r.links && r.links[0];
        if (!l) { x.textContent = (r && r.blocked && r.blocked[0] && r.blocked[0].why) || 'Not made, try again'; return; }
        const a = document.createElement('a'), url = l.mode === 'google' ? RV_GOOGLE : 'https://harishjkhv.github.io/jk-appointments/review.html?t=' + l.token;
        a.className = 'jks-btn p s'; a.style.textDecoration = 'none'; a.target = '_blank'; a.rel = 'noopener'; a.textContent = '📨 Open WhatsApp';
        a.href = `https://wa.me/91${b.phone}?text=` + encodeURIComponent(RV_MSG.split(RV_GOOGLE).join(url));
        a.onclick = () => { api({}, { action: 'rvSent', t: l.token }).then(q => { if (q && q.error === 'today') toast('Already sent today. Do not press Send.'); }).catch(() => {});
          b.rvNo = { why: 'Link sent today', today: true }; setTimeout(() => a.replaceWith(Object.assign(document.createElement('span'), { className: 'mt', textContent: 'Link sent today' })), 400); };
        x.replaceWith(a);
      } catch (e) { x.disabled = false; x.textContent = '📨 Try again'; }
    };
  }
  function wirePatientBar(list, root) {
    Array.from((root || document).querySelectorAll('.jks-tap')).filter(el => list.some(x => String(x.row) === el.dataset.pt)).forEach(el => el.onclick = e => {
      if (e.target.closest('button')) return;
      const row = +el.dataset.pt, b = list.find(x => x.row === row), card = el.closest('.jks-pt'); if (!b || !card) return;
      const old = $('.jks-pbar'); const same = old && old.dataset.row === String(row); if (old) old.remove(); st.openBar = false; if (same) return;
      const p = findRec(b), bar = document.createElement('div'); bar.className = 'jks-pbar'; bar.dataset.row = row;
      bar.innerHTML = p ? `<div class="mt" style="margin-bottom:6px">${esc(p.n)} · ${esc(p.h || '')}${p.l ? ' · last seen ' + esc(p.l) : ''}${p.v ? ' · ' + p.v + ' visit' + (p.v > 1 ? 's' : '') : ''}</div>
          <div class="jks-row" style="flex-wrap:wrap;gap:6px"><button class="jks-btn p s" data-o="cs">📄 Case sheet</button><button class="jks-btn p s" data-o="rx">💊 Prescription</button>
          <button class="jks-btn s" data-o="visits">🗓 Visits</button>${b.phone ? `<a class="jks-btn s" style="text-decoration:none" href="tel:+91${esc(b.phone)}">📞 Call</a>` : ''}</div>`
        : `<div class="mt">No case sheet for ${esc(b.name)} in this phone's copy yet${b.hosp ? ' (' + esc(b.hosp) + ')' : ''}. New case sheets reach the phone at the next PC sync.</div>
          ${b.phone ? `<a class="jks-btn s" style="text-decoration:none;margin-top:6px;display:inline-block" href="tel:+91${esc(b.phone)}">📞 Call</a>` : ''}`;
      if (b.status === 'review' && b.phone) { const w = document.createElement('div'); w.className = 'jks-row'; w.style.marginTop = '8px'; w.innerHTML = SEND('Send review link again'); bar.append(w); wireSend(w, b); }
      if (b.status === 'seen' && b.phone) {            // which Google review link the desk sends for this patient
        const rv = document.createElement('div'); rv.className = 'jks-row'; rv.style.cssText = 'flex-wrap:wrap;gap:6px;margin-top:8px';
        const lab = m => m === 'google' ? '⭐ Google link' : m === 'tracked' ? '🔗 Rating page' : '';
        const NR = ['Sensitive / serious diagnosis', 'Bereavement', 'Staff, family or doctor', 'Asked not to be contacted', 'Other'];
        let pick = false;
        const draw = () => {
          if (b.rvNo) {                                   // sent today or marked 'no review': nothing can be sent. Sent on an earlier day: may go again
            rv.innerHTML = `<span class="mt" style="color:#9A3B2B;font-weight:600;align-self:center">${b.rvNo.again ? '' : '🚫 '}${esc(b.rvNo.why)}</span>` + (b.rvNo.again ? SEND('Send again') : '') +
              (b.rvNo.manual ? `<button class="jks-btn s" data-nrok="1">Allow again</button>` : '');
            wireSend(rv, b);
            const a = rv.querySelector('[data-nrok]');
            if (a) a.onclick = () => { delete b.rvNo; draw(); post('Review link allowed again', { action: 'noReview', row: b.row, on: 0 }); };
          } else if (pick) {
            rv.innerHTML = `<span class="jks-mut" style="flex-basis:100%">Why no review link?</span>` +
              NR.map((r, k) => `<button class="jks-btn s" data-nrr="${k}">${esc(r)}</button>`).join('') + `<button class="jks-btn s" data-nrx="1">Cancel</button>`;
            rv.querySelectorAll('[data-nrr]').forEach(x => x.onclick = () => { const reason = NR[+x.dataset.nrr]; pick = false;
              b.rvNo = { why: 'No review: ' + reason + ' (Dr Harish)', manual: true }; draw();
              post('No review link will be sent', { action: 'noReview', row: b.row, reason, by: 'Dr Harish' }); });
            rv.querySelector('[data-nrx]').onclick = () => { pick = false; draw(); };
          } else {
            rv.innerHTML = `<span class="jks-mut" style="align-self:center">Review link:</span>` +
              ['google', 'tracked', ''].map(m => `<button class="jks-btn s ${(b.rvMode || '') === m ? 'p' : ''}" data-rv="${m}">${m ? lab(m) : 'Desk decides'}</button>`).join('') +
              `<button class="jks-btn s" data-nr="1" style="color:#9A3B2B">🚫 No review</button>` + SEND('Send now');
            wireSend(rv, b);
            rv.querySelectorAll('[data-rv]').forEach(x => x.onclick = () => { b.rvMode = x.dataset.rv; draw();
              post(b.rvMode ? `Desk will send the ${lab(b.rvMode)}` : 'Left to the desk', { action: 'reviewMode', row: b.row, mode: b.rvMode }); });
            rv.querySelector('[data-nr]').onclick = () => { pick = true; draw(); };
          } };
        draw(); bar.appendChild(rv);
      }
      card.after(bar); st.openBar = true;
      bar.querySelectorAll('[data-o]').forEach(x => x.onclick = () => openRec(p, x.dataset.o));
    });
  }

  /* ---- Today: appointments ---- */
  function drawToday() {
    st.openBar = false;
    const date = st.data.date, list = (st.data.bookings || []).filter(b => b.cid === st.doc).sort((a, b) => a.s - b.s || a.start - b.start);
    const live = list.filter(b => ['booked', 'arrived', 'with doctor'].includes(b.status));
    const nN = live.filter(b => b.type === 'new').length;
    const seenL = list.filter(b => b.status === 'seen');
    const rows = list.filter(b => !['cancelled', 'inform', 'informed', 'seen'].includes(b.status)).map(b => {
      const isN = b.type === 'new', done = b.status === 'seen' || b.status === 'no-show';
      const stl = { 'with doctor': '▶ With you', arrived: 'Arrived', booked: 'Not here yet', seen: 'Seen', 'no-show': 'No-show' }[b.status] || b.status;
      return `<div class="jks-pt ${b.status === 'with doctor' ? 'wd' : ''} ${done ? 'done' : ''}">
        <span class="jks-nr" style="background:${isN && b.doubt ? '#E0A040' : isN ? '#C62828' : '#2E7D32'}" title="${isN && b.doubt ? 'New or old? The desk is checking' : ''}">${isN && b.doubt ? '?' : isN ? 'N' : 'R'}</span>
        <div style="flex:1;min-width:0"><div class="nm">${b.star ? '<span style="color:#D32F2F;font-weight:900">★ </span>' : ''}<span class="jks-tap" data-pt="${b.row}">${esc(b.name)}</span>
            ${['booked', 'arrived'].includes(b.status) ? `<button class="jks-btn p s jks-cf" data-call="${b.row}">▶ Call</button>` : ''}
            ${b.status === 'with doctor' ? `<button class="jks-btn s jks-cf" data-uncall="${b.row}">↩ Uncall</button>` : ''}
            ${['booked', 'arrived', 'with doctor'].includes(b.status) ? `<button class="jks-btn s jks-cf jks-fin" data-seen="${b.row}" data-called="${b.status === 'with doctor' ? 1 : 0}">■ Finish</button>` : ''}
            ${['booked', 'arrived'].includes(b.status) ? `<button class="jks-btn s jks-cf" data-ns="${b.row}" title="Did not come">✗ No-show</button>` : ''}
            ${b.status === 'no-show' ? `<button class="jks-btn s jks-cf" data-unns="${b.row}">↺ Not a no-show</button>` : ''}
            <span class="jks-mut">${esc(b.age)}/${esc(b.sex)}${b.avg ? ' · ~' + b.avg + ' min' : ''}</span></div>
          <div class="mt">${fmt(b.start)} · ${esc(b.token)} · ${esc(b.hosp || 'no hosp. no.')} · ${stl}${b.low ? ' · ⏬ low priority' : ''}</div>
          ${isN && b.doubt && (b.maybe || []).length ? `<div class="mt" style="color:#8a5a12;font-weight:600">? May be ${esc(b.maybe.map(m => m.name + (m.hosp ? ' (' + m.hosp + ')' : '')).join(', '))}</div>` : ''}
          ${(b.probs || []).filter(x => x.kind !== 'name-match' && x.kind !== 'new-old').slice(0, 1).map(x => `<div class="mt" style="color:#9A3B2B;font-weight:600">⚠ ${esc(x.text)}</div>`).join('')}
          ${b.type === 'new' && b.oldHint ? `<div class="mt" style="color:#8a5a12;font-weight:600">⚠ Entered NEW but already in our records${b.oldHint.hosp ? ' (' + esc(b.oldHint.hosp) + ')' : ''}</div>` : ''}</div>
        ${b.hosp || b.phone ? `<button class="jks-btn s" data-low="${b.row}" title="Low priority: booked in the last hour of the session">${b.low ? '⏬ on' : '⏬'}</button>` : ''}</div>`;
    }).join('');
    const gone = list.filter(b => ['cancelled', 'inform', 'informed'].includes(b.status));
    const goneHtml = gone.length ? `<div class="jks-card"><h3 style="color:#9c6b5c">Cancelled (${gone.length})</h3>${gone.map(b =>
      `<div class="jks-pt" style="padding:4px 0"><div class="mt jks-tap" data-pt="${b.row}">${fmt(b.start)} · ${esc(b.name)} · ${esc(b.phone)}</div></div>`).join('')}</div>` : '';
    const seenHtml = `<div class="jks-card"><button class="jks-btn s" id="jksSeenT">✓ Seen (${seenL.length}) ${st.showSeen ? '▲' : '▼'}</button>${st.showSeen ? (seenL.length ? seenL.map(b =>
      `<div class="jks-pt"><div style="flex:1;min-width:0"><div class="nm jks-tap" data-pt="${b.row}">${esc(b.name)}</div><div class="mt">${fmt(b.start)} · ${esc(b.token)} · ${esc(b.hosp || '')}${b.rvNo ? ' · <span style="color:#9A3B2B">🚫 ' + esc(b.rvNo.manual ? 'No review' : b.rvNo.why) + '</span>' : b.rvMode === 'google' ? ' · ⭐ Google link' : b.rvMode === 'tracked' ? ' · 🔗 Rating page' : ''}</div></div>
        <button class="jks-btn s" data-unseen="${b.row}">↺ Undo</button></div>`).join('') : '<p class="jks-mut">Nobody finished yet.</p>') : ''}</div>`;
    setBody(`<div class="jks-card"><div class="jks-row" style="justify-content:space-between">
        <button class="jks-btn s" id="jksPrev">◀</button><b>${nice(date)}</b><button class="jks-btn s" id="jksNext">▶</button></div>
        <div class="jks-row" style="margin-top:8px;gap:6px"><label class="jks-mut" for="jksDate">Go to date</label>
        <input type="date" id="jksDate" value="${date}" style="flex:1;min-width:0;padding:6px 8px;border-radius:10px;border:1px solid #C6D3CD;font:inherit">
        <button class="jks-btn s" id="jksToday">Today</button></div>
        ${st.data.issues ? `<div class="mt" style="margin-top:8px;color:#7A4B06;font-weight:600">⚠ ${st.data.issues} entry problem${st.data.issues > 1 ? 's' : ''} today (list on the desk / Patient Search)</div>` : ''}
        <div style="margin-top:8px"><span class="jks-badge" style="background:#C62828">${nN}N</span><span class="jks-badge" style="background:#2E7D32">${live.length - nN}R</span>
        <span class="jks-mut">still to be seen</span></div></div>
      <div class="jks-card">${rows || '<p class="jks-mut">No appointments for this doctor on this day.</p>'}
        ${list.some(b => b.star) ? '<p class="jks-mut" style="margin:8px 0 0"><span style="color:#D32F2F">★</span> usually takes long · ~min = their usual time with you</p>' : ''}</div>${seenHtml}${goneHtml}${shareCard()}${reviewCard()}`);
    wireShare();
    $('#jksRvT').onclick = () => { st.showRv = !st.showRv; $('#jksRvT').textContent = `⭐ Review links (30 days) ${st.showRv ? '▲' : '▼'}`; if (st.showRv) drawReviews(); else $('#jksRvB').innerHTML = ''; };
    if (st.showRv) drawReviews();
    $('#jksPrev').onclick = () => { st.viewDate = addD(date, -1); load(); };
    $('#jksNext').onclick = () => { st.viewDate = addD(date, 1); load(); };
    $('#jksDate').onchange = e => { if (/^\d{4}-\d\d-\d\d$/.test(e.target.value)) { st.viewDate = e.target.value; load(); } };
    $('#jksToday').onclick = () => { st.viewDate = today(); load(); };
    wirePatientBar(list);
    const one = (row, st2) => { const x = list.find(y => y.row === row); if (x) x.status = st2; };
    $$('[data-call]').forEach(b => b.onclick = () => { const cur = list.find(x => x.status === 'with doctor'), row = +b.dataset.call;
      if (cur && !confirm(`${cur.name} is still with you. Finish ${cur.name} and call the next one?`)) return;
      if (cur) { one(cur.row, 'seen'); api({}, { action: 'seen', row: cur.row }); }
      one(row, 'with doctor'); drawToday(); post('Called in', { action: 'call', row }); });
    $$('[data-uncall]').forEach(b => b.onclick = () => { const row = +b.dataset.uncall; one(row, 'arrived'); drawToday(); post('Uncalled - back to waiting', { action: 'uncall', row }); });
    $$('[data-seen]').forEach(b => b.onclick = () => { const row = +b.dataset.seen, called = b.dataset.called === '1'; one(row, 'seen'); drawToday();
      post('Finished - moved to ✓ Seen', called ? { action: 'seen', row } : { action: 'seen', row, desk: 1 }); });   // Finish without Call: no minutes guessed
    $$('[data-ns]').forEach(b => b.onclick = () => { const row = +b.dataset.ns, x = list.find(y => y.row === row);
      if (x && !confirm(`Mark ${x.name} as no-show (did not come)?`)) return; one(row, 'no-show'); drawToday(); post('Marked no-show', { action: 'noshow', row }); });
    $$('[data-unns]').forEach(b => b.onclick = () => { const row = +b.dataset.unns, x = list.find(y => y.row === row), back = x && x.arrivedAt ? 'arrived' : 'booked';
      one(row, back); drawToday(); post('No-show undone', { action: 'restore', row, status: back }); });
    $$('[data-unseen]').forEach(b => b.onclick = () => { const row = +b.dataset.unseen; one(row, 'arrived'); drawToday(); post('Back to waiting', { action: 'unseen', row }); });
    $('#jksSeenT').onclick = () => { st.showSeen = !st.showSeen; drawToday(); };
    $$('[data-low]').forEach(b => b.onclick = () => { const x = list.find(y => y.row === +b.dataset.low); if (!x) return; const on = !x.low;
      if (!confirm(on ? `Low priority for ${x.name}? From now on their bookings get a slot in the last hour of the session (today's booking is not moved).` : `Normal priority again for ${x.name}?`)) return;
      post(on ? 'Low priority set' : 'Normal priority', { action: 'lowPrio', consultant: st.doc, hosp: x.hosp || '', phone: x.phone || '', on }); });
  }

  /* ---- Leave & OPD ---- */
  function drawLeave() {
    const t = today(), lim = addD(t, 365), lv = new Set(leaves()), dbt = new Set(doubts());
    const [y, m] = st.month.split('-').map(Number), first = new Date(y, m - 1, 1), start = first.getDay();   // weeks start on Sunday
    const days = new Date(y, m, 0).getDate();
    let cells = '';
    for (let i = 0; i < start; i++) cells += '<button class="jks-c out" disabled></button>';
    for (let d = 1; d <= days; d++) {
      const ds = iso(new Date(y, m - 1, d)), wd = new Date(y, m - 1, d).getDay(), h = hol(ds), ss = sessState(ds);
      let bg = C.OPD, fg = '#1F5C42', lab = 'OPD';
      if (lv.has(ds)) { bg = C.LEAVE; fg = '#fff'; lab = 'Leave'; }
      else if (h) { bg = C.HOL; fg = '#6B5200'; lab = h; }
      else if (wd === 0) { bg = C.SUN; fg = '#9C4A3B'; lab = ss.length ? 'Sunday' : 'No OPD'; }
      else if (!ss.length) { bg = C.NO; fg = '#A39A87'; lab = 'No OPD'; }
      let halves = '';
      if (!lv.has(ds) && ss.length) {
        ss.forEach((s, i) => {
          if (s.state === 'open') return;
          const two = ss.length > 1, top0 = two ? i * 50 : 0, h0 = two ? 50 : 100;
          const cutFrac = s.state === 'early' ? (s.cut - s.A) / Math.max(s.Z - s.A, 1) : 0;
          const topP = top0 + h0 * cutFrac, hP = h0 * (1 - cutFrac);
          halves += `<i style="top:${topP}%;height:${hP}%;background:${C.OFF};${s.state === 'early' ? 'background-image:repeating-linear-gradient(45deg,transparent 0 3px,rgba(255,255,255,.55) 3px 6px)' : ''}"></i>`;
          lab = s.state === 'cancelled' ? (s.name === 'Evening' ? 'Eve off' : 'Aft off') : '→' + fmt(s.cut).replace(':00', '').replace(' ', '');
        });
      }
      const past = ds < t;
      cells += `<button class="jks-c ${ds === st.day ? 'sel' : ''} ${ds === t ? 'tod' : ''} ${lv.has(ds) ? 'lv' : ''}" data-d="${ds}" style="background:${bg};color:${fg};${past ? 'opacity:.45' : ''}" ${past ? 'disabled' : ''}>${halves}<b>${d}</b><small>${esc(lab)}</small>${dbt.has(ds) && !lv.has(ds) ? '<span class="q">?</span>' : ''}</button>`;
    }
    // summary by month
    const byM = {}; leaves().forEach(d => (byM[d.slice(0, 7)] = byM[d.slice(0, 7)] || []).push(d));
    const mKeys = Object.keys(byM).sort();
    if (!st.lvMonth || !mKeys.includes(st.lvMonth)) st.lvMonth = mKeys[0] || '';
    const sumRows = mKeys.map(k => `<div class="jks-row" style="margin:3px 0"><b style="width:74px">${fromIso(k + '-01').toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</b>
        <span class="jks-badge" style="background:#F6D9D0;color:#8A2A1C">${byM[k].length} day${byM[k].length > 1 ? 's' : ''}</span>
        <span class="jks-mut">${ranges(byM[k]).map(([a, z]) => +a.slice(8) + (a === z ? '' : '–' + +z.slice(8))).join(', ')}</span></div>`).join('');
    const mList = st.lvMonth ? ranges(byM[st.lvMonth]).map(([a, z]) => `<div class="jks-lv"><span>${nice(a)}${a === z ? '' : ' → ' + nice(z)}</span>
        <button class="jks-btn w s" data-unlv="${a}|${z}">Cancel leave</button></div>`).join('') : '';
    setBody(`
      <div class="jks-card"><div class="jks-row" style="justify-content:space-between">
        <button class="jks-btn s" data-mv="-1">◀</button><b style="font-size:17px;color:#1F5C42">${first.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</b><button class="jks-btn s" data-mv="1">▶</button></div>
        <div class="jks-cal" style="margin-top:8px">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((w, i) => `<div class="jks-wd ${i === 0 ? 'sun' : ''}">${w}</div>`).join('')}${cells}</div>
        <div class="jks-leg"><span style="--c:${C.LEAVE}">Leave</span><span style="--c:${C.OFF}">Session off (top = afternoon, bottom = evening)</span><span style="--c:${C.HOL}">Holiday</span><span style="--c:${C.SUN}">Sunday – no OPD</span><span style="--c:${C.OPD}">OPD</span><span style="--c:transparent"><b style="color:#C0392B">?</b> Doubtful</span></div></div>
      <div class="jks-card" id="jksDay"></div>
      <div class="jks-card"><h3>Mark leave</h3>
        <div class="jks-row"><input class="jks-in" type="date" id="jksF" min="${t}" max="${lim}" value="${st.day || t}"><span>to</span><input class="jks-in" type="date" id="jksT" min="${t}" max="${lim}" value="${st.day || t}"></div>
        <div class="jks-row" style="margin-top:8px"><button class="jks-btn p" id="jksMark">Mark leave</button><button class="jks-btn" id="jksDb">? Mark doubtful</button><button class="jks-btn s" id="jksDbX">Clear ?</button></div>
        <p class="jks-mut" style="margin:6px 0 0">Leave: booked patients go to the desk's "Patients to inform" list. Doubtful (?): patients can still book, but are told you may or may not be available and to confirm with the desk.</p></div>
      <div class="jks-card"><h3>Leave summary</h3>${sumRows || '<p class="jks-mut">No leave marked in the next 12 months.</p>'}
        ${mKeys.length ? `<div class="jks-row" style="margin-top:8px"><select class="jks-in" id="jksMon">${mKeys.map(k => `<option value="${k}" ${k === st.lvMonth ? 'selected' : ''}>${fromIso(k + '-01').toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</option>`).join('')}</select>
        <button class="jks-btn w" id="jksAll">Cancel all</button></div>${mList}` : ''}</div>
      ${waCard()}`);
    $$('[data-mv]').forEach(b => b.onclick = () => { const d = new Date(y, m - 1 + +b.dataset.mv, 1); st.month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; drawLeave(); });
    $$('[data-d]').forEach(b => b.onclick = () => { st.day = b.dataset.d; drawLeave(); $('#jksDay').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); });
    $('#jksF').onchange = () => { if ($('#jksT').value < $('#jksF').value) $('#jksT').value = $('#jksF').value; };
    $('#jksMark').onclick = () => {
      const a = $('#jksF').value, z = $('#jksT').value; if (!a || !z || z < a) return toast('Pick the first and last day');
      const n = Math.round((fromIso(z) - fromIso(a)) / 864e5) + 1;
      if (confirm(`${docs()[st.doc].name}: leave ${nice(a)}${n > 1 ? ' to ' + nice(z) : ''} (${n} day${n > 1 ? 's' : ''})?`))
        post(`Leave marked for ${n} day(s)`, { action: 'leaveRange', consultant: st.doc, from: a, to: z, leave: true });
    };
    const dbGo = on => { const a = $('#jksF').value, z = $('#jksT').value; if (!a || !z || z < a) return toast('Pick the first and last day');
      const n = Math.round((fromIso(z) - fromIso(a)) / 864e5) + 1, txt = nice(a) + (n > 1 ? ' to ' + nice(z) : '');
      if (!on || confirm(`Mark ${txt} as doubtful (?)\n\nPatients can still book, but are asked to confirm with the front desk.`))
        post(on ? 'Marked doubtful: ' + txt : 'Doubtful mark removed', { action: 'doubt', consultant: st.doc, from: a, to: z, on }); };
    $('#jksDb').onclick = () => dbGo(true); $('#jksDbX').onclick = () => dbGo(false);
    const mon = $('#jksMon'); if (mon) mon.onchange = () => { st.lvMonth = mon.value; st.month = mon.value; drawLeave(); };
    const all = $('#jksAll'); if (all) all.onclick = () => { const l = byM[st.lvMonth].sort(); undo(l[0], l[l.length - 1]); };
    $$('[data-unlv]').forEach(b => b.onclick = () => { const [a, z] = b.dataset.unlv.split('|'); undo(a, z); });
    wireWa();
    drawDay();
  }
  /* WhatsApp message: the same wording as the desk and Patient Search (written by the booking sheet) */
  function waCard() {
    const S = sums(); if (!S.length) return '<div class="jks-card"><h3>Message for WhatsApp</h3><p class="jks-mut">No leave or OPD changes in the coming months.</p></div>';
    if (!st.waMonth || !S.some(x => x.month === st.waMonth)) st.waMonth = (S.find(x => x.month === st.month) || S[0]).month;
    const lang = LS.get('walang') || 'en', cur = S.find(x => x.month === st.waMonth);
    return `<div class="jks-card"><h3>Message for WhatsApp</h3>
      <div class="jks-row"><select class="jks-in" id="jksWaM">${S.map(x => `<option value="${x.month}" ${x.month === st.waMonth ? 'selected' : ''}>${x.label}</option>`).join('')}</select>
        <span class="jks-seg"><button data-wl="en" aria-pressed="${lang === 'en'}">English</button><button data-wl="ta" aria-pressed="${lang === 'ta'}">தமிழ்</button><button data-wl="both" aria-pressed="${lang === 'both'}">Both</button></span></div>
      <div class="jks-wa" id="jksWaT">${esc(waText(cur, lang))}</div>
      <div class="jks-row"><button class="jks-btn p" id="jksWaC">Copy message</button><button class="jks-btn" id="jksWaS">Open WhatsApp</button></div></div>`;
  }
  const waText = (x, l) => l === 'ta' ? x.ta : l === 'both' ? x.en + '\n\n' + x.ta : x.en;
  function wireWa() {
    const m = $('#jksWaM'); if (!m) return;
    const cur = () => sums().find(x => x.month === st.waMonth), lang = () => LS.get('walang') || 'en';
    m.onchange = () => { st.waMonth = m.value; $('#jksWaT').textContent = waText(cur(), lang()); };
    $$('[data-wl]').forEach(b => b.onclick = () => { LS.set('walang', b.dataset.wl); $$('[data-wl]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#jksWaT').textContent = waText(cur(), lang()); });
    $('#jksWaC').onclick = async () => toast(await copyText(waText(cur(), lang())) ? 'Copied – paste it in WhatsApp' : 'Could not copy – press and hold the message to copy');
    $('#jksWaS').onclick = () => window.open('https://wa.me/?text=' + encodeURIComponent(waText(cur(), lang())), '_blank');
  }
  function undo(a, z) {
    if (confirm(`Cancel the leave ${nice(a)}${a === z ? '' : ' – ' + nice(z)}? Online booking opens again.`))
      post('Leave cancelled', { action: 'leaveRange', consultant: st.doc, from: a, to: z, leave: false });
  }
  function drawDay() {
    const d = st.day || today(), box = $('#jksDay'), h = hol(d);
    let html = `<h3>${nice(d)}${h ? ` <span class="jks-badge" style="background:#F9E08B;color:#6B5200">${esc(h)}</span>` : ''}</h3>`;
    if (leaves().includes(d)) {
      box.innerHTML = html + `<div class="jks-lv"><span>On leave this day</span><button class="jks-btn w s" id="jksUn1">Cancel leave</button></div>`;
      $('#jksUn1').onclick = () => undo(d, d); return;
    }
    if (doubts().includes(d)) html += `<div class="jks-lv" style="background:#FFF3DD"><span><b style="color:#C0392B">?</b> Doubtful - patients asked to confirm with the desk</span><button class="jks-btn s" id="jksDb1">Clear ?</button></div>`;
    const ss = sessState(d);
    if (!ss.length) { box.innerHTML = html + '<p class="jks-mut">No OPD on this day.</p>';
      const d0 = $('#jksDb1'); if (d0) d0.onclick = () => post('Doubtful mark removed', { action: 'doubt', consultant: st.doc, from: d, to: d, on: false }); return; }
    ss.forEach((s, i) => {
      const bg = { open: '#EEF5EF', cancelled: '#FBE3DC', early: '#FFF3DD' }[s.state];
      html += `<div class="jks-sess" style="background:${bg}"><div class="jks-row" style="justify-content:space-between"><b>${s.name} ${fmt(s.A)} – ${fmt(s.Z)}</b>
        ${s.state === 'open' ? `<button class="jks-btn w s" data-cx="${i}">✕ Cancel ${s.name.toLowerCase()}</button>` : `<button class="jks-btn p s" data-rs="${i}">↺ Restore</button>`}</div>
        <div class="jks-mut" style="margin-top:3px">${s.state === 'open' ? '● Open' : s.state === 'cancelled' ? '● Cancelled' : '● Finishes at ' + fmt(s.cut)}</div>`;
      if (s.state === 'open') {
        let chips = ''; for (let t = (Math.floor(s.A / 30) + 2) * 30; t <= s.Z - 30; t += 30) chips += `<button data-fe="${i}|${t}">${fmt(t).replace(':00', '')}</button>`;
        if (chips) html += `<div class="jks-mut" style="margin-top:6px">Finish early at:</div><div class="jks-chips">${chips}</div>`;
      }
      html += '</div>';
    });
    const cap = daySet(d).stopAt || 0;
    html += `<div class="jks-row" style="margin-top:10px"><span>Limit online bookings</span><input class="jks-in" id="jksCap" type="number" min="0" max="99" value="${cap}" style="max-width:70px;flex:none"><button class="jks-btn s" id="jksCapGo">Save</button></div>`;
    box.innerHTML = html;
    const db1 = $('#jksDb1'); if (db1) db1.onclick = () => post('Doubtful mark removed', { action: 'doubt', consultant: st.doc, from: d, to: d, on: false });
    $$('[data-cx]', box).forEach(b => b.onclick = () => { const s = ss[+b.dataset.cx];
      if (confirm(`Cancel the ${s.name.toLowerCase()} OPD (${fmt(s.A)}–${fmt(s.Z)}) on ${nice(d)}?`))
        post(`${s.name} OPD cancelled`, { action: 'block', date: d, consultant: st.doc, from: hm(s.A), to: hm(s.Z) }); });
    $$('[data-rs]', box).forEach(b => b.onclick = () => { const s = ss[+b.dataset.rs];
      post(`${s.name} OPD restored`, { action: 'unblock', date: d, consultant: st.doc, from: hm(s.A), to: hm(s.Z) }); });
    $$('[data-fe]', box).forEach(b => b.onclick = () => { const [i, t] = b.dataset.fe.split('|').map(Number), s = ss[i];
      if (confirm(`Finish at ${fmt(t)} on ${nice(d)} (instead of ${fmt(s.Z)})?`))
        post(`Finishes at ${fmt(t)}`, { action: 'block', date: d, consultant: st.doc, from: hm(t), to: hm(s.Z) }); });
    $('#jksCapGo').onclick = () => { const n = Math.max(0, +$('#jksCap').value || 0); post(n ? 'Limit saved' : 'Limit removed', { action: 'stopAt', date: d, consultant: st.doc, stopAt: n }); };
  }

  /* ---------------- mount ---------------- */
  function mount() {
    if ($('#jks')) return;
    const s = document.createElement('style'); s.textContent = css; document.head.appendChild(s);
    const bar = document.querySelector('header .bar') || document.body;
    const btn = document.createElement('button');
    btn.className = 'iconbtn'; btn.id = 'jksBtn'; btn.setAttribute('aria-label', 'My schedule'); btn.title = 'My schedule';
    btn.innerHTML = '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
    const sync = document.getElementById('syncBtn');
    sync ? bar.insertBefore(btn, sync) : bar.appendChild(btn);
    btn.onclick = open;
    const sec = document.createElement('section'); sec.id = 'jks';
    sec.innerHTML = `<div class="jks-h"><button class="jks-x" id="jksClose" aria-label="Back">←</button><h2>My schedule</h2><select id="jksDoc"></select></div>
      <div class="jks-tabs"><button data-t="today">Appointments</button><button data-t="leave">Leave &amp; OPD</button></div>
      <div class="jks-b" id="jksBody"></div>`;
    document.body.appendChild(sec);
    $('#jksClose').onclick = () => history.back();
    window.addEventListener('popstate', () => {
      if (st.inDetail) { setTimeout(() => { if ($('#detail').classList.contains('open')) return; st.inDetail = false;      // back from a case sheet: stay in My schedule
        setTimeout(() => { $('#detail').style.zIndex = ''; const ed = $('#editor'); if (ed) ed.style.zIndex = ''; }, 300); }, 0); return; }
      if ($('#jks').classList.contains('open')) close(); });
    $('#jksDoc').onchange = e => { st.doc = e.target.value; LS.set('doc', st.doc); draw(); };
    $$('.jks-tabs button').forEach(b => b.onclick = () => { st.tab = b.dataset.t; if (st.data) draw(); load(true); });
    setInterval(() => { if ($('#jks').classList.contains('open') && !document.hidden && !st.busy) load(true); }, 30000);
    if (/[#&]schedule/.test(location.hash)) open();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
