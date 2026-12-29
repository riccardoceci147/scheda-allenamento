// Salvataggio automatico in un archivio privato su GitHub.
// Ogni documento dell'app diventa un file: dati/<raccolta>/<id>.json. Tra due versioni vince la più recente (campo u).
// Un documento eliminato lascia nell'archivio il segno {"x":1,"u":momento}, così l'eliminazione arriva anche agli altri dispositivi.
// La chiave di accesso resta solo su questo dispositivo e viaggia solo verso api.github.com.
const GH='https://api.github.com',GP=/^dati\/((?:log|plan|meals|body)\/[\w-]+)\.json$/,
gload=(k,d)=>{try{return JSON.parse(localStorage.getItem('sch.'+k))??d}catch{return d}};
let GC=gload('gh',null), // collegamento: {r:'utente/archivio', k:chiave}
GS=gload('gs',{}),       // percorso -> [sha del file nell'archivio, u della versione vista lì]
GD=gload('del',{}),      // percorso -> momento dell'eliminazione, finché l'archivio non lo sa
GT={at:gload('gat',0),err:'',run:false,stop:false,again:false,pull:false,pulled:0,i:0,tot:0,t:0};

const ghOn=()=>!!(GC&&GC.r&&GC.k),
ghSave=()=>{ls.set('gs',GS);ls.set('del',GD)},
ghLv=p=>D[p]?(D[p].u||0):p in GD?GD[p]:-1, // versione di questo dispositivo: u del documento, o momento dell'eliminazione
ghTodo=()=>ghOn()?[...new Set([...Object.keys(D),...Object.keys(GD)])].filter(p=>GP.test('dati/'+p+'.json')&&(D[p]||GS[p])&&ghLv(p)>(GS[p]?GS[p][1]:-1)):[],
ghEnc=s=>{const b=new TextEncoder().encode(s);let t='';for(let i=0;i<b.length;i+=8192)t+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(t)},
ghDec=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g,'')),c=>c.charCodeAt(0))),
ghWhen=t=>{const d=new Date(t);return(ymd(d)===ymd(new Date())?'oggi':'il '+d.toLocaleDateString('it-IT',{day:'numeric',month:'long'}))+' alle '+d.toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'})},
ghWhy=e=>e.net?'Senza rete: riprovo appena torna la connessione.':e.pub?'L’archivio è pubblico: non invio nulla. Rendilo privato su GitHub e riprova.':
  e.s===401?'La chiave non è valida o è scaduta: creane una nuova e incollala qui.':e.s===404?'Archivio non trovato, oppure la chiave non può accedervi.':
  e.s===403&&e.rl?'Troppe richieste a GitHub: riprovo più tardi.':e.s===403?'La chiave non può scrivere nell’archivio: serve il permesso Contents in lettura e scrittura.':
  'GitHub non ha risposto come previsto'+(e.s?' (errore '+e.s+')':'')+': riprovo più tardi.',
ghLine=()=>{const n=ghTodo().length;return GT.run?(GT.tot>1?'Salvataggio in corso: '+GT.i+' di '+GT.tot+'…':'Salvataggio in corso…'):GT.err?GT.err:
  n?n+(n===1?' modifica':' modifiche')+' da salvare nell’archivio.':GT.at?'Ultimo salvataggio '+ghWhen(GT.at)+'.':'In attesa del primo salvataggio.'},
ghStat=()=>{stat();const e=$('gy');if(e)e.textContent=ghLine()};

async function ghApi(m,u,b,c=GC){ // una richiesta all'archivio; gli errori escono come {net} oppure {s: stato HTTP}
  const ac=new AbortController(),tm=setTimeout(()=>ac.abort(),20000);let r,j=null; // tempo massimo: se il telefono sospende l'app a metà richiesta, il salvataggio non resta bloccato
  try{r=await fetch(GH+'/repos/'+c.r+u,{method:m,cache:'no-store',signal:ac.signal,headers:{Authorization:'Bearer '+c.k,Accept:'application/vnd.github+json',...(b?{'Content-Type':'application/json'}:{})},body:b?JSON.stringify(b):undefined});
    try{j=await r.json()}catch{if(ac.signal.aborted)throw 0}}
  catch{throw{net:1}}finally{clearTimeout(tm)}
  if(!r.ok)throw{s:r.status,rl:r.headers.get('x-ratelimit-remaining')==='0'};
  return j}

async function ghPull(){ // legge dall'archivio ciò che è cambiato; restituisce true se i dati di questo dispositivo sono cambiati
  if(!(await ghApi('GET','')).private)throw{pub:1};
  let tree;try{tree=(await ghApi('GET','/git/trees/HEAD?recursive=1')).tree}catch(e){if(e.s!==409&&e.s!==404)throw e;tree=[]} // 409: archivio mai usato; 404: archivio svuotato (l'accesso è già stato verificato sopra)
  const R={};for(const e of tree){const m=e.type==='blob'&&GP.exec(e.path);if(m)R[m[1]]=e.sha}
  for(const p in GS)if(!(p in R))delete GS[p]; // file tolto a mano dall'archivio: verrà rimandato
  const todo=Object.entries(R).filter(([p,sha])=>!GS[p]||GS[p][0]!==sha).sort((a,b)=>b[0].startsWith('plan/')-a[0].startsWith('plan/')); // prima la scheda: le sessioni si controllano contro di lei
  let ch=false;GT.i=0;GT.tot=todo.length;
  for(let i=0;i<todo.length;i+=6){
    const got=await Promise.all(todo.slice(i,i+6).map(async([p,sha])=>{let v=null;try{v=JSON.parse(ghDec((await ghApi('GET','/git/blobs/'+sha)).content))}catch(e){if(e&&(e.net||e.s))throw e}return[p,sha,v]}));
    for(const[p,sha,v]of got){const ru=v&&typeof v.u==='number'&&isFinite(v.u)?v.u:0,lu=ghLv(p);
      if(v&&v.x===1){if(ru>=lu){if(D[p]){delete D[p];ch=true}delete GD[p]}} // eliminato altrove, e dopo l'ultima modifica fatta qui
      else if(v&&typeof v==='object'&&docOk(p,v)&&ru>lu){D[p]=v;delete GD[p];ch=true}
      GS[p]=[sha,ru]} // se qui c'è una versione più recente, resta da inviare
    GT.i=Math.min(i+6,todo.length);save();ghSave();ghStat()}
  GT.pulled=Date.now();ghSave();return ch}

async function ghPush(){ // invia documenti ed eliminazioni che l'archivio non ha ancora, uno alla volta
  for(const p of Object.keys(GD))if(D[p]||!GS[p]||GD[p]<=GS[p][1])delete GD[p]; // eliminazioni di documenti mai arrivati all'archivio
  const todo=ghTodo();GT.i=0;GT.tot=todo.length;
  for(const p of todo){const u=ghLv(p),v=D[p]||{x:1,u},
    r=await ghApi('PUT','/contents/dati/'+p+'.json',{message:(D[p]?'Salva ':'Elimina ')+p,content:ghEnc(JSON.stringify(v)),...(GS[p]?{sha:GS[p][0]}:{})});
    GS[p]=[r.content.sha,u];if(!D[p]&&GD[p]===u)delete GD[p];GT.i++;ghSave();ghStat()}}

async function ghSync(pull,manual,n=0){ // un giro completo; pull=true rilegge prima l'archivio
  if(!ghOn()||(GT.stop&&!manual))return;if(GT.run){GT.again=true;GT.pull=GT.pull||pull;return}
  const was=GT.stop;GT.run=true;GT.err='';GT.stop=false;GT.i=GT.tot=0;clearTimeout(GT.t);ghStat();let ch=false;
  try{for(let i=0;;i++){if(pull)ch=await ghPull()||ch;
      try{await ghPush();break}catch(e){if((e.s===409||e.s===422)&&i<2){pull=true;continue}throw e}} // l'archivio è cambiato nel frattempo: rileggo e riprovo
    GT.at=Date.now();ls.set('gat',GT.at)}
  catch(e){if(e instanceof Error)console.error(e);GT.err=ghWhy(e||{});GT.stop=!!e&&!e.net&&!e.rl&&(e.pub||[401,403,404].includes(e.s))} // con questi errori riprovare da soli non serve
  GT.run=false;GT.i=GT.tot=0;ghSave();if(ch)save();if(ch||GT.stop!==was){if(!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)&&!$('dg').open)draw(true)}
  ghStat();if(manual)toast(GT.err?'Salvataggio non riuscito':'Tutto salvato nell’archivio');
  const again=GT.again&&!GT.err,p=GT.pull;GT.again=GT.pull=false;if(n<3&&(again||(!GT.err&&ghTodo().length)))ghSync(p,false,n+1)} // modifiche arrivate durante il giro

