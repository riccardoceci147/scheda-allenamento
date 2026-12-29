// Piano pasti: quantità e regole dal piano nutrizionale, solo con i cibi confermati.
// Per togliere o aggiungere un cibo basta cambiare questa lista: [id, nome, gruppo spesa].
const FD={};[
['Pane e colazione',[['pane','Pane a lievito madre'],['panes','Pane di segale'],['panec','Pane ai cereali'],['pema','Pane di segale proteico Pema'],['griss','Grissini all’olio di oliva'],['crack','Crackers Riso su Riso integrali'],['avena','Farina di avena'],['latte','Latte intero bio'],['burro','Burro di buona qualità'],['marm','Marmellata (min 60% frutta)'],['novi','Crema Novi cacao e nocciole'],['fond','Cioccolato fondente 85%']]],
['Primi',[['pasta','Pasta'],['basmati','Riso basmati'],['rosso','Riso rosso o nero'],['mixc','Mix di cereali (quinoa, grano saraceno)'],['gnocchi','Gnocchi di patate'],['patate','Patate']]],
['Carne e affettati',[['pollo','Pollo'],['tacch','Tacchino'],['conig','Coniglio'],['vitel','Vitello'],['manzo','Manzo'],['fesa','Fesa di tacchino'],['bres','Bresaola'],['crudo','Prosciutto crudo senza grasso']]],
['Pesce',[['merl','Merluzzo o nasello'],['spig','Spigola'],['orata','Orata o dentice'],['sogl','Sogliola'],['trota','Trota'],['salm','Salmone fresco'],['salmaf','Salmone affumicato'],['tonno','Tonno fresco'],['tonnat','Tonno al naturale (in vetro)'],['spada','Pesce spada'],['sgom','Sgombro'],['acci','Acciughe'],['polpo','Polpo']]],
['Uova, formaggi, legumi',[['uova','Uova'],['parm','Parmigiano'],['pecor','Pecorino'],['capr','Caprino'],['spalm','Formaggio fresco spalmabile'],['ceci','Ceci'],['lent','Lenticchie'],['fag','Fagioli'],['hum','Hummus di ceci']]],
['Frutta fresca e secca',[['mela','Mela'],['pera','Pera'],['aran','Arancia'],['mand','Mandarini'],['noci','Noci']]],
['Verdura',[['spin','Spinaci'],['zucca','Zucca'],['carc','Carciofi'],['carote','Carote'],['zucch','Zucchine'],['pomo','Pomodoro']]]
].forEach(([g,l])=>l.forEach(([id,n])=>FD[id]={n,g}));
const CAT={leg:['Legumi',['ceci','lent','fag']],uov:['Uova',['uova']],for:['Formaggi',['parm','pecor','capr']],aff:['Affettati',['fesa','bres','crudo']],pes:['Pesce',['merl','spig','orata','sogl','trota','salm','salmaf','tonnat','polpo','sgom','tonno','spada','acci']],car:['Carne',['pollo','tacch','conig','vitel','manzo']]},
catOf=f=>Object.keys(CAT).find(c=>CAT[c][1].includes(f)),
LUNCHF=['merl','spig','orata','sogl','trota','salm','salmaf','tonnat','polpo'],DINF=['merl','spig','orata','sogl','trota','salm','sgom','acci','tonno','spada'],BLUE=['salm','sgom','acci'],BIG=['tonno','spada'],RED=['vitel','manzo'],
FRU=['mela','pera','aran','mand'],VEG=['spin','zucca','carc','carote','zucch'],COND=['pomo','pomo','zucca','carc','spin','zucch'],BREAD=['pane','panes','panec'],ACC=['pane','pema','griss','patate'],
MEALS=[['col','Colazione','8.30'],['mat','Metà mattina','10.30'],['pra','Pranzo','13.00'],['pom','Metà pomeriggio','16.30'],['cen','Cena','19.30']];
// quantità di un cibo in un certo ruolo: [testo, numero per la spesa, unità]
function qty(m,r,f){
  if(r==='pr')return f==='gnocchi'?['200-250 g',250,'g']:m==='pra'?['100-120 g',120,'g']:['almeno 60-70 g',70,'g'];
  if(r==='se'){const c=catOf(f),L=m==='pra';
    if(c==='leg')return['70-80 g, già cotti',80,'g'];if(c==='uov')return L?['1',1,'pz']:['2',2,'pz'];if(c==='for')return['25 g',25,'g'];if(c==='aff')return['50 g, 2 fette',50,'g'];
    if(f==='salmaf')return['2 fette',2,'fette'];if(f==='tonnat')return['1 confezione piccola',1,'conf.'];return L?['90-100 g',100,'g']:['200-250 g',250,'g']}
  if(r==='fr')return['1 frutto',1,'pz'];if(r==='pn')return['80 g, 1-2 fette',80,'g'];if(r==='af')return['100 g',100,'g'];
  if(r==='ac')return['secondo la fame',0,''];return['a piacere',0,'']}
