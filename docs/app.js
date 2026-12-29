const T3="Discesa controllata in 3'' e controllo inversione di movimento in basso senza rimbalzi",T31="Discesa controllata in 3'' - 1'' fermo in allungamento e controllo inversione di movimento in basso senza rimbalzi",FP="1'' fermo in allungamento - 1'' picco di contrazione",EC='Eccentrica 3" - fermo in allungamento 1" - picco di contrazione 1"',LL="Discesa controllata in 3'' - 1'' fermo in basso - in partenza non strattono";
// [gruppo, nome, tecnica, serie, rip min, rip max, recupero min s, recupero max s, extra]
const RAW=[["Dorso, petto, tricipiti",[
["Upper back","Chest supported row presa prona","1'' fermo in allungamento - no picco di contrazione",3,7,10,120,180],
["Petto","Chest press",T3,3,6,9,120,120],
["Dorsali","Lat machine presa neutra","1'' fermo in allungamento elevando le scapole",3,8,12,90,120],
["Tricipiti","Dip assistite",T3,3,6,10,90,90,{as:1}],
["Tricipiti","Floor french press con kettlebell","1'' fermo in allungamento",3,6,10,90,90],
["Addome","Hyperextension crunch","",3,7,10,90,90]]],
["Spalle, gambe, bicipiti",[
["Addome","Plank","",3,40,90,60,60,{sec:1}],
["Deltoidi laterali","Alzate laterali al cavo altezza mano",LL,3,8,12,90,120,{side:20,st:"20/30 s"}],
["Femorali","Hyperextension",T31,3,8,12,90,120],
["Quadricipiti","Affondi bulgari con manubrio singolo",T31,3,6,9,120,120,{side:60,st:"1 min"}],
["Bicipiti","Hammer curl manubri su panca 45°",T31,3,6,10,90,120],
["Bicipiti","Curl alto al TRX","Target rep: è una singola serie in cui devi arrivare a chiudere le ripetizioni totali indicate, alternando brevi pause di 20'' quando non riesci ad andare avanti. "+T31,3,12,12,90,90,{tr:1}]]],
["Petto, dorso, tricipiti",[
["Petto clavicolare","Panca 30° manubri",T3,3,6,9,120,120],
["Dorsali","Lat machine maniglia singola",FP,3,7,10,90,120,{side:20,st:"20/30 s"}],
["Petto","Croci al macchinario (sellino 4)",FP,3,8,12,90,120],
["Upper back","Australian pull up al bilanciere (altezza 20)",T31,3,10,15,90,90,{ss:"d3e5"}],
["Petto","Push up tra step",T31,3,10,15,90,90],
["Tricipiti","Push down barra",FP,3,8,12,90,90]]],
["Bicipiti, spalle, gambe",[
["Quadricipiti","Adductor machine",FP,3,8,12,90,90],
["Bicipiti","Cad curl manubri",T3,3,5,8,120,120],
["Deltoidi laterali","Alzate laterali macchinario",LL,3,8,12,90,120],
["Quadricipiti","Hack squat",T3+". Scendi sempre sotto il parallelo, portando a contatto polpaccio e femorale",3,6,9,120,120],
["Femorali","Leg curl seduto",EC,3,6,10,90,120],
["Deltoidi posteriori","Rear delt machine",EC,3,8,12,90,90]]]];
const BASE={u:0,days:RAW.map(([n,e],d)=>({n,ex:e.map((x,i)=>({id:`d${d+1}e${i+1}`,g:x[0],name:x[1],t:x[2],s:x[3],lo:x[4],hi:x[5],r:x[6],rx:x[7],...x[8]}))}))};

