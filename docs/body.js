// Peso e misure: una rilevazione per giorno, salvata come body/AAAA-MM-GG -> {d, w (kg), m {misura: cm}, n (nota)}.
// Le misure sono le circonferenze del foglio della nutrizionista: [id, nome].
const MIS=[['br','Braccio'],['to','Torace'],['vs','Vita stretta'],['vg','Vita canonica'],['fi','Fianchi'],['co','Coscia'],['po','Polpaccio']],
BC='#e47f24', // colore del grafico, verificato sul fondo scuro
bdate=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)},
bodies=()=>Object.entries(D).filter(([p,v])=>p.startsWith('body/')&&/^\d{4}-\d\d-\d\d$/.test(v.d)).map(([p,v])=>v).sort((a,b)=>a.d<b.d?-1:1),
btoday=()=>+bdate(ymd(new Date())),
bago=d=>Math.round((btoday()-bdate(d))/DAY),
bwhen=d=>{const n=bago(d);return n===0?'oggi':n===1?'ieri':dm(bdate(d),{day:'numeric',month:'long',year:n>300?'numeric':undefined})},
bsign=n=>(n>0?'+':n<0?'−':'')+nf(Math.abs(n));

function bodyOk(p,v){ // controllo di una rilevazione letta da un backup
  const d=p.slice(5);return/^\d{4}-\d\d-\d\d$/.test(d)&&v.d===d&&num(v.w)&&(v.n==null||typeof v.n==='string')&&
   (v.m==null||(typeof v.m==='object'&&Object.entries(v.m).every(([k,x])=>MIS.some(m=>m[0]===k)&&typeof x==='number'&&isFinite(x))))}

function bodyStats(){ // ultimo peso e medie per settimana, da lunedì a domenica
  const W=bodies().filter(b=>b.w!=null);if(!W.length)return null;
  const avg=o=>{const a=+mon(o),z=+mon(o+1),s=W.filter(b=>{const t=+bdate(b.d);return t>=a&&t<z}).map(b=>b.w);return s.length?s.reduce((x,y)=>x+y,0)/s.length:null},
  now=avg(0),prev=avg(-1);
  return{W,last:W[W.length-1],now,prev,dif:now!=null&&prev!=null?Math.round((now-prev)*10)/10:null}}
const bodyWeek=s=>s.now!=null?'Media di questa settimana '+nf(Math.round(s.now*10)/10)+' kg'+(s.dif!=null?', '+bsign(s.dif)+' kg sulla scorsa':''):
  s.prev!=null?'Media della settimana scorsa '+nf(Math.round(s.prev*10)/10)+' kg':'Nessuna pesata nelle ultime due settimane';

function bodySpark(W){ // miniatura delle ultime pesate
  const P=W.slice(-12);if(P.length<2)return'';
  const lo=Math.min(...P.map(b=>b.w)),hi=Math.max(...P.map(b=>b.w)),q=P.map((b,i)=>[4+i/(P.length-1)*112,hi===lo?22:38-(b.w-lo)/(hi-lo)*32]),e=q[q.length-1];
  return`<svg class="sk" viewBox="0 0 120 44" aria-hidden="true"><path d="M${q.map(P2).join('L')}" fill="none" stroke="#6e6e78" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="4" fill="${BC}" stroke="#202023" stroke-width="2"/></svg>`}

function bodyCard(){ // riquadro nel Riepilogo
  const s=bodyStats();
  return`<section class="card bw" data-d="b"><button class="fx" data-a="bo"><h2>Peso e misure</h2>${CH}</button>
  ${s?`<div class="fx"><div><p class="num ac">${nf(s.last.w)}<small> kg</small></p><p class="m">${E(bwhen(s.last.d))}</p></div>${bodySpark(s.W)}</div><p class="m" style="margin-top:8px">${bodyWeek(s)}</p>`
    :`<p class="m" style="margin-top:4px">Pesati al mattino, a digiuno. Conta la media della settimana, non il singolo giorno.</p>`}
  <button class="sec" data-a="bn">Registra il peso di oggi</button></section>`}