const it=(m,r,f)=>{const[q,n,u]=qty(m,r,f);return{f,r,q,n,u}},fx=(f,q,n=0,u='')=>({f,r:'',q,n,u});
const COL={c1:['Pane, burro e marmellata',G=>[it('col','pn',G.bread()),fx('burro','un ricciolo'),fx('marm','un velo'),it('col','fr',G.fruit())]],
 c2:['Pane e crema Novi',G=>[it('col','pn',G.bread()),fx('novi','un velo'),it('col','fr',G.fruit())]],
 c4:['Pane e uovo',G=>[it('col','pn',G.bread()),fx('uova','1, cottura a piacere',1,'pz'),it('col','fr',G.fruit())]],
 c5:['Pancake di avena',G=>[fx('avena','4 cucchiai',4,'cucchiai'),fx('uova','1',1,'pz'),fx('latte','100 g',100,'g'),fx(G.n++%2?'novi':'marm','un velo sopra'),it('col','fr',G.fruit())]]},
POM={p0:['Frutta e noci',G=>[it('pom','fr',G.fruit()),fx('noci','3-4 noci',4,'noci')]],
 p2:['Panino e frutta',G=>[fx('pane','40 g',40,'g'),it('pom','af',G.af()),fx('spalm','un velo, se vuoi'),it('pom','fr',G.fruit())]],
 p3:['Pema con hummus e frutta',G=>[fx('pema','1 fetta',1,'fette'),fx('hum','mezza confezione',.5,'conf.'),it('pom','fr',G.fruit())]]};
const shuf=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function helper(days=[]){ // sceglie i cibi meno usati nella settimana
  const use={};days.forEach(d=>Object.values(d.m).forEach(m=>m.i.forEach(x=>use[x.f]=(use[x.f]||0)+1)));
  const pick=(l,pen=()=>0)=>{const b=[...new Set(l)].map(f=>[(use[f]||0)*10+pen(f)+Math.random()*4,f]).sort((a,b)=>a[0]-b[0])[0][1];use[b]=(use[b]||0)+1;return b};
  const G={n:Math.random()*2|0,use,pick,lf:null,fruit:()=>G.lf=pick(FRU,f=>f===G.lf?25:0),bread:()=>pick(BREAD),af:()=>pick(['fesa','bres'])};return G}
const PRW={pasta:-24,basmati:-9,rosso:0,mixc:0,gnocchi:12}; // la pasta torna più spesso, gnocchi una volta sola
function second(G,m,c,d){return c==='pes'?G.pick(m==='pra'?LUNCHF:DINF,f=>(BIG.includes(f)?(BIG.some(b=>G.use[b])?90:14):0)-(m==='cen'&&BLUE.includes(f)&&!BLUE.some(b=>G.use[b])?9:0)):c==='car'?G.pick(CAT.car[1],f=>RED.includes(f)?(RED.some(b=>G.use[b])?26:3):0):G.pick(CAT[c][1])}
function plate2(G,m,c,last){
  const pr=G.pick(m==='pra'?['pasta','basmati','rosso','mixc','gnocchi']:['pasta','basmati','rosso','mixc'],f=>(PRW[f]||0)+(f===last?18:0)),co=G.pick(COND,f=>f==='pomo'?-14:0),ve=G.pick(VEG,f=>f===co?60:0);
  const i=[it(m,'pr',pr),{...it(m,'co',co),q:'con olio EVO'},it(m,'se',second(G,m,c)),it(m,'ve',ve)];
  if(m==='cen')i.push(it(m,'ac',G.pick(ACC,f=>f==='pane'?-12:0)));return{i}}
