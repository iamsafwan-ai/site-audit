/* voice */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)document.body.classList.add('nomic');let rec=null;
function talk(btn){const t=btn.parentNode.querySelector('textarea'),id=S.site,{q:tq,n:tn,pn:tp}=t.dataset;if(rec){rec.stop();return}
 const no=()=>{document.body.classList.add('nomic');t.focus();toast('Use the microphone on your phone keyboard to speak the answer.')};
 try{rec=new SR();rec.lang=/^en/.test(navigator.language)?navigator.language:'en-GB';rec.continuous=true;rec.interimResults=false;
 rec.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal){if(!t.isConnected){if(tp){const n=pn(tp);n.t=(n.t+' '+e.results[i][0].transcript.trim()).trim();n.ed=1;save();showNote(tp);continue}const a=A(id,tq||tn),f=tq?'t':'n';a[f]=((a[f]||'').trim()+' '+e.results[i][0].transcript.trim()).trim();if(tn)a.open=1;else if(a.src){a.ok=1;a.ed=1}save();if(S.site===id&&$(`[data-c="${tq||tn}"]`))redo(tq||tn);continue}t.value=(t.value.trim()+' '+e.results[i][0].transcript.trim()).trim();t.dispatchEvent(new Event('input',{bubbles:true}))}};
 rec.onerror=e=>{if(e.error==='not-allowed'||e.error==='service-not-allowed'||e.error==='audio-capture')no();else if(e.error==='network'){t.focus();toast('No signal for voice here. Use the microphone on your phone keyboard.')}};
 rec.onend=()=>{rec=null;btn.classList.remove('on');btn.setAttribute('aria-label','Speak the answer')};rec.start();btn.classList.add('on');btn.setAttribute('aria-label','Stop listening')}catch{rec=null;no()}}
/* photos */
async function shrink(f){const im=await createImageBitmap(f,{imageOrientation:'from-image'}),k=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*k;c.height=im.height*k;c.getContext('2d').drawImage(im,0,0,c.width,c.height);return new Promise(r=>c.toBlob(b=>r(b||f),'image/jpeg',.82))}
const draw=(id,k)=>{if(S.site===id&&$(`[data-c="${k}"]`))redo(k);else{paint();save()}};
async function addPhoto(id,k,f){let b;try{b=await shrink(f)}catch{b=f}const key=`${id}/${k}/${Date.now()}`,buf=await b.arrayBuffer();
 try{if(!db)throw 0;await tx('ph','readwrite',o=>o.put(buf,key))}catch{mem[key]=buf;toast('This phone could not store the photo. Export before you close the page.')}
 urls[key]=URL.createObjectURL(new Blob([buf],{type:'image/jpeg'}));(P[id+'/'+k]??=[]).push(key);pn(key);if(S.a[id][k])S.a[id][k].c=[];draw(id,k);view(key);pump()}
/* photo screens */
const dlg=(id,h)=>{const d=$(id);d.innerHTML=h;if(!d.open)d.showModal();d.querySelectorAll('textarea').forEach(fit)};
function sheet(){const id=S.site||S.last||D.sites[0].id;prep(id);dlg('#sheet',`<header class="bar1"><h1>Photo at ${esc(site(id).n)}</h1><button class="rnd" data-close aria-label="Close">×</button></header>${Object.values(D.q).filter(q=>q.k==='photo').map(q=>cam(id,q.id,`<span>${esc(q.q)}</span><b>${phs(id,q.id).length||''}</b>`,'pick')).join('')}`)}
function view(key){const [id,k]=key.split('/');$('#sheet').close();dlg('#scan',`<header class="bar1"><button class="rnd" data-close aria-label="Back">${ic('back')}</button><h1>Photo note</h1></header><div class="frame"><img alt="Photo for ${k}" src="${urls[key]}"><i></i></div><div class="card"><h2>${esc(D.q[k].q)}</h2><dl><div><dt>site</dt><dd>${esc(site(id).n)}</dd></div><div><dt>question</dt><dd>${k}</dd></div><div><dt>photo</dt><dd>${phs(id,k).indexOf(key)+1}</dd></div></dl>${box(pn(key).t,`data-pn="${esc(key)}"`,'Photo note')}<small data-ps="${esc(key)}"></small><button class="pri" data-close>Keep note</button></div>`);showNote(key)}
function showNote(key){const n=pn(key);document.querySelectorAll(`[data-pn="${key}"]`).forEach(t=>{if(t!==document.activeElement||!n.ed){t.value=n.t;fit(t)}});
 document.querySelectorAll(`[data-ps="${key}"]`).forEach(e=>{e.textContent=noteState(key);const s=e.closest('#scan');if(s)s.classList.toggle('busy',!n.s&&!n.ed&&!aiOff&&navigator.onLine)})}
