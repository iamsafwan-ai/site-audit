let D,Z;const $=(s,r=document)=>r.querySelector(s),app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let S={site:null,stop:0,a:{},w:{},fl:{},pn:{},up:{},sv:{}},mem={},db=null,urls={},P={};
/* storage: this phone only */
const open=()=>new Promise(r=>{try{const q=indexedDB.open('site-audit',1);q.onupgradeneeded=()=>{q.result.createObjectStore('kv');q.result.createObjectStore('ph')};q.onsuccess=()=>r(q.result);q.onerror=()=>r(null)}catch{r(null)}});
const tx=(st,m,f)=>new Promise((r,j)=>{const t=db.transaction(st,m),q=f(t.objectStore(st));t.oncomplete=()=>r(q.result);t.onerror=t.onabort=()=>j(t.error)});
let tm,dirty=0,ls=1;const flush=()=>{clearTimeout(tm);tm=0;if(!dirty)return;dirty=0;if(db)tx('kv','readwrite',o=>o.put(JSON.stringify(S),'state')).catch(()=>ls||toast('Could not save on this phone. Export now.'))};
const save=()=>{dirty=1;S.rev=Date.now();try{localStorage.setItem('site-audit',JSON.stringify(S));ls=1}catch{ls=0}clearTimeout(tm);tm=setTimeout(flush,250);later()};
addEventListener('visibilitychange',()=>document.hidden&&flush());addEventListener('pagehide',flush);
/* another open copy of this page saved: take its answers, keep our place */
const adopt=j=>{try{const n=JSON.parse(j);if(n&&n.rev>(S.rev||0)){const {site:a,stop:b}=S;S={...S,...n,site:a,stop:b};return 1}}catch{}};
const sync=()=>{try{if(adopt(localStorage.getItem('site-audit')))paint()}catch{}};
addEventListener('storage',e=>{if(e.key==='site-audit')sync()});addEventListener('visibilitychange',()=>document.hidden||sync());addEventListener('focus',sync);
let tt;const toast=m=>{$('#toast').textContent=m;clearTimeout(tt);tt=setTimeout(()=>$('#toast').textContent='',4500)};
/* answers */
const site=id=>D.sites.find(s=>s.id===id);let STAR,MUST;
function prep(id){if(S.a[id])return;const s=site(id),A=S.a[id]={};S.w[id]=D.waste.map((_,i)=>({f:!i&&s.gw?'Yes':'',where:[]}));S.fl[id]=Array.from({length:s.floors},()=>({}));
 for(const k in s.f){const q=D.q[k],v=s.f[k];A[k]=q.o?.includes(v)?{c:[v],t:'',src:'file'}:{c:[],t:v,src:'file'}}}
const A=(id,k)=>S.a[id][k]??={c:[],t:''};
const val=a=>a?[a.c.join(', '),(a.t||'').trim()].filter(Boolean).join('. '):'';
const sure=a=>a&&(!a.src||a.ok);
const live=(id,k)=>{const a=S.a[id][k];return sure(a)?val(a):''};
/* questions the previous answer already settles */
function skip(id,k){const v=x=>live(id,x);
 if(v('4.1')==='No'){const m={'4.2':'None separated','4.3':'Nothing separated','4.6':'Not separated'};if(m[k])return m[k]}
 if(v('5.2')==='No storage area'&&['5.3','5.4','5.5','5.6','5.7'].includes(k))return'No storage area';
 if(v('5.2')===D.own&&k==='7.8')return'Not shared';
 if(v('7.4')==='No'){const m={'7.5':'No reports given','7.6':'No figures given','7.7':'No'};if(m[k])return m[k]}
 if(v('11.1')==='No'){const m={'11.2':'No suitable place','11.3':'None'};if(m[k])return m[k]}
 if(v('1.5')==='None'&&k==='13.2')return'Not applicable';return''}