const $=i=>document.getElementById(i),E=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';'),
nf=n=>n==null?'':Number(n).toLocaleString('it-IT',{maximumFractionDigits:2}),
pn=v=>{const n=parseFloat(String(v).replace(',','.'));return isFinite(n)&&n>=0?n:null},
mm=s=>{s=Math.max(0,Math.round(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')},
rest=x=>x.r===x.rx||!x.rx?mm(x.r):mm(x.r)+' - '+mm(x.rx),
reps=x=>(x.tr?'target ':'')+(x.lo===x.hi?x.lo:x.lo+'-'+x.hi)+(x.sec?' s':''),
sv=(s,x)=>(s.k!=null?nf(s.k)+' kg':'')+(s.k!=null&&s.r!=null?' × ':'')+(s.r!=null?s.r+(x?.sec?' s':s.k==null?' rip.':''):''),
LOCAL=!!window.APP_LOCAL, // true nella web app installata: i dati stanno solo sul telefono
ls={get(k,d){try{return JSON.parse(localStorage.getItem('sch.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('sch.'+k,JSON.stringify(v));ls.bad=0}catch{ls.bad=1}}},
CK='<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M6 17l7 7L26 9"/></svg>';

// ---- archivio: copia locale subito, poi cloud
let D=ls.get('docs',{}),Q=ls.get('dirty',{}),db=null,busy=false,cloud='wait';
let V=ls.get('view',{v:'sum',i:0,day:null}),TM=ls.get('tm',null),HX=null;
const save=()=>{ls.set('docs',D);ls.set('dirty',Q)};
function put(p,v){if(v)v.u=Date.now();if(v)D[p]=v;else delete D[p];if(LOCAL){save();ghTouch(p,v);return stat()}Q[p]=Date.now();save();clearTimeout(put.t);put.t=setTimeout(flush,700)}
async function flush(){
  if(!db||busy)return;busy=true;
  try{for(const p of Object.keys(Q)){const q=Q[p],r=db.doc(p);
    if(D[p])await r.set(JSON.parse(JSON.stringify(D[p])));else await r.delete();
    if(Q[p]===q)delete Q[p];save()}cloud='ok'}catch{cloud='err'}
  busy=false;stat();if(cloud==='ok'&&Object.keys(Q).length)setTimeout(flush,700)}
async function pull(){
  if(!db)return;const t0=Date.now();
  try{for(const c of['log','plan','meals']){const s=await db.collection(c).get(),seen={};
    s.docs.forEach(x=>{const p=c+'/'+x.id,v=x.data();seen[p]=1;if(!(p in Q)&&(v.u||0)>=(D[p]?.u||0))D[p]=JSON.parse(JSON.stringify(v))});
    if(!s.metadata?.fromCache)for(const p in D)if(p.startsWith(c+'/')&&!seen[p]&&!(p in Q)&&(D[p].u||0)<t0)delete D[p]}
    if(cloud!=='err')cloud='ok';save();if(!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)&&!$('dg').open)draw(true)}catch{cloud='err'}
  stat();flush()}
const stat=()=>{const e=$('sy');if(e)e.textContent=LOCAL?(ls.bad?'Attenzione: il telefono non riesce a salvare i dati. Fai subito un backup.':ghOn()?'Dati su questo telefono e nell’archivio privato. '+ghLine():'Dati salvati su questo telefono. '+(ls.get('bk')?'Ultimo backup: '+new Date(ls.get('bk')).toLocaleDateString('it-IT',{day:'numeric',month:'long'}):'Nessun backup ancora fatto')+'.'):Object.keys(Q).length?(cloud==='wait'||cloud==='ok'?'Salvato sul telefono, sincronizzo…':'Salvato solo su questo telefono, riprovo appena possibile'):cloud==='ok'?'Tutto sincronizzato':cloud==='wait'?'Carico lo storico…':'Storico in cloud non raggiungibile'};

const plan=()=>D['plan/main']||BASE,logs=()=>Object.entries(D).filter(([p])=>p.startsWith('log/')).map(([p,v])=>({p,...v})).sort((a,b)=>b.at-a.at),
act=()=>{const l=logs().find(x=>!x.end);return l?l.p:null},
lab=l=>l.label?l.label:new Date(l.at).toLocaleDateString('it-IT',{day:'numeric',month:'short',year:'2-digit'}),
last=(id,no)=>{for(const l of logs())if(l.p!==no&&l.end){const e=l.ex.find(e=>e.id===id);if(e?.s.length)return{l,e}}return null};
function sess(p,x){ // prepara le serie dell'esercizio nella sessione
  const S=D[p];let e=S.ex.find(e=>e.id===x.id);
  if(!e){e={id:x.id,name:x.name,s:[],n:''};S.ex.push(e)}
  const pr=last(x.id,p)?.e.s||[];
  while(e.s.length<(e.c??x.s)){const o=pr[e.s.length]||pr[pr.length-1],b=e.s[e.s.length-1];e.s.push({k:o?o.k:b?b.k:null,r:o?.r??x.lo,d:false})}
  // storico arrivato dopo l'inizio: completa le serie ancora vuote
  e.s.forEach((q,i)=>{const o=pr[i]||pr[pr.length-1];if(o&&!q.d&&q.k==null&&o.k!=null){q.k=o.k;if(q.r===x.lo&&o.r!=null)q.r=o.r}});
  return e}
const full=e=>e&&e.s.length&&e.s.every(s=>s.d);
function hint(x){const o=last(x.id,act());if(!o||x.sec||x.tr)return'';const s=o.e.s;
  if(s.length<x.s||s[0].k==null||!s.slice(0,x.s).every(q=>q.r>=x.hi))return'';
  return x.as?'La volta scorsa hai chiuso tutte le serie al massimo: prova a ridurre l’assistenza.':'La volta scorsa hai chiuso tutte le serie a '+x.hi+' o più: prova ad aumentare il carico.'}

// ---- viste
const DAY=864e5,ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'),
mon=(o=0)=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-(d.getDay()+6)%7+o*7);return d},dow=()=>(new Date().getDay()+6)%7,
plus=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x},GG=['Lunedì','Martedì','Mercoledì','Giovedì','Venerdì','Sabato','Domenica'],
dm=(d,o={day:'numeric',month:'short'})=>d.toLocaleDateString('it-IT',o),wk=o=>'meals/'+ymd(mon(o)),
allX=()=>plan().days.flatMap((d,i)=>d.ex.map(x=>({...x,d:i+1}))),
CH='<svg class="ch" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
nextDay=()=>{const L=logs();return L[0]?(L[0].day%plan().days.length)+1:1},
best=(e,x)=>{const s=(e?.s||[]).filter(s=>s.k!=null||s.r!=null);if(!s.length)return null;const w=s.some(q=>q.k!=null),v=q=>w?(q.k??(x.as?1e3:0))*(x.as?-1:1):q.r||0;
  const b=s.reduce((a,q)=>v(q)>v(a)||(v(q)===v(a)&&(q.r||0)>(a.r||0))?q:a);return{b,w,v:v(b)}},
ring=(r,p,c)=>{const l=2*Math.PI*r,q=Math.min(1,p);return`<circle cx="70" cy="70" r="${r}" stroke="${c}" opacity=".2"/>${q>0?`<circle cx="70" cy="70" r="${r}" stroke="${c}" stroke-dasharray="${q*l} ${l}" transform="rotate(-90 70 70)"/>`:''}`},
tick=(o,a,l)=>`<button class="tk ${o?'on':''}" ${a} aria-pressed="${!!o}" aria-label="${l}">${CK}</button>`;
function mealTitle(k,m){if(k==='pra'||k==='cen'){const f=r=>FD[m.i.find(x=>x.r===r)?.f]?.n||'';return f('pr')+' con '+f('co').toLowerCase()+' e '+f('se').toLowerCase()}
  return k==='mat'?'Crackers e parmigiano':(k==='col'?COL:POM)[m.o]?.[0]||''}
function sum(){
  const L=logs(),w0=+mon(),W=L.filter(l=>l.at>=w0),tot=allX().reduce((a,x)=>a+x.s,0),ds=W.flatMap(l=>l.ex).flatMap(e=>e.s).filter(s=>s.d).length,
  md=D[wk(0)],td=md?.days[dow()],eat=td?Object.values(td.ok||{}).filter(Boolean).length:0,a=act(),n=a?D[a].day:nextDay(),P=plan().days[n-1],asy=new Set(allX().filter(x=>x.as).map(x=>x.id)),
  vol=GG.map((_,i)=>W.filter(l=>(new Date(l.at).getDay()+6)%7===i).flatMap(l=>l.ex).filter(e=>!asy.has(e.id)).flatMap(e=>e.s).filter(s=>s.d).reduce((t,s)=>t+(s.k||0)*(s.r||0),0)),vt=vol.reduce((x,y)=>x+y,0),vm=Math.max(...vol,1),
  tr=allX().map(x=>{const q=L.filter(l=>l.end).map(l=>best(l.ex.find(e=>e.id===x.id),x)).filter(b=>b?.w).slice(0,2);return q.length===2?{x,b:q[0].b,d:Math.sign(q[0].v-q[1].v)}:null}).filter(Boolean).sort((p,q)=>q.d-p.d).slice(0,6);
  return`<div class="w"><header class="hd"><div><h1>Riepilogo</h1><p class="m">${E(dm(new Date(),{weekday:'long',day:'numeric',month:'long'}))}</p></div></header>
  ${LOCAL?ghWarn():''}${LOCAL&&!L.length?`<section class="card"><h2>Hai già dei dati?</h2><p class="m" style="margin:4px 0 14px">${ghOn()?'Sto leggendo l’archivio: carichi e storico compaiono tra poco.':'Collega l’archivio privato oppure apri un file di backup per ritrovare carichi e storico. Altrimenti inizia da zero.'}</p>${ghOn()?'':'<button class="go" data-a="gc">Collega l’archivio</button><button class="sec" data-a="br" style="width:100%;margin-top:10px">Ripristina backup</button>'}</section>`:''}
  <section class="card rg"><svg viewBox="0 0 140 140" fill="none" stroke-width="17" stroke-linecap="round" role="img" aria-label="Serie ${ds} su ${tot}, pasti ${eat} su 5">${ring(58,ds/tot,'#b6f23c')}${ring(37,eat/5,'#2fe3c2')}</svg><div><p>Serie della settimana</p><p class="num" style="color:#b6f23c">${ds}<small>/${tot}</small></p><p style="margin-top:10px">Pasti di oggi</p><p class="num" style="color:#2fe3c2">${eat}<small>/5</small></p></div></section>
  <section class="card nx" data-d="${n}"><div class="fx"><div><h2>${a?'Allenamento in corso':'Prossimo allenamento'}</h2><p class="ac">Giorno ${n}</p><p>${E(P.n)}</p></div>${thumb(P.ex[a?Math.min(V.i,P.ex.length-1):0].id,.6)}</div><button class="go" data-a="start" data-i="${n}">${a?'Riprendi':'Inizia'}</button></section>
  <section class="card" data-d="f"><h2>Oggi a tavola</h2>${td?MEALS.map(([k,l,h])=>`<div class="ml"><span class="m">${h}</span><div><b>${l}</b><p class="m">${E(mealTitle(k,td.m[k]))}</p></div>${tick(td.ok?.[k],`data-a="eat" data-w="0" data-i="${dow()}" data-k="${k}"`,l+' fatto')}</div>`).join(''):`<p class="m" style="margin:6px 0 14px">Scegli i giorni in cui ti alleni e il piano dei pasti si crea da solo.</p><button class="go" data-a="food">Crea la settimana</button>`}</section>
  ${bodyCard()}
  <div class="two"><section class="card"><h2>Volume</h2><p class="m">Questa settimana</p><p class="num" style="color:#b79bff">${Math.round(vt).toLocaleString('it-IT')}<small> kg</small></p><div class="vb">${vol.map((v,i)=>`<span><i style="height:${v/vm*100}%"></i><em>${GG[i][0]}</em></span>`).join('')}</div></section>
  <button class="card tl" data-a="hist"><h2>Sessioni ${CH}</h2>${L.filter(l=>l.end).slice(0,3).map(l=>`<span class="ss" data-d="${l.day}"><b class="ac">Giorno ${l.day}</b><span class="m">${E(lab(l))}</span></span>`).join('')||'<span class="m">Nessuna sessione registrata.</span>'}</button></div>
  ${tr.length?`<h2 class="tt">Progressi sul carico</h2><div class="two tg">${tr.map(t=>`<button class="card tr" data-a="tr" data-id="${E(t.x.id)}" data-d="${t.x.d}"><svg viewBox="0 0 24 24" aria-label="${t.d>0?'in crescita':t.d<0?'in calo':'stabile'}"><path d="${t.d>0?'M5 15l7-7 7 7':t.d<0?'M5 9l7 7 7-7':'M5 12h14'}"/></svg><span><span>${E(t.x.name)}</span><b class="ac">${E(sv(t.b,t.x))}</b></span></button>`).join('')}</div>`:''}
  <p class="m sy" id="sy"></p></div>`}
function home(){
  const L=logs(),a=act(),P=plan().days,nx=nextDay(),op=a?D[a].day:V.day||nx;
  return`<div class="w"><header class="hd"><h1>Allenamento</h1></header>${P.map((d,i)=>{const n=i+1,l=L.find(l=>l.day===n&&l.end),o=n===op;
   return`<section class="card dy" data-d="${n}"><button class="fx" data-a="day" data-i="${n}" aria-expanded="${o}"><span><span class="ac">Giorno ${n}${n===nx&&!a?', il prossimo':''}</span><b>${E(d.n)}</b><span class="m">${l?'Ultima volta: '+E(lab(l)):'Mai registrato'}</span></span>${CH}</button>${o?`<button class="go" data-a="start" data-i="${n}">${a?'Riprendi allenamento':'Inizia allenamento'}</button><ul>${d.ex.map(x=>`<li>${thumb(x.id,.75)}<span><b>${E(x.name)}</b><span class="m">${E(x.g)}</span></span><span class="q">${x.s} × ${reps(x)}</span></li>`).join('')}</ul>`:''}</section>`}).join('')}<p class="m sy" id="sy"></p></div>`}
function work(){
  const p=act();if(!p){V.v='home';return home()}
  const S=D[p],X=plan().days[S.day-1].ex;V.i=Math.min(V.i,X.length-1);const x=X[V.i],e=sess(p,x),o=last(x.id,p),h=hint(x),mv=MOVES[x.id],
  pa=X.find(y=>y.id===x.ss)||X.find(y=>y.ss===x.id),st=x.sec?5:1;
  return`<div class="bar"><div class="w fx"><button data-a="home" aria-label="Torna ai giorni">${CH}Giorni</button><b>Giorno ${S.day} <span id="el"></span></b><button data-a="fine">Termina</button></div><div class="chips">${X.map((y,i)=>`<button data-a="ex" data-i="${i}" class="${i===V.i?'on':''} ${full(S.ex.find(e=>e.id===y.id))?'ok':''}" aria-label="${E(y.name)}">${i+1}</button>`).join('')}<button data-a="add" aria-label="Aggiungi esercizio">+</button></div></div>
  <div class="w"><div class="exh"><p class="ac">${E(x.g)}</p><h1>${E(x.name)}</h1><div class="tar"><span><b>${x.s}</b> serie</span><span><b>${reps(x)}</b>${x.sec||x.tr?'':' rip.'}</span><span><b>${rest(x)}</b> recupero</span></div></div>
  ${mv?`<section class="card an"><svg viewBox="10 4 300 206" role="img" aria-label="Animazione: ${E(x.name)}"><g id="an"></g></svg>${mv.lab?`<span class="vl m">${mv.lab}</span>`:''}<button class="pp" data-a="pp" aria-label="${PL?'Ferma':'Avvia'} l’animazione">${PL?PAUSE:PLAY}</button><p id="ap"></p><div class="ph" id="ph">${mv.ph.map(f=>`<span style="flex:${f[1]}"><i></i></span>`).join('')}</div>
  <details ${V.how?'open':''} id="how"><summary>Come si esegue ${CH}</summary><dl><dt>Posizione</dt><dd>${mv.t[0]}</dd><dt>Movimento</dt><dd>${mv.t[1]}</dd><dt>Da evitare</dt><dd>${mv.t[2]}</dd>${x.t?`<dt>Indicazioni del coach</dt><dd>${E(x.t)}</dd>`:''}</dl><a href="https://www.youtube.com/results?search_query=${encodeURIComponent(x.name.replace(/\(.*\)/,'')+' esecuzione')}" target="_blank" rel="noopener">Cerca un video reale su YouTube</a></details></section>`:x.t?`<p style="margin-bottom:12px">${E(x.t)}</p>`:''}
  ${pa?`<p class="tip">Superserie con ${E(pa.name)}: ${x.ss?'dopo questa serie passi subito all’altro esercizio, senza recupero.':'il recupero parte alla fine di questo esercizio.'}</p>`:''}${h?`<p class="tip">${h}</p>`:''}${o?.e.n?`<p class="m" style="margin:8px 0">Nota precedente: ${E(o.e.n)}</p>`:''}
  <section class="card">${e.s.map((s,i)=>`<div class="set ${s.d?'done':''}"><p><b>Serie ${i+1}</b><span class="m">${o?.e.s[i]?'scorsa: '+sv(o.e.s[i],x):''}</span></p><div class="row">
   ${[['k',nf(s.k),x.as?'kg assist.':'kg',s.k>=10?1:.5],['r',s.r??'',x.sec?'secondi':'rip.',st]].map(([f,v,l,q])=>`<div class="st"><button data-a="step" data-i="${i}" data-f="${f}" data-q="${-q}" aria-label="Meno ${l}">−</button><label><input id="${f}${i}" data-i="${i}" data-f="${f}" inputmode="decimal" autocomplete="off" value="${v}" placeholder="–">${l}</label><button data-a="step" data-i="${i}" data-f="${f}" data-q="${q}" aria-label="Più ${l}">+</button></div>`).join('')}
   ${tick(s.d,`data-a="ck" data-i="${i}"`,`Serie ${i+1} fatta`)}</div></div>`).join('')}</section>
  <div class="act">${x.side?`<button class="sec" data-a="side">Cambio lato ${E(x.st||mm(x.side))}</button>`:''}${x.sec?`<button class="sec" data-a="hold">Cronometra ${e.s.find(s=>!s.d)?.r||x.hi} s</button>`:''}<button class="sec" data-a="more">+ serie</button><button class="sec" data-a="less">− serie</button><button class="sec" data-a="edit">Modifica esercizio</button></div>
  <label class="m">Nota per la prossima volta<textarea id="nt" rows="2">${E(e.n)}</textarea></label></div>`}
const lines=(l)=>`<dl>${l.ex.filter(e=>e.s.some(s=>s.d)).map(e=>{const x=allX().find(x=>x.id===e.id);return`<div><dt>${E(e.name)}</dt><dd>${e.s.filter(s=>s.d).map(s=>E(sv(s,x))).join(', ')}${e.n?'<br>'+E(e.n):''}</dd></div>`}).join('')}</dl>`;
function fine(){const p=act();if(!p){V.v='home';return home()}const S=D[p],X=plan().days[S.day-1].ex,n=S.ex.flatMap(e=>e.s).filter(s=>s.d).length,t=X.reduce((a,x)=>a+(S.ex.find(e=>e.id===x.id)?.s.length||x.s),0);
  return`<div class="bar"><div class="w fx"><button data-a="back">${CH}Torna alle serie</button></div></div><div class="w"><section class="card rg" style="margin-top:8px"><svg viewBox="0 0 140 140" fill="none" stroke-width="17" stroke-linecap="round" aria-hidden="true">${ring(56,n/t,'var(--c)')}</svg><div><p>Serie fatte</p><p class="num ac">${n}<small>/${t}</small></p><p class="m" style="margin-top:8px">Le serie non spuntate non vengono salvate.</p></div></section>${n?`<section class="card">${lines(S)}</section>`:''}<label class="m">Note sull’allenamento<textarea id="sn" rows="3">${E(S.note)}</textarea></label><div style="display:grid;gap:10px;margin-top:16px">${n?'<button class="go" data-a="end">Salva allenamento</button>':''}<button class="sec" data-a="drop">Elimina questa sessione</button></div></div>`}
function hist(){
  const L=logs().filter(l=>l.end),all=allX();
  if(!HX||!all.some(x=>x.id===HX))HX=(all.find(x=>L.filter(l=>l.ex.some(e=>e.id===x.id)).length>1)||all[0]).id;
  const x=all.find(y=>y.id===HX),pt=L.map(l=>({l,...best(l.ex.find(e=>e.id===x.id),x)})).filter(q=>q.b).slice(0,12).reverse(),
  wt=pt.some(q=>q.w),mx=Math.max(1,...pt.map(q=>(wt?q.b.k:q.b.r)||0));
  return`<div class="w"><header class="hd"><h1>Storico</h1>${LOCAL?'':'<claude-share></claude-share>'}</header><section class="card" data-d="${x.d}"><label class="m">${x.as?'Assistenza più bassa':wt?'Serie più pesante':'Serie migliore'}, per esercizio<select id="hx">${plan().days.map((d,i)=>`<optgroup label="Giorno ${i+1}">${d.ex.map(y=>`<option value="${E(y.id)}" ${y.id===x.id?'selected':''}>${E(y.name)}</option>`).join('')}</optgroup>`).join('')}</select></label>
  <div style="padding-top:14px">${pt.map(q=>`<div class="pr"><span>${E(lab(q.l))}</span><div><i style="width:${((wt?q.b.k:q.b.r)||0)/mx*100}%"></i></div><b>${E(sv(q.b,x))}</b></div>`).join('')||'<p class="m">Nessuna serie registrata per questo esercizio.</p>'}</div></section><h2 class="tt">Sessioni</h2>
  ${L.map(l=>`<details class="card hs" data-d="${l.day}"><summary><b class="ac">Giorno ${l.day}</b><span class="m">${E(lab(l))}${l.dur?', '+l.dur+' min':''}</span>${CH}</summary>${lines(l)}${l.note?`<p>${E(l.note)}</p>`:''}<div class="act"><button class="sec" data-a="copy" data-p="${E(l.p)}">Copia riepilogo</button>${l.label||act()?'':`<button class="sec" data-a="re" data-p="${E(l.p)}">Correggi</button>`}<button class="sec" data-a="del" data-p="${E(l.p)}">Elimina</button></div></details>`).join('')||'<p class="m" style="padding:0 4px 14px">Qui compariranno gli allenamenti salvati.</p>'}<section class="card"><h2>Backup</h2><p class="m" style="margin:4px 0 14px">${LOCAL?(ghOn()?'Oltre al salvataggio automatico puoi tenere una copia in un file, ad esempio in File o iCloud.':'I dati stanno solo su questo telefono. Salva una copia ogni tanto, ad esempio in File o iCloud.'):'Copia i dati per portarli nella web app installata sul telefono.'}</p><div class="act" style="margin:0"><button class="sec" data-a="bs">${LOCAL?'Salva backup':'Copia backup'}</button>${LOCAL?'<button class="sec" data-a="br">Ripristina</button>':''}</div></section>${LOCAL?ghCard():''}<p class="m sy" id="sy"></p></div>`}
// ---- pasti
function food(){
  const o=V.wo||0,m0=mon(o),md=D[wk(o)],di=Math.min(6,V.fd??dow()),head=`<header class="hd"><h1>Pasti</h1><div class="wn"><button data-a="wo" data-q="-1" aria-label="Settimana precedente">${CH}</button><span>${o===0?'Questa settimana':o===1?'Prossima settimana':E(dm(m0)+' - '+dm(plus(m0,6)))}</span><button data-a="wo" data-q="1" aria-label="Settimana successiva">${CH}</button></div></header>`;
  if(!md){const dr=V.dr||Array(7).fill(false),c=dr.filter(Boolean).length;return`<div class="w" data-d="f">${head}<section class="card"><h2>Quando ti alleni?</h2><p class="m">Dal ${E(dm(m0,{day:'numeric',month:'long'}))} al ${E(dm(plus(m0,6),{day:'numeric',month:'long'}))}. Nei giorni di palestra lo spuntino del pomeriggio è più ricco.</p><div class="dd">${GG.map((g,i)=>`<button data-a="dr" data-i="${i}" class="${dr[i]?'on':''}" aria-pressed="${!!dr[i]}"><span>${g}</span><span>${dr[i]?'Palestra':'Riposo'}</span></button>`).join('')}</div><button class="go" data-a="mk">Crea la settimana con ${c} ${c===1?'allenamento':'allenamenti'}</button></section></div>`}
  const seg=`<div class="seg"><button data-a="ft" data-k="" class="${V.ft?'':'on'}">Piano</button><button data-a="ft" data-k="1" class="${V.ft?'on':''}">Spesa</button></div>`;
  if(V.ft){const from=o===0?dow():0,S=shopping(md.days.slice(from)),gs=[...new Set(S.map(s=>s.g))];
    return`<div class="w" data-d="f">${head}${seg}<div class="fx" style="margin:0 4px 12px"><p class="m">Da ${from===dow()&&o===0?'oggi':GG[from].toLowerCase()} a domenica. Olio EVO sempre in casa.</p><button class="sec" data-a="cs">Copia</button></div>${gs.map(g=>`<section class="card sp"><h2>${E(g)}</h2>${S.filter(s=>s.g===g).map(s=>`<button data-a="buy" data-f="${s.f}" class="${md.buy?.[s.f]?'on':''}" aria-pressed="${!!md.buy?.[s.f]}"><i>${CK}</i><span>${E(s.n)}</span><span class="m">${E(s.q)}</span></button>`).join('')}</section>`).join('')}</div>`}
  const d=md.days[di],cnt=Object.keys(CAT).map(c=>[c,md.days.reduce((a,d)=>a+['pra','cen'].filter(k=>catOf(d.m[k].i.find(x=>x.r==='se')?.f)===c).length,0)]);
  return`<div class="w" data-d="f">${head}${seg}<div class="wd">${md.days.map((x,i)=>`<button data-a="fd" data-i="${i}" class="${i===di?'on':''}" aria-label="${GG[i]}${x.t?', palestra':''}"><span>${GG[i][0]}</span><b>${plus(m0,i).getDate()}</b><i class="${x.t?'t':''}"></i></button>`).join('')}</div>
  <div class="fx" style="margin:0 4px 12px"><h2>${GG[di]}</h2><button class="sw ${d.t?'on':''}" data-a="tg" data-i="${di}" aria-pressed="${!!d.t}">Palestra<i></i></button></div>
  ${MEALS.map(([k,l,h])=>{const m=d.m[k],note=k==='mat'&&d.t?'Portalo in palestra e mangialo appena finisci.':(di===5&&k==='cen')||(di===6&&k==='pra')?'Qui il piano lascia più libertà: goditelo in compagnia.':'',sw=k==='col'||(k==='pom'&&d.t);
   return`<section class="card me ${d.ok?.[k]?'ok':''}"><div class="fx"><div><p class="ac">${l}, ${h}</p><h2>${E(mealTitle(k,m))}</h2></div>${tick(d.ok?.[k],`data-a="eat" data-w="${o}" data-i="${di}" data-k="${k}"`,l+' fatto')}</div><div class="is">${m.i.map((x,j)=>{const t=`<span>${E(FD[x.f]?.n||x.f)}</span><span class="m">${E(x.q)}</span>`;return x.r?`<button data-a="is" data-i="${di}" data-k="${k}" data-j="${j}">${t}${CH}</button>`:`<div>${t}</div>`}).join('')}</div>${note?`<p class="m">${note}</p>`:''}${sw?`<button class="sec" data-a="mo" data-i="${di}" data-k="${k}">Cambia ${l.toLowerCase()}</button>`:''}</section>`}).join('')}
  <section class="card"><h2>Equilibrio della settimana</h2><p class="m">Proteine nei 14 pasti principali</p><div style="padding-top:8px">${cnt.map(([c,n])=>`<div class="pr"><span>${CAT[c][0]}</span><div><i style="width:${n/6*100}%"></i></div><b>${n}${c==='leg'&&n<2?', min 2':''}</b></div>`).join('')}</div></section>
  <details class="card hs"><summary><b>Regole del piano</b>${CH}</summary><dl>${RULES.map(r=>`<div><dt>${r[0]}</dt><dd>${r[1]}</dd></div>`).join('')}</dl><p class="m">Quantità dal piano della nutrizionista.</p></details>
  <button class="sec" style="width:100%" data-a="rm">Rifai tutta la settimana</button></div>`}
const mealsPut=(o,f)=>{const p=wk(o),x=JSON.parse(JSON.stringify(D[p]));f(x);put(p,x)};
function pickDlg(k,di,j){ // alternative per un ingrediente o per un pasto intero
  const d=D[wk(V.wo||0)].days[di],it0=j!=null&&d.m[k].i[j],row=(a,n,q,on)=>`<button class="${on?'on':''}" ${a}><span>${E(n)}</span><span class="m">${E(q)}</span></button>`;let h;
  if(it0){const l=ALT[it0.r](k),g=it0.r==='se'?Object.keys(CAT).map(c=>[CAT[c][0],l.filter(f=>catOf(f)===c)]):[['',l]];
    h=`<h2>Cambia ${RL[it0.r]}</h2>`+g.filter(x=>x[1].length).map(([t,l])=>(t?`<p class="ac">${t}</p>`:'')+l.map(f=>row(`data-a="si" data-f="${f}" data-i="${di}" data-k="${k}" data-j="${j}"`,FD[f].n,qty(k,it0.r,f)[0],f===it0.f)).join('')).join('')}
  else{const T=k==='col'?COL:{p2:POM.p2,p3:POM.p3};h=`<h2>Cambia ${k==='col'?'colazione':'spuntino'}</h2>`+Object.keys(T).map(c=>row(`data-a="so" data-o="${c}" data-i="${di}" data-k="${k}"`,T[c][0],'',c===d.m[k].o)).join('')}
  $('dg').innerHTML=`<div class="pk" data-d="f">${h}<div><button class="sec" data-a="xc">Chiudi</button></div></div>`;$('dg').showModal();$('dg').scrollTop=0}
const TABS=[['sum','Riepilogo','<circle cx="12" cy="12" r="8" stroke-width="4.5"/>'],['home','Allenamento','<path d="M7 7v10M17 7v10M3.5 9.5v5M20.5 9.5v5M7 12h10"/>'],['food','Pasti','<path d="M3.5 11h17a8.5 8.5 0 0 1-17 0zM9 7c0-2 2-2 2-4M14 7c0-2 2-2 2-4"/>'],['hist','Storico','<path d="M5 20v-7M12 20V5M19 20v-10"/>']];
function draw(keep){
  const y=scrollY,op=keep?[...document.querySelectorAll('details[open] [data-a=copy]')].map(b=>b.dataset.p):[],ro=keep&&$('how')?.open;if($('how'))V.how=$('how').open;
  const p0=act(),vv=V.v;document.body.dataset.d=(vv==='work'||vv==='fine')&&p0?D[p0].day:'';
  $('app').innerHTML=({sum,home,work,fine,hist,food,body:bodyView}[V.v]||sum)();ls.set('view',{...V,wo:0,fd:undefined,dr:undefined});
  const p=act(),W=V.v==='work'&&p,X=p&&plan().days[D[p].day-1].ex,T=V.v!=='work'&&V.v!=='fine';
  $('nv').hidden=!W;$('tb').hidden=!T;$('ft').className=T?'tabs':'';$('ft').hidden=!W&&!T&&!TM;
  const tv=V.v==='body'?'sum':V.v;
  if(T)$('tb').innerHTML=TABS.map(([v,l,i])=>`<button data-a="${v}" class="${tv===v?'on':''}" ${tv===v?'aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${i}</svg>${l}</button>`).join('');
  if(W)$('nv').innerHTML=`<button class="sec" data-a="ex" data-i="${V.i-1}" ${V.i?'':'style="visibility:hidden"'}>Precedente</button>`+(V.i<X.length-1?`<button class="go" data-a="ex" data-i="${V.i+1}">Successivo</button>`:'<button class="go" data-a="fine">Termina</button>');
  document.querySelectorAll('details [data-a=copy]').forEach(b=>{if(op.includes(b.dataset.p))b.closest('details').open=true});
  const c=document.querySelector('.chips .on');if(c)c.parentNode.scrollLeft=c.offsetLeft-c.parentNode.clientWidth/2+22;
  if(!keep)AT=0;scrollTo(0,keep?y:0);stat();tock();paint(0)}
// ---- animazione dell'esercizio: segue i tempi scritti dal coach
const PLAY='<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>',PAUSE='<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z" fill="currentColor"/></svg>';
let AT=0,PL=!matchMedia('(prefers-reduced-motion:reduce)').matches,T0=0;
function paint(dt){const g=$('an');if(!g||V.v!=='work')return;const p=act();if(!p)return;const id=plan().days[D[p].day-1].ex[V.i].id,m=MOVES[id];if(!m)return;
  const tot=m.ph.reduce((a,f)=>a+f[1],0);AT=(AT+dt)%tot;let t=AT,i=0;while(t>=m.ph[i][1]){t-=m.ph[i][1];i++}
  const f=m.ph[i],q=t/f[1],k=.6*(1-Math.cos(Math.PI*q))/2+.4*q,a=m.ph[(i||m.ph.length)-1][2];
  g.innerHTML=drawMove(id,k,a,f[2]);if($('ap').textContent!==f[0])$('ap').textContent=f[0];[...$('ph').children].forEach((s,j)=>s.firstChild.style.transform=`scaleX(${j<i?1:j>i?0:q})`)}
(function loop(t){const dt=Math.min(.1,(t-T0)/1000||0);T0=t;if(PL&&!document.hidden)paint(dt);requestAnimationFrame(loop)})(0);
// ---- timer: basato sull'orario di fine, il suono si programma in anticipo
let AX,osc=[];
const hush=()=>{osc.forEach(o=>{try{o.stop()}catch{}});osc=[]};
function beep(sec){hush();try{AX=AX||new AudioContext();AX.resume();[0,.28,.56].forEach((d,i)=>{const o=AX.createOscillator(),g=AX.createGain(),t=AX.currentTime+Math.max(0,sec)+d;o.frequency.value=i<2?880:1320;g.gain.value=.35;o.connect(g).connect(AX.destination);o.start(t);o.stop(t+.17);osc.push(o)})}catch{}}
function run(s,l){TM={end:Date.now()+s*1000,tot:s,l,z:false};ls.set('tm',TM);beep(s);$('ft').hidden=false;tock()}
function stop(){TM=null;ls.set('tm',null);hush();$('ft').hidden=V.v==='fine';tock()}
function tock(){
  const p=act(),e=$('el');if(e&&p)e.textContent='· '+Math.floor((Date.now()-D[p].at)/60000)+' min';
  if(TM&&(!p||Date.now()-TM.end>6e5)){TM=null;ls.set('tm',null)}
  $('tm').hidden=!TM;if(!TM)return;const r=(TM.end-Date.now())/1000;
  $('tt').textContent=r>0?mm(Math.ceil(r)):'+'+mm(-r);$('tl').textContent=r>0?TM.l:'Tempo scaduto, si riparte';$('tp').style.transform=`scaleX(${r>0?1-r/TM.tot:0})`;
  if(r<=0&&!TM.z){TM.z=true;ls.set('tm',TM);try{navigator.vibrate?.([200,100,200])}catch{}}}
setInterval(tock,250);
let wl;const awake=async()=>{try{wl=await navigator.wakeLock?.request('screen')}catch{}};

// documenti letti da un backup: si accettano solo se hanno la forma giusta, con numeri dove l'app si aspetta numeri
const num=v=>v==null||(typeof v==='number'&&isFinite(v));
function docOk(p,v){
  if(!/^(log|plan|meals|body)\/[\w-]+$/.test(p)||!v||typeof v!=='object'||!num(v.u))return false;const c=p.split('/')[0];
  if(c==='log')return Array.isArray(v.ex)&&Number.isInteger(v.day)&&v.day>0&&v.day<=plan().days.length&&typeof v.at==='number'&&num(v.end)&&num(v.dur)&&v.ex.every(e=>e&&Array.isArray(e.s)&&e.s.every(s=>s&&num(s.k)&&num(s.r)));
  if(c==='body')return bodyOk(p,v);
  if(c==='plan')return Array.isArray(v.days)&&v.days.length>0&&v.days.every(d=>d&&Array.isArray(d.ex)&&d.ex.length>0&&d.ex.every(x=>x&&/^[\w-]+$/.test(x.id)&&[x.s,x.lo,x.hi,x.r].every(n=>typeof n==='number'&&isFinite(n))&&num(x.rx)&&num(x.side)));
  return Array.isArray(v.days)&&v.days.length===7}
const toast=m=>{const t=$('ts');t.textContent=m;t.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>t.hidden=true,2600)};
const sure=(b,m)=>{if(b.dataset.s)return true;b.dataset.s=1;const o=b.textContent;b.textContent=m;setTimeout(()=>{if(b.isConnected){b.textContent=o;delete b.dataset.s}},3500);return false};
const editPlan=f=>{const P=JSON.parse(JSON.stringify(plan()));f(P);put('plan/main',P)};
function dlg(x,neu){
  $('dg').innerHTML=`<form id="xf" data-id="${neu?'':E(x.id)}"><h3 class="f" style="font-size:28px">${neu?'Nuovo esercizio':'Modifica esercizio'}</h3><label class="f">Nome<input id="xn" value="${E(x.name)}" required></label><label class="f">Gruppo muscolare<input id="xg" value="${E(x.g)}"></label><label>Serie<input id="xs" inputmode="numeric" value="${x.s}"></label><label>Recupero (secondi)<input id="xr" inputmode="numeric" value="${x.r}"></label><label>${x.sec?'Secondi':'Ripetizioni'} minimo<input id="xl" inputmode="numeric" value="${x.lo}"></label><label>${x.sec?'Secondi':'Ripetizioni'} massimo<input id="xh" inputmode="numeric" value="${x.hi}"></label><label class="f">Tecnica e note<textarea id="xt" rows="4">${E(x.t)}</textarea></label>
  ${neu?'':'<button type="button" class="sec" data-a="mv" data-q="-1">Sposta prima</button><button type="button" class="sec" data-a="mv" data-q="1">Sposta dopo</button><button type="button" class="sec f" data-a="xd">Togli dalla scheda</button>'}<button type="button" class="sec" data-a="xc">Annulla</button><button class="go" style="min-height:44px">Salva</button></form>`;$('dg').showModal()}

document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='wf')return bodySave(e.target);if(e.target.id==='gf')return ghConnect();const g=i=>$(i).value.trim(),n=(i,d)=>Math.round(pn(g(i))??d),id=e.target.dataset.id,di=D[act()].day-1;
  const lo=Math.max(1,n('xl',8)),v={name:g('xn'),g:g('xg'),t:g('xt'),s:Math.min(12,Math.max(1,n('xs',3))),lo,hi:Math.max(lo,n('xh',lo)),r:n('xr',90)};
  if(!v.name)return;
  editPlan(P=>{const X=P.days[di].ex;if(id){const x=X.find(x=>x.id===id);if(x.r!==v.r)x.rx=v.r;Object.assign(x,v)}else{X.push({id:'x'+Date.now().toString(36),...v,rx:v.r});V.i=X.length-1}});
  if(id){const S=D[act()],s=S.ex.find(q=>q.id===id);if(s){s.name=v.name;delete s.c;while(s.s.length>v.s&&!s.s[s.s.length-1].d)s.s.pop();put(act(),S)}}
  $('dg').close();draw()});

