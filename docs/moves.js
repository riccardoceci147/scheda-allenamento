// Figure animate degli esercizi: uno scheletro 2D (busto, braccia, gambe) che passa da una posa all'altra.
// Angoli in gradi: 0 = destra, 90 = giù. Coordinate nel riquadro 320 x 220, pavimento a y 200.
const pt=(p,a,l)=>[p[0]+Math.cos(a*Math.PI/180)*l,p[1]+Math.sin(a*Math.PI/180)*l],
LN={to:56,ua:30,fa:28,th:43,sh:42},
mix=(a,b,k)=>Array.isArray(a)?a.map((v,i)=>mix(v,b[i],k)):typeof a==='number'?a+(b-a)*k:a,
mixP=(a,b,k)=>{const o={};for(const q in a)o[q]=mix(a[q],b[q]??a[q],k);return o},
ik=(a,b,l1,l2,s)=>{const B=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI,d=Math.max(Math.abs(l1-l2)+3,Math.min(l1+l2-.2,Math.hypot(b[0]-a[0],b[1]-a[1]))),
  c=Math.acos((l1*l1+d*d-l2*l2)/(2*l1*d))*180/Math.PI;return[pt(a,B+s*c,l1),pt(a,B,d)]},
f1=n=>Math.round(n*10)/10,P2=p=>f1(p[0])+' '+f1(p[1]),
ln=(a,b,w,c,x='')=>`<path d="M${P2(a)}L${P2(b)}" stroke="${c}" stroke-width="${w}" ${x}/>`,
pl=(ps,w,c)=>`<path d="M${ps.map(P2).join('L')}" stroke="${c}" stroke-width="${w}"/>`,
ci=(p,r,c,x='')=>`<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${r}" fill="${c}" ${x}/>`,
SK='#e4e4ea',FK='#9a9aa3',SH='#5d5d68',SHO='#44444d',MT='#7d7d88',PAD='#33333b',CB='#b9b9c4',AC='var(--c)';
// attrezzi
const plate=(p,r=8)=>ci(p,r,AC)+ci(p,r*.35,'#111'),
dumb=(p,a)=>{const x=pt(p,a,11),y=pt(p,a+180,11);return ln(x,y,4,MT)+[x,y].map(q=>ln(pt(q,a+90,6),pt(q,a+90,-6),7,AC)).join('')},
pad=(a,b,w=11)=>ln(a,b,w,PAD)+ln(a,b,w-6,'#4a4a55'),post=(...p)=>pl(p,6,'#3d3d46'),
stack=(x,y,h,n=7)=>{let s='';for(let i=0;i<n;i++)s+=`<rect x="${x-11}" y="${f1(y+i*(h/n))}" width="22" height="${f1(h/n-2)}" rx="1.5" fill="${i<3?AC:'#4a4a55'}"/>`;return s},
bench=(a,b)=>pad(a,b,12);