function makeWeek(train){
  let best,bs=1e9;const LU=['leg','leg','uov','for','aff','pes','car'],DI=['pes','pes','pes','car','car','car','uov'];
  for(let k=0;k<900&&bs>0;k++){const l=shuf(LU),d=shuf(DI),c=shuf(['c1','c1','c2','c2','c4','c5',Math.random()<.5?'c4':'c5']),p=train.map(()=>'p0');let n=Math.random()*2|0,s=0;
    train.forEach((t,i)=>{if(t)p[i]=n++%2?'p2':'p3'});
    for(let i=0;i<7;i++){if(l[i]===d[i])s+=6;if(i&&d[i]===d[i-1])s+=2;if(i&&d[i-1]===l[i])s+=1;if(i&&l[i]==='leg'&&l[i-1]==='leg')s+=4;if(i&&c[i]===c[i-1])s+=6;
      if(/c4|c5/.test(c[i])&&(l[i]==='uov'||d[i]==='uov'))s+=5;if(p[i]==='p2'&&l[i]==='aff')s+=3;if(p[i]==='p3'&&l[i]==='leg')s+=3}
    if(s<bs){bs=s;best={l,d,c,p}}}
  const G=helper(),days=[];let last;
  for(let i=0;i<7;i++){const m={col:{o:best.c[i],i:COL[best.c[i]][1](G)},mat:{i:[fx('crack','1 pacchetto',1,'pacch.'),fx('parm','20-30 g',30,'g')]}};
    m.pra=plate2(G,'pra',best.l[i],last);m.pom={o:best.p[i],i:POM[best.p[i]][1](G)};m.cen=plate2(G,'cen',best.d[i],m.pra.i[0].f);last=m.cen.i[0].f;days.push({t:!!train[i],m,ok:{}})}
  return{days,buy:{}}}
const ALT={pr:m=>m==='pra'?['pasta','basmati','rosso','mixc','gnocchi']:['pasta','basmati','rosso','mixc'],co:()=>[...new Set(COND)],ve:()=>VEG,fr:()=>FRU,pn:()=>BREAD,ac:()=>ACC,af:()=>['fesa','bres'],
 se:m=>m==='pra'?[...CAT.leg[1],'uova',...CAT.for[1],...CAT.aff[1],...LUNCHF,...CAT.car[1]]:['uova',...DINF,...CAT.car[1]]},
RL={pr:'primo',co:'condimento',ve:'verdura',fr:'frutto',pn:'pane',ac:'accompagnamento',af:'affettato',se:'secondo'};
function shopping(days){const T={};days.forEach(d=>Object.entries(d.m).forEach(([k,m])=>m.i.forEach(x=>{const t=T[x.f]=T[x.f]||{c:0,u:{}};t.c++;if(x.n)t.u[x.u]=(t.u[x.u]||0)+x.n})));
  return Object.entries(FD).filter(([f])=>T[f]).map(([f,v])=>({f,...v,q:Object.entries(T[f].u).map(([u,n])=>u==='g'&&n>=1000?(n/1000).toLocaleString('it-IT',{maximumFractionDigits:2})+' kg':n.toLocaleString('it-IT')+' '+(n===1?{fette:'fetta',cucchiai:'cucchiaio'}[u]||u:u)).join(' + ')||(T[f].c>1?T[f].c+' volte':'1 volta')}))}
const RULES=[['Acqua','Almeno 2 litri al giorno. Un bicchiere abbondante appena sveglio, con qualche goccia di limone se ti va.'],['Verdura','Libera a pranzo e a cena, fresca e di stagione. Cuocila con un filo d’olio e aggiungine un po’ a crudo.'],['Olio e condimenti','Olio extravergine a occhio, più spezie e meno sale. Niente dado né salsa di soia.'],['Caffè','Massimo 2 al giorno, senza zucchero, entro le 15 e a stomaco pieno.'],['Legumi','Almeno 2 volte a settimana.'],['Da evitare','Fast food, bibite zuccherate, succhi, alcolici, dolciumi e gelati. Preferisci il vetro ai cibi in scatola.'],['Weekend','Più libertà, ad esempio sabato a cena e domenica a pranzo.'],['Orari','Circa 3-4 ore tra un pasto e l’altro, seduto e con calma.'],['Dopo cena','Un quadrotto di fondente 85% e/o qualche fettina di frutta. Se hai ancora fame, una mela cotta al microonde con mandorle e uvetta.']];