const TRIG=['4.1','5.2','7.4','11.1','1.5'];
const kg=w=>w.bags&&w.kg?+(w.bags*w.kg).toFixed(2):null,tot=id=>+S.w[id].reduce((t,w)=>t+(w.f==='Yes'&&kg(w)||0),0).toFixed(2);
function scale(id){const t=tot(id),m=live(id,'10.1'),L=D.lim;if(!t)return'';return t>L[1][1]?L[2][0]:t>L[0][1]||/Wheeled|Both/.test(m)?L[1][0]:L[0][0]}
const phs=(id,k)=>(P[id+'/'+k]||[]),pn=key=>S.pn[key]??={t:''};
const isDone=(id,k)=>!!(skip(id,k)||live(id,k)||(D.q[k].k==='photo'&&phs(id,k).length)||(k==='10.2'&&scale(id)));
const must=id=>{prep(id);return STAR.filter(q=>isDone(id,q.id)).length+S.w[id].filter(w=>w.f).length};
/* views */
const MIC='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';
const chip=(t,on,at)=>`<button class="chip" aria-pressed="${on}" ${at} data-v="${esc(t)}">${esc(t)}</button>`;
const cam=(id,k,t,c='cam')=>`<label class="${c}">${t}<input type="file" accept="image/*" capture="environment" data-ph="${k}" data-id="${esc(id)}"></label>`;
const box=(v,at,ph)=>`<div class="inp"><textarea rows="1" ${at} placeholder="${esc(ph)}" aria-label="${esc(ph)}">${esc(v)}</textarea><button class="mic" aria-label="Speak the answer">${MIC}</button></div>`;
const noteState=key=>{const n=pn(key);return n.ed?'':n.s==='ai'?'Written by AI from the photo. Check it, and change it if needed.':n.s==='fail'?'The photo could not be read. Type a note.':aiOff?'The note is added later, from the saved photo. You can type one now.':navigator.onLine?'Reading the photo':'The photo will be read when there is signal.'};
const shot=(key,k)=>`<div class="shot"><button class="im" data-view="${esc(key)}" aria-label="Open photo"><img alt="Photo for ${k}" src="${urls[key]||''}"></button><div>${box(pn(key).t,`data-pn="${esc(key)}"`,'Photo note')}<small data-ps="${esc(key)}">${noteState(key)}</small></div><button class="del" data-del="${esc(key)}">Remove photo</button></div>`;
function card(id,k){const q=D.q[k],a=S.a[id][k]||{c:[],t:''},at=`data-q="${k}"`;let h='';
 if(a.src&&!a.ok)h+=`<div class="tag"><span>${a.src==='file'?'From the project file. Is it right?':'Copied from '+esc(site(a.src).n)+'. Same here?'}</span><button data-ok="${k}">Yes, correct</button></div>`;
 if(q.k==='auto'){const s=scale(id);return`<section class="q ${s?'done':''}" data-c="${k}"><span class="tick">✓</span><b><span class="no">${k}</span> Scale this site needs</b><div class="info">${s?esc(s)+', for '+tot(id)+' kg a day':'Shows by itself once bags a day and kg per bag are filled in Offices and bins.'}</div></section>`}
 if(q.k==='photo'){const n=phs(id,k);h+=n.map(p=>shot(p,k)).join('')+cam(id,k,n.length?'Take another photo':'Take photo');
  if(!n.length)h+=`<div class="chips">${['Not allowed','Not applicable'].map(o=>chip(o,a.c.includes(o),at)).join('')}</div>`}
 else if(q.k==='one'){h+=`<div class="chips">${q.o.map(o=>chip(o,a.c.includes(o),at)).join('')}</div>`+(a.n||a.open?box(a.n||'',`data-n="${k}"`,'Note'):`<button class="link" data-addn="${k}">Add a note</button>`)}
 else{h+=`<div class="chips">${[...(q.o||[]),'Not known'].map(o=>chip(o,a.c.includes(o),at)).join('')}</div>`;
  h+=q.k==='num'?`<div class="inp"><input type="number" inputmode="numeric" min="0" ${at} value="${esc(a.t)}" placeholder="Number" aria-label="Number"></div>`:q.k==='date'?`<div class="inp"><input type="date" ${at} value="${esc(a.t)}" aria-label="Date"></div>`:box(a.t,at,q.h||'Speak or type')}
 return`<section class="q ${isDone(id,k)?'done':''}" data-c="${k}"><span class="tick">✓</span><b><span class="no">${k}</span> ${q.s?'<span class="star" title="Must ask">★</span> ':''}${esc(q.q)}</b>${h}</section>`}