function side(m,p){ // vista di lato
  const F=m.f||1,hip=p.ba!=null?pt(m.ft,p.ba,LN.th+LN.sh-1):p.hip,sh=pt(hip,p.t,LN.to+(p.e||0)),hd=pt(sh,p.t+(p.hd||0),20),J={hip,sh,hd};
  const arm=(h,u,f)=>h?ik(sh,h,LN.ua,LN.fa,m.eb||1):(e=>[e,pt(e,f,LN.fa)])(pt(sh,u,LN.ua));
  const hc=p.hc&&pt(pt(sh,p.t+180,p.hc[0]),p.t+90*F,p.hc[1]); // mano appoggiata al petto
  [J.el,J.ha]=arm(hc||p.h||m.h,p.u,p.fo);
  if(p.h2||p.u2!=null)[J.el2,J.ha2]=arm(p.h2,p.u2,p.fo2);
  const leg=(f,kb)=>ik(hip,f,LN.th,LN.sh,kb);
  if(p.th!=null){J.kn=pt(hip,p.th,LN.th);J.fo=pt(J.kn,p.sn,LN.sh)}else[J.kn,J.fo]=leg(p.ft||m.ft,m.kb||-1);
  if(m.ft2)[J.kn2,J.fo2]=leg(m.ft2,m.kb2||-1);
  const bone=(a,b,c,w1,w2,c1,c2)=>ln(a,b,w1,c1)+ln(b,c,w2,c2),
  shoe=(q,a)=>ln(q,pt(q,a,11),9,SHO),
  legs=(k,f,far,fa)=>ln(k,f,12,far?FK:SK)+ln(hip,k,17,far?'#36363d':SHO)+shoe(f,fa),
  arms=(e,h,far)=>bone(sh,e,h,13,10,far?FK:SK,far?FK:SK),
  N=(a,b,s,o,x,y,w)=>{const A=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI,L=Math.hypot(b[0]-a[0],b[1]-a[1]);return ln(pt(pt(a,A,L*x),A+s,o),pt(pt(a,A,L*y),A+s,o),w,AC)};
  const fr=90*F,M={petto:()=>N(sh,hip,-fr,8,.16,.38,11),dorso:()=>N(sh,hip,fr,8,.22,.62,10),upper:()=>N(sh,hip,fr,8,.05,.32,11),add:()=>N(sh,hip,-fr,7,.5,.88,10),spalla:()=>ci(sh,8,AC),
   bic:()=>N(sh,J.el,-fr,2.5,.28,.78,8),tri:()=>N(sh,J.el,fr,2.5,.2,.75,8),quad:()=>N(hip,J.kn,-fr,4,.2,.85,9),fem:()=>N(hip,J.kn,fr,4,.2,.88,9)};
  const mu=m.mu.map(k=>[k,M[k]()]),q=[pt(sh,p.t+180,28)[0]-Math.cos((p.t+fr)*Math.PI/180)*(p.cv||0),pt(sh,p.t+180,28)[1]-Math.sin((p.t+fr)*Math.PI/180)*(p.cv||0)];
  const G=m.g?m.g(J,p):{};
  return(G.b||'')+(J.kn2?legs(J.kn2,J.fo2,1,m.fa2??0):'')+(J.el2?arms(J.el2,J.ha2,1):'')+(G.f2||'')+
   `<path d="M${P2(sh)}Q${P2(q)} ${P2(hip)}" stroke="${SH}" stroke-width="25"/>`+ln(sh,hd,9,SK)+ci(hd,11.5,SK)+
   mu.filter(x=>/petto|dorso|upper|add/.test(x[0])).map(x=>x[1]).join('')+legs(J.kn,J.fo,0,m.fa??0)+mu.filter(x=>/quad|fem/.test(x[0])).map(x=>x[1]).join('')+
   (G.m||'')+arms(J.el,J.ha,0)+mu.filter(x=>/bic|tri|spalla/.test(x[0])).map(x=>x[1]).join('')+(G.t||'')}

function front(m,p){ // vista di fronte
  const cx=160,hy=m.hy,sy=hy-56,mir=q=>[2*cx-q[0],q[1]],sh=[cx+21,sy+4],one=m.one,kn=p.kn||m.kn,fo=p.fo_||m.fo;
  const el=pt(sh,p.u,LN.ua-(p.s1||0)),ha=pt(el,p.fo,LN.fa-(p.s2||0)),l=[pt(mir(sh),95,LN.ua),null];l[1]=pt(l[0],88,LN.fa);
  const J={sh,el,ha,cx,hy,sy,mir,kn},G=m.g?m.g(J,p):{},hip=[cx+10,hy];
  const L=(h,k,f)=>ln(k,f,12,SK)+ln(h,k,17,SHO)+ln(f,[f[0]+(f[0]>cx?4:-4),f[1]+2],10,SHO),A=(s,e,h)=>ln(s,e,13,SK)+ln(e,h,10,SK);
  const adm=m.mu.includes('adduttori')?[hip,mir(hip)].map((h,i)=>{const k=i?mir(kn):kn;return ln(mix(h,k,.15),mix(h,k,.8),6,AC,`transform="translate(${i?4:-4} 3)"`)}).join(''):'';
  const de=q=>ci(q,8.5,AC);
  return(G.b||'')+`<path d="M${cx-17} ${sy+6}L${cx+17} ${sy+6}L${cx+10} ${hy-4}L${cx-10} ${hy-4}Z" fill="${SH}" stroke="${SH}" stroke-width="13"/>`+ln([cx,sy],[cx,sy-14],10,SK)+ci([cx,sy-23],12,SK)+
   L(hip,kn,fo)+L(mir(hip),mir(kn),mir(fo))+adm+(G.m||'')+A(sh,el,ha)+(one?A(mir(sh),l[0],l[1]):A(mir(sh),mir(el),mir(ha)))+(m.mu.includes('lat')?de(sh)+(one?'':de(mir(sh))):'')+(G.t||'')}