/* saving to Google, and reading photos. Everything waits on this phone until there is signal */
let TOK=0,aiOff=1,gOff=0,gErr=0,busy=0,again=0,lt;const PR={};
const later=()=>{clearTimeout(lt);lt=setTimeout(pump,8000)};
async function api(_,body){if(!D.url)throw{code:'off'};const j=await(await fetch(D.url,{method:'POST',body:JSON.stringify({...body,secret:D.key})})).json();if(!j.ok)throw Error(j.error);return j}
const b64=buf=>new Promise((y,n)=>{const r=new FileReader();r.onload=()=>y(r.result.split(',')[1]);r.onerror=n;r.readAsDataURL(new Blob([buf]))});
const photo=async key=>mem[key]||await tx('ph','readonly',o=>o.get(key));
function sheetRows(id){const s=site(id);return{type:'site',site:s.n,day:s.day,
 rows:Object.values(D.q).sort((a,b)=>a.r-b.r).map(q=>[q.id,q.q,...ans(id,q).map(String)]),
 waste:S.w[id].map((w,i)=>[D.waste[i],w.f,...(w.f==='Yes'?[w.where.join(', '),w.bins,w.who,w.bags,w.kg,kg(w),w.haul]:Array(7).fill(''))].map(x=>x??'')),
 floors:S.fl[id].map((f,i)=>['Floor '+(i+1),f.b,f.c,f.d,f.e].map(x=>x??'')),
 photos:Object.values(D.q).flatMap(q=>phs(id,q.id).map(key=>[key,pn(key).t])),
 sum:[must(id),MUST,S.w[id].map((w,i)=>w.f==='Yes'?D.waste[i]:'').filter(Boolean).join(', '),tot(id)||'',scale(id)]}}
const pure=id=>PR[id]??=(()=>{const k=[S.a[id],S.w[id],S.fl[id]];delete S.a[id];prep(id);const r=JSON.stringify({...sheetRows(id),photos:[]});[S.a[id],S.w[id],S.fl[id]]=k;return r})();
const keys=()=>Object.values(P).flat(),hash=s=>crc(new TextEncoder().encode(s));
const todo=()=>D.sites.map(s=>[s.id,JSON.stringify(sheetRows(s.id))]).filter(([id,j])=>S.sv[id]?S.sv[id]!==hash(j):j!==pure(id));
const left=()=>keys().filter(k=>!S.up[k]).length+todo().length+(S.rm?.length||0)+(S.wb?1:0);
const gstate=()=>{const n=left();return gOff?'Google is not connected yet. Everything is safe on this phone and will be sent once it is.':!n?'Everything is saved to Google.':!navigator.onLine?`${n} waiting for signal. They are safe on this phone.`:gErr?`${n} still to send. Google did not answer, and the app will try again.`:`${n} still to send.`};
const tell=()=>{const e=$('#gs');if(e)e.textContent=gstate();const d=$('.dock [data-save]');if(d){d.querySelector('i')?.remove();if(left())d.append(document.createElement('i'))}};
async function pump(){if(!TOK)return;if(busy){again=1;return}if(!navigator.onLine)return tell();busy=1;again=0;const me={dev:S.dev,who:S.who||''};
 try{gErr=0;const send=async b=>{await api('save',{...me,...b});gOff=0};
  for(const key of keys())if(!S.up[key]){const [id,k]=key.split('/'),q=D.q[k];await send({type:'photo',key,site:site(id).n,no:k,question:q.q,note:pn(key).t,image:await b64(await photo(key))});S.up[key]=1;save();tell()}
  const w=aiOff?keys().filter(k=>!pn(k).s&&S.up[k]):[];if(w.length){const j=(await api('save',{...me,type:'notes',keys:w})).result;for(const k in j){const n=pn(k);n.t=[n.t.trim(),j[k]].filter(Boolean).join('\n');n.s='ai';n.ed=0;save();showNote(k)}}
  while(S.rm?.length){await send({type:'drop',key:S.rm[0]});S.rm.shift();save()}
  for(const [id,j] of todo()){await send(JSON.parse(j));S.sv[id]=hash(j);save();tell()}
  if(S.wb){const x=await book();await send({type:'file',name:D.file+'.xlsx',mime:MIME.xlsx,data:await b64(await x.arrayBuffer())});S.wb=0;save()}
 }catch(e){if(e.code==='off')gOff=1;else gErr=1}
 busy=0;tell();if(again)pump()}