function ghTouch(p,v){ // chiamata a ogni modifica: v assente vuol dire eliminazione
  if(v)delete GD[p];else GD[p]=Date.now();ls.set('del',GD);if(!ghOn())return;clearTimeout(GT.t);GT.t=setTimeout(()=>ghSync(false),3000)}
function ghRestored(p,v,had){ // documento rientrato da un backup: se era stato eliminato, il ripristino vale come versione nuova
  if(!had&&(p in GD||GS[p]))v.u=Date.now();delete GD[p]}
function ghLater(){ls.set('del',GD);if(ghOn()){clearTimeout(GT.t);GT.t=setTimeout(()=>ghSync(false),1000)}}
function ghStart(){if(ghOn())ghSync(true)}

function ghWarn(){ // avviso in cima al Riepilogo: il salvataggio è fermo finché non si interviene
  return ghOn()&&GT.stop?`<section class="card gw"><h2>Salvataggio automatico fermo</h2><p class="m" style="margin:4px 0 14px">${E(GT.err)} Intanto i dati restano su questo telefono.</p><button class="sec" data-a="gc" style="width:100%">Aggiorna il collegamento</button></section>`:''}
function ghCard(){ // riquadro nella pagina Storico
  return`<section class="card"><h2>Salvataggio automatico</h2>`+(ghOn()?
   `<p class="m" style="margin:4px 0 14px">Ogni modifica viene copiata nell’archivio privato <b>${E(GC.r)}</b>. <span id="gy">${E(ghLine())}</span></p><div class="act" style="margin:0"><button class="sec" data-a="gn">Salva ora</button><button class="sec" data-a="gc">Cambia chiave</button><button class="sec" data-a="gx">Scollega</button></div>`:
   `<p class="m" style="margin:4px 0 14px">Collega un archivio privato su GitHub: ogni modifica viene copiata lì da sola e lo storico non si perde se cambi telefono.</p><div class="act" style="margin:0"><button class="sec" data-a="gc">Collega l’archivio</button></div>`)+`</section>`}