document.addEventListener('input',e=>{const t=e.target,p=act();
  if(p&&t.dataset.f&&t.dataset.i){const x=plan().days[D[p].day-1].ex[V.i],s=sess(p,x).s[t.dataset.i],v=pn(t.value);s[t.dataset.f]=t.dataset.f==='r'&&v!=null?Math.round(v):v;put(p,D[p])}
  if(p&&t.id==='nt'){sess(p,plan().days[D[p].day-1].ex[V.i]).n=t.value;put(p,D[p])}
  if(p&&t.id==='sn'){D[p].note=t.value;put(p,D[p])}});
document.addEventListener('change',e=>{if(e.target.id==='hx'){HX=e.target.value;draw(true)}});
document.addEventListener('focusin',e=>{if(e.target.matches('.st input'))e.target.select()});

document.addEventListener('click',e=>{
  const b=e.target.closest('[data-a]');if(!b)return;const a=b.dataset.a,i=+b.dataset.i,p=act(),S=p&&D[p],X=S&&plan().days[S.day-1].ex,x=X&&X[V.i];
  const go=(v,n)=>{V.v=v;if(n!=null)V.i=n;draw()};
  const F={
   home:()=>go('home'),sum:()=>go('sum'),food:()=>{V.wo=0;V.fd=dow();V.ft='';go('food')},hist:()=>go('hist'),fine:()=>go('fine'),back:()=>go('work'),
   day(){if(p&&i!==S.day)return toast('Hai un allenamento aperto: terminalo prima di cambiare giorno');V.day=i;draw(true)},
   start(){if(!p){const t=Date.now();put('log/s'+t.toString(36),{day:i,at:t,end:null,dur:null,note:'',ex:[]});V.day=null;stop();go('work',0)}else go('work');awake()},
   ex:()=>go('work',i),
   step(){const s=sess(p,x).s[i],f=b.dataset.f;s[f]=Math.max(0,Math.round(((s[f]||0)+ +b.dataset.q)*100)/100);put(p,S);$(f+i).value=f==='k'?nf(s.k):s.r},
   ck(){const E1=sess(p,x),s=E1.s[i];s.d=!s.d;
     if(s.d){E1.s.slice(i+1).forEach(q=>{if(!q.d&&q.k==null)q.k=s.k});
       const nxt=X.find(y=>y.id===x.ss),first=X.find(y=>y.ss===x.id);
       if(nxt&&!full(sess(p,nxt))){put(p,S);stop();toast('Subito '+nxt.name);return go('work',X.indexOf(nxt))}
       const more=E1.s.some(q=>!q.d),fm=first&&sess(p,first).s.some(q=>!q.d);
       if(more||fm||V.i<X.length-1)run(x.r,'Recupero'+(x.rx>x.r?', fino a '+mm(x.rx):'')+(more||fm?'':'. Poi '+X[V.i+1].name));
       put(p,S);if(fm)return go('work',X.indexOf(first))}
     else put(p,S);draw(true)},
   more(){const s=sess(p,x);s.c=s.s.length+1;put(p,S);draw(true)},
   less(){const s=sess(p,x);if(s.s.length<2)return;if(s.s[s.s.length-1].d)return toast('L’ultima serie è già spuntata');s.s.pop();s.c=s.s.length;put(p,S);draw(true)},
   side:()=>run(x.side,'Cambio lato'),hold:()=>run(sess(p,x).s.find(s=>!s.d)?.r||x.hi,x.name+': tieni la posizione'),
   t15(){TM.end=Math.max(TM.end,Date.now())+15e3;TM.tot+=15;TM.z=false;ls.set('tm',TM);beep((TM.end-Date.now())/1000);tock()},tx:stop,
   edit:()=>dlg(x),add:()=>dlg({name:'',g:'',s:3,r:90,lo:8,hi:12,t:''},1),xc:()=>$('dg').close(),
   mv(){const n=V.i+ +b.dataset.q;if(n<0||n>=X.length)return;editPlan(P=>{const l=P.days[S.day-1].ex;l.splice(n,0,l.splice(V.i,1)[0])});V.i=n;$('dg').close();draw()},
   xd(){if(X.length<2)return toast('Serve almeno un esercizio');if(!sure(b,'Tocca ancora per togliere'))return;editPlan(P=>{const l=P.days[S.day-1].ex;l.splice(V.i,1);l.forEach(y=>{if(y.ss===x.id)delete y.ss})});$('dg').close();draw()},
   end(){S.ex=S.ex.map(e=>{const{c,...r}=e;return{...r,s:e.s.filter(s=>s.d)}}).filter(e=>e.s.length||e.n);S.end=Date.now();S.dur=S.dur||Math.max(1,Math.round((S.end-S.at)/60000));put(p,S);stop();try{wl?.release()}catch{}go('sum');toast('Allenamento salvato')},
   drop(){if(!sure(b,'Tocca ancora per eliminare'))return;put(p,null);stop();go('home')},
   del(){if(!sure(b,'Tocca ancora per eliminare'))return;put(b.dataset.p,null);draw(true)},
   re(){const l=D[b.dataset.p];l.end=null;put(b.dataset.p,l);go('work',0)},
   async copy(){const l=D[b.dataset.p],t=[`Giorno ${l.day}, ${plan().days[l.day-1]?.n||''} (${lab(l)})`,...l.ex.filter(e=>e.s.length).map(e=>e.name+': '+e.s.map(s=>sv(s,plan().days.flatMap(d=>d.ex).find(y=>y.id===e.id))).join(', ')+(e.n?' - '+e.n:'')),l.note].filter(Boolean).join('\n');try{await navigator.clipboard.writeText(t);toast('Riepilogo copiato')}catch{toast('Copia non riuscita')}}
   ,tr(){HX=b.dataset.id;go('hist')},pp(){PL=!PL;b.innerHTML=PL?PAUSE:PLAY;b.setAttribute('aria-label',(PL?'Ferma':'Avvia')+' l’animazione')},
   eat(){const k=b.dataset.k;mealsPut(+b.dataset.w,w=>{const d=w.days[i];(d.ok=d.ok||{})[k]=!d.ok[k]});draw(true)},
   wo(){V.wo=Math.max(-8,Math.min(8,(V.wo||0)+ +b.dataset.q));V.fd=V.wo?0:dow();draw()},ft(){V.ft=b.dataset.k;draw()},fd(){V.fd=i;draw(true)},
   dr(){V.dr=V.dr||Array(7).fill(false);V.dr[i]=!V.dr[i];draw(true)},mk(){put(wk(V.wo||0),makeWeek(V.dr||Array(7).fill(false)));V.dr=null;V.ft='';draw()},
   rm(){if(!sure(b,'Tocca ancora: sostituisce tutti i pasti'))return;const o=V.wo||0;put(wk(o),makeWeek(D[wk(o)].days.map(d=>d.t)));draw()},
   tg(){mealsPut(V.wo||0,w=>{const d=w.days[i],G=helper(w.days);d.t=!d.t;const c=d.t?(G.use.hum||0)>(G.use.fesa||0)+(G.use.bres||0)?'p2':'p3':'p0';d.m.pom={o:c,i:POM[c][1](G)}});draw(true)},
   is:()=>pickDlg(b.dataset.k,i,+b.dataset.j),mo:()=>pickDlg(b.dataset.k,i),
   si(){const{k,j,f}=b.dataset;mealsPut(V.wo||0,w=>{const m=w.days[i].m[k],r=m.i[j].r;m.i[j]=it(k,r,f);if(r==='co')m.i[j].q='con olio EVO'});$('dg').close();draw(true)},
   so(){const{k,o}=b.dataset;mealsPut(V.wo||0,w=>{w.days[i].m[k]={o,i:(k==='col'?COL:POM)[o][1](helper(w.days))}});$('dg').close();draw(true)},
   buy(){const f=b.dataset.f;mealsPut(V.wo||0,w=>{(w.buy=w.buy||{})[f]=!w.buy[f]});draw(true)},
   async cs(){const o=V.wo||0,S=shopping(D[wk(o)].days.slice(o===0?dow():0));let g='';try{await navigator.clipboard.writeText(S.map(s=>(s.g!==g?(g&&'\n')+(g=s.g).toUpperCase()+'\n':'')+'- '+s.n+': '+s.q).join('\n'));toast('Lista della spesa copiata')}catch{toast('Copia non riuscita')}}
   ,async bs(){const t=JSON.stringify({app:'scheda-allenamento',v:1,at:Date.now(),docs:D});
     if(!LOCAL){try{await navigator.clipboard.writeText(t);toast('Backup copiato')}catch{toast('Copia non riuscita')}return}
     const n='backup-allenamento-'+ymd(new Date()),ok=()=>{ls.set('bk',Date.now());stat();toast('Backup creato')};
     for(const[x,m]of[['json','application/json'],['txt','text/plain']]){const f=new File([t],n+'.'+x,{type:m});if(navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});ok()}catch(e){if(e.name!=='AbortError')continue}return}}
     const u=URL.createObjectURL(new Blob([t],{type:'application/json'})),l=document.createElement('a');l.href=u;l.download=n+'.json';l.click();setTimeout(()=>URL.revokeObjectURL(u),6e4);ok()},
   br(){$('dg').innerHTML=`<div class="pk"><h2>Ripristina backup</h2><label class="m" style="display:block;margin:12px 0">Scegli il file<input type="file" id="bf" accept=".json,.txt,application/json,text/plain"></label><label class="m">oppure incolla il testo copiato<textarea id="bt" rows="3"></textarea></label><button class="go" data-a="bi" style="margin-top:12px">Ripristina</button><div><button class="sec" data-a="xc">Annulla</button></div></div>`;$('dg').showModal()},
   async bi(){const f=$('bf').files[0],t=f?await f.text():$('bt').value;let n=0;
     try{const o=JSON.parse(t);if(o.app!=='scheda-allenamento'||!o.docs)throw 0;for(const[p,v]of Object.entries(o.docs)){if(docOk(p,v)&&(v.u||0)>=(D[p]?.u||0)){const had=!!D[p];D[p]=v;ghRestored(p,v,had);n++}}}catch{return toast('Il file non è un backup valido')}
     save();ghLater();$('dg').close();V.v='sum';draw();toast(n?'Dati ripristinati':'Il backup non contiene dati più recenti')}
  };(F[a]||(()=>(BX[a]||GX[a])?.(b)))()});
$('dg').addEventListener('click',e=>{if(e.target===$('dg'))$('dg').close()});

draw();
if(LOCAL){try{navigator.storage?.persist?.()}catch{}ghStart();
  if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
  const app=navigator.standalone||matchMedia('(display-mode:standalone)').matches;$('ins').hidden=app;
  document.addEventListener('click',e=>{if(e.target.closest('#ix'))$('ins').hidden=true})}
else(async()=>{try{db=await window.claude?.use?.('db')}catch{}if(!db){cloud='err';stat();return}pull()})();
document.addEventListener('visibilitychange',()=>{if(!document.hidden){tock();pull();if(act())awake()}});
addEventListener('online',flush);setInterval(()=>{if(Object.keys(Q).length)flush()},20000);