function top_(m,p){ // vista dall'alto, viso verso il basso
  const cx=160,cy=78,mir=q=>[2*cx-q[0],q[1]],sh=[cx+25,cy+3],el=pt(sh,p.u,LN.ua+8),ha=pt(el,p.fo,LN.fa+6),J={sh,el,ha,cx,cy,mir},G=m.g(J,p),A=(s,e,h)=>ln(s,e,14,SK)+ln(e,h,11,SK);
  const mu=m.mu.includes('petto')?ln([cx+7,cy+12],[cx+20,cy+10],9,AC)+ln([cx-7,cy+12],[cx-20,cy+10],9,AC):[sh,mir(sh)].map(q=>ci([q[0],q[1]-4],8.5,AC)).join('');
  return(G.b||'')+[1,-1].map(s=>ln([cx+s*10,cy+16],[cx+s*17,cy+58],17,SHO)+ln([cx+s*17,cy+58],[cx+s*17,cy+66],11,'#2c2c33')).join('')+ln([cx-22,cy],[cx+22,cy],30,SH)+(m.mu.includes('petto')?mu:'')+A(sh,el,ha)+A(mir(sh),mir(el),mir(ha))+(m.mu.includes('petto')?'':mu)+ci([cx,cy+1],13,SK)+ln([cx,cy+13],[cx,cy+16],5,SK)+(G.t||'')}

const cab=(a,b)=>ln(a,b,1.8,CB),FLY=(J,p)=>({b:pad([J.cx-15,48],[J.cx+15,48],13)+post([J.cx,42],[J.cx,18])+stack(J.cx,8,0.1,0),t:[J.ha,J.mir(J.ha)].map((h,i)=>{const s=i?J.mir(J.sh):J.sh;return ln(pt(h,90,10),pt(h,90,-10),9,AC)}).join('')});
const seat=(x,y,a,l=56)=>pad([x-14,y+17],[x+24,y+17],11)+post([x+4,y+22],[x+4,200])+post([x-16,200],[x+28,200])+(a!=null?pad(pt([x-15,y+6],a,4),pt([x-15,y+6],a,l+6),11):'');