function bodyChart(W){ // andamento del peso: una linea, asse dei kg a tacche tonde, date ai due estremi (con l'anno se non è quello in corso)
  if(W.length<2)return`<p class="m" style="padding:8px 0">Servono almeno due pesate in questo periodo per disegnare l’andamento.</p>`;
  const X0=36,X1=310,Y0=12,Y1=132,t0=+bdate(W[0].d),t1=+bdate(W[W.length-1].d),ws=W.map(b=>b.w),lo=Math.min(...ws),hi=Math.max(...ws),
  step=[.5,1,2,5,10,20].find(s=>Math.max(hi-lo,1)/s<=4)||50;let y0=Math.floor(lo/step)*step,y1=Math.ceil(hi/step)*step;if(y0===y1){y0-=step;y1+=step}
  const x=t=>X0+(t-t0)/(t1-t0)*(X1-X0),y=v=>Y1-(v-y0)/(y1-y0)*(Y1-Y0),P=W.map(b=>[f1(x(+bdate(b.d))),f1(y(b.w))]),
  yr=t1-t0>300*DAY||W[0].d.slice(0,4)!==String(new Date().getFullYear())?'2-digit':undefined,dl=d=>dm(bdate(d),{day:'numeric',month:'short',year:yr}),ticks=[];
  for(let v=y0;v<=y1+1e-9;v+=step)ticks.push(v);
  const pts=W.map((b,i)=>[P[i][0],P[i][1],nf(b.w)+' kg',dm(bdate(b.d),{weekday:'short',day:'numeric',month:'short',year:'numeric'})]),e=P[P.length-1],
  dot=p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="${BC}" stroke="#202023" stroke-width="2"/>`;
  return`<div class="wcb"><svg id="wc" viewBox="0 0 320 156" tabindex="0" role="img" aria-label="Andamento del peso: da ${nf(W[0].w)} kg, ${E(dl(W[0].d))}, a ${nf(ws[ws.length-1])} kg, ${E(dl(W[W.length-1].d))}. ${W.length} pesate, elencate sotto." data-p="${E(JSON.stringify(pts))}" data-i="">
   ${ticks.map(v=>`<path d="M${X0} ${f1(y(v))}H${X1}" stroke="#34343a" stroke-width="1"/><text x="${X0-7}" y="${f1(y(v)+4)}" text-anchor="end">${nf(v)}</text>`).join('')}
   <text x="${X0}" y="151">${E(dl(W[0].d))}</text><text x="${X1}" y="151" text-anchor="end">${E(dl(W[W.length-1].d))}</text>
   <path d="M${P.map(P2).join('L')}L${e[0]} ${Y1}L${P[0][0]} ${Y1}Z" fill="${BC}" opacity=".1"/>
   <path d="M${P.map(P2).join('L')}" fill="none" stroke="${BC}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
   ${(P.length<=24?P:[e]).map(dot).join('')}
   <g id="wx" style="display:none"><path id="wxl" stroke="#8a8a94" stroke-width="1"/><circle id="wxc" r="5.5" fill="${BC}" stroke="#fff" stroke-width="2"/></g>
  </svg><div id="wt" hidden></div></div>`}

function bodyView(){
  const B=bodies(),s=bodyStats(),W=s?s.W:[],rg=V.bg||(W.some(b=>bago(b.d)<=92)?'3':'t'),lim={3:92,12:366}[rg],WR=lim?W.filter(b=>bago(b.d)<=lim):W,
  mis=MIS.map(([k,l])=>{const q=B.filter(b=>b.m?.[k]!=null);if(!q.length)return'';const a=q[0],z=q[q.length-1],d=Math.round((z.m[k]-a.m[k])*10)/10,my={month:'short',year:'numeric'};
    return`<div class="mr"><span>${l}</span><b>${nf(z.m[k])} cm</b><span class="m">${q.length>1?bsign(d)+' cm da '+E(dm(bdate(a.d),my)):E(dm(bdate(z.d),my))}</span></div>`}).join(''),
  all=[...B].reverse(),list=V.ba?all:all.slice(0,20);
  return`<div data-d="b"><div class="bar"><div class="w fx"><button data-a="sum" aria-label="Torna al riepilogo">${CH}Riepilogo</button></div></div>
  <div class="w"><header class="hd" style="padding-top:6px"><h1>Peso e misure</h1></header>
  <section class="card">${s?`<div class="bs"><div><p>Ultimo peso</p><p class="num ac">${nf(s.last.w)}<small> kg</small></p><p class="m">${E(bwhen(s.last.d))}</p></div><div><p>Media della settimana</p><p class="num">${s.now!=null?nf(Math.round(s.now*10)/10)+'<small> kg</small>':'–'}</p><p class="m">${s.dif!=null?bsign(s.dif)+' kg sulla scorsa':s.now!=null?'da lunedì a domenica':'nessuna pesata da lunedì'}</p></div></div>`
    :`<p class="m">Pesati al mattino, a digiuno. Conta la media della settimana, non il singolo giorno.</p>`}<button class="go" data-a="bn" style="margin-top:16px">Nuova rilevazione</button></section>
  ${W.length?`<div class="seg s3">${[['3','3 mesi'],['12','12 mesi'],['t','Tutto']].map(([k,l])=>`<button data-a="bg" data-k="${k}" class="${rg===k?'on':''}" aria-pressed="${rg===k}">${l}</button>`).join('')}</div>
  <section class="card"><h2>Andamento del peso</h2>${bodyChart(WR)}</section>`:''}
  <section class="card"><h2>Misure</h2>${mis?`<p class="m" style="margin-bottom:6px">Circonferenze: ultimo valore e differenza dalla prima rilevazione.</p>${mis}`:`<p class="m" style="margin-top:4px">Nessuna misura registrata. Aggiungile da “Nuova rilevazione”, ad esempio una volta al mese.</p>`}</section>
  ${all.length?`<h2 class="tt">Rilevazioni</h2><section class="card bl">${list.map(b=>{const n=Object.keys(b.m||{}).length;return`<button data-a="be" data-p="${b.d}"><span>${E(dm(bdate(b.d),{weekday:'short',day:'numeric',month:'short',year:'numeric'}))}</span><b>${b.w!=null?nf(b.w)+' kg':''}</b><span class="m">${n?n+(n===1?' misura':' misure'):''}</span>${CH}</button>`}).join('')}</section>
  ${all.length>20?`<button class="sec" style="width:100%" data-a="ba">${V.ba?'Mostra solo le ultime 20':'Mostra tutte le '+all.length}</button>`:''}`:''}
  <p class="m sy" id="sy"></p></div></div>`}

function bodyDlg(d){ // d = giorno da modificare; senza d si apre su oggi
  const day=d||ymd(new Date()),b=D['body/'+day],v={w:b?.w!=null?nf(b.w):'',n:b?.n||'',...Object.fromEntries(MIS.map(([k])=>[k,b?.m?.[k]!=null?nf(b.m[k]):'']))};
  $('dg').innerHTML=`<form id="wf" data-d="b"><h3 class="f" style="font-size:28px">${b?'Modifica rilevazione':'Nuova rilevazione'}</h3>
  <label class="f">Data<input type="date" id="bq_d" value="${day}" max="${ymd(new Date())}" required></label>
  <label class="f">Peso (kg)<input id="bq_w" inputmode="decimal" autocomplete="off" value="${E(v.w)}" placeholder="–"></label>
  <p class="f m" style="margin-bottom:-6px">Misure in cm, facoltative</p>
  ${MIS.map(([k,l])=>`<label>${l}<input id="bq_${k}" inputmode="decimal" autocomplete="off" value="${E(v[k])}" placeholder="–"></label>`).join('')}
  <label class="f">Nota<input id="bq_n" autocomplete="off" value="${E(v.n)}"></label>
  ${b?`<button type="button" class="sec f" data-a="bd" data-p="${day}">Elimina rilevazione</button>`:''}
  <button type="button" class="sec" data-a="xc">Annulla</button><button class="go" style="min-height:44px">Salva</button></form>`;
  if(!$('dg').open)$('dg').showModal()}

function bodySave(f){
  const g=i=>$(i).value.trim(),day=g('bq_d'),w=pn(g('bq_w')),m={};
  if(!/^\d{4}-\d\d-\d\d$/.test(day)||day>ymd(new Date()))return toast('Scegli una data fino a oggi');
  if(g('bq_w')&&(w==null||w<30||w>250))return toast('Controlla il peso inserito');
  for(const[k,l]of MIS){const t=g('bq_'+k),x=pn(t);if(!t)continue;if(x==null||x<5||x>250)return toast('Controlla la misura: '+l.toLowerCase());m[k]=Math.round(x*10)/10}
  if(w==null&&!Object.keys(m).length)return toast('Inserisci il peso o almeno una misura');
  put('body/'+day,{d:day,w:w==null?null:Math.round(w*10)/10,m,n:g('bq_n')});$('dg').close();draw(true);toast('Rilevazione salvata')}

// azioni dei pulsanti (data-a) di questa sezione
const BX={
  bo(){V.v='body';draw()},bn(){bodyDlg()},be(b){bodyDlg(b.dataset.p)},
  bd(b){if(!sure(b,'Tocca ancora per eliminare'))return;put('body/'+b.dataset.p,null);$('dg').close();draw(true)},
  bg(b){V.bg=b.dataset.k;draw(true)},ba(){V.ba=!V.ba;draw(true)}};

// cambiando data il modulo mostra la rilevazione di quel giorno, o un modulo vuoto se non c'è
document.addEventListener('change',e=>{if(e.target.id==='bq_d'&&/^\d{4}-\d\d-\d\d$/.test(e.target.value)&&e.target.value<=ymd(new Date()))bodyDlg(e.target.value)});

// grafico: il dito o il mouse scelgono la pesata più vicina; frecce da tastiera
function bodyTip(i){
  const s=$('wc');if(!s)return;const P=JSON.parse(s.dataset.p),t=$('wt');
  if(i==null||!P[i]){$('wx').style.display='none';t.hidden=true;s.dataset.i='';return}
  const[x,y,v,d]=P[i],k=s.getBoundingClientRect().width/320;s.dataset.i=i;
  $('wxl').setAttribute('d',`M${x} 12V132`);$('wxc').setAttribute('cx',x);$('wxc').setAttribute('cy',y);$('wx').style.display='';
  t.replaceChildren(Object.assign(document.createElement('b'),{textContent:v}),document.createTextNode(d));t.hidden=false;
  const h=t.offsetWidth/2,up=y*k>62;t.style.left=Math.max(h,Math.min(s.clientWidth-h,x*k))+'px';t.style.top=(up?y*k-12:y*k+12)+'px';t.style.transform=`translate(-50%,${up?'-100%':'0'})`}
const bodyNear=(s,cx)=>{const r=s.getBoundingClientRect(),x=(cx-r.left)/(r.width/320),P=JSON.parse(s.dataset.p);return P.reduce((b,p,i)=>Math.abs(p[0]-x)<Math.abs(P[b][0]-x)?i:b,0)};
document.addEventListener('pointermove',e=>{const s=e.target.closest?.('#wc');if(s)bodyTip(bodyNear(s,e.clientX))});
document.addEventListener('pointerdown',e=>{const s=e.target.closest?.('#wc');bodyTip(s?bodyNear(s,e.clientX):null)});
document.addEventListener('pointerout',e=>{if(e.pointerType==='mouse'&&e.target.closest?.('#wc')&&!e.relatedTarget?.closest?.('#wc'))bodyTip(null)});
document.addEventListener('keydown',e=>{if(e.target.id!=='wc'||!/^Arrow(Left|Right)$/.test(e.key))return;e.preventDefault();
  const n=JSON.parse(e.target.dataset.p).length,i=e.target.dataset.i===''?n-1:+e.target.dataset.i+(e.key==='ArrowLeft'?-1:1);bodyTip(Math.max(0,Math.min(n-1,i)))});