let WH;const wh=()=>['Offices',D.hall,'Pantry','Washrooms','Print area','Store room'];
function wrow(id,i){const w=S.w[id][i],at=`data-w="${i}"`,inp=(k,l,n,c='')=>`<label class="${c}">${l}<input ${at} data-k="${k}" value="${esc(w[k])}" ${n?'type="number" inputmode="decimal" min="0" step="any"':''}></label>`;
 return`<div class="w" data-wr="${i}"><div class="hd"><b>${esc(D.waste[i])}</b><div class="chips">${['Yes','No','Not known'].map(o=>chip(o,w.f===o,`data-wf="${i}"`)).join('')}</div></div>${w.f==='Yes'?`<div class="chips" style="flex-wrap:wrap;margin-top:10px">${WH.map(o=>chip(o,w.where.includes(o),`data-ww="${i}"`)).join('')}</div><div class="f">${inp('bags','Bags a day',1)}${inp('kg','Kg per bag',1)}<div class="full" data-kg="${i}">${kg(w)!=null?kg(w)+' kg a day':''}</div></div><details ${w.bins||w.who||w.haul?'open':''}><summary>Bins, who collects it, hauler</summary><div class="f">${inp('bins','Bins used, and where',0,'full')}${inp('who','Who collects it, how often',0,'full')}${i?inp('haul','Hauler, if not the same as general waste',0,'full'):''}</div></details>`:''}</div>`}
const waste=id=>`<h3><span class="star">★</span> Which waste is here?</h3><p class="lead" >Tap Yes for what you see, then close the rest with one tap. Weigh one or two real bags if you can.</p>${D.waste.map((_,i)=>wrow(id,i)).join('')}<div class="row"><button class="sec" data-rest>Mark the rest as not found</button></div><div class="info">Total: <span data-tot>${tot(id)}</span> kg a day</div>`;
const floors=id=>S.fl[id].length?`<h3>Floor by floor</h3>${S.fl[id].map((f,i)=>`<div class="w"><b>Floor ${i+1}</b><div class="f">${[['b','Departments and areas'],['c','Waste you see most'],['d','Bins: number, type, labels'],['e','Problems or notes']].map(([k,l])=>`<label class="full">${l}<input data-fl="${i}" data-k="${k}" value="${esc(f[k])}"></label>`).join('')}</div></div>`).join('')}`:'';
function openList(id){const o=STAR.filter(q=>!isDone(id,q.id)),w=S.w[id].filter(x=>!x.f).length;if(!o.length&&!w)return'<div class="info">Every must-ask question has an answer.</div>';
 return`<h3>Must-ask questions still open</h3>${w?`<button class="site" data-go="1"><span><b>Which waste is here?</b><small>${w} waste types not answered</small></span></button>`:''}${o.map(q=>`<button class="site" data-go="${D.stops.findIndex(s=>s[2].includes(q.id))}" data-to="${q.id}"><span><b>${esc(q.q)}</b><small>${q.id}, ${esc(D.stops.find(s=>s[2].includes(q.id))[0])}</small></span></button>`).join('')}`}