addEventListener('online',()=>{keys().forEach(showNote);pump()});addEventListener('offline',()=>{tell();keys().forEach(showNote)});setInterval(()=>{if(TOK&&!document.hidden&&(left()||keys().some(k=>!pn(k).s)))pump()},60000);
/* export: fills the original workbook */
const CT=Array.from({length:256},(_,n)=>{for(let k=0;k<8;k++)n=n&1?0xEDB88320^(n>>>1):n>>>1;return n>>>0});
const crc=b=>{let c=~0;for(let i=0;i<b.length;i++)c=CT[(c^b[i])&255]^(c>>>8);return~c>>>0};
function zip(files){const E=new TextEncoder(),out=[],cd=[];let off=0;const d=new Date(),dt=((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate(),ti=(d.getHours()<<11)|(d.getMinutes()<<5);
 for(const [n,c] of files){const b=typeof c==='string'?E.encode(c):new Uint8Array(c),nm=E.encode(n),r=crc(b),h=(sig,x)=>{const v=new DataView(new ArrayBuffer(x?46:30));let o=0;const u4=a=>{v.setUint32(o,a,1);o+=4},u2=a=>{v.setUint16(o,a,1);o+=2};u4(sig);if(x)u2(20);u2(20);u2(0x800);u2(0);u2(ti);u2(dt);u4(r);u4(b.length);u4(b.length);u2(nm.length);u2(0);if(x){u2(0);u2(0);u2(0);u4(0);u4(off)}return new Uint8Array(v.buffer)};
  cd.push(h(0x02014b50,1),nm);const l=h(0x04034b50,0);out.push(l,nm,b);off+=l.length+nm.length+b.length}
 const n=cd.reduce((t,x)=>t+x.length,0),v=new DataView(new ArrayBuffer(22));v.setUint32(0,0x06054b50,1);v.setUint16(8,files.length,1);v.setUint16(10,files.length,1);v.setUint32(12,n,1);v.setUint32(16,off,1);return new Blob([...out,...cd,v.buffer])}
const xe=s=>String(s).replace(/[^\t\n\r\x20-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function put(x,ref,v){if(v===''||v==null)return x;const re=new RegExp(`<c r="${ref}"((?:\\s[^>/]*)?)(?:/>|>[\\s\\S]*?</c>)`);if(!re.test(x))throw Error('cell '+ref);
 return x.replace(re,(m,a)=>{a=a.replace(/\st="[^"]*"/,'');return typeof v==='number'?`<c r="${ref}"${a}><v>${v}</v></c>`:`<c r="${ref}"${a} t="inlineStr"><is><t xml:space="preserve">${xe(v)}</t></is></c>`})}
function ans(id,q){const a=S.a[id][q.id],sk=skip(id,q.id);if(q.k==='auto')return[scale(id),''];if(sk)return[sk,'Skipped, settled by an earlier answer'];
 if(q.k==='photo'){const p=phs(id,q.id);return[p.length?'Taken':a?.c[0]||'',p.length?[p.length+(p.length>1?' photos':' photo'),...p.map((x,i)=>pn(x).t.trim()&&`Photo ${i+1}: ${pn(x).t.trim()}`)].filter(Boolean).join('. ').replace(/\.\. /g,'. '):'']}
 if(!a)return['',''];const v=val(a);
 if(!sure(a))return['',[a.n,v&&`Not confirmed on site. ${a.src==='file'?'Project file':site(a.src).n} says: ${v}`].filter(Boolean).join('. ')];
 return[v,[a.n,a.src&&!a.ed?(a.src==='file'?'From project file':'Same as '+site(a.src).n)+', confirmed':''].filter(Boolean).join('. ')]}
async function book(){const T={...Z},B='xl/worksheets/sheet4.xml',base=Z[B].match(/<c [^]*?(?=<c |$)|^[^]*?(?=<c |$)/g);
 for(const k in T)if(Array.isArray(T[k])){const r=[...base];for(const [i,n,s] of [...T[k]].reverse())r.splice(i,n,s);T[k]=r.join('')}
 D.sites.forEach((s,n)=>{const id=s.id;if(!S.a[id])return;const f=`xl/worksheets/sheet${n+3}.xml`;let x=T[f];
  for(const q of Object.values(D.q)){if(q.k==='auto')continue;let [c,d]=ans(id,q);if(q.k==='num'&&c!==''&&!isNaN(c))c=+c;x=put(put(x,'C'+q.r,c),'D'+q.r,d)}
  S.w[id].forEach((w,i)=>{const r=18+i;x=put(x,'C'+r,w.f);if(w.f!=='Yes')return;x=put(x,'D'+r,w.where.join(', '));x=put(x,'E'+r,w.bins);x=put(x,'F'+r,w.who);if(w.bags)x=put(x,'G'+r,+w.bags);if(w.kg)x=put(x,'H'+r,+w.kg);x=put(x,'J'+r,w.haul)});
  S.fl[id].forEach((o,i)=>{for(const k of'bcde')x=put(x,k.toUpperCase()+(148+i),o[k])});T[f]=x;
  T['xl/worksheets/sheet2.xml']=put(T['xl/worksheets/sheet2.xml'],'C'+(6+n),S.w[id].map((w,i)=>w.f==='Yes'?D.waste[i]:'').filter(Boolean).join(', '))});
 return zip(Object.entries(T).sort(([a])=>a==='[Content_Types].xml'?-1:0))}
const stamp=()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');return`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())} ${p(d.getHours())}${p(d.getMinutes())}`};
const MIME={xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',zip:'application/zip'};
async function give(name,blob){const f=new File([blob],name,{type:MIME[name.split('.').pop()]});
 if(/Android|iPhone|iPad|Macintosh/.test(navigator.userAgent)&&navigator.maxTouchPoints&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return;
  if(e.name==='NotAllowedError'){clearTimeout(tt);$('#toast').innerHTML='<button class="pri" style="width:100%">Your file is ready. Tap to save or send</button>';$('#toast button').onclick=()=>{$('#toast').textContent='';give(name,blob)};return}}}
 const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4);toast('Exported. Look in Downloads.')}
async function exp(kind){flush();try{const x=await book(),n=D.file+' '+stamp();if(kind==='xlsx')return give(n+'.xlsx',x);
  const files=[[n+'.xlsx',await x.arrayBuffer()]];for(const g in P){const [id,k]=g.split('/');let i=0;for(const key of P[g]){const b=mem[key]||await tx('ph','readonly',o=>o.get(key));if(b)files.push([`Photos/${site(id).n}/${k} ${D.q[k].q.replace(/[^\w ,]/g,'')} ${++i}.jpg`,b])}}
  await give(n+'.zip',zip(files))}catch(e){console.error(e);toast('Export failed: '+e.message)}}
function summary(id){const s=site(id),v=k=>live(id,k)||skip(id,k)||'not answered',o=STAR.filter(q=>!isDone(id,q.id));return[`${s.n}, ${s.day}`,`Must-ask answered: ${must(id)} of ${MUST}`,`Waste found: ${S.w[id].map((w,i)=>w.f==='Yes'?D.waste[i]:'').filter(Boolean).join(', ')||'not answered'}`,`Kg a day counted: ${tot(id)||'not counted'}`,`Scale: ${scale(id)||'needs bag counts'}`,`Scale location: ${v('10.3')}`,`Segregation area: ${v('11.2')}`,`Hauler: ${v('7.1')}`,`Main problem: ${v('14.1')}`,`Promised to send: ${v('14.2')}`,o.length?'Still open:\n'+o.map(q=>`${q.id} ${q.q}`).join('\n'):'No must-ask questions open.'].join('\n')}
/* events */
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,id=S.site;
 if(b.classList.contains('mic'))return talk(b);if(rec)rec.stop();
 if('close'in d){b.closest('dialog').close();return}if('shot'in d)return sheet();if(d.view)return view(d.view);if('save'in d){S.site=null;S.view='save';return render(1)}if('pump'in d){await pump();return toast(gstate())}
 if('fin'in d){S.wb=1;S.site=null;S.view='save';render(1);return pump()}
 if('home'in d){S.site=null;S.view='';return render(1)}if(d.site){S.site=d.site;S.stop=0;return render(1)}
 if(d.stop!=null){S.stop=+d.stop;render(1);$('.steps [aria-current=true]').scrollIntoView({inline:'center',block:'nearest'});return}
 if(d.go!=null){S.stop=+d.go;render(1);if(d.to)$(`[data-c="${d.to}"]`)?.scrollIntoView({block:'center'});return}
 if(d.exp)return exp(d.exp);if('copy'in d){try{await navigator.clipboard.writeText(summary(id));toast('Summary copied. Paste it into WhatsApp or email.')}catch{toast('Copy was blocked on this phone.')}return}
 if(d.ok){A(id,d.ok).ok=1;return redo(d.ok)}if(d.addn){A(id,d.addn).open=1;redo(d.addn);$(`[data-n="${d.addn}"]`).focus();return}
 if(d.del){const g=d.del.split('/').slice(0,2).join('/');P[g]=P[g].filter(x=>x!==d.del);(S.del??=[]).push(d.del);delete S.pn[d.del];if(S.up[d.del]){delete S.up[d.del];(S.rm??=[]).push(d.del)}save();if(db)tx('ph','readwrite',o=>o.delete(d.del)).catch(()=>{});return redo(g.split('/')[1])}
 if('rest'in d){S.w[id].forEach(w=>w.f||(w.f='No'));return render()}
 if(d.wf){const w=S.w[id][d.wf];w.f=w.f===d.v?'':d.v;$(`[data-wr="${d.wf}"]`).outerHTML=wrow(id,+d.wf);$('[data-tot]').textContent=tot(id);return prog()}
 if(d.ww){const w=S.w[id][d.ww];w.where=w.where.includes(d.v)?w.where.filter(x=>x!==d.v):[...w.where,d.v];b.setAttribute('aria-pressed',w.where.includes(d.v));return save()}
 if(d.q){const a=A(id,d.q),on=a.c.includes(d.v),k=D.q[d.q].k,solo=k==='one'||k==='photo'||/^(Not known|None|No change|No limits)/.test(d.v);a.c=on?a.c.filter(x=>x!==d.v):solo?[d.v]:[...a.c.filter(x=>!/^(Not known|None|No change|No limits)/.test(x)),d.v];if(a.src){if(!a.ed&&d.v==='Not known')a.t='';a.ok=1;a.ed=1}return redo(d.q)}});
document.addEventListener('input',e=>{const t=e.target,d=t.dataset,id=S.site;if(t.tagName==='TEXTAREA')fit(t);
 if(d.pn){const n=pn(d.pn);n.t=t.value;n.ed=1;showNote(d.pn);return save()}
 if(d.n){A(id,d.n).n=t.value;return save()}
 if(d.q){const a=A(id,d.q);a.t=t.value;if(a.src){a.ok=1;a.ed=1;t.closest('.q').querySelector('.tag')?.remove()}t.closest('.q').classList.toggle('done',isDone(id,d.q));return prog()}
 if(d.w!=null&&d.k){const w=S.w[id][d.w];w[d.k]=t.value;const g=$(`[data-kg="${d.w}"]`);if(g)g.textContent=kg(w)!=null?kg(w)+' kg a day':'';$('[data-tot]').textContent=tot(id);return save()}
 if(d.fl!=null){S.fl[id][d.fl][d.k]=t.value;save()}});
document.addEventListener('change',e=>{const t=e.target;if(t.id==='who'){S.who=t.value.trim();save();return render()}if(t.dataset.ph&&t.files[0]){addPhoto(t.dataset.id,t.dataset.ph,t.files[0]);t.value=''}
 if(t.id==='cp'&&t.value){let n=0;for(const q of Object.values(D.q))if(q.c&&live(t.value,q.id)&&!val(S.a[S.site][q.id])){const o=S.a[t.value][q.id];S.a[S.site][q.id]={c:[...o.c],t:o.t,src:t.value,n:S.a[S.site][q.id]?.n};n++}render();toast(n?`${n} answers copied. Confirm each one with the contact.`:'Nothing new to copy.')}});
const load=()=>{try{const n=JSON.parse(localStorage.getItem('site-audit'));if(n&&n.rev>=(S.rev||0))S={...S,...n}}catch{}};
async function begin(who){STAR=Object.values(D.q).filter(q=>q.s);MUST=STAR.length+D.waste.length;WH=wh();load();if(db){try{const s=await tx('kv','readonly',o=>o.get('state'));if(s)S={...S,...JSON.parse(s)};load();const ks=await tx('ph','readonly',o=>o.getAllKeys());for(const k of ks){if(S.del?.includes(k)){tx('ph','readwrite',o=>o.delete(k)).catch(()=>{});continue}(P[k.split('/').slice(0,2).join('/')]??=[]).push(k);urls[k]=URL.createObjectURL(new Blob([await tx('ph','readonly',o=>o.get(k))],{type:'image/jpeg'}))}}catch(e){console.error(e)}navigator.storage?.persist?.().catch(()=>{})}
 for(const k of S.del||[])for(const g in P)P[g]=P[g].filter(x=>x!==k);S.view='';if(who)S.who=who;S.dev??=crypto.randomUUID().slice(0,8);D.sites.forEach(s=>prep(s.id));paint(1);save();TOK=1;pump();if(!db)toast('This browser will not keep answers after closing. Export before you leave.');ready()}
/* offline copy */
let offline='';const PARTS=[0,1,2,3,4,5,6,7].map(i=>`d${i}.bin`);
async function ready(){const say=t=>{offline=t;const e=$('#off');if(e)e.textContent=t};
 try{const r=await navigator.serviceWorker.register('sw.js');say('Saving a copy for use without signal. Keep this page open.');
  const w=r.installing||r.waiting||r.active;if(!r.active)await new Promise((y,n)=>w.addEventListener('statechange',()=>w.state==='activated'?y():w.state==='redundant'&&n()));
  if(!await caches.match(PARTS.at(-1))||!await caches.match('./'))throw 0;say('Ready to work without signal.')}catch{say('Not saved for use without signal yet. Connect and open this page again.')}}
/* lock */
const word=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
async function unlock(key,buf){const t=await crypto.subtle.decrypt({name:'AES-GCM',iv:buf.slice(16,28)},key,buf.slice(28));
 [D,Z]=JSON.parse(await new Response(new Blob([t]).stream().pipeThrough(new DecompressionStream('gzip'))).text())}
function lock(buf){app.innerHTML=`<main class="wrap lock"><h1>Site audit</h1><form id="lk" class="card"><label for="pw">Enter the code</label><div class="inp"><input id="pw" class="code" type="tel" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="off" autofocus required></div><p id="er" role="alert"></p></form></main>`;
 const pw=$('#pw');pw.focus();pw.oninput=()=>{pw.value=pw.value.replace(/[^0-9]/g,'');$('#er').textContent='';if(pw.value.length===4)$('#lk').requestSubmit()};let on;
 $('#lk').onsubmit=async e=>{e.preventDefault();if(on)return;on=1;$('#er').textContent='Opening';let key;
  try{const k=await crypto.subtle.importKey('raw',new TextEncoder().encode(word($('#pw').value)),'PBKDF2',false,['deriveKey']);
   key=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt:buf.slice(0,16),iterations:6e5},k,{name:'AES-GCM',length:256},false,['decrypt']);await unlock(key,buf)}
  catch{if(await newer())return;on=0;pw.value='';$('#er').textContent='That code does not match. Try again.';return}
  if(db)await tx('kv','readwrite',o=>o.put(key,'key')).catch(()=>{});begin()}}
/* a phone with an older copy moves to the current one by itself */
const VER='14f9a176ae';
async function newer(){try{const v=(await(await fetch('v.txt?'+Date.now(),{cache:'no-store',signal:AbortSignal.timeout(6000)})).text()).trim();if(!/^[0-9a-f]{10}$/.test(v)||v===VER||sessionStorage.getItem('up')===v)return false;sessionStorage.setItem('up',v);
 const w=navigator.serviceWorker,r=await w?.getRegistration();if(r)await new Promise(y=>{w.addEventListener('controllerchange',y,{once:true});setTimeout(y,12000);r.update().then(()=>{if(!r.installing&&!r.waiting)y()}).catch(y)});
 await Promise.all(['./',location.href].map(f=>fetch(f,{cache:'reload'})));location.reload();return true}catch{return false}}
(async()=>{db=await open();let buf;
 try{buf=await new Blob(await Promise.all(PARTS.map(async u=>{const r=await fetch(u+'?v='+VER);if(!r.ok)throw 0;return r.arrayBuffer()}))).arrayBuffer()}catch{app.innerHTML='<main class="wrap"><h2>No connection</h2><p>Connect to the internet and open this page again.</p></main>';return}
 let key;if(db)try{key=await tx('kv','readonly',o=>o.get('key'))}catch{}
 if(key)try{await unlock(key,buf);return begin()}catch{}if(await newer())return;lock(buf)})();