function ghDlg(){
  const own=/^([\w-]+)\.github\.io$/.exec(location.hostname)?.[1],r=GC?.r||(own?own+'/scheda-dati':''),
  url='https://github.com/settings/personal-access-tokens/new?name=Scheda+allenamento&description=Salvataggio+automatico+dell%27app+Scheda+allenamento&expires_in=366&contents=write';
  $('dg').innerHTML=`<form id="gf"><h3 class="f" style="font-size:28px">Salvataggio automatico</h3>
  <p class="f m">1. Crea su GitHub una chiave valida solo per l’archivio dei dati: in “Repository access” scegli “Only select repositories” e seleziona l’archivio. Il permesso “Contents: Read and write” è già impostato.</p>
  <a class="f sec gl" href="${url}" target="_blank" rel="noopener">Apri GitHub per creare la chiave</a>
  <p class="f m">2. Copia la chiave e incollala qui sotto. Resta solo su questo dispositivo.</p>
  <label class="f">Archivio (utente/nome)<input id="gq_r" autocomplete="off" autocapitalize="none" autocorrect="off" spellcheck="false" value="${E(r)}" required></label>
  <label class="f">Chiave<input id="gq_k" type="password" autocomplete="off" placeholder="github_pat_…" required></label>
  <p class="f m ge" id="gq_e" role="alert" hidden></p>
  <button type="button" class="sec" data-a="xc">Annulla</button><button class="go" style="min-height:44px">Collega</button></form>`;
  $('dg').addEventListener('close',()=>{const k=$('gq_k');if(k)k.value=''},{once:true}); // alla chiusura la chiave non resta nel modulo
  if(!$('dg').open)$('dg').showModal()}

async function ghConnect(){ // controlla archivio e chiave prima di salvarli: privato, leggibile e scrivibile
  const r=$('gq_r').value.trim().replace(/^https:\/\/github\.com\//,'').replace(/\.git$|\/$/,''),k=$('gq_k').value.trim(),b=$('gf').querySelector('.go'),
  no=m=>{const e=$('gq_e');if(e){e.textContent=m;e.hidden=false;b.disabled=false;b.textContent='Collega'}};
  if(!/^[\w.-]+\/[\w.-]+$/.test(r))return no('Scrivi l’archivio come utente/nome.');
  if(!/^\w{20,}$/.test(k))return no('La chiave non sembra completa: copiala di nuovo da GitHub.');
  const c={r,k};b.disabled=true;b.textContent='Controllo…';$('gq_e').hidden=true;
  try{if(!(await ghApi('GET','',null,c)).private)throw{pub:1};
    let sha;try{sha=(await ghApi('GET','/contents/dati/collegato.json',null,c)).sha}catch(e){if(e.s!==404)throw e} // prova di scrittura: un file che dice solo quando è avvenuto il collegamento
    await ghApi('PUT','/contents/dati/collegato.json',{message:'Collega un dispositivo',content:ghEnc(JSON.stringify({at:Date.now()})),...(sha?{sha}:{})},c)}
  catch(e){if(e instanceof Error)console.error(e);return no(ghWhy(e||{}))}
  if(GC&&GC.r!==r)GS={}; // archivio diverso: si riparte dal confronto completo
  GC=c;ls.set('gh',GC);ghSave();GT.stop=false;GT.err='';$('dg').close();draw(true);toast('Archivio collegato');ghSync(true)}

// azioni dei pulsanti (data-a) di questa sezione
const GX={
  gc(){ghDlg()},gn(){ghSync(true,true)},
  gx(b){if(!sure(b,'Tocca ancora per scollegare'))return;clearTimeout(GT.t);GC=null;GS={};ls.set('gh',null);ghSave();GT.err='';GT.stop=false;draw(true);toast('Archivio scollegato: i dati restano qui')}};

// quando l'app va in secondo piano invia subito ciò che manca; quando torna in primo piano, o torna la rete, rilegge l'archivio
document.addEventListener('visibilitychange',()=>{if(!ghOn())return;if(document.hidden){if(ghTodo().length)ghSync(false)}else if(GT.err||Date.now()-GT.pulled>60000)ghSync(true)});
addEventListener('online',()=>ghSync(true));
setInterval(()=>{if(!GT.run&&ghTodo().length)ghSync(false)},60000);