const IC={home:'<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z" fill="currentColor"/>',scan:'<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2M4 12h16"/>',save:'<path d="M7 18a4 4 0 0 1-.6-7.95 6 6 0 0 1 11.5 1.5A3.3 3.3 0 0 1 17.5 18M12 20v-7M9 15.5l3-3 3 3"/>',back:'<path d="M20 12H4M10 6l-6 6 6 6"/>'};
const ic=n=>`<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
const dock=v=>`<nav class="dock"><button data-home aria-label="All sites" aria-current="${v==='home'}">${ic('home')}</button><button class="go" data-shot aria-label="Take a photo">${ic('scan')}</button><button data-save aria-label="Save and export" aria-current="${v==='save'}">${ic('save')}${left()?'<i></i>':''}</button></nav>`;
const ring=m=>`<span class="ring" style="--p:${m/MUST*100}%"><i>${m}</i></span>`;
function home(){const days=[...new Set(D.sites.map(s=>s.day))],ms=D.sites.map(s=>must(s.id)),nx=D.sites.find((s,i)=>ms[i]<MUST);
 app.innerHTML=`<main class="wrap"><header class="hi"><span class="av">${esc((S.who||'A')[0].toUpperCase())}</span><h1><span>Hi,</span> ${esc(S.who||'auditor')}</h1></header>
 <section class="hero"><div><strong>${ms.reduce((a,b)=>a+b,0)}</strong><span>of ${MUST*D.sites.length} must-ask answers</span></div><dl><dd>${ms.filter(m=>m>=MUST).length}/${D.sites.length}</dd><dt>sites complete</dt><dd>${Object.values(P).flat().length}</dd><dt>photos</dt></dl></section>
 ${nx?`<button class="next" data-site="${esc(nx.id)}"><small>Next visit</small><b>${esc(nx.n)}</b><span>${esc(nx.day)}, ${esc(nx.t)}</span><em>${ic('back')}</em></button>`:''}
 <p class="rule">${esc(D.rules)}</p>${days.map(d=>`<h2>${esc(d)}</h2>${D.sites.map((s,i)=>s.day===d?`<button class="site" data-site="${esc(s.id)}"><span><b>${esc(s.n)}</b><small>${esc(s.t)}</small></span>${ring(ms[i])}</button>`:'').join('')}`).join('')}<p class="foot">The ring counts must-ask answers, ${MUST} for each site.</p></main>${dock('home')}`}
function saveView(){app.innerHTML=`<main class="wrap"><header class="bar1"><button class="rnd" data-home aria-label="Back">${ic('back')}</button><h1>Save and export</h1></header>
 <section class="card"><h2>${esc(D.name)}</h2><p id="gs">${gstate()}</p><p id="off">${offline}</p><label for="who">Auditor name, optional</label><div class="inp"><input id="who" value="${esc(S.who||'')}" maxlength="30" autocomplete="off"></div><button class="pri" data-pump>Save to Google now</button></section>
 <section class="card"><h2>Export from this phone</h2><p>Your checklist workbook filled in, and the photos named by question. It works without signal.</p><button class="pri" data-exp="zip">Excel and photos</button><button class="sec" data-exp="xlsx">Excel only</button></section></main>${dock('save')}`}
function stopView(){const id=S.site,s=site(id);prep(id);S.last=id;const [n,lead,ks]=D.stops[S.stop],m=must(id);let sk=[],body='';
 for(const k of ks){if(k==='WASTE')body+=`<section class="q">${waste(id)}</section>`;else if(k==='FLOORS'){if(S.fl[id].length)body+=`<section class="q">${floors(id)}</section>`}else if(skip(id,k))sk.push(k);else body+=card(id,k)}
 const others=D.sites.filter(o=>o.id!==id&&S.a[o.id]&&Object.values(D.q).some(q=>q.c&&live(o.id,q.id)));
 app.innerHTML=`<main class="wrap"><header class="bar1"><button class="rnd" data-home aria-label="All sites">${ic('back')}</button><h1>${esc(s.n)}</h1></header>
 <section class="hero"><div><strong id="big">${m}</strong><span id="mc">of ${MUST} must-ask answers</span></div><dl><dt>${esc(s.day)}</dt><dt>${esc(s.t)}</dt><dt class="sp">${esc(s.a)}</dt></dl></section><a class="tel" href="tel:${s.tel.replace(/\s/g,'')}">Call ${esc(s.c)}, ${esc(s.tel)}</a></main>
 <nav class="steps"><div>${D.stops.map((x,i)=>`<button data-stop="${i}" aria-current="${i===S.stop}">${esc(x[0])}</button>`).join('')}</div></nav>
 <main class="wrap"><h2>${esc(n)}</h2><p class="lead">${esc(lead)}</p>${S.stop===0?`<div class="info">Already known: ${esc(s.known)}</div>${others.length?`<label class="cp">Same team or hauler as another site?<select id="cp"><option value="">Copy shared answers from</option>${others.map(o=>`<option value="${esc(o.id)}">${esc(o.n)}</option>`).join('')}</select></label>`:''}`:''}${body}${sk.length?`<p class="foot">Skipped because an earlier answer settles them: ${sk.join(', ')}.</p>`:''}${S.stop===4?`<div id="ol">${openList(id)}</div>`:''}
 <div class="end">${S.stop<4?`<button class="pri" data-stop="${S.stop+1}">Next: ${esc(D.stops[S.stop+1][0])}</button>`:`<button class="pri" data-fin>Finish and save this visit</button><button class="sec" data-copy>Copy site summary</button>`}</div></main>${dock('site')}`;grow()}
const grow=()=>document.querySelectorAll('textarea').forEach(fit),fit=t=>{t.style.height='auto';t.style.height=t.scrollHeight+2+'px'};
function paint(top){const y=scrollY;S.site?stopView():S.view==='save'?saveView():home();scrollTo(0,top?0:y)}function render(top){paint(top);save()}
function prog(){const m=must(S.site);$('#big').textContent=m;const o=$('#ol');if(o)o.innerHTML=openList(S.site);save()}
function redo(k){if(TRIG.includes(k))return render();const e=$(`[data-c="${k}"]`);if(!e)return render();e.outerHTML=card(S.site,k);const n=$(`[data-c="${k}"]`);n.querySelectorAll('textarea').forEach(fit);if(k==='10.1'&&$('[data-c="10.2"]'))$('[data-c="10.2"]').outerHTML=card(S.site,'10.2');prog()}