// ph: [cosa succede, secondi, posa di arrivo]. Le durate con "s" nel testo sono quelle scritte dal coach.
const MOVES={
d1e1:{v:side,mu:['upper'],eb:1,ft:[172,192],poses:[{hip:[118,142],t:-80,e:3,h:[186,98]},{hip:[118,142],t:-82,e:0,h:[136,108]}],ph:[['Tira, gomiti indietro',1.3,1],['Torna controllato',2,0],['Fermo in allungamento 1 s',1,0]],
 g:J=>({b:seat(118,142)+post([152,200],[152,120])+post([222,200],[222,96])+stack(236,110,84),m:pad([147,84],[143,122],12),t:cab(J.ha,[222,100])+ln(pt(J.ha,90,9),pt(J.ha,90,-9),6,AC)}),
 t:['Petto sempre appoggiato al cuscino, presa prona, spalle basse.','Porta i gomiti indietro senza staccare il petto, poi lascia andare le scapole in avanti.','Tirare con la schiena inarcata o dare lo strappo in partenza.']},
d1e2:{v:side,mu:['petto'],eb:1,ft:[166,192],poses:[{hip:[118,144],t:-97,h:[134,104]},{hip:[118,144],t:-97,h:[168,100]}],ph:[['Spingi avanti',1.3,1],['Torna in 3 s',3,0],['Inverti senza rimbalzo',.5,0]],
 g:J=>({b:seat(118,144,-97,62)+post([70,200],[70,64],[104,60])+stack(58,110,84),t:ln([104,62],[J.ha[0]+2,J.ha[1]-22],5,MT)+ln([J.ha[0]+2,J.ha[1]-22],pt(J.ha,90,9),6,AC)}),
 t:['Schiena e testa sullo schienale, maniglie all’altezza del petto, scapole strette.','Spingi in avanti senza bloccare i gomiti, poi torna lento fino a sentire il petto allungarsi.','Staccare le spalle dallo schienale o rimbalzare in fondo.']},
d1e3:{v:side,mu:['dorso'],eb:1,ft:[186,192],poses:[{hip:[136,146],t:-88,e:6,h:[150,30]},{hip:[136,146],t:-100,e:0,h:[152,88]}],ph:[['Tira verso il petto',1.3,1],['Risali controllato',2,0],['Fermo in alto 1 s, scapole su',1,0]],
 g:J=>({b:seat(136,146)+post([236,200],[236,12],[150,12])+stack(236,100,90),m:pad([160,130],[178,130],11),t:cab([J.ha[0],14],[J.ha[0],J.ha[1]-12])+pl([pt(J.ha,0,9),[J.ha[0],J.ha[1]-12],pt(J.ha,180,9)],4,AC)}),
 t:['Cosce bloccate sotto il cuscino, palmi che si guardano.','Abbassa prima le scapole, poi porta i gomiti verso i fianchi. In alto lascia salire le scapole.','Dondolare con il busto per aiutarti.']},
d1e4:{v:side,mu:['tri'],eb:1,kb:-1,poses:[{hip:[136,140],t:-78,h:[152,108],th:86,sn:176},{hip:[142,107],t:-84,h:[152,108],th:88,sn:178}],ph:[['Spingi verso l’alto',1.3,1],['Scendi in 3 s',3,0],['Inverti senza rimbalzo',.5,0]],fa:180,
 g:J=>({b:post([222,200],[222,40])+stack(238,110,84)+ln([222,J.kn[1]+14],[104,J.kn[1]+14],5,MT)+pad([98,J.kn[1]+13],[156,J.kn[1]+13],10),t:ln([222,108],[140,108],6,AC)}),
 t:['Ginocchia sulla pedana, mani sulle impugnature, spalle lontane dalle orecchie.','Scendi piegando i gomiti all’indietro, poi spingi fino a distendere le braccia. Più kg = più aiuto.','Aprire i gomiti verso l’esterno o cadere veloce in fondo.']},
d1e5:{v:side,mu:['tri'],ft:[242,190],hd:0,poses:[{hip:[186,182],t:180,u:-122,fo:152},{hip:[186,182],t:180,u:-104,fo:-98}],ph:[['Distendi le braccia',1.3,1],['Scendi controllato',2,0],['Fermo in allungamento 1 s',1,0]],
 g:J=>{const a=Math.atan2(J.ha[1]-J.el[1],J.ha[0]-J.el[0])*180/Math.PI,k=pt(J.ha,a,13);return{t:ln(pt(J.ha,a+90,6),pt(J.ha,a+90,-6),5,MT)+ci(k,10,AC)}},
 t:['Sdraiato a terra, ginocchia piegate, kettlebell sopra la testa.','Piega solo i gomiti e porta il peso dietro la testa, poi distendi le braccia.','Allargare i gomiti o muovere le spalle.']},
d1e6:{v:side,f:-1,mu:['add'],fa:-130,kb:1,eb:-1,ft:[98,176],poses:[{hip:[158,120],t:-38,hc:[12,17],cv:-2},{hip:[158,120],t:-92,hc:[12,17],cv:9}],ph:[['Chiudi il busto',1.4,1],['Torna lento',2,0]],
 g:J=>({b:post([128,200],[222,200])+post([172,200],[160,138])+ln([160,138],[92,190],6,'#3d3d46')+pad([150,140],[176,130],14),t:pad([88,168],[100,180],10)}),
 t:['Bacino sul cuscino, piedi bloccati, mani al petto.','Arrotola il busto portando le costole verso il bacino, poi riapri lento.','Tirare con il collo o usare lo slancio.']},
d2e1:{v:side,f:-1,mu:['add'],fa:75,kb:1,ft:[250,188],poses:[{hip:[170,164],t:182,u:88,fo:180,hd:6},{hip:[170,162],t:182.5,u:88,fo:180,hd:6}],ph:[['Tieni la posizione',1.6,1],['Respira, bacino fermo',1.6,0]],
 t:['Gomiti sotto le spalle, corpo in linea dalla testa ai talloni.','Stringi addome e glutei e respira in modo regolare.','Far cadere il bacino o alzarlo troppo.']},
d2e2:{v:front,mu:['lat'],one:1,hy:114,kn:[173,154],fo:[175,192],poses:[{u:97,fo:93},{u:8,fo:2}],ph:[['Alza di lato, senza strattone',1.3,1],['Scendi in 3 s',3,0],['Fermo in basso 1 s',1,0]],
 g:J=>({b:post([40,200],[40,30])+stack(40,118,76)+ci([52,118],6,MT),t:cab([54,118],J.ha)+ln(pt(J.ha,90,7),pt(J.ha,90,-7),6,AC)}),
 t:['In piedi, cavo all’altezza della mano, dal lato opposto al braccio che lavora.','Alza il braccio quasi teso fino all’altezza della spalla, poi scendi lento.','Alzare la spalla verso l’orecchio o partire di slancio.']},
d2e3:{v:side,mu:['fem'],fa:50,eb:1,ft:[98,178],kb:1,poses:[{hip:[158,120],t:48,hc:[14,17]},{hip:[158,120],t:-42,hc:[14,17]}],ph:[['Risali fino alla linea',1.4,1],['Scendi in 3 s',3,0],['Fermo in allungamento 1 s',1,0]],
 g:J=>({b:post([112,200],[212,200])+post([150,200],[160,138])+pad([148,142],[174,132],14),t:pad([84,164],[96,176],10)}),
 t:['Bacino sul cuscino, caviglie bloccate, peso al petto se lo usi.','Scendi piegandoti sulle anche con la schiena dritta, risali spingendo il bacino nel cuscino.','Inarcare la schiena oltre la linea del corpo.']},
d2e4:{v:side,mu:['quad'],ft:[188,192],ft2:[92,146],kb:-1,kb2:-1,fa2:115,poses:[{hip:[150,152],t:-74,u:92,fo:90},{hip:[160,114],t:-80,u:92,fo:90}],ph:[['Spingi e risali',1.4,1],['Scendi in 3 s',3,0],['Fermo in basso 1 s',1,0]],
 g:J=>({b:pad([58,162],[102,162],14)+post([66,170],[66,200])+post([94,170],[94,200]),t:dumb(J.ha,0)}),
 t:['Piede dietro sulla panca, un manubrio in mano, peso sul piede davanti.','Scendi in verticale finché la coscia è quasi parallela, poi spingi con tutto il piede.','Far crollare il ginocchio verso l’interno o rimbalzare in basso.']},
d2e5:{v:side,mu:['bic'],ft:[194,192],poses:[{hip:[134,150],t:-135,u:92,fo:88},{hip:[134,150],t:-135,u:88,fo:-48}],ph:[['Sali',1.2,1],['Scendi in 3 s',3,0],['Fermo in allungamento 1 s',1,0]],
 g:J=>{const a=Math.atan2(J.ha[1]-J.el[1],J.ha[0]-J.el[0])*180/Math.PI;return{b:pad([122,170],[160,170],12)+pad([116,156],[72,112],12)+post([136,176],[136,200])+post([110,200],[164,200])+post([92,134],[116,190]),t:dumb(J.ha,a+90)}},
 t:['Panca a 45°, schiena appoggiata, braccia che pendono, palmi che si guardano.','Piega i gomiti tenendo fermo il braccio, poi scendi fino a distenderlo.','Portare i gomiti in avanti per aiutarti.']},
d2e6:{v:side,mu:['bic'],ft:[196,192],kb:1,poses:[{ba:-128,t:-128,u:-24,fo:-26},{ba:-108,t:-108,u:-22,fo:-168}],ph:[['Piega i gomiti, mani alla fronte',1.4,1],['Torna in 3 s',3,0],['Fermo in allungamento 1 s',1,0]],
 g:J=>({b:post([292,200],[292,8],[262,8]),t:ln([264,10],J.ha,3,'#caa53a')+ln(pt(J.ha,60,7),pt(J.ha,60,-7),6,AC)}),
 t:['Di fronte all’ancoraggio, corpo inclinato e rigido, gomiti alti.','Piega solo i gomiti portando le mani alla fronte, poi distendi le braccia lento.','Abbassare i gomiti o piegare il bacino.']},
d3e1:{v:side,mu:['petto'],eb:1,ft:[222,192],poses:[{hip:[170,160],t:-150,h:[134,108]},{hip:[170,160],t:-150,h:[121,74]}],ph:[['Spingi',1.2,1],['Scendi in 3 s',3,0],['Inverti senza rimbalzo',.5,0]],
 g:J=>({b:pad([160,180],[196,180],12)+pad([158,170],[92,132],12)+post([176,186],[176,200])+post([120,150],[120,200])+post([104,200],[196,200]),t:plate(J.ha,10)}),
 t:['Panca a 30°, piedi a terra, scapole strette e basse.','Scendi con i manubri ai lati del petto alto, poi spingi in verticale.','Aprire i gomiti a 90° o staccare i glutei.']},
d3e2:{v:side,mu:['dorso'],eb:1,ft:[186,192],poses:[{hip:[136,146],t:-86,e:7,h:[156,30],h2:[168,138]},{hip:[136,146],t:-98,e:0,h:[148,94],h2:[168,138]}],ph:[['Tira il gomito al fianco',1.3,1],['Fermo e contrai 1 s',1,1],['Risali controllato',2,0],['Fermo in allungamento 1 s',1,0]],
 g:J=>({b:seat(136,146)+post([236,200],[236,12],[154,12])+stack(236,100,90),m:pad([160,130],[178,130],11),t:cab([J.ha[0],14],[J.ha[0],J.ha[1]-12])+pl([pt(J.ha,0,8),[J.ha[0],J.ha[1]-12],pt(J.ha,180,8),pt(J.ha,0,8)],4,AC)}),
 t:['Un braccio alla volta, l’altra mano appoggiata sulla coscia.','Porta il gomito verso il fianco e stringi, poi lascia allungare tutto il lato.','Ruotare il busto per tirare più peso.']},
d3e3:{v:top_,mu:['petto'],lab:'Vista dall’alto',poses:[{u:2,fo:22},{u:72,fo:112}],ph:[['Chiudi le braccia',1.3,1],['Fermo e contrai 1 s',1,1],['Riapri controllato',2,0],['Fermo in allungamento 1 s',1,0]],g:FLY,
 t:['Sellino 4, schiena appoggiata, maniglie all’altezza del petto.','Avvicina le mani davanti a te con i gomiti appena piegati, poi riapri lento.','Portare le spalle in avanti a fine chiusura.']},
d3e4:{v:side,mu:['upper'],eb:1,kb:1,ft:[262,190],fa:-80,h:[152,96],poses:[{ba:197.5,t:197.5},{ba:215,t:215}],ph:[['Tira il petto alla sbarra',1.3,1],['Scendi in 3 s',3,0],['Fermo in allungamento 1 s',1,0]],
 g:()=>({b:post([152,200],[152,70])+post([130,200],[176,200]),t:plate([152,96],9)}),
 t:['Bilanciere ad altezza 20, talloni a terra, corpo in linea.','Tira il petto verso la sbarra stringendo le scapole, poi scendi lento.','Far cadere il bacino durante la salita.']},
d3e5:{v:side,f:-1,mu:['petto'],eb:-1,kb:1,ft:[252,188],fa:75,poses:[{ba:188.5,t:188.5,h:[128,178]},{ba:206,t:206,h:[128,178]}],ph:[['Spingi',1.2,1],['Scendi in 3 s',3,0],['Fermo in basso 1 s',1,0]],
 g:()=>({b:`<rect x="104" y="184" width="50" height="15" rx="4" fill="#4a4a55"/><rect x="104" y="184" width="50" height="5" rx="2.5" fill="${AC}"/>`}),
 t:['Una mano per step, corpo in linea, addome stretto.','Scendi con il petto tra gli step, sotto il livello delle mani, poi spingi.','Lasciare cadere il bacino o aprire troppo i gomiti.']},
d3e6:{v:side,mu:['tri'],ft:[150,192],ft2:[136,192],kb:-1,poses:[{hip:[142,108],t:-80,u:86,fo:-30},{hip:[142,108],t:-80,u:88,fo:72}],ph:[['Spingi in basso',1.2,1],['Fermo e contrai 1 s',1,1],['Risali controllato',2,0],['Fermo in allungamento 1 s',1,0]],
 g:J=>({b:post([232,200],[232,14],[180,14])+stack(232,110,84),t:cab([182,16],J.ha)+plate(J.ha,6)}),
 t:['In piedi davanti al cavo alto, gomiti vicino ai fianchi.','Distendi le braccia muovendo solo gli avambracci, poi risali lento.','Staccare i gomiti dal corpo o spingere con le spalle.']},
d4e1:{v:front,mu:['adduttori'],hy:132,lab:'Vista di fronte',poses:[{kn:[222,146],fo_:[226,186],u:78,fo:95},{kn:[177,148],fo_:[178,188],u:78,fo:95}],ph:[['Chiudi le gambe',1.3,1],['Fermo e contrai 1 s',1,1],['Riapri controllato',2,0],['Fermo in allungamento 1 s',1,0]],
 g:J=>({b:pad([160,58],[160,130],52)+pad([128,150],[192,150],14)+post([160,156],[160,200])+post([120,200],[200,200]),t:[J.kn,J.mir(J.kn)].map((k,i)=>ln([k[0]+(i?13:-13),k[1]-10],[k[0]+(i?13:-13),k[1]+16],9,MT)).join('')}),
 t:['Schiena appoggiata, cuscini all’interno delle ginocchia.','Stringi le gambe, tieni 1 secondo, poi riapri fino a sentire allungare l’interno coscia.','Lasciar andare il peso di colpo in apertura.']},
d4e2:{v:side,mu:['bic'],ft:[150,192],ft2:[136,192],kb:-1,poses:[{hip:[143,108],t:-88,u:92,fo:84},{hip:[143,108],t:-88,u:84,fo:-56}],ph:[['Sali',1.2,1],['Scendi in 3 s',3,0],['Inverti senza rimbalzo',.5,0]],
 g:J=>({t:plate(J.ha,10)}),
 t:['In piedi, manubri ai lati, gomiti vicino ai fianchi.','Piega i gomiti senza muovere le spalle, poi scendi lento fino a distendere.','Dondolare con la schiena.']},
d4e3:{v:front,mu:['lat'],hy:134,kn:[180,152],fo:[182,190],lab:'Vista di fronte',poses:[{u:80,fo:88,s2:14},{u:4,fo:60,s2:14}],ph:[['Alza i gomiti, senza strattone',1.3,1],['Scendi in 3 s',3,0],['Fermo in basso 1 s',1,0]],
 g:J=>({b:pad([160,66],[160,128],50)+pad([130,152],[190,152],14)+post([160,158],[160,200])+post([120,200],[200,200]),t:[J.el,J.mir(J.el)].map((e,i)=>ln([e[0]+(i?-9:9),e[1]-9],[e[0]+(i?-9:9),e[1]+9],9,AC)).join('')}),
 t:['Seduto, spalle basse, braccia contro i cuscini.','Spingi con i gomiti verso l’esterno fino all’altezza delle spalle, poi scendi lento.','Incassare il collo o spingere con le mani.']},
d4e4:{v:side,mu:['quad'],ft:[232,176],fa:-32,poses:[{hip:[200,150],t:-125,hc:[2,20]},{hip:[172,112],t:-125,hc:[2,20]}],eb:1,ph:[['Spingi e risali',1.5,1],['Scendi in 3 s, sotto il parallelo',3,0],['Inverti senza rimbalzo',.5,0]],
 g:J=>{const s=pt(J.hip,-125,28),n=q=>pt(q,145,17);return{b:ln([96,34],[206,192],5,'#3d3d46')+post([206,192],[262,192],[262,150])+ln([222,192],[258,168],9,'#4a4a55')+pad(n(pt(J.hip,-125,-4)),n(pt(J.hip,-125,74)),13)+plate(n(pt(J.hip,-125,46)),15),t:''}},
 t:['Schiena e bacino contro lo schienale, piedi a larghezza spalle.','Scendi sotto il parallelo, polpaccio contro femorale, poi spingi con tutto il piede.','Staccare il bacino dallo schienale in fondo.']},
d4e5:{v:side,mu:['fem'],fa:-60,poses:[{hip:[128,132],t:-106,th:4,sn:6,h:[160,118]},{hip:[128,132],t:-106,th:4,sn:112,h:[160,118]}],ph:[['Piega le ginocchia',1.3,1],['Fermo e contrai 1 s',1,1],['Torna in 3 s',3,0],['Fermo in allungamento 1 s',1,0]],
 g:J=>{const a=Math.atan2(J.fo[1]-J.kn[1],J.fo[0]-J.kn[0])*180/Math.PI,q=pt(pt(J.kn,a,34),a+90,13);return{b:seat(128,132,-106,56)+stack(60,112,84)+ln(J.kn,q,5,MT),t:pad([152,115],[170,116],11)+ci(q,8,AC)}},
 t:['Schiena appoggiata, ginocchia in linea con il perno, cuscino sopra le cosce.','Porta i talloni sotto il sedile, tieni 1 secondo, poi distendi in 3 secondi.','Sollevare il bacino o lasciar salire il peso veloce.']},
d4e6:{v:top_,mu:['post'],lab:'Vista dall’alto',poses:[{u:76,fo:88},{u:-8,fo:2}],ph:[['Apri le braccia',1.3,1],['Fermo e contrai 1 s',1,1],['Torna in 3 s',3,0],['Fermo in allungamento 1 s',1,0]],
 g:(J,p)=>({b:post([160,150],[160,118]),t:pad([146,104],[174,104],13)+FLY(J,p).t}),
 t:['Petto appoggiato al cuscino, braccia tese davanti, spalle basse.','Apri le braccia verso l’esterno e indietro, tieni 1 secondo, poi torna lento.','Stringere troppo le scapole o piegare i gomiti.']}};

const drawMove=(id,k,a=0,b=1)=>{const m=MOVES[id];return m?`<g fill="none" stroke-linecap="round" stroke-linejoin="round">${m.v===top_?'':'<path d="M14 203H306" stroke="#3a3a42" stroke-width="3"/>'}<g${m.v===top_?' transform="translate(0 30)"':''}>${m.v(m,mixP(m.poses[a],m.poses[b],k)).replace(/<circle/g,'<circle stroke="none"')}</g></g>`:''},
thumb=(id,k=1)=>MOVES[id]?`<svg class="th" viewBox="40 0 220 212" aria-hidden="true">${drawMove(id,k)}</svg>`:`<svg class="th" viewBox="0 0 40 40" aria-hidden="true"><path d="M8 20h24M12 13v14M28 13v14" stroke="var(--c)" stroke-width="4" stroke-linecap="round"/></svg>`;
