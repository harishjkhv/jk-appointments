/* JK Institute - "My schedule" for the doctor's phone app (Patient Search phone page on Netlify).
 * Loaded by the phone page from GitHub Pages, so it updates over the air like the booking site.
 * Same rules as Patient Search on the PC (schedule_dialog.py) and the same booking sheet:
 *   leave from-to (leaveRange, Undo), cancel afternoon / evening (block / unblock), finish early (block), limit (stopAt),
 *   calendar: leave red, cancelled afternoon = top half, evening = bottom half, Sundays rose, public holidays yellow.
 *   Today: the day's appointments with red N / green R and a one-tap "Seen".
 */
/* Obsidian Aurora theme: also styles the Netlify copy of the phone page, which has no theme of its own. */
if(!window.JKScene){/* Hospital scene (drawing only: no booking logic in here) */
window.JKScene=(function(){
 var G='#0A7A5C',cl='<path d="M18 40a16 16 0 0 1 4-31 22 22 0 0 1 41 3 15 15 0 0 1 3 28Z" fill="#fff"/>';
 function stars(){var s='',r=7;function q(){r=(r*16807)%2147483647;return r/2147483647}for(var i=0;i<30;i++)s+='<circle cx="'+(1+q()*98).toFixed(1)+'%" cy="'+(2+q()*70).toFixed(1)+'%" r="'+[1.1,1.5,2][i%3]+'" style="animation-delay:'+(q()*3).toFixed(1)+'s"/>';return s}
 function tree(x,b,r){return '<rect x="'+(x-3)+'" y="'+(b-r*1.5)+'" width="6" height="'+r*1.5+'" fill="#7A5B45"/><circle class="tr" cx="'+x+'" cy="'+(b-r*2)+'" r="'+r+'"/><circle class="tr" cx="'+(x+r*.6)+'" cy="'+(b-r*1.45)+'" r="'+r*.7+'"/>'}
 function grid(n){var c=n<=18?6:n<=32?8:10,r=Math.max(3,Math.ceil(Math.min(n,40)/c)),W=306/c,H=84/r,o=[];for(var i=0;i<c*r;i++)o.push([132+W*(i%c)+W*.16,74+H*Math.floor(i/c)+H*.12,W*.68,H*.74]);return o}
 function bld(n){return tree(22,232,17)+'<rect class="bd" x="112" y="50" width="342" height="184" rx="10"/><path d="M112 60a10 10 0 0 1 10-10h322a10 10 0 0 1 10 10v6H112Z" fill="'+G+'"/><rect x="126" y="164" width="314" height="22" rx="7" fill="'+G+'"/><text x="283" y="180.5" text-anchor="middle" fill="#fff" font-size="15" font-weight="700">JK Institute of Neurology</text><rect class="tw" x="42" y="8" width="84" height="226" rx="10"/><circle cx="84" cy="50" r="26" fill="'+G+'"/><path d="M84 36v28M70 50h28" stroke="#fff" stroke-width="9" stroke-linecap="round"/><rect class="gl" x="62" y="92" width="44" height="126" rx="6"/><path class="ln" d="M84 92v126M62 123h44M62 155h44M62 187h44" stroke-width="4"/><rect class="gl" x="243" y="198" width="80" height="36"/><path class="lb" d="M283 198v36" stroke-width="4"/><rect x="226" y="190" width="114" height="9" rx="5" fill="'+G+'"/>'+tree(444,238,13)+'<g class="ws">'+wins(n)+'</g>'}
 function wins(n){return grid(n||18).map(function(g,i){return '<rect class="w'+'" data-jw="'+i+'" x="'+g[0].toFixed(1)+'" y="'+g[1].toFixed(1)+'" width="'+g[2].toFixed(1)+'" height="'+g[3].toFixed(1)+'" rx="3.5"/>'}).join('')}
 function sky(){return '<div class="sk s0"></div><div class="sk s1"></div><div class="sk s2"></div><div class="sk s3"></div><div class="sk s4"></div><svg class="stars" aria-hidden="true">'+stars()+'</svg>'}
 function full(css){return sky()+'<svg class="cl" aria-hidden="true" viewBox="0 0 84 44" style="left:46%;top:14%;width:84px">'+cl+'</svg><svg class="cl b" aria-hidden="true" viewBox="0 0 84 44" style="left:78%;top:26%;width:58px">'+cl+'</svg><div class="orb"></div><svg class="moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.8A9 9 0 1 1 9.2 3.5a7.4 7.4 0 0 0 11.3 11.3Z" fill="#FFF3C9"/></svg><svg class="hill" aria-hidden="true" viewBox="0 0 1200 64" preserveAspectRatio="none"><path class="h1" d="M0 26C200 2 420 8 640 20S1040 6 1200 18V64H0Z"/><path class="h2" d="M0 46C300 34 700 40 1200 36V64H0Z"/></svg><div class="bw"><svg class="bld" viewBox="0 0 470 240" aria-hidden="true">'+bld(18)+'</svg><div class="bub"></div></div>'}
 /* 0 noon, 1 afternoon, 2 golden, 3 dusk, 4 night */
 function tone(m){return m<825?0:m<930?1:m<1080?2:m<1190?3:4}
 function bubble(el,i,n,t){var b=el.querySelector('.bub'),s=el.querySelector('.bld');if(!b||!s)return;b.textContent=t||'';var g=i==null?[283,50,0,0]:grid(n||18)[i];if(!g)g=[283,50,0,0];b.style.left=(g[0]+g[2]/2)/470*100+'%';b.style.top=g[1]/240*100+'%'}
 function sim(el,t){el.querySelectorAll('.w').forEach(function(w,i){w.setAttribute('class','w'+(t>2&&i*7%5===0?' off':''))})}
 function set(el,t){el.setAttribute('data-sky',t);sim(el,t)}
 function pick(el,i,txt){var t=+el.getAttribute('data-sky')||0;sim(el,t);var w=el.querySelector('[data-jw="'+i+'"]');if(w)w.classList.add('now');bubble(el,i==null?null:i,18,txt)}
 function patients(el,list,sel,txt,onPick){var n=Math.min(list.length,40),g=el.querySelector('.ws');g.innerHTML=wins(Math.max(18,n));
  g.querySelectorAll('.w').forEach(function(w,i){var p=list[i];w.setAttribute('class','w '+(p?({'with doctor':'now',arrived:'arr',seen:'seen','no-show':'seen'}[p.status]||''):'none')+(i===sel?' sel':''));if(p&&onPick){w.setAttribute('role','button');w.addEventListener('click',function(){onPick(i)});var tt=document.createElementNS('http://www.w3.org/2000/svg','title');tt.textContent=p.label;w.appendChild(tt)}});
  bubble(el,sel!=null&&sel>=0&&sel<n?sel:null,Math.max(18,n),txt)}
 /* the same picture for the saved token image */
 function svg(t,w,h){var V=[['#7CCDF0','#D8F2FA','#8FD3AE','#5DB58A','#FFFFFF','#D9EDF0','#8CCAE0','#3F9E72','#A6D8EA'],['#93D6EE','#E6F6EE','#8ACDA8','#58AE85','#FFFFFF','#DDEDE8','#8CCAE0','#3F9E72','#A6D8EA'],['#FFBE73','#FFE9C6','#C9B870','#9A9A55','#FFF5E6','#FADDBB','#8CCAE0','#7E8F45','#A6D8EA'],['#3C4490','#B58ABF','#3A477F','#2A3568','#C3C8E8','#A3A9D6','#FFD982','#22406A','#FFD982'],['#0F1D47','#30488C','#1F3266','#152450','#93A1D3','#7584BE','#FFD982','#17305A','#FFD982']][t];
  var st='.h1{fill:'+V[2]+'}.h2{fill:'+V[3]+'}.bd{fill:'+V[4]+'}.tw{fill:'+V[5]+'}.gl{fill:'+V[6]+'}.tr{fill:'+V[7]+'}.w{fill:'+V[8]+'}.ln{stroke:'+V[5]+'}.lb{stroke:'+V[4]+'}text{font-family:Google Sans,Segoe UI,Roboto,sans-serif}.now{fill:#FF8A3D!important}',s=h*.8/240;
  return '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="'+V[0]+'"/><stop offset="1" stop-color="'+V[1]+'"/></linearGradient><style>'+st+'</style></defs><rect width="100%" height="100%" fill="url(#g)"/>'+(t>2?'<g fill="#fff">'+[[90,60],[190,130],[820,60],[700,40],[60,180],[900,170],[300,40]].map(function(p){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="4"/>'}).join('')+'</g><g transform="translate('+(w-190)+' 40) scale(4)"><path d="M20.5 14.8A9 9 0 1 1 9.2 3.5a7.4 7.4 0 0 0 11.3 11.3Z" fill="#FFF3C9"/></g>':'<circle cx="'+(w-130)+'" cy="'+(t===2?130:95)+'" r="62" fill="#fff" opacity=".28"/><circle cx="'+(w-130)+'" cy="'+(t===2?130:95)+'" r="46" fill="'+(t===2?'#FF8A3D':'#FFD84F')+'"/><g transform="translate(90 40) scale(1.6)">'+cl+'</g>')+'<g transform="translate(0 '+(h-80)+') scale('+w/1200+' 1.25)"><path class="h1" d="M0 26C200 2 420 8 640 20S1040 6 1200 18V64H0Z"/><path class="h2" d="M0 46C300 34 700 40 1200 36V64H0Z"/></g><g transform="translate('+(w/2-245*s)+' '+(h-240*s-14)+') scale('+s+')">'+bld(18).replace('data-jw="7"','data-jw="7" style="fill:#FF8A3D"')+'</g></svg>'}
 return {sky:sky,full:full,tone:tone,set:set,pick:pick,patients:patients,bubble:bubble,svg:svg};
})();
}
(function(){try{var o=document.getElementById('jk-theme');if(o&&o.getAttribute('data-v')==='hospital')return;if(o)o.remove();var l=document.createElement('link');l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500;700&family=Google+Sans+Code:wght@400;500;700&display=swap';document.head.appendChild(l);var c=document.createElement('style');c.id='jk-theme';c.setAttribute('data-v','hospital');c.textContent="/* Hospital look: shared colours and controls (design only) */\n:root{--teal:#0A7A5C;--ink:#0B2A38;--mist:#EEF6F4;--paper:#fff;--amber:#FFB648;--slate:#4A6470;--line:#D3E3DE;--danger:#B3261E;--display:'Google Sans',system-ui,sans-serif;--body:'Google Sans',system-ui,sans-serif;--mono:'Google Sans',system-ui,sans-serif}\n.btn{border-radius:999px!important;letter-spacing:0;transition:transform .18s cubic-bezier(.2,1.4,.4,1),background-color .25s,box-shadow .25s,filter .2s}\n.btn:active{transform:scale(.96)!important}\n@media(hover:hover){.btn:hover{filter:brightness(.97)}}\n:focus-visible{outline:3px solid #0A7A5C!important;outline-offset:2px;box-shadow:0 0 0 6px rgba(255,255,255,.9)}\n::selection{background:#BFE8D6}\n/* Hospital look: sky that follows the time of day + the JK building (each window is a patient) */\n.jkS{--h1:#8FD3AE;--h2:#5DB58A;--bd:#fff;--tw:#D9EDF0;--gl:#8CCAE0;--tr:#3F9E72;--on:#0B2A38;--win:#A6D8EA;--ac:#0A7A5C;--sun:#FFD84F;--sy:0;--my:260%;position:relative;overflow:hidden;color:var(--on)}\n.jkS[data-sky=\"1\"]{--h1:#8ACDA8;--h2:#58AE85;--tw:#DDEDE8;--sy:18%}\n.jkS[data-sky=\"2\"]{--h1:#C9B870;--h2:#9A9A55;--bd:#FFF5E6;--tw:#FADDBB;--tr:#7E8F45;--sun:#FF8A3D;--sy:55%}\n.jkS[data-sky=\"3\"]{--h1:#3A477F;--h2:#2A3568;--bd:#C3C8E8;--tw:#A3A9D6;--gl:#FFD982;--tr:#22406A;--on:#fff;--win:#FFD982;--ac:#2B3A80;--sy:420%;--my:20%}\n.jkS[data-sky=\"4\"]{--h1:#1F3266;--h2:#152450;--bd:#93A1D3;--tw:#7584BE;--gl:#FFD982;--tr:#17305A;--on:#fff;--win:#FFD982;--ac:#2B3A80;--sy:460%;--my:0%}\n.jkS .sk{position:absolute;inset:0;opacity:0;transition:opacity 1.1s}\n.jkS .s0{background:linear-gradient(#7CCDF0,#D8F2FA);opacity:1}.jkS .s1{background:linear-gradient(#93D6EE,#E6F6EE)}.jkS .s2{background:linear-gradient(#FFBE73,#FFE9C6)}.jkS .s3{background:linear-gradient(#3C4490,#B58ABF)}.jkS .s4{background:linear-gradient(#0F1D47,#30488C)}\n.jkS[data-sky=\"1\"] .s1,.jkS[data-sky=\"2\"] .s2,.jkS[data-sky=\"3\"] .s3,.jkS[data-sky=\"4\"] .s4{opacity:1}\n.jkS .stars{position:absolute;inset:0;width:100%;height:100%;opacity:0;transition:opacity 1.2s}.jkS[data-sky=\"3\"] .stars{opacity:.45}.jkS[data-sky=\"4\"] .stars{opacity:1}\n.jkS .stars circle{fill:#fff;animation:jkTw 3.6s infinite}\n.jkS .orb,.jkS .moon{position:absolute;width:var(--oz,52px);height:var(--oz,52px);left:var(--ol,30px);top:var(--ot,30px)}\n.jkS .orb{border-radius:50%;background:var(--sun);box-shadow:0 0 0 calc(var(--oz,52px)/5) rgba(255,255,255,.28);transform:translateY(var(--sy));transition:transform 1.2s cubic-bezier(.4,0,.2,1),background-color 1s,opacity .8s}\n.jkS[data-sky=\"3\"] .orb,.jkS[data-sky=\"4\"] .orb{opacity:0}\n.jkS .moon{transform:translateY(var(--my));opacity:0;transition:transform 1.2s cubic-bezier(.3,1,.3,1),opacity .6s}.jkS[data-sky=\"3\"] .moon,.jkS[data-sky=\"4\"] .moon{opacity:1}\n.jkS .cl{position:absolute;opacity:.92;transition:opacity 1s;animation:jkDr 40s ease-in-out infinite alternate}.jkS .cl.b{animation-duration:54s;animation-direction:alternate-reverse}\n.jkS[data-sky=\"2\"] .cl{opacity:.65}.jkS[data-sky=\"3\"] .cl,.jkS[data-sky=\"4\"] .cl{opacity:.1}\n.jkS .hill{position:absolute;left:0;bottom:0;width:100%;height:var(--hh,54px)}\n.jkS .h1{fill:var(--h1)}.jkS .h2{fill:var(--h2)}.jkS .bd{fill:var(--bd)}.jkS .tw{fill:var(--tw)}.jkS .gl{fill:var(--gl)}.jkS .tr{fill:var(--tr)}.jkS .ln{stroke:var(--tw)}.jkS .lb{stroke:var(--bd)}\n.jkS .h1,.jkS .h2,.jkS .bd,.jkS .tw,.jkS .gl,.jkS .tr{transition:fill 1s}.jkS .ln,.jkS .lb{transition:stroke 1s}\n.jkS .bld{position:absolute;overflow:visible;font-family:'Google Sans',system-ui,sans-serif}\n.jkS .w{fill:var(--win);transition:fill .7s,stroke .3s;stroke:transparent;stroke-width:3}.jkS .w.off{fill:#5B6AA8}\n.jkS .w.now{fill:#FF8A3D!important}.jkS .w.arr{fill:#12A37A}.jkS .w.seen{fill:#C7D9DD}.jkS .w.none{fill:#EAF4F7}.jkS .w.sel{stroke:#0B2A38}\n.jkS[data-sky=\"3\"] .w.seen,.jkS[data-sky=\"4\"] .w.seen{fill:#7C88BF}.jkS[data-sky=\"3\"] .w.none,.jkS[data-sky=\"4\"] .w.none{fill:#56659F}.jkS[data-sky=\"3\"] .w.arr,.jkS[data-sky=\"4\"] .w.arr{fill:#4FE0AE}.jkS[data-sky=\"3\"] .w.sel,.jkS[data-sky=\"4\"] .w.sel{stroke:#fff}\n.jkS .w[role=button]{cursor:pointer}.jkS .w[role=button]:hover{stroke:#0B2A38}\n.jkS .bub{position:absolute;transform:translate(-50%,-100%);margin-top:-7px;background:#0B2A38;color:#fff;border-radius:12px;padding:5px 11px;font-size:14px;font-weight:500;line-height:1.25;white-space:nowrap;pointer-events:none;transition:left .6s cubic-bezier(.2,1.2,.3,1),top .6s cubic-bezier(.2,1.2,.3,1)}\n.jkS .bub:after{content:\"\";position:absolute;left:50%;bottom:-4px;width:10px;height:10px;margin-left:-5px;background:#0B2A38;transform:rotate(45deg)}.jkS .bub:empty{display:none}\n@keyframes jkDr{from{transform:translateX(-26px)}to{transform:translateX(26px)}}\n@keyframes jkTw{0%,100%{opacity:1}50%{opacity:.35}}\n@media(prefers-reduced-motion:reduce){.jkS *{animation:none!important;transition:none!important}}\n:root{--bg:#F4FAF8;--surface:#fff;--green:#0A7A5C;--green-h:#0C8E6B;--green-d:#0A5F47;--tonal:#CFEBDF;--beige:#E2EFEB;--beige2:#C9DDD7;--text:#0B2A38;--muted:#4A6470;--warn:#A33F00;--amber:#FFE9B8;--shadow:none}\nhtml,body,button,input,select,textarea{font-family:'Google Sans',system-ui,sans-serif!important}\nhtml{background:#D8F2FA}\nhtml,body{background:#F4FAF8!important;color:#0B2A38}\n#jkPh{position:absolute;left:0;right:0;top:0;height:calc(240px + env(safe-area-inset-top));--hh:46px;--ol:20px;--ot:calc(114px + env(safe-area-inset-top));--oz:34px;pointer-events:none}\n#jkPh .bw{z-index:0;position:absolute;right:18px;bottom:32px;width:204px;height:104px}#jkPh .bld{inset:0;width:100%;height:100%}\n#app{position:relative}\nheader.top{background:none;padding-bottom:0}\n.bar{margin-bottom:8px}.bar h1{white-space:nowrap;color:var(--jkon,#0B2A38);font-weight:700;font-size:21px;letter-spacing:-.02em}\n.logo{width:48px;height:48px;border-radius:16px;background:#fff;padding:3px}\nheader.top .iconbtn{background:#fff;color:#0A5F47;width:44px;height:44px}\nheader.top{position:relative}\nheader.top .search{margin-top:118px;position:relative}\n#jkHi{position:absolute;left:18px;top:calc(70px + env(safe-area-inset-top));font-size:16px;line-height:1.35;color:var(--jkon,#0B2A38);font-weight:500;white-space:nowrap}\n.search{height:58px;border-radius:29px;border-color:#fff;box-shadow:0 14px 30px -20px rgba(11,42,56,.55)}\n#jkStickS{position:sticky;top:0}\n.hint{font-size:13.5px}.chip,.dchip{border:0;background:#E2EFEB;height:40px;border-radius:20px;font-weight:500;font-size:15px;transition:background-color .3s,transform .2s cubic-bezier(.2,1.5,.4,1)}.chip:active{transform:scale(.94)}\n.dchip{height:auto;padding:10px 16px}.chip.on,.dchip.on{background:#0A7A5C;color:#fff}\n.sec{text-transform:none;letter-spacing:0;font-size:16px;font-weight:700;color:#0B2A38}\n.card,.panel{border-radius:28px;box-shadow:none;background:#fff}\n.row,.visit{border-color:#E7F1EE}.row:active,.visit:active{background:#E2F3EC}\n.row{animation:jkRow .45s cubic-bezier(.2,1,.3,1) both}.row:nth-child(2){animation-delay:.04s}.row:nth-child(3){animation-delay:.08s}.row:nth-child(4){animation-delay:.12s}.row:nth-child(5){animation-delay:.16s}.row:nth-child(n+6){animation-delay:.2s}\n@keyframes jkRow{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}\n.nm{font-size:17.5px;font-weight:700}.sub{font-size:14.5px}.last{font-size:14px}.vis{font-size:13px}\n.dhead,.ehead{background:#fff;border-radius:0 0 28px 28px;box-shadow:0 14px 30px -26px rgba(11,42,56,.6)}\n.dtitle h2,.ehead h2{font-size:21px;letter-spacing:-.02em;font-weight:700;color:#0B2A38!important}\n.tab{background:none;box-shadow:none;font-weight:500;padding:10px 18px;border-radius:22px;font-size:15.5px}.tab.on{background:#0A7A5C;color:#fff}\n.btn{font-weight:500;height:50px}\n.paper,.dcard{border-radius:26px;box-shadow:none}\n.sheetbg{background:rgba(11,42,56,.45)}.sheet{background:#fff;border-radius:34px 34px 0 0}.sheet h3{color:#0B2A38;font-size:23px;letter-spacing:-.02em}\n.input{border-color:#C9DDD7;border-width:2px;border-radius:18px}\n.toast{background:#0B2A38;border-radius:999px}\n";document.head.appendChild(c)}catch(e){}})();
/* Hospital look on the search page (drawing only) */
(function(){function go(){var app=document.getElementById('app');if(!app||document.getElementById('jkPh')||!window.JKScene)return;
 var d=document.createElement('div');d.id='jkPh';d.className='jkS';d.setAttribute('aria-hidden','true');d.innerHTML=JKScene.full();app.prepend(d);
 var hi=document.createElement('div');hi.id='jkHi';var hd=app.querySelector('header.top');hd.insertBefore(hi,hd.querySelector('.search'));
 function paint(){var n=new Date(),h=n.getHours(),m=h*60+n.getMinutes(),t=h<6||m>=1190?4:JKScene.tone(m);JKScene.set(d,t);JKScene.bubble(d,null,18,'');hi.textContent=h<12?'Good morning, Doctor':h<17?'Good afternoon, Doctor':'Good evening, Doctor';hd.style.setProperty('--jkon',t>2?'#fff':'#0B2A38');var c=document.querySelector('meta[name=theme-color]');if(c)c.content=['#7CCDF0','#93D6EE','#FFBE73','#3C4490','#0F1D47'][t]}
 paint();setInterval(paint,300000)}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go()})();

(function () {
  'use strict';
  const CFG_URL = 'https://harishjkhv.github.io/jk-appointments/config.json';
  const LS = {
    get: (k, d) => { try { const v = localStorage.getItem('jks_' + k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: (k, v) => { try { localStorage.setItem('jks_' + k, JSON.stringify(v)); } catch (e) {} }
  };
  const C = { LEAVE: '#E2725B', OFF: '#EFA08C', SUN: '#F4D9D3', HOL: '#F9E08B', OPD: '#E7F0E8', NO: '#EFE9DC' };
  const st = { api: LS.get('api', ''), pin: LS.get('pin', ''), doc: LS.get('doc', 'HJ'), data: null, month: null, day: null, tab: 'today', busy: false, picking: false, pick: new Set() };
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
  .jks-c.pk{outline:3px solid #0A5F47;outline-offset:-1px}.jks-c.pk::after{content:'✓';position:absolute;right:3px;top:3px;width:17px;height:17px;border-radius:50%;background:#0A5F47;color:#fff;font:700 11px/17px sans-serif;text-align:center;z-index:2}
  .jks-c.pk .q{right:21px!important}.jks-acts{display:grid;gap:8px}.jks-acts .jks-btn{width:100%;min-height:44px}.jks-card[hidden]{display:none}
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
  #jks{background:#F4FAF8;color:#0B2A38}
  .jks-h{background:#fff;padding-bottom:10px}.jks-h h2{color:#0B2A38!important;font-size:22px;letter-spacing:-.02em;font-weight:700}
  .jks-h select{border:0;background:#E2EFEB;border-radius:999px;height:44px;padding:0 14px;font-weight:500;color:#0B2A38}
  .jks-x{background:#E2EFEB;width:44px;height:44px;color:#0B2A38}
  .jks-tabs{background:#fff;margin:0;padding:0 12px 12px;gap:0}.jks-tabs button{background:#E2EFEB;color:#0B2A38;font-weight:500;height:48px;border-radius:0;transition:background-color .4s,color .3s}.jks-tabs button:first-child{border-radius:24px 0 0 24px}.jks-tabs button:last-child{border-radius:0 24px 24px 0}.jks-tabs button.on{background:#0A7A5C;border-radius:24px;font-weight:700}
  .jks-b{padding-top:12px}
  #jksSky{position:relative;height:176px;--hh:44px;--ol:18px;--ot:20px;--oz:42px}#jksSky[hidden]{display:none}
  #jksSky .bw{position:absolute;right:14px;bottom:10px;width:250px;height:128px}#jksSky .bld{inset:0;width:100%;height:100%}
  #jksSes{position:absolute;left:12px;bottom:12px;display:grid;gap:4px;z-index:3}#jksSes button{border:0;border-radius:999px;height:36px;padding:0 13px;font:inherit;font-size:14px;font-weight:500;background:rgba(255,255,255,.94);color:#0B2A38}#jksSes button[aria-pressed=true]{background:#0B2A38;color:#fff}
  .jks-card{border-radius:26px;box-shadow:none;padding:16px}.jks-card h3{color:#0B2A38;font-size:18px;font-weight:700}
  .jks-btn{background:#E2EFEB;color:#0B2A38;font-weight:500;height:46px;padding:0 18px;font-size:15px;transition:transform .2s cubic-bezier(.2,1.5,.4,1)}.jks-btn:active{transform:scale(.94)}.jks-btn.p{background:#0A7A5C}.jks-btn.w{background:#FBDDD8;color:#8E1D13}.jks-btn.s{height:38px;font-size:14px;padding:0 14px}
  .jks-in,#jksDate{border:2px solid #C9DDD7!important;border-radius:16px!important;height:48px}
  .jks-mut{font-size:14px;color:#4A6470}
  .jks-pt{background:#F4FAF8;border:0;border-radius:20px;padding:12px;margin-bottom:8px;animation:jksUp .4s cubic-bezier(.2,1,.3,1) both}
  @keyframes jksUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:none}}
  .jks-pt.wd{background:#0A5F47;color:#fff;border-radius:24px;padding:16px 14px}.jks-pt.wd .mt,.jks-pt.wd .jks-mut,.jks-pt.wd .mt *{color:#E4F5EE!important}.jks-pt.wd .nm{font-size:20px}
  .jks-pt .nm{font-size:17px}.jks-pt .mt{font-size:14px;color:#4A6470;margin-top:3px;line-height:1.4}
  .jks-nr{box-shadow:none;width:30px;height:30px;font-size:14px}
  .jks-cf{height:36px!important;font-size:14px!important;padding:0 13px!important;margin:4px 3px 2px 0}.jks-fin{background:#A33F00!important}
  .jks-tap{text-decoration-color:#7FC4A8}
  .jks-pbar{background:#CFEBDF;border:0;border-radius:20px;padding:12px;color:#0B2A38}
  .jks-badge{box-shadow:none;font-size:14px;padding:3px 11px}
  .jks-c{border-radius:14px}.jks-c b{left:7px;top:5px;font-size:16px}.jks-c small{font-size:9.5px;right:4px;bottom:3px}.jks-c.lv{box-shadow:none}.jks-c.sel{outline-color:#0B2A38}
  .jks-leg{font-size:13px}.jks-wd{font-size:13px;font-weight:500}
  .jks-sess{border:0;border-radius:20px;padding:14px}.jks-chips button{border:0;height:38px;font-size:14px;font-weight:500;padding:0 13px;color:#0B2A38}
  .jks-lv{background:#FDEBE7;border-radius:18px;padding:11px 14px;font-weight:500}
  .jks-lw{display:block;width:calc(100% - 24px);margin:10px 12px;text-align:left;border:0;border-radius:20px;padding:13px 16px;background:#FFE9C7;color:#5B3A00;font:inherit;font-size:16px;line-height:1.35;position:relative;z-index:2}.jks-lw b{display:block}.jks-lw span{font-size:14px}
  .jks-b .jks-lw{width:100%;margin:0 0 12px}.jks-lw.jks-ok{background:#CFEBDF;color:#0A4634}
  #jksLWM{position:fixed;inset:0;z-index:89;background:rgba(11,42,56,.55);display:grid;place-items:center;padding:16px}
  .jks-lwc{width:min(440px,100%);max-height:calc(100dvh - 32px);display:flex;flex-direction:column;background:#F4FAF8;border-radius:28px;overflow:hidden;color:#0B2A38;animation:jksUp .35s cubic-bezier(.16,1,.3,1) both}
  .jks-lwc .hd{background:#0A5F47;color:#fff;padding:22px 22px 20px}.jks-lwc small{font-size:14px;color:#CFEBDF}.jks-lwc h3{margin:6px 0 8px;font-size:25px;line-height:1.2;color:#fff}.jks-lwc p{margin:0;font-size:15.5px;line-height:1.45}
  .jks-lwc ul{list-style:none;margin:0;padding:14px;display:grid;gap:8px;overflow:auto}.jks-lwc li{background:#fff;border-radius:18px;padding:12px 14px;display:grid;grid-template-columns:1fr auto;gap:2px 10px;font-size:17px}.jks-lwc .ph{font-weight:700;font-variant-numeric:tabular-nums}.jks-lwc .wh{grid-column:1/-1;font-size:14px;color:#4A6470}
  .jks-lwc .ft{display:grid;gap:8px;padding:2px 14px 16px}.jks-lwc .ft .jks-btn{width:100%;height:50px}
  @media(prefers-reduced-motion:reduce){.jks-lwc{animation:none}}
  .jks-mb{position:absolute!important;right:16px;top:calc(62px + env(safe-area-inset-top));z-index:3;border:0;border-radius:999px;height:40px;padding:0 15px;background:#fff;color:#0A5F47;font:inherit;font-size:15px;font-weight:700;display:flex;align-items:center;gap:7px}.jks-mb svg{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:2;stroke-linejoin:round}.jks-mb i{font-style:normal;position:absolute;top:-5px;right:-3px;min-width:20px;height:20px;border-radius:10px;background:#B3261E;color:#fff;font:700 12px/20px sans-serif;padding:0 5px}.jks-mb i[hidden]{display:none}
  .jks-to{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 10px}.jks-to button{border:2px solid #C9DDD7;background:#fff;color:#0B2A38;border-radius:999px;min-height:44px;padding:0 15px;font:inherit;font-size:15px;font-weight:500}.jks-to button[aria-pressed=true]{background:#0A5F47;border-color:#0A5F47;color:#fff}
  .jks-up{display:flex;gap:10px;align-items:center;min-height:44px;font-size:15px;margin-top:8px}.jks-up input{width:22px;height:22px;accent-color:#0A7A5C;flex:none}.jks-up[hidden]{display:none}
  .jks-mg .hdr{display:flex;justify-content:space-between;gap:10px;align-items:baseline}.jks-mg .hdr b{font-size:16px;color:#0A5F47}.jks-mg .hdr .jks-mut{white-space:nowrap}.jks-ta{display:block;width:100%;height:auto!important;min-height:112px;padding:12px 14px!important;font-size:16.5px;line-height:1.45;resize:vertical;box-sizing:border-box}
  .jks-th{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.jks-th span{position:relative}.jks-th img{display:block;width:76px;height:76px;object-fit:cover;border-radius:14px}.jks-th [data-rm]{position:absolute;top:-7px;right:-7px;width:28px;height:28px;border-radius:50%;border:2px solid #fff;background:#0B2A38;color:#fff;font-size:16px;line-height:1;padding:0}
  .jks-th .pc{border:0;border-radius:14px;min-height:44px;padding:0 14px;background:#E2EFEB;color:#0B2A38;font:inherit;font-size:14px}.jks-th .pc:has(img){padding:0;background:none}.jks-th .pc.big img{width:min(100%,560px);height:auto}.jks-th span:has(.big){width:100%}
  .jks-mg .tx{white-space:pre-wrap;overflow-wrap:anywhere;font-size:16.5px;line-height:1.45;margin:4px 0 8px}.jks-mg .tx a{color:#0A5F47}.jks-mg .sb{display:inline-block;margin-top:8px;border-radius:999px;padding:7px 13px;font-size:14px;font-weight:500;margin-right:8px}.jks-tabs button{font-size:15px;padding:0 4px}
  .jks-wa{border:0;border-radius:18px;font-size:14.5px;background:#E3F5DF}
  .jks-seg{background:#E2EFEB}.jks-seg button{height:36px;font-weight:500}.jks-seg button[aria-pressed=true]{background:#0A7A5C;color:#fff}
  .jks-toast{background:#0B2A38;border-radius:999px;padding:12px 20px}
  @media(prefers-reduced-motion:reduce){.jks-pt,.row{animation:none!important}}
  .jks-pt .nm{white-space:normal;overflow:visible;line-height:1.45}.jks-pt .nm>.jks-mut{white-space:nowrap}
  .jks-tap{font-size:17px}.jks-h select{min-width:0;max-width:48vw}
  .jks-pt{position:relative;align-items:flex-start}.jks-pt .nm{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center}.jks-pt .nm>.jks-tap{max-width:calc(100% - 104px)}.jks-pt .nm>.jks-mut{margin-right:46px}.jks-pt .nm>*{order:1}.jks-pt .nm>button{order:3;margin:0}.jks-pt .nm::before{content:"";order:2;flex-basis:100%;height:0}
  .jks-pt .nm.jks-tap{display:block;padding-right:0}.jks-pt .nm.jks-tap::before{display:none}
  .jks-pt>[data-low]{position:absolute;right:10px;top:10px;height:36px;padding:0 10px}
  .jks-pt.wd>[data-low]{right:14px;top:14px}
  .jks-cf{padding:0 11px!important}
  .jks-h h2{font-size:20px!important;white-space:nowrap}.jks-h select{max-width:44vw;padding:0 10px;font-size:14px}
  `;

  function toast(t) { $$('.jks-toast').forEach(x => x.remove()); const d = document.createElement('div'); d.className = 'jks-toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 3200); }

  /* ---------------- data ---------------- */
  const DEV = LS.get('dev', '') || (() => { const d = Array.from(crypto.getRandomValues(new Uint8Array(12)), x => x.toString(16).padStart(2, '0')).join(''); LS.set('dev', d); return d; })();
  /* pop-up: someone typed wrong front-desk PINs (once per event) */
  function pinAlert(a) {
    if (!a || LS.get('pinSeen', 0) >= a.id || document.getElementById('jksPA')) return;
    const t = ms => new Date(ms).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), dd = new Date(a.id).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }), on = a.until > Date.now();
    const el = document.createElement('div'); el.id = 'jksPA'; el.setAttribute('role', 'alertdialog'); el.setAttribute('aria-label', 'Wrong front-desk PINs');
    el.style.cssText = 'position:fixed;inset:0;z-index:90;background:rgba(11,42,56,.55);display:grid;place-items:center;padding:20px';
    el.innerHTML = `<div class="jks-card" style="max-width:400px;margin:0;padding:22px"><h3 style="color:#A33F00;margin-top:0">Wrong front-desk PINs</h3>
      <p style="line-height:1.5">${esc(a.n)} wrong PINs were typed, the last one at ${esc(t(a.id))} on ${esc(dd)}.${on ? ` New sign-ins are blocked until ${esc(t(a.until))}.` : ''} Computers already signed in keep working.</p>
      <p class="jks-mut" style="line-height:1.5">If this wasn't your staff, change the front-desk PIN.</p>
      <div class="jks-row"><button class="jks-btn p" data-ok>OK</button>${on ? '<button class="jks-btn" data-un>Allow sign-ins now</button>' : ''}</div></div>`;
    const done = () => { LS.set('pinSeen', a.id); el.remove(); };
    el.querySelector('[data-ok]').onclick = done;
    if (on) el.querySelector('[data-un]').onclick = async () => { try { const r = await api({}, { action: 'pinUnlock' }); if (!r.ok) throw 0; done(); toast('Sign-ins are allowed again'); } catch (e) { toast("Couldn't reach the booking sheet. Try again."); } };
    document.body.appendChild(el); el.querySelector('[data-ok]').focus();
  }
  /* leave was cancelled, but the front desk has not yet called the patients who wanted that day:
     a line on the first page and in My schedule at once; a pop-up after an hour (9 AM to 9 PM), again every 3 hours */
  const LWA = { d: null };
  const lwDays = x => x.dates.map(d => fromIso(d).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })).join(', ');
  const lwAt = t => { const d = new Date(String(t).replace(' ', 'T')); return isNaN(d) ? '' : `${iso(d) === today() ? 'today' : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}, ${d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`; };
  const lwDoc = (r, x) => (((r.consultants || {})[x.cid]) || {}).name || x.cid;
  const lwHead = n => `${n} patient${n > 1 ? 's' : ''} still to call`;
  const lwSince = call => call.map(x => x.since).filter(Boolean).sort()[0] || '';
  const lwLine = call => `<b>Front desk: ${lwHead(call.length)}</b><span>Leave was cancelled ${esc(lwAt(lwSince(call)))}. Tap to see.</span>`;
  function leaveAlert(r) {
    LWA.d = r; const call = ((r && r.leaveWait) || {}).call || [], app = document.getElementById('app');
    let b = document.getElementById('jksLW');
    if (!call.length) { if (b) b.remove(); const w = document.getElementById('jksLWM'); if (w) w.remove(); return; }
    if (!b && app) { b = document.createElement('button'); b.id = 'jksLW'; b.className = 'jks-lw'; b.onclick = leaveCard; const h = app.querySelector('header.top'); h ? h.after(b) : app.prepend(b); }
    if (b) b.innerHTML = lwLine(call);
    const h = new Date().getHours(), age = Date.now() - new Date(lwSince(call).replace(' ', 'T'));
    if (h >= 9 && h < 21 && age > 36e5 && Date.now() - LS.get('lwSnooze', 0) > 3 * 36e5) leaveCard();
  }
  function leaveCard() {
    const r = LWA.d, call = ((r && r.leaveWait) || {}).call || []; if (!call.length || document.getElementById('jksLWM')) return;
    const el = document.createElement('div'); el.id = 'jksLWM'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Patients still to call');
    el.innerHTML = `<div class="jks-lwc"><div class="hd"><small>JK Institute of Neurology · Front desk</small><h3>${lwHead(call.length)}</h3>
      <p>The leave was cancelled ${esc(lwAt(lwSince(call)))}. These patients wanted those days. Please call them now.</p></div>
      <ul>${call.map(x => `<li><b>${esc(x.name)}</b><span class="ph">···· ${esc(x.phone.slice(-4))}</span><span class="wh">${esc(lwDoc(r, x))} · ${esc(lwDays(x))}${x.tries ? ` · no answer ${x.tries} time${x.tries > 1 ? 's' : ''}` : ''}</span></li>`).join('')}</ul>
      <div class="ft"><button class="jks-btn p" data-sh>Send to WhatsApp group</button><button class="jks-btn" data-ok>Close</button></div></div>`;
    const done = () => { LS.set('lwSnooze', Date.now()); el.remove(); };
    el.onclick = e => { if (e.target === el) done(); }; el.querySelector('[data-ok]').onclick = done;
    el.querySelector('[data-sh]').onclick = () => lwShare(r, call);
    document.body.appendChild(el); el.querySelector('[data-ok]').focus();
  }
  function lwPicture(r, call) {                              // the same card as a picture (last 4 digits only: it goes to a group)
    const W = 1080, P = 64, n = Math.min(call.length, 14), F = (w, z) => `${w} ${z}px "Google Sans","Segoe UI",Roboto,sans-serif`, H = 470 + n * 138 + (call.length > n ? 60 : 0) + 60, c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), fit = (t, w) => { t = String(t); if (g.measureText(t).width <= w) return t; while (t && g.measureText(t + '…').width > w) t = t.slice(0, -1); return t + '…'; };
    g.fillStyle = '#F4FAF8'; g.fillRect(0, 0, W, H); g.fillStyle = '#0A5F47'; g.fillRect(0, 0, W, 400);
    g.fillStyle = '#CFEBDF'; g.font = F(500, 34); g.fillText('JK Institute of Neurology · Front desk', P, 92);
    g.fillStyle = '#fff'; g.font = F(700, 72); g.fillText(lwHead(call.length), P, 190);
    g.font = F(400, 37); g.fillText(fit(`The leave was cancelled ${lwAt(lwSince(call))}.`, W - 2 * P), P, 264); g.fillText('These patients wanted those days.', P, 314); g.font = F(700, 37); g.fillText('Please call them now.', P, 364);
    let y = 430; call.slice(0, n).forEach(x => { g.fillStyle = '#fff'; g.beginPath(); g.roundRect ? g.roundRect(P - 20, y, W - 2 * P + 40, 122, 28) : g.rect(P - 20, y, W - 2 * P + 40, 122); g.fill();
      g.fillStyle = '#0B2A38'; g.font = F(700, 42); g.fillText(fit(x.name, 640), P + 12, y + 54); g.textAlign = 'right'; g.fillText('···· ' + x.phone.slice(-4), W - P - 12, y + 54); g.textAlign = 'left';
      g.fillStyle = '#4A6470'; g.font = F(400, 32); g.fillText(fit(`${lwDoc(r, x)} · ${lwDays(x)}${x.tries ? ` · no answer ${x.tries}x` : ''}`, W - 2 * P - 24), P + 12, y + 100); y += 138; });
    g.fillStyle = '#4A6470'; g.font = F(400, 32); if (call.length > n) { g.fillText(`and ${call.length - n} more on the front desk screen`, P, y + 36); y += 60; }
    g.fillText('Full numbers are on the front desk screen.', P, y + 40); return c;
  }
  async function lwShare(r, call) {
    const c = lwPicture(r, call), blob = await new Promise(ok => c.toBlob(ok, 'image/png')), f = new File([blob], 'patients-to-call.png', { type: 'image/png' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = f.name; a.click(); toast('Picture saved. Attach it in the WhatsApp group.');
  }
  /* My schedule > Leave: who is waiting for a day on which the doctor is on leave */
  function lwWaiting() {
    const w = (((st.data || {}).leaveWait || {}).waiting || []).filter(x => x.cid === st.doc); if (!w.length) return '';
    return `<div class="jks-card"><h3>Waiting if you become available <span class="jks-mut">${w.length}</span></h3><p class="jks-mut" style="margin:0 0 6px">They wanted a leave day and asked for a call. If you cancel that leave, the front desk gets this list.</p>
      ${w.map(x => `<div class="jks-lv" style="background:#F4FAF8"><span>${esc(x.name)}<br><span class="jks-mut">${esc(lwDays(x))}</span></span><a class="jks-btn s" style="display:inline-grid;place-items:center;text-decoration:none" href="tel:+91${esc(x.phone)}">Call</a></div>`).join('')}</div>`;
  }
  /* ---------------- Messages: to the front desk (covers their screen until they respond) and / or to other consultants
     (arrives quietly as a small message icon with a number in their own app). Here: read, reply, completed per person ---------------- */
  const ME = 'HJ', MSG = { pics: [], old: null, img: {}, to: ['desk'] }, ORDER = ['VJ', 'RS', 'VK', 'SS'];
  const msgBase = id => String(id).split('_')[0], msgAll = r => r && Array.isArray(r.msgs) ? [...r.msgs, ...(r.cmsgs || [])] : null;
  const msgWho = () => { const c = ((st.data || LWA.d || {}).consultants) || {}; return [['desk', 'Front desk'], ...ORDER.concat(Object.keys(c).filter(k => !ORDER.includes(k) && k !== ME)).filter(k => c[k]).map(k => [k, c[k].name])]; };
  const msgName = to => (msgWho().find(x => x[0] === to) || [0, to])[1];
  /* one card per message; inside it one line per person it went to */
  function msgOf() {
    const l = [...(msgAll(st.data) || msgAll(LWA.d) || [])], ids = new Set(l.map(x => x.id)); (MSG.old || []).forEach(x => { if (!ids.has(x.id)) l.push(x); });
    const g = new Map(), have = new Set(l.map(x => msgBase(x.id)));
    LS.get('msgQ', []).filter(x => !have.has(x.id)).forEach(x => g.set(x.id, { id: x.id, at: x.at, text: x.text, pics: x.pics.length, type: x.type, wait: 1, rows: (x.to || ['desk']).map(to => ({ to, wait: 1 })) }));
    l.forEach(x => { const b = msgBase(x.id), e = g.get(b); if (e) e.rows.push(x); else g.set(b, { id: b, at: x.at, text: x.text, pics: x.pics, type: x.type, rows: [x] }); if (x.type) g.get(b).type = x.type; });
    return [...g.values()].sort((a, b) => a.at < b.at ? 1 : a.at > b.at ? -1 : 0);
  }
  const AMB = ['#7A4B06', '#FFE9C7'], msgState = m => { const desk = (m.to || 'desk') === 'desk';
    return m.wait ? ['sending…', ...AMB] : m.done ? [`${desk ? 'completed' : 'done'} ${lwAt(m.done)}`, '#0A5F47', '#CFEBDF'] : m.reply ? [`replied: ${m.reply}`, '#0B2A38', '#DCEBE6'] : m.seen ? [desk ? `seen ${lwAt(m.seen)}, no answer yet` : `read ${lwAt(m.seen)}`, ...(desk ? AMB : ['#0A5F47', '#CFEBDF'])] : [desk ? 'on their screen, not seen yet' : 'not read yet', ...AMB]; };
  const msgLink = t => esc(t).replace(/(https?:\/\/[^\s<]+|www\.[^\s<]+)/g, u => `<a href="${u.startsWith('www') ? 'https://' + u : u}" target="_blank" rel="noopener noreferrer">${u}</a>`);
  const cut70 = t => { t = String(t || 'Picture').replace(/\s+/g, ' '); return t.length > 70 ? t.slice(0, 69) + '…' : t; };
  function msgNews(l) {                                      // a strip on the first page + the number on the button when someone answered / completed something
    if (!Array.isArray(l)) return; const known = LS.get('msgKnown', null), now = {}; l.forEach(m => now[m.id] = (m.done ? 'd' : '') + (m.reply || ''));
    LS.set('msgWait', l.some(m => !m.done) ? 1 : 0);
    if (!known) { LS.set('msgKnown', now); return; }
    const news = l.filter(m => (known[m.id] || '') !== now[m.id] && now[m.id]), i = document.querySelector('#jksMsg i'), app = document.getElementById('app'); let b = document.getElementById('jksMN');
    if ($('#jks').classList.contains('open') && st.tab === 'msg') { LS.set('msgKnown', now); if (b) b.remove(); if (i) i.hidden = true; return; }
    if (i) { i.hidden = !news.length; i.textContent = news.length; }
    if (!news.length) { if (b) b.remove(); return; }
    if (!b) { b = document.createElement('button'); b.id = 'jksMN'; b.className = 'jks-lw jks-ok'; const h = app && app.querySelector('header.top'); h ? h.after(b) : document.body.append(b); }
    b.onclick = () => { LS.set('msgKnown', now); b.remove(); if (i) i.hidden = true; st.tab = 'msg'; open(); };
    const m = news[0], who = msgName(m.to || 'desk'); b.innerHTML = `<b>${esc(who)} ${m.done ? 'completed a task' : 'replied'}${news.length > 1 ? ` (${news.length} updates)` : ''}</b><span>${esc((m.done ? '' : m.reply + ' · ') + cut70(m.text))}</span>`;
  }
  function msgToDraw() {
    const all = msgWho(), box = $('#jksTo'); if (!box) return; MSG.to = MSG.to.filter(x => all.some(a => a[0] === x));
    box.innerHTML = all.map(([k, n]) => `<button type="button" data-to="${k}" aria-pressed="${MSG.to.includes(k)}">${esc(n)}</button>`).join('');
    $$('[data-to]', box).forEach(b => b.onclick = () => { const k = b.dataset.to; MSG.to = MSG.to.includes(k) ? MSG.to.filter(x => x !== k) : [...MSG.to, k]; msgToDraw(); });
    const desk = MSG.to.includes('desk'), con = MSG.to.some(x => x !== 'desk');
    $('#jksHow').textContent = !MSG.to.length ? 'Choose who should get it.' : [desk ? 'Front desk: covers their screen until they answer.' : '', con ? 'Consultants: a small message icon with a number, never over their screen. They get it when their own app is ready; until then use Share.' : ''].filter(Boolean).join(' ');
    $('#jksUp').hidden = !con; $('#jksMS').disabled = !MSG.to.length;
  }
  function drawMsgs() {
    if ($('#jksMC')) { msgToDraw(); msgList(); return; }     // never wipes a message that is being typed
    setBody(`<div class="jks-card" id="jksMC"><h3>New message</h3><p class="jks-mut" style="margin:0 0 6px">Send to</p><div class="jks-to" id="jksTo" role="group" aria-label="Send to"></div>
      <p class="jks-mut" id="jksHow" style="margin:0 0 10px;line-height:1.4"></p>
      <textarea class="jks-in jks-ta" id="jksMT" maxlength="4000" placeholder="Type the message, a phone number or a link">${esc(LS.get('msgDraft', ''))}</textarea><div class="jks-th" id="jksMP"></div>
      <label class="jks-up" id="jksUp" hidden><input type="checkbox" id="jksUpd">This is an app update for the consultants</label>
      <div class="jks-row" style="margin-top:10px"><label class="jks-btn" style="display:inline-grid;place-items:center">Add pictures<input type="file" id="jksMF" accept="image/*" multiple hidden></label><button class="jks-btn p" id="jksMS" style="flex:1">Send</button></div></div>
      <div id="jksML"></div><button class="jks-btn" id="jksMO" style="width:100%">Older and saved messages</button>`);
    $('#jksMT').oninput = e => LS.set('msgDraft', e.target.value);
    $('#jksMF').onchange = async e => { const f = [...e.target.files]; e.target.value = ''; for (const x of f) { if (MSG.pics.length >= 6) { toast('Up to 6 pictures in one message'); break; } try { MSG.pics.push(await msgShrink(x)); } catch (err) { toast('This picture could not be opened'); } msgThumbs(); } };
    $('#jksMS').onclick = msgSend; $('#jksMO').onclick = async () => { $('#jksMO').disabled = true; try { const r = await api({ action: 'msgs', pin: st.pin, who: ME }); if (!r.ok || !r.list) throw 0; MSG.old = r.list; msgList(); $('#jksMO').hidden = true; } catch (e) { toast("Couldn't load. Check the internet."); $('#jksMO').disabled = false; } };
    msgToDraw(); msgThumbs(); msgList(); if (st.data) msgNews(msgAll(st.data));
  }
  function msgThumbs() { const b = $('#jksMP'); if (!b) return; b.innerHTML = MSG.pics.map((d, i) => `<span><img src="${d}" alt="Picture ${i + 1}"><button data-rm="${i}" aria-label="Remove picture ${i + 1}">×</button></span>`).join(''); $$('[data-rm]', b).forEach(x => x.onclick = () => { MSG.pics.splice(+x.dataset.rm, 1); msgThumbs(); }); }
  async function msgShrink(file) {                           // a phone photo becomes a readable picture of up to ~300 KB
    const u = URL.createObjectURL(file), im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; }), c = document.createElement('canvas');
    for (const [side, q] of [[1600, .72], [1280, .68], [1000, .6], [800, .5]]) { const k = Math.min(1, side / Math.max(im.width, im.height)); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); const d = c.toDataURL('image/jpeg', q); if (d.length < 420000) { URL.revokeObjectURL(u); return d; } }
    throw new Error('big');
  }
  function msgSend() {
    const text = $('#jksMT').value.trim(), to = [...MSG.to]; if (!to.length) return; if (!text && !MSG.pics.length) { $('#jksMT').focus(); return; }
    const m = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 10), at: iso(new Date()) + ' ' + new Date().toTimeString().slice(0, 5), from: ME, to, type: $('#jksUpd').checked && to.some(x => x !== 'desk') ? 'update' : '', text, pics: MSG.pics };
    try { localStorage.setItem('jks_msgQ', JSON.stringify([...LS.get('msgQ', []), m])); } catch (e) { toast('Too many pictures waiting to be sent. Send this one without pictures, or wait.'); return; }
    MSG.pics = []; $('#jksMT').value = ''; $('#jksUpd').checked = false; LS.set('msgDraft', ''); MSG.to = ['desk']; msgToDraw(); msgThumbs(); msgList(); msgFlush();
  }
  let msgBusy = false;
  async function msgFlush() {                                // waits on this phone until the booking sheet has it (tried again by itself)
    if (msgBusy || !st.pin) return; msgBusy = true;
    try { let q; while ((q = LS.get('msgQ', [])).length) { const m = { ...q[0], to: q[0].to || ['desk'] }, r = await api({}, { action: 'msgTo', ...m });
      if (!r.ok && !['empty', 'picture', 'to'].includes(r.error)) { toast(['pin', 'locked'].includes(r.error) ? 'Front-desk PIN needed. The message is kept.' : 'Not sent yet. It will be tried again.'); break; }   // kept on the phone
      LS.set('msgQ', LS.get('msgQ', []).filter(x => x.id !== m.id)); m.pics.forEach((d, k) => MSG.img[m.id + '|' + k] = d);
      if (r.ok) { LS.set('msgWait', 1); if (st.data) m.to.forEach(to => { const k = to === 'desk' ? 'msgs' : 'cmsgs', row = { id: m.id + '_' + to, at: m.at, from: ME, to, type: to === 'desk' ? '' : m.type, text: m.text, pics: m.pics.length, seen: '', reply: '', done: '' }; st.data[k] = [row, ...(st.data[k] || [])]; });
        toast(m.to.length === 1 && m.to[0] === 'desk' ? 'Sent. It is on the front desk screen.' : 'Sent.'); } else toast('This message could not be sent. Try another picture.');
      msgList(); } } catch (e) { toast('No internet. The message will be sent by itself.'); }
    msgBusy = false;
  }
  async function msgImg(key) { if (!MSG.img[key]) { const [id, n] = key.split('|'), r = await api({ action: 'msgPic', pin: st.pin, id, k: n }); if (!r.ok || !/^data:image\/(jpeg|png);base64,/.test(r.data)) throw 0; MSG.img[key] = r.data; } return MSG.img[key]; }
  async function msgShare(m, b) {                            // the same message by WhatsApp or any other app, with its pictures
    const t = b.textContent; b.disabled = true; b.textContent = 'Preparing…';
    try { const files = []; for (let k = 0; k < m.pics; k++) files.push(new File([await (await fetch(await msgImg(m.id + '|' + k))).blob()], `picture-${k + 1}.jpg`, { type: 'image/jpeg' }));
      const d = { text: m.text || undefined, files: files.length ? files : undefined };
      if (navigator.share && (!files.length || (navigator.canShare && navigator.canShare(d)))) await navigator.share(d); else window.open('https://wa.me/?text=' + encodeURIComponent(m.text), '_blank');
    } catch (e) { if (!e || e.name !== 'AbortError') toast('Could not share. Try again.'); }
    b.disabled = false; b.textContent = t;
  }
  function msgList() {
    const box = $('#jksML'); if (!box) return; const l = msgOf(), sig = JSON.stringify(l); if (sig === MSG.sig && box.childElementCount) return; MSG.sig = sig;
    box.innerHTML = l.map(m => `<div class="jks-card jks-mg"><div class="hdr"><b>${esc(m.type === 'update' ? 'App update' : 'Message')}</b><span class="jks-mut">${esc(lwAt(m.at))}</span></div>${m.text ? `<div class="tx">${msgLink(m.text)}</div>` : ''}${m.pics && !m.wait ? `<div class="jks-th">${Array.from({ length: m.pics }, (_, k) => `<span><button class="pc" data-mp="${esc(m.id)}|${k}" aria-label="Show picture ${k + 1}">Picture ${k + 1}</button></span>`).join('')}</div>` : ''}
      <div>${m.rows.map(x => { const [t, c, bg] = msgState(x); return `<span class="sb" style="color:${c};background:${bg}"><b>${esc(msgName(x.to || 'desk'))}</b> ${esc(t)}</span>`; }).join('')}</div>
      ${m.wait ? '' : `<div class="jks-row" style="margin-top:10px">${m.rows.some(x => x.to && x.to !== 'desk') ? `<button class="jks-btn s" data-ms="${esc(m.id)}">Share</button>` : ''}${m.rows.some(x => !x.done) ? `<button class="jks-btn s" data-mg="${esc(m.id)}">Withdraw</button>` : ''}</div>`}</div>`).join('');
    const get = id => l.find(x => x.id === id);
    $$('[data-mp]', box).forEach(b => b.onclick = async () => { try { if (!MSG.img[b.dataset.mp]) b.textContent = 'Loading…'; const d = await msgImg(b.dataset.mp); b.innerHTML = `<img src="${d}" alt="">`; b.classList.toggle('big'); } catch (e) { b.textContent = 'Tap to try again'; } });
    $$('[data-ms]', box).forEach(b => b.onclick = () => msgShare(get(b.dataset.ms), b));
    $$('[data-mg]', box).forEach(b => b.onclick = async () => { const m = get(b.dataset.mg), rows = m.rows.filter(x => !x.done); if (!confirm(`Take this message back from ${rows.map(x => msgName(x.to || 'desk')).join(', ')}?`)) return; b.disabled = true;
      try { for (const x of rows) { const r = await api({}, { action: 'msgAct', id: x.id, what: 'gone', by: 'doctor' }); if (!r.ok) throw 0; const no = y => y.id !== x.id; if (st.data) { st.data.msgs = (st.data.msgs || []).filter(no); st.data.cmsgs = (st.data.cmsgs || []).filter(no); } MSG.old = (MSG.old || []).filter(no); } msgList(); } catch (e) { b.disabled = false; toast("Couldn't reach the booking sheet. Try again."); } });
  }
  window.addEventListener('online', msgFlush); setInterval(() => { if (LS.get('msgQ', []).length) msgFlush(); }, 60000); setTimeout(() => { if (LS.get('msgQ', []).length) msgFlush(); }, 5000);
  let pinT = 0;
  async function pinWatch() {                               // also when My schedule isn't opened
    if (!st.pin || document.hidden || Date.now() - pinT < (LS.get('msgWait', 0) ? 25000 : 300000)) return; pinT = Date.now();
    try { const d = today(), r = await api({ action: 'day', pin: st.pin, date: d, who: ME }); if (r.ok) { keepDay(d, r); pinAlert(r.pinAlert); leaveAlert(r); msgNews(msgAll(r)); } } catch (e) {}
  }
  async function api(params, body) {
    if (!st.api) {
      try { st.api = (await (await fetch(CFG_URL, { cache: 'no-store' })).json()).apiUrl || ''; LS.set('api', st.api); } catch (e) {}
    }
    if (!st.api) throw new Error('Booking sheet address not found');
    const url = st.api + '?' + new URLSearchParams(params.pin ? { ...params, dev: DEV } : params);
    const r = await fetch(url, body ? { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ ...body, pin: st.pin, dev: DEV }) } : {});
    return r.json();
  }
  // days already seen on this phone open at once from the saved copy; the fresh list replaces it a moment later
  const dayCache = () => LS.get('cacheD', {}) || {};
  function keepDay(d, r) { const c = dayCache(); c[d] = r; const ks = Object.keys(c).sort(); while (ks.length > 8) delete c[ks.shift()];
    try { LS.set('cacheD', c); } catch (e) { LS.set('cacheD', { [d]: r }); } }
  async function load(quiet) {
    if (!st.pin) return askPin();
    const d = st.tab === 'today' ? (st.viewDate || today()) : today(), saved = dayCache()[d];
    if (!quiet) { if (saved) { st.data = keep(saved, 0); draw(); quiet = true; } else setBody('<p class="jks-mut" style="padding:20px">Loading…</p>'); }
    const ticket = st.ticket = (st.ticket || 0) + 1, asked = Date.now();
    try {
      const r = await api({ action: 'day', pin: st.pin, date: d, who: ME });
      if (!r.ok) { if (r.error === 'pin' || r.error === 'locked') { st.pin = ''; LS.set('pin', ''); return askPin(r.error === 'locked' ? `Too many wrong PINs. New sign-ins are blocked until ${r.until}.` : 'Wrong PIN.' + (r.left < 4 ? ` ${r.left} ${r.left === 1 ? 'try' : 'tries'} left.` : '')); } throw new Error(r.error); }
      keep(r, asked); keepDay(d, r); LS.set('cache', r); pinAlert(r.pinAlert); leaveAlert(r); msgNews(msgAll(r));
      if (ticket !== st.ticket) return;                    // the doctor moved to another day meanwhile
      st.data = r;
      if (st.tab === 'msg') msgList(); else if (!st.openBar) draw();                             // don't close a patient's bar while it is open
      if (!st.pre) { st.pre = 1; const y = addD(today(), -1); if (!dayCache()[y]) api({ action: 'day', pin: st.pin, date: y, who: ME }).then(x => x && x.ok && keepDay(y, x)).catch(() => {}); }
    } catch (e) {
      const c = LS.get('cache', null);
      if (c && !st.data) { st.data = c; draw(); toast('Offline - showing the last saved schedule'); }
      else if (!st.data) setBody(`<p class="jks-mut" style="padding:20px">Couldn't reach the booking sheet (${esc(e.message)}). Check the internet.</p>`);
    }
  }
  /* clicks are saved one after another, in order, and tried again; until the sheet has a click, an older copy of the day
     never puts the patient's previous status back (a finished patient used to reappear) */
  const SHOWN = { call: 'with doctor', uncall: 'arrived', seen: 'seen', unseen: 'arrived', noshow: 'no-show' }, want = {};
  let line = Promise.resolve();
  const keep = (r, asked) => { ((r && r.bookings) || []).forEach(b => { const w = want[b.row]; if (w && (!w.done || asked <= w.done)) b.status = w.status; }); return r; };
  function post(msg, body) {
    const to = SHOWN[body.action] || (body.action === 'restore' ? body.status : ''), mark = to ? { status: to, done: 0 } : null;
    if (mark) want[body.row] = mark;
    return line = line.then(() => post1(msg, body, mark));
  }
  async function post1(msg, body, mark) {
    st.busy = true;
    try {
      let r;
      for (let i = 0; ; i++) {
        try { r = await api({}, body); break; } catch (e) { if (!mark || i >= 4) throw e; await new Promise(z => setTimeout(z, [1000, 3000, 6000, 12000][i])); }
      }
      if (!r.ok && body.action === 'uncall' && r.error === 'row') r = { ok: true };      // it was already uncalled
      if (mark && r.ok) mark.done = Date.now();
      if (!r.ok) throw new Error(r.error || r.status || 'not saved');
      let extra = '';
      if (r.toInform && r.toInform.length) extra = ` · ${r.toInform.length} patient(s) to inform at the desk`;
      if (r.callAgain && r.callAgain.length) extra += ` · desk to call back ${r.callAgain.length}`;
      toast(msg + extra);
      await load(true);
    } catch (e) {
      if (mark && want[body.row] === mark) delete want[body.row];
      toast('Not saved: ' + e.message + (mark ? '. Please tap again.' : '')); if (mark) load(true);
    }
    st.busy = false;
  }

  /* several changes one after the other; if one can't be saved the rest stop and those days stay selected */
  async function postMany(msg, jobs) {
    if (st.busy) return; st.busy = true; const doc = st.doc; let inform = 0, call = 0, i = 0;
    try {
      for (; i < jobs.length; i++) {
        toast(`Saving ${i + 1} of ${jobs.length}…`);
        const r = await api({}, { ...jobs[i].body, consultant: doc }); if (!r.ok) throw new Error(r.error || r.status);
        inform += (r.toInform || []).length; call += (r.callAgain || []).length;
      }
      st.pick = new Set(); st.picking = false; toast(msg + (inform ? ` · ${inform} to inform` : '') + (call ? ` · desk to call back ${call}` : ''));
    } catch (e) { st.pick = new Set(jobs.slice(i).flatMap(j => j.days)); toast(`Not all saved (${e.message}). The unsaved days are still selected`); }
    await load(true); st.busy = false;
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

  /* ---------------- the hospital picture: each window is a patient (drawing only) ---------------- */
  function sky() {
    const el = $('#jksSky'); if (!el) return; el.hidden = st.tab !== 'today' || !st.data; if (el.hidden) return;
    const date = st.data.date, ss = sessions(date), now = new Date(), m = now.getHours() * 60 + now.getMinutes(), isT = date === today(), key = st.doc + date;
    if (st.skKey !== key) { st.skKey = key; st.skS = ss.length > 1 && isT && m >= tm(ss[1][0]) - 60 ? 1 : 0; st.skP = null; }
    const all = (st.data.bookings || []).filter(b => b.cid === st.doc && (ss.length < 2 || b.s === st.skS) && !['cancelled', 'inform', 'informed', 'request'].includes(b.status)).sort((a, b) => a.start - b.start);
    const list = all.map(b => ({ status: b.status, row: b.row, label: fmt(b.start) + '  ' + b.name }));
    let t = 0; if (ss.length) { const A = tm(ss[st.skS][0]), Z = tm(ss[st.skS][1]); t = JKScene.tone(isT && m >= A && m <= Z + 60 ? m : A); }
    el.setAttribute('data-sky', t);
    let i = st.skP != null && list[st.skP] ? st.skP : list.findIndex(x => x.status === 'with doctor'); if (i < 0) i = list.findIndex(x => x.status === 'arrived'); if (i < 0) i = list.findIndex(x => x.status === 'booked');
    JKScene.patients(el, list, i, i >= 0 ? list[i].label.slice(0, 26) : '', n => { st.skP = n; sky(); const p = $(`#jksBody [data-pt="${list[n].row}"]`); if (p) p.closest('.jks-pt').scrollIntoView({ behavior: 'smooth', block: 'center' }); });
    const sb = $('#jksSes'); sb.innerHTML = ss.length > 1 ? ss.map((x, n) => `<button type="button" aria-pressed="${n === st.skS}">${n ? 'Evening' : 'Afternoon'}</button>`).join('') : '';
    [...sb.children].forEach((b, n) => b.onclick = () => { st.skS = n; st.skP = null; sky(); });
  }

  /* ---------------- UI ---------------- */
  function setBody(h) { $('#jksBody').innerHTML = h; $$('.jks-tabs button').forEach(b => b.classList.toggle('on', b.dataset.t === st.tab)); try { sky(); } catch (e) {} }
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
    if (st.tab === 'msg') return drawMsgs();
    st.tab === 'today' ? drawToday() : drawLeave();
    const lwc = ((st.data || {}).leaveWait || {}).call || [];
    if (lwc.length) { const b = document.createElement('button'); b.className = 'jks-lw'; b.innerHTML = lwLine(lwc); b.onclick = () => { LWA.d = st.data; leaveCard(); }; $('#jksBody').prepend(b); }
    if (st.tab !== 'today') $('#jksBody').insertAdjacentHTML('beforeend', lwWaiting());
  }

  const SHARE_MSG = "*Dear Patients & Well-wishers,* 🙏\n\nThank you for your patience and trust. We value your time just as much as your health, so our *Online Appointment System is now LIVE!*\n\n⚡ *Priority Access:* Priority will be given to those who book in advance online.\n\n👇 *CLICK HERE TO BOOK YOUR APPOINTMENT:* 👇\n🔗 https://jkinstituteofneurology.com/appointments/\n\n📲 *QR Code:* You can also scan the QR code or click the QR code in the PDF to book your appointment.\n\n📢 _Follow our WhatsApp Channel for updates:_\nhttps://whatsapp.com/channel/0029VaU9DcH7j6g3MkkRvt1X\n\n---------------------------\n\n*அன்புள்ள நலன் விரும்பிகளுக்கு,* 🙏\n\nஉங்கள் பொறுமைக்கும் நம்பிக்கைக்கும் மனமார்ந்த நன்றி. உங்கள் உடல்நலம் போலவே உங்கள் நேரத்தையும் நாங்கள் மதிக்கிறோம். எங்களது *ஆன்லைன் அப்பாயின்ட்மென்ட் சேவை இப்போது செயல்பாட்டிற்கு வந்துவிட்டது!*\n\n⚡ *முன்னுரிமை:* ஆன்லைனில் முன்பதிவு செய்பவர்களுக்கு முன்னுரிமை வழங்கப்படும்.\n\n👇 *அப்பாயின்ட்மென்ட் முன்பதிவு செய்ய இங்கே கிளிக் செய்யவும்:* 👇\n🔗 https://jkinstituteofneurology.com/appointments/\n\n📲 *QR குறியீடு:* உங்கள் அப்பாயின்ட்மென்ட்டை முன்பதிவு செய்ய QR குறியீட்டை ஸ்கேன் செய்யலாம் அல்லது PDF-இல் உள்ள QR குறியீட்டை கிளிக் செய்யலாம்.\n\n📢 _புதிய தகவல்களுக்கு எங்கள் வாட்ஸ்அப் சேனலைப் பின்தொடரவும்:_\nhttps://whatsapp.com/channel/0029VaU9DcH7j6g3MkkRvt1X";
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
        const a = document.createElement('a'), url = l.mode === 'google' ? RV_GOOGLE : 'https://jkinstituteofneurology.com/appointments/review.html?t=' + l.token;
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
      if (cur) { one(cur.row, 'seen'); post('Finished', { action: 'seen', row: cur.row }); }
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
      cells += `<button class="jks-c ${ds === st.day && !st.picking ? 'sel' : ''} ${ds === t ? 'tod' : ''} ${lv.has(ds) ? 'lv' : ''} ${st.picking && st.pick.has(ds) ? 'pk' : ''}" ${st.picking ? `aria-pressed="${st.pick.has(ds)}" ` : ''}data-d="${ds}" style="background:${bg};color:${fg};${past ? 'opacity:.45' : ''}" ${past ? 'disabled' : ''}>${halves}<b>${d}</b><small>${esc(lab)}</small>${dbt.has(ds) && !lv.has(ds) ? '<span class="q">?</span>' : ''}</button>`;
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
        <button class="jks-btn s ${st.picking ? 'p' : ''}" id="jksPick" style="margin-top:8px" aria-pressed="${!!st.picking}">${st.picking ? 'Done selecting' : 'Select several days'}</button>
        <div class="jks-cal" style="margin-top:8px">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((w, i) => `<div class="jks-wd ${i === 0 ? 'sun' : ''}">${w}</div>`).join('')}${cells}</div>
        <div class="jks-leg"><span style="--c:${C.LEAVE}">Leave</span><span style="--c:${C.OFF}">Session off (top = afternoon, bottom = evening)</span><span style="--c:${C.HOL}">Holiday</span><span style="--c:${C.SUN}">Sunday – no OPD</span><span style="--c:${C.OPD}">OPD</span><span style="--c:transparent"><b style="color:#C0392B">?</b> Doubtful</span></div></div>
      <div class="jks-card" id="jksDay"></div>
      <div class="jks-card" ${st.picking ? 'hidden' : ''}><h3>Mark leave</h3>
        <div class="jks-row"><input class="jks-in" type="date" id="jksF" min="${t}" max="${lim}" value="${st.day || t}"><span>to</span><input class="jks-in" type="date" id="jksT" min="${t}" max="${lim}" value="${st.day || t}"></div>
        <div class="jks-row" style="margin-top:8px"><button class="jks-btn p" id="jksMark">Mark leave</button><button class="jks-btn" id="jksDb">? Mark doubtful</button><button class="jks-btn s" id="jksDbX">Clear ?</button></div>
        <p class="jks-mut" style="margin:6px 0 0">Leave: booked patients go to the desk's "Patients to inform" list. Doubtful (?): patients can still book, but are told you may or may not be available and to confirm with the desk.</p></div>
      <div class="jks-card"><h3>Leave summary</h3>${sumRows || '<p class="jks-mut">No leave marked in the next 12 months.</p>'}
        ${mKeys.length ? `<div class="jks-row" style="margin-top:8px"><select class="jks-in" id="jksMon">${mKeys.map(k => `<option value="${k}" ${k === st.lvMonth ? 'selected' : ''}>${fromIso(k + '-01').toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</option>`).join('')}</select>
        <button class="jks-btn w" id="jksAll">Cancel all</button></div>${mList}` : ''}</div>
      ${waCard()}`);
    $$('[data-mv]').forEach(b => b.onclick = () => { const d = new Date(y, m - 1 + +b.dataset.mv, 1); st.month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; drawLeave(); });
    $('#jksPick').onclick = () => { st.picking = !st.picking; st.pick = new Set(); drawLeave(); };
    $$('[data-d]').forEach(b => b.onclick = () => { if (st.picking) { const d = b.dataset.d; st.pick.has(d) ? st.pick.delete(d) : st.pick.add(d); return drawLeave(); } st.day = b.dataset.d; drawLeave(); $('#jksDay').scrollIntoView({ behavior: 'smooth', block: 'nearest' }); });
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
  /* '24, 26–28 Dec, 2 Jan' */
  const daysText = l => { const R = ranges(l), mo = d => fromIso(d).toLocaleDateString('en-GB', { month: 'short' });
    return R.map(([a, z], i) => { const n = R[i + 1], tail = n && n[0].slice(0, 7) === z.slice(0, 7) ? '' : ' ' + mo(z);
      return a === z ? +a.slice(8) + tail : a.slice(0, 7) === z.slice(0, 7) ? +a.slice(8) + '–' + +z.slice(8) + tail : +a.slice(8) + ' ' + mo(a) + ' – ' + +z.slice(8) + tail; }).join(', '); };
  function drawPicked(box) {
    const days = [...st.pick].sort(), lv = new Set(leaves()), db = new Set(doubts()), off = days.filter(d => lv.has(d)), on = days.filter(d => !lv.has(d));
    if (!days.length) { box.innerHTML = '<h3>Select several days</h3><p class="jks-mut">Tap each day in the calendar. You can change the month and keep selecting. Then choose here what to do.</p>'; return; }
    const N = k => `${k} day${k === 1 ? '' : 's'}`, cx = {}, rs = {}, acts = [];
    on.forEach(d => sessState(d).forEach(s => { if (s.state !== 'cancelled') (cx[s.name] = cx[s.name] || []).push({ d, s }); if (s.state !== 'open') (rs[s.name] = rs[s.name] || []).push({ d, s }); }));
    const rj = (l, body) => ranges(l).map(([a, z]) => ({ days: l.filter(d => d >= a && d <= z), body: { ...body, from: a, to: z } }));
    const sj = (l, action) => l.map(x => ({ days: [x.d], body: { action, date: x.d, from: hm(x.s.A), to: hm(x.s.Z) } }));
    const add = (cls, label, l, ask, msg, jobs) => { const k = new Set(l).size; if (k) acts.push({ cls, label: `${label} (${N(k)})`, ask: ask && `${ask} on ${N(k)}?\n\n${daysText([...new Set(l)])}`, msg: `${msg}: ${N(k)}`, jobs }); };
    add('w', 'Mark leave', on, `${docs()[st.doc].name}: leave`, 'Leave marked', rj(on, { action: 'leaveRange', leave: true }));
    add('', 'Cancel leave', off, 'Cancel the leave', 'Leave cancelled', rj(off, { action: 'leaveRange', leave: false }));
    const names = ['Morning', 'Afternoon', 'Evening'];
    names.filter(n => cx[n]).forEach(n => add('w', `Cancel ${n.toLowerCase()} OPD`, cx[n].map(x => x.d), `Cancel the ${n.toLowerCase()} OPD`, `${n} OPD cancelled`, sj(cx[n], 'block')));
    if (Object.keys(cx).length > 1) { const all = names.flatMap(n => cx[n] || []).sort((a, b) => a.d < b.d ? -1 : a.d > b.d ? 1 : a.s.A - b.s.A); add('w', 'Cancel all OPD', all.map(x => x.d), 'Cancel all OPD', 'All OPD cancelled', sj(all, 'block')); }
    names.filter(n => rs[n]).forEach(n => add('', `Restore ${n.toLowerCase()} OPD`, rs[n].map(x => x.d), '', `${n} OPD restored`, sj(rs[n], 'unblock')));
    const sure = on.filter(d => !db.has(d)), un = on.filter(d => db.has(d));
    add('', '? Mark doubtful', sure, 'Mark as doubtful (?)', 'Marked doubtful', rj(sure, { action: 'doubt', on: true }));
    add('', 'Clear ?', un, '', 'Doubtful mark removed', rj(un, { action: 'doubt', on: false }));
    box.innerHTML = `<h3>${N(days.length)} selected</h3><p class="jks-mut" style="margin:0 0 10px">${esc(daysText(days))}</p>
      <div class="jks-acts">${acts.map((a, i) => `<button class="jks-btn ${a.cls}" data-pa="${i}">${esc(a.label)}</button>`).join('')}<button class="jks-btn s" id="jksPkX">Clear selection</button></div>
      <p class="jks-mut" style="margin:10px 0 0">Leave or cancelled OPD: booked patients go to the desk's "Patients to inform" list.</p>`;
    $$('[data-pa]', box).forEach(b => b.onclick = () => { const a = acts[+b.dataset.pa]; if (!a.ask || confirm(a.ask)) postMany(a.msg, a.jobs); });
    $('#jksPkX').onclick = () => { st.pick = new Set(); drawLeave(); };
  }
  function drawDay() {
    if (st.picking) return drawPicked($('#jksDay'));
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
      <div class="jks-tabs"><button data-t="today">Appointments</button><button data-t="leave">Leave &amp; OPD</button><button data-t="msg">Messages</button></div>
      <div id="jksSky" class="jkS" hidden><div id="jksSes"></div></div><div class="jks-b" id="jksBody"></div>`;
    document.body.appendChild(sec);
    $('#jksSky').insertAdjacentHTML('afterbegin', JKScene.full());
    $('#jksClose').onclick = () => history.back();
    window.addEventListener('popstate', () => {
      if (st.inDetail) { setTimeout(() => { if ($('#detail').classList.contains('open')) return; st.inDetail = false;      // back from a case sheet: stay in My schedule
        setTimeout(() => { $('#detail').style.zIndex = ''; const ed = $('#editor'); if (ed) ed.style.zIndex = ''; }, 300); }, 0); return; }
      if ($('#jks').classList.contains('open')) close(); });
    $('#jksDoc').onchange = e => { st.doc = e.target.value; st.pick = new Set(); LS.set('doc', st.doc); draw(); };
    $$('.jks-tabs button').forEach(b => b.onclick = () => { st.tab = b.dataset.t; if (st.data) draw(); load(true); });
    setInterval(() => { if ($('#jks').classList.contains('open') && !document.hidden && !st.busy) load(true); }, 30000);
    const hi = document.getElementById('jkHi'), mb = document.createElement('button');      // first page: 'Messages'
    mb.id = 'jksMsg'; mb.className = 'jks-mb'; mb.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h16v11H9l-5 4z"/></svg>Messages<i hidden></i>'; mb.onclick = () => { st.tab = 'msg'; open(); };
    if (hi) hi.after(mb);
    if (/[#&]schedule/.test(location.hash)) open();
    setTimeout(pinWatch, 4000); setInterval(pinWatch, 30000); document.addEventListener('visibilitychange', pinWatch);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
