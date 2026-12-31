const $=s=>document.querySelector(s),wait=ms=>new Promise(r=>setTimeout(r,ms)),IDS=Object.keys(K);
const COL={azul:'#1fb3cf',amarillo:'#e6c100',morado:'#5a2aa8',rojo:'#dc3340',naranja:'#f2661b',negro:'#1c1b1a',verde:'#3f9a1f'};
// posición de los números sobre cada foto (sistema 640x760): x, y de atq/def/vel
const POS={guti:[520,298,352,402],lucciano:[533,295,352,406],camela:[533,307,360,411],sebas:[528,298,357,410],tio:[536,305,357,407],claudio:[523,322,377,430],
 luis:[540,313,370,420],rodrigo:[522,300,358,407],josep:[526,304,358,412],marquina:[533,328,375,425],diego:[517,312,370,418],pato:[545,298,358,411],santiago:[546,297,352,404],palma:[540,295,350,406],
 jack:[531,310,391,455],montes:[495,306,385,443],franco:[522,301,365,415],jorge:[524,259,333,418],
 muni:[534,226,285,352],spc:[530,223,292,362],rib:[522,234,331,403],pol:[526,257,340,413]};
const sg=(id,p)=>p+K[id].ref.v;
const RP={guti:[48,302,sg('guti','+'),'azul'],camela:[24,298,sg('camela','+'),'naranja',['v',366]],sebas:[26,304,sg('sebas','+'),'amarillo',['v',372]],claudio:[28,314,sg('claudio','+'),'azul'],rodrigo:[38,315,sg('rodrigo','+'),'rojo',['v',374]],
 josep:[24,309,sg('josep','+'),'naranja'],pato:[26,311,sg('pato','+'),'azul',['v',372]],santiago:[60,288,sg('santiago','+'),'azul',['v',362]],palma:[22,311,sg('palma','+'),'morado',['l',366]],diego:[34,300,sg('diego','x'),'morado'],
 luis:[50,304,sg('luis',''),'negro'],marquina:[66,481,sg('marquina','x'),'negro'],tio:[28,310,sg('tio','+'),'morado',['t',362],['e',412]],
 jack:[44,308,sg('jack','+'),'morado'],montes:[56,320,sg('montes','+'),'morado'],franco:[42,321,sg('franco','+'),'morado'],jorge:[48,318,sg('jorge','+'),'morado']};
const TX={
 aire:['Segundo aire','rojo',`+${AB.aire.cura} vida. +${AB.aire.v} atq y vel por ${AB.aire.n} turnos.`],bombeo:['Bombeo brother','rojo',`+${AB.bombeo.cura} vida. +${AB.bombeo.atq} atq por ${AB.bombeo.n} turnos.`],
 triste:['Historia triste','amarillo','500 de daño emocional. Él también se va.'],fallo:['Al fallo','rojo',`El rival más sano pierde el ${AB.fallo.v}% de su vida.`],
 atrapa:['Atrapa la bola','naranja','Roba la habilidad de un rival.'],piscinazo:['Piscinazo','morado',`Los ${AB.piscinazo.n} primeros golpes no le hacen daño. Gana un turno por cada uno.`],
 borra:['¿?...','verde','Borra una carta rival. Luego se borra él.'],libro:['Librazo','naranja',`${AB.libro.v} de daño. Su def queda en 1.`],
 estornudo:['Estornudo explosivo','rojo',`−${AB.estornudo.v} def a todos. A los suyos también.`],inmune:['¡¿?!','negro',`+${AB.inmune.n} turnos inmune. +${AB.inmune.atq} atq. Luego se va.`],
 reels:['Reels infinitos','morado',`Un rival pierde ${AB.reels.n} turnos.`],grito:['Gemido atómico','morado',`${AB.grito.v} de daño.`],
 aguante:['Aguante','azul',`Al bajar de ${AB.aguante.min} de vida: +${AB.aguante.cura} vida y +${AB.aguante.atq} atq.`],iq:['Mi IQ es superior al promedio','rojo',`−${AB.iq.v} def a todos los rivales. El primer golpe de un fuerte no le hace nada.`],
 esquizo:['Ataque de esquizofrenia','morado',`+1 turno. +${AB.esquizo.atq} de daño en ese turno.`],feo:['Te miro feo','morado',`El rival más sano recibe ${AB.feo.v} de daño.`],
 mano:['MANO...','rojo',`Se molesta: +${AB.mano.x*100}% a todas sus stats por un turno.`],zzz:['Zzz... ∞','morado','Le da su turno al más sano, sea rival o compañero.'],
 serio:['Voy a jugar en serio','azul',`Cada ataque tiene ${AB.serio.p*100}% de probabilidad de hacer ${AB.serio.v} de daño.`],labia:['Labia','azul','Usa la habilidad de un rival contra quien elija.'],
 facundo:['Facundo fue añadido por Rodrigo Alarcón en el chat del grupo...','azul',`Aparece Facundo, se roba la flak de Rodrigo y ${AB.facundo.v} puntos de vida de los 3 rivales.`],
 iq2:['Mi IQ es superior al promedio','azul',`−${AB.iq2.v} def a todos los rivales.`],regalada:['Una victoria... ¿regalada?','azul',`Si no hay un Luis en la baraja rival, quita ${AB.regalada.v} de vida a sus 3 cartas.`]};
const GR={v:'vida',l:'vel',t:'turnos',e:'extra','-':'menos','−':'menos','+':'mas','x':'por'};
const num=(t,c)=>`<span class="n"${c?` style="color:${c}"`:''}>${[...String(t)].map(d=>`<i class="g g_${GR[d]||d}"></i>`).join('')}</span>`;
const tier=(k,v)=>COL[k==='vel'?(v<=55?'azul':v<=65?'amarillo':v<=80?'morado':v<100?'rojo':'naranja'):(v<=15?'azul':v<=20?'amarillo':v<=30?'morado':v<=40?'rojo':'naranja')];

document.documentElement.style.setProperty('--low',100*R.low/R.hp+'%'); // la raya de la barra de vida: donde salta el refuerzo
let phase,turn,S,C={},order,mine,theirs,lines,busy=false,flipped=false,focus=null,run=0;
const desk=$('#desk'),fx=$('#fx');

/* ---------- cartas ---------- */
const pct=(v,t)=>(100*v/t).toFixed(2)+'%';
function front(id){
  const r=RP[id],f=META.figs[id];
  return `<div class="face front c_${id}"><div class="hole m_${id}" style="left:${pct(f[0],640)};top:${pct(f[1],760)};width:${pct(f[2],640)};height:${pct(f[3],760)}"></div>
  <div class="nums"></div><svg class="ring" viewBox="0 0 200 250" preserveAspectRatio="none"><path pathLength="100" d="M96 14C40 8 12 40 12 122c0 84 26 116 88 116 66 0 90-40 88-118C186 44 160 10 84 20"/></svg>${r?num(r[2],COL[r[3]]).replace('style="',`style="left:${pct(r[0],640)};top:${pct(r[1],760)};`):''}${r?r.slice(4).map(q=>num(q[0],COL[r[3]]).replace('style="',`style="left:${pct(r[0],640)};top:${pct(q[1],760)};`)).join(''):''}</div>`;
}
function nums(id,v){ // v = {atq,def,vel} o null: valores impresos
  const p=POS[id],k=K[id];
  return ['atq','def','vel'].map((s,i)=>{
    const at=`left:${pct(p[0],640)};top:${pct(p[i+1],760)};`;
    if(!v&&(id==='luis'||(id==='diego'&&s==='vel'))){const q='q_'+id,z=META.sizes[q];return `<div class="q ${q}" style="${at}width:${pct(z[0],640)};height:${pct(z[1],760)}"></div>`}
    const x=v?v[s]:k[s]-(s==='def'&&S?S.bd[S.h.findIndex(h=>h.includes(id))]||0:0);return num(x,tier(s,x)).replace('class="n"',`class="n" data-k="${s}"`).replace('style="','style="'+at);
  }).join('');
}
const sinDos=c=>c.dosu||(c.dos==='regalada'&&S.luis[1-c.side]); // ya usada, o hay un Luis enfrente
const mia=c=>c.side===0&&(!S.own||(S.own[c.id]===M.d.seat&&!M.d.bot[M.d.seat])); // en 2v2 cada uno lleva solo las suyas
const back=(id,c)=>{const ab=c?c.ab:K[id].ab,used=c&&c.used,exu=c&&c.exu;const k=K[id],w=k.weak,h=(a,u,n='')=>{const t=TX[a];return`<div class="hab${u?' used':''}" data-h="${n}"><b style="color:${COL[t[1]]}">${t[0]}</b><span>${M&&M.d?t[2].replace(/3 (rivales|cartas)/,'4 $1'):t[2]}</span></div>`},L=[h(ab,used,'ab')];if(k.dos)L.push(h(k.dos,c&&sinDos(c),'dos'));if(k.ex)L[AB[k.ab].pas?'push':'unshift'](h(k.ex,exu)); // la habilidad nueva, abajo
  return`<div class="face back b_${id==='marquina'?'negro':rara(id)?'azul':'verde'}"><div class="txt">${L.join('')}${w.length?`<i>Débil: ${w.join(', ')}</i>`:''}</div></div>`};
const IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5"/></svg>';
const nom=id=>K[id].nom||(id==='tio'?'Tío':id==='camela'?'Canela':id[0].toUpperCase()+id.slice(1)),rara=id=>Object.values(RARAS).includes(id),tnom=id=>`<div class="nom${rara(id)?' rara':''}" style="--l:${Math.min(1,9.5/nom(id).length).toFixed(2)}">${nom(id)}</div>`;
function make(id){
  const e=document.createElement('div');e.className='card';e.tabIndex=0;e.setAttribute('role','button');e.setAttribute('aria-label',nom(id));
  e.innerHTML=`<div class="lift"><svg class="spot" viewBox="0 0 200 240" preserveAspectRatio="none"><path d="M3 5C60 1 140 3 197 2c2 70 0 160 2 235-60 3-140 0-197 2C0 160 3 80 3 5z"/></svg><div class="flip">${front(id)}${back(id)}</div></div><div class="under"><div class="hp"><div class="bar"><u></u></div><span class="hn"></span><span class="tk"></span></div><div class="st"></div></div><div class="pv"></div>${tnom(id)}<button class="fl" aria-label="Voltear">${IC}</button>`;
  e.querySelector('.nums').innerHTML=nums(id);desk.append(e);
  const c={id,e,rot:(Math.random()*5-2.5),hp:R.hp};let lp,long=false;
  e.addEventListener('pointerdown',()=>{long=false;clearTimeout(lp);lp=setTimeout(()=>{long=true;zoom(id)},480)});
  for(const n of['pointerup','pointerleave','pointercancel'])e.addEventListener(n,()=>clearTimeout(lp));
  e.addEventListener('contextmenu',v=>{v.preventDefault();clearTimeout(lp);long=true;zoom(id)});
  e.addEventListener('click',v=>{v.stopPropagation();if(long){long=false;return}tap(id,v.target)});
  e.addEventListener('keydown',v=>{if(v.target===e&&(v.key==='Enter'||v.key===' ')){v.preventDefault();tap(id)}});
  e.querySelector('.fl').addEventListener('click',v=>{v.stopPropagation();if(busy)return;flipped=!flipped;snd('voltea',en(id));draw()});
  return c;
}
const cls=(id,n,on)=>C[id].e.classList.toggle(n,!!on);
const fi=id=>S?S.f.findIndex(c=>c.id===id):-1;

/* ---------- banca ---------- */
const BACK='<svg viewBox="0 0 300 240"><path fill="#1fb3cf" fill-opacity=".2" d="M10 208V74C12 30 52 12 150 11s138 20 140 63v134z"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="#1fb3cf" stroke-width="8" d="M10 210C9 160 11 120 10 74 12 30 52 13 150 11c99 1 137 21 140 63 1 46-1 90 0 136"/><path stroke="#1fb3cf" stroke-opacity=".55" stroke-width="4" d="M24 62l30-34M58 48l24-28M222 20l26 28M250 27l28 34M103 17l-6 20M150 13v20M197 17l6 20"/><path stroke="#55504a" stroke-width="2.5" d="M3 214c60-3 200 2 294-1"/></g></svg>';
const SEAT='<svg viewBox="0 0 300 240"><g stroke="#3b3733" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path fill="#8d8780" d="M42 196l-3 34h11l2-34zM248 196l2 34h11l-3-34zM145 196v30h10v-30z"/><path fill="#c98a4b" d="M19 180c80-3 180 2 262-1l2 19c-90 3-180-2-265 1z"/><path fill="none" stroke-width="1.6" stroke-opacity=".6" d="M30 187c50-2 90 1 130-1M180 191c30 1 60-1 90 0"/></g></svg>';
const benches=[0,1].map(()=>[[BACK,3],[SEAT,16]].map(([h,z])=>{const e=document.createElement('div');e.className='bench';e.innerHTML=h;e.style.zIndex=z;desk.append(e);return e}));
const benchXY=sd=>{const{DW,DH,cw,land}=G;if(M&&M.d)return land?[DW/2+(sd?-2.64:2.64)*cw,DH*(sd?.235:.725),1]:[DW*(sd?.5:.215),DH*(sd?.062:.8),sd?.98:1.2];return land?[DW/2+(sd?-2.09:2.15)*cw,DH*(sd?.235:.725),1]:[DW*(sd?.5:.215),DH*(sd?.062:.8),sd?.78:.97]};

/* ---------- mesa ---------- */
let G={};
function size(){
  const W=innerWidth,H=innerHeight,land=W/H>1.02,tilt=land?17:10,DW=Math.min(W*(land?.89:.95),H*1.75),mini=land&&H<500,DH=H*(mini?.885:land?.8:.905);
  let cw=land?Math.min(DH*(mini?.35:.38)/1.1875,DW*.97/(M&&M.d?7:5.65)):DW/(M&&M.d?4.75:3.75);
  const F=land?1.5:2;G={W,H,land,tilt,lejos:land&&!mini?.72:1,DW,DH,cw,ch:cw*1.1875,F};
  desk.style.cssText=`width:${DW}px;height:${DH}px;margin:${-DH/2-(mini?3:land?14:9)}px 0 0 ${-DW/2}px;transform:rotateX(${tilt}deg)`;
  document.documentElement.style.setProperty('--cw',cw*F+'px');document.documentElement.style.setProperty('--ch',cw*1.1875*F+'px');desk.style.setProperty('--w',cw*F+'px');desk.style.setProperty('--u',F+'px');desk.style.setProperty('--sw',cw+'px');
  document.body.classList.toggle('small',cw<165);document.body.classList.toggle('port',!land);
  desk.parentNode.style.setProperty('--lejos',G.lejos);const pint=[W,H].join();if(size.p===pint)return;size.p=pint;clearTimeout(size.t);if(size.k){size.t=setTimeout(fondo,150)}else fondo();size.k=1;
}
// Fondo: el pupitre blanco junto a la ventana, sobre las losetas del salón. Se pinta una vez por tamaño.
function lienzo(cv,w,h,k){cv.width=w*k;cv.height=h*k;const x=cv.getContext('2d');x.scale(k,k);x.lineCap='round';let r=7;x.R=()=>(r=(r*16807)%2147483647)/2147483647;
  x.suave=(c,b,f)=>{x.save();x.fillStyle='#000';x.shadowColor=c;x.shadowBlur=b*k;x.shadowOffsetX=9e3;x.translate(-9e3/k,0);x.beginPath();f();x.fill();x.restore()}; // solo la sombra: bordes difusos en cualquier navegador
  // sol por una ventana de 3x2 vidrios: esquina arriba a la derecha, ancho y alto de cada vidrio
  x.sol=(c,b,X,Y,w,h)=>{for(let i=0;i<3;i++)for(let j=0;j<2;j++){const px=X-i*w*1.12-j*h*.62,py=Y+j*h*1.07+i*w*.1;x.suave(c,b,()=>{x.moveTo(px,py);x.lineTo(px-w,py+w*.09);x.lineTo(px-w-h*.58,py+h+w*.09);x.lineTo(px-h*.58,py+h)})}};
  return x}
// Sillas con medidas reales (cm), vistas con la misma cámara que el pupitre. o: +1 la propia (abajo), -1 la del rival
const SOL=[.42,.2];
function silla(cv,o,cm,ALTO,dpr){
  const{W,H,land,tilt,DH,lejos}=G,mx=W*(1/lejos-1)/2,my=H*(1/lejos-1)/2,ch=Math.ceil(my+H*.3),y0=o>0?H+my-ch:-my,an=o<0?Math.min(W+2*mx,84*cm):W+2*mx,x=lienzo(cv,an,ch,dpr),t=tilt*Math.PI/180,C=Math.cos(t),Z=Math.sin(t),cy=parseFloat(desk.style.marginTop)+DH/2+H/2;
  cv.style.cssText=`left:${(W-an)/2}px;top:${y0}px;width:${an}px;height:${ch}px`;
  const P=(a,b,h)=>{b=DH/2+b;const X=a*cm,Y=o*b,k=1500/(1500-(Y*Z+h*cm*C));return[an/2+X*k,H*.4+(cy+Y*C-h*cm*Z-H*.4)*k-y0,k*cm]}; // a: ancho, b: hacia fuera de la mesa (px), h: alto sobre el tablero (cm)
  let giro=0;const p=(a,b,h)=>{const v=b+10,c=Math.cos(giro),n=Math.sin(giro);return P(a*c-v*n,(a*n+v*c-10)*cm,h)},ruta=(L,c)=>{x.beginPath();L.forEach((q,i)=>x[i?'lineTo':'moveTo'](q[0],q[1]));if(c)x.closePath()};
  const curva=L=>{const R=[];for(let i=0;i<L.length;i++){const q=L[i],r=q[3]||0;if(!r){R.push(q);continue}const a=L[i-1],b=L[(i+1)%L.length],al=v=>{const d=Math.hypot(v[0]-q[0],v[1]-q[1],v[2]-q[2]);return[0,1,2].map(j=>q[j]+(v[j]-q[j])*r/d)},s=al(a||L[L.length-1]),f=al(b);for(let k=0;k<=8;k++){const m=k/8;R.push([0,1,2].map(j=>(1-m)**2*s[j]+2*m*(1-m)*q[j]+m*m*f[j]))}}return R};
  const tubo=(L,d=2.6)=>{const Q=curva(L).map(v=>p(...v)),k=Q[0][2];x.lineJoin='round';for(const[c,g,e]of[['#171615',1,0],['#4b4844',.5,.12],['#a19b93',.16,.2]]){x.strokeStyle=c;x.lineWidth=d*g*k;x.save();x.translate(e*d*k,-e*d*k);ruta(Q);x.stroke();x.restore()}};
  const DWcm=G.DW/cm,suelo=-ALTO,as=-27,S=(a,b,h)=>p(a-SOL[0]*(h+ALTO),b+o*SOL[1]*(h+ALTO),suelo),sombra=(L,g,c)=>{const Q=curva(L).map(v=>S(...v));x.suave('rgba(34,28,38,.5)',cm*1.6,()=>{if(c)Q.forEach((q,i)=>x[i?'lineTo':'moveTo'](q[0],q[1]));else{const N=Q.map((q,i)=>{const a=Q[Math.max(0,i-1)],b=Q[Math.min(Q.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(a[1]-b[1])/l*g*cm/2,(b[0]-a[0])/l*g*cm/2]});Q.forEach((q,i)=>x[i?'lineTo':'moveTo'](q[0]+N[i][0],q[1]+N[i][1]));for(let i=Q.length-1;i>=0;i--)x.lineTo(Q[i][0]-N[i][0],Q[i][1]-N[i][1])}})};
  const f=o<0?4:land?9:15,A=20,d=f-37,asiento=h=>[[-A,d,h,5],[A,d,h,5],[A,f,h,6],[-A,f,h,6]],U=[[-A+1,f+1,as],[-A+1,f+6,9,9],[A-1,f+6,9,9],[A-1,f+1,as]],patas=[[-A+1,f+1],[A-1,f+1],[-A+2,d+2],[A-2,d+2]];
  if(o>0)for(const q of[-1,1]){const a=q*(DWcm/2-5),L=[[a,-4,-1],[a+q,9,suelo]];sombra(L,5);tubo(L,4.2);tubo([[a+q*.98,8,suelo+4],[a+q,9,suelo]],5.4)} // patas del pupitre
  giro=o>0?.07:-.05;
  sombra(asiento(as),0,1);sombra(U,3);patas.forEach(([a,b])=>sombra([[a,b,as],[a*1.1,b+(b>d+9?4:-2),suelo]],3));
  patas.forEach(([a,b])=>tubo([[a,b,as],[a*1.1,b+(b>d+9?4:-2),suelo]]));for(let i=-2;i<3;i++)tubo([[i*7,f+2,-50],[i*7,d,-50]],1.2);tubo([[-A,f+2.6,-50],[A,f+2.6,-50]],1.8);
  let Q=curva(asiento(as-2)).map(v=>p(...v));ruta(Q,1);x.fillStyle='#171615';x.fill();x.strokeStyle='#171615';x.lineWidth=2*cm;x.stroke();
  Q=curva(asiento(as)).map(v=>p(...v));const g=x.createLinearGradient(0,p(0,f,as)[1],0,p(0,0,as)[1]);g.addColorStop(0,'#efe8d9');g.addColorStop(1,'#a99f8f');ruta(Q,1);x.fillStyle=g;x.fill();
  const pan=[];for(let i=0;i<=12;i++)pan.push([-A+2+i*(2*A-4)/12,f+5+Math.sin(i/12*Math.PI)*.8,7]);const baj=pan.map(v=>[v[0],v[1]-2.2,-9]).reverse(),lado=[...pan,...baj].map(v=>p(...v)),q0=p(0,f+8,7.5)[1],q1=p(0,f+5.4,-10)[1],G2=x.createLinearGradient(0,q0,0,q1);G2.addColorStop(0,'#fbf5e7');G2.addColorStop(1,'#cfc5b3');ruta(lado,1);x.fillStyle=G2;x.fill();x.strokeStyle='#8f8677';x.lineWidth=1;x.stroke();
  tubo(U,2.5);
}
function fondo(){
  const{W,H,land,DW,DH}=G,dpr=Math.min(devicePixelRatio||1,2),cm=DW/(land?122:88),ALTO=64,D=ALTO*cm,e=1500/(1500+D);
  { // piso
    const w=W/e/G.lejos*(land?1.35:1.2),h=H/e/G.lejos*(land?1.45:1.25)+D*.5,cv=$('#piso'),x=lienzo(cv,w,h,Math.min(dpr*e,Math.sqrt(3e6/(w*h)))),T=DW*.25,R=x.R;
    cv.style.cssText=`width:${w}px;height:${h}px;margin:${-h/2}px 0 0 ${-w/2}px;transform:rotateX(${land?17:10}deg) translateZ(${-D}px)`;
    x.fillStyle='#cfc8bc';x.fillRect(0,0,w,h);const ox=w/2%T-T/2,oy=h/2%T-T/2;
    // las motas se pintan una vez en un trozo de 4x3 losetas y se repite: una a una, un móvil lento se congelaba al abrir
    const k=cv.width/w,mt=document.createElement('canvas'),y=lienzo(mt,4*T,3*T,k),Y0=y.R;
    for(let i=0;i<1080;i++){const q=Y0();y.fillStyle=q<.45?`rgba(98,86,72,${.12+Y0()*.3})`:q<.85?`rgba(246,238,222,${.15+Y0()*.35})`:`rgba(158,112,78,${.15+Y0()*.25})`;y.beginPath();y.ellipse(Y0()*4*T,Y0()*3*T,T*(.004+Y0()*.011),T*(.003+Y0()*.007),Y0()*3,0,7);y.fill()}
    for(let a=ox-T;a<w;a+=T)for(let b=oy-T;b<h;b+=T){x.fillStyle=R()<.5?`rgba(255,246,228,${R()*.16})`:`rgba(92,78,60,${R()*.13})`;x.fillRect(a,b,T,T)}
    for(let a=ox-T;a<w;a+=4*T)for(let b=oy-T;b<h;b+=3*T)x.drawImage(mt,a,b,4*T,3*T);
    x.lineWidth=T*.012;for(const[c,o]of[['rgba(255,248,232,.35)',T*.01],['rgba(84,72,58,.55)',0]]){x.strokeStyle=c;x.beginPath();for(let a=ox;a<w;a+=T){x.moveTo(a+o,0);x.lineTo(a+o,h)}for(let b=oy;b<h;b+=T){x.moveTo(0,b+o);x.lineTo(w,b+o)}x.stroke()}
    x.fillStyle='rgba(58,60,82,.3)';x.fillRect(0,0,w,h);
    const V=[w*.9,h*.12,w*.2,h*.34];x.globalCompositeOperation='soft-light';x.sol('rgba(255,222,150,1)',T*.1,...V);x.globalCompositeOperation='source-over';x.sol('rgba(255,230,182,.42)',T*.1,...V);
const X=w/2-DW/2,Y=h/2-DH/2,mesa=(dx,dy)=>()=>x.roundRect?x.roundRect(X+dx,Y+dy,DW,DH,30):x.rect(X+dx,Y+dy,DW,DH);
    x.suave('rgba(30,24,30,.5)',cm*16,mesa(-cm*6,cm*4));x.suave('rgba(34,28,38,.6)',cm*3,mesa(-SOL[0]*D,SOL[1]*D)); // sombra del pupitre: difusa debajo y recortada por el sol
  }
  silla($('#rival'),-1,cm,ALTO,dpr);silla($('#mia'),1,cm,ALTO,dpr);
  { // tablero
    const x=lienzo(desk.querySelector('canvas'),DW,DH,dpr),R=x.R,u=Math.min(DW,DH);
    let g=x.createLinearGradient(DW,0,0,DH);g.addColorStop(0,'#e6e1d9');g.addColorStop(.5,'#dfd9d0');g.addColorStop(1,'#d2cbc1');x.fillStyle=g;x.fillRect(0,0,DW,DH);
    for(let i=0;i<DW*DH/160;i++){x.fillStyle=`rgba(${R()<.5?'110,98,80':'255,255,255'},${R()*.1})`;x.fillRect(R()*DW,R()*DH,1+R()*1.4,1+R())}
    if(land)x.sol('rgba(255,249,231,.68)',u*.035,DW*.97,-DH*.12,DW*.23,DH*.52);else x.sol('rgba(255,249,231,.68)',u*.05,DW*1.18,DH*.02,DW*.36,DH*.4);
    for(let i=0;i<26;i++){const a=R()*DW,b=R()*DH,l=14+R()*70,t=R()*6;x.strokeStyle=`rgba(120,108,92,${.05+R()*.12})`;x.lineWidth=.6+R()*.8;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+l*.5*Math.cos(t)+4,b+l*.5*Math.sin(t)-3,a+l*Math.cos(t),b+l*Math.sin(t));x.stroke()}
  }
}
function put(id,x,y,s=1,r=0,z=1,o=1){const e=C[id].e;e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${(s/G.F).toFixed(4)})`;e.style.setProperty('--k',Math.min(1.6,1/s).toFixed(3));e.style.zIndex=z;e.style.opacity=o;e.style.pointerEvents=o?'auto':'none'}
const slotXY=(side,i)=>{const{DW,DH,cw,land}=G;if(M&&M.d)return[DW/2+(land?(side?.72:-.72)*cw:0)+((i-1.5)*(land?1.3:1.1)+(i<2?-1:1)*(land?.09:.1))*cw,DH*(land?side?.235:.725:side?.21:.465)];const sh=land?(side?.62:-.5)*cw:0;return[DW/2+sh+(i-1)*cw*(land?1.36:1.2)+(land?0:cw*.04),land?DH*(side?.235:.725):DH*(side?.2:.465)]};
function draw(){
  if(!order||!C[order[0]])return;
  const{DW,DH,cw,ch,land}=G,slots=[...document.querySelectorAll('.slot')];
  for(const id of order){for(const n of['par','pool','hand','fight','act','tg','can','me','back1','side','inm','down','low'])cls(id,n,false);C[id].e.style.removeProperty('--g')}
  $('#go').classList.toggle('on',phase==='line'&&!lines.includes(null));
  if(phase==='draft'){
    const N=order.length,cabe=n=>land?Math.min(DW*.95/n/1.07/cw,DH*.285/ch):Math.min(DW*.95/n/1.05/cw,DH*.69/Math.ceil(N/n)/1.18/ch),n=land?Math.ceil(N/2):cabe(4)>cabe(5)?4:5,s=cabe(n),F=Math.ceil(N/n),ps=land?Math.min(.62,DH*.2/ch):.62;
    const fila=(id,L)=>{const D=M.d;if(!D)return L.indexOf(id)-2;const s=D.own[id],k=(s>>1)*3+L.filter(i=>D.own[i]===s).indexOf(id);return k-2.5+(k<3?-.2:.2)}; // 2v2: a cada lado, las de cada uno
    order.forEach((id,i)=>{
      const a=mine.indexOf(id),b=theirs.indexOf(id);
      if(a>=0){put(id,DW/2+fila(id,mine)*cw*ps*1.08,DH*(land?.915:M.d?.9:.925),ps,C[id].rot*.6,20);return}
      if(b>=0){put(id,DW/2+fila(id,theirs)*cw*ps*1.08,DH*(land?.085:M.d?.108:.075),ps,C[id].rot*.6,20);return}
      const row=Math.floor(i/n),col=i%n,cnt=Math.min(n,N-row*n);
      cls(id,'pool',turn===0&&!busy);put(id,DW/2+(col-(cnt-1)/2)*cw*s*1.07,DH*(land?.345+row*.31:.5)+(land?0:(row-(F-1)/2)*ch*s*1.18),s,C[id].rot,5);
    });
  }
  if(phase==='line'){const nt=lines.length,yo=mias(),z=M.d?land?1.12:1.25:1,W=cw*z;$('#go').classList.toggle('ok',busy);
    slots.forEach((e,i)=>{e.classList.toggle('on',i<nt);e.style.transform=`translate(${DW/2+(i-(nt-1)/2)*W*1.2}px,${DH*(land?.3:.24)}px) scale(${z})`});
    $('#go').style.left=DW/2+(land?W*2.35:0)+'px';$('#go').style.top=DH*(land?.3:.44)+'px';
    for(const id of order){
      const a=yo.indexOf(id),b=theirs.indexOf(id),l=lines.indexOf(id),ny=yo.length;
      if(b>=0){put(id,DW/2+(b-(theirs.length-1)/2)*cw*.7,-ch*.28,.62,0,2);cls(id,'down',true)}
      else if(l>=0)put(id,DW/2+(l-(nt-1)/2)*W*1.2,DH*(land?.3:.24),z,C[id].rot*.4,6);
      else if(a>=0){cls(id,'hand',!busy);if(land)put(id,DW/2+(a-(ny-1)/2)*W*1.1,DH*.74,z,C[id].rot,5);else put(id,DW/2+((a<3?a:a-3)-(a<3?1:.5))*W*1.13,DH*(a<3?.61:.83),z,C[id].rot,5)}
      else put(id,DW*1.4,DH*.5,.8,30,1,0);
    }
  }else slots.forEach((e,i)=>{const p=slotXY(0,i);e.classList.toggle('on',phase==='play'&&!land&&i<S.f.length/2&&S.cur===i&&mia(S.f[i])&&!S.pend.length||phase==='play'&&S.pend.some(p=>p.i===i));if(phase==='play')e.style.transform=`translate(${p[0]}px,${p[1]}px)`});
  benches.forEach((b,sd)=>b.forEach(e=>{const[x,y,k]=benchXY(sd);e.classList.toggle('on',phase==='play'||phase==='end');e.style.transform=`translate(${x}px,${y}px) scale(${k})`}));
  if(phase==='play'||phase==='end'){
    const cur=S.f[S.cur],pe=S.pend.length>0,my=phase==='play'&&!busy&&!pe&&cur&&mia(cur),elige=phase==='play'&&!busy&&pe&&turno(S)===0,nf=S.f.length/2;
    const seen=new Set();
    S.f.forEach((c,i)=>{
      const id=c.id;seen.add(id);let[x,y]=slotXY(c.side,i%nf),s=1,z=10,r=C[id].rot*.35;
      if(!c.alive){if(!C[id].dead){C[id].dead=true}C[id].e.style.opacity=0;C[id].e.style.pointerEvents='none';return}
      const isA=phase==='play'&&S.cur===i&&!pe;
      if(isA&&mia(c)&&!land){x=DW*.695;y=DH*.775;s=Math.min(M.d?2.1:1.68,DH*.27/ch);z=30}
      if(focus===id){x=DW/2;y=DH*(land?.5:.42);s=land?Math.min(M.d?1.75:1.5,DH*.62/ch):M.d?2.6:2.1;z=70;r=0}
      put(id,x,y,s,r,isA?Math.max(z,25):z);
      cls(id,'fight',phase==='play'&&focus!==id);cls(id,'act',isA&&focus!==id);cls(id,'side',c.freeze>0&&!isA);cls(id,'inm',c.imm>0);cls(id,'low',c.low);
      cls(id,'back1',C[id].show||(my&&isA&&flipped));
      paint(c);
    });
    [0,1].forEach(sd=>S.h[sd].forEach((id,j)=>{
      seen.add(id);const n=S.h[sd].length;
      const[bx,by,k]=benchXY(sd);
      if(elige&&sd===0){ // toca elegir suplente: la banca se acerca
        const z=land?.74:1.35,x=land?bx:DW/2;put(id,x+(j-(n-1)/2)*cw*z*1.08,land?by:DH*.8,z,C[id].rot*.35,40+j);cls(id,'tg',true);cls(id,'me',true);C[id].e.style.setProperty('--g','#1f9fbd');C[id].e.querySelector('.pv').innerHTML='';return}
      put(id,bx+(S.own?(S.own[id]>>1?1:-1)*.325*cw*k:n===1?0:(j?1:-1)*(sd?-1:1)*.325*cw*k),by+.02*cw*k,.6*k,C[id].rot*.5,8+j);
    }));
    for(const id of order)if(!seen.has(id)){const m=/translate\(([-\d.]+)px,([-\d.]+)px/.exec(C[id].e.style.transform);if(+C[id].e.style.opacity!==0&&m)put(id,+m[1],+m[2]+30,.8,C[id].rot*6,1,0);else put(id,DW*1.4,DH*.5,.8,30,1,0)}
    if(my)marks(cur);
  }
}
const target=(id,g,pv)=>{cls(id,'tg',true);cls(id,'me',S.f[S.cur].id===id);C[id].e.style.setProperty('--g',g);C[id].e.querySelector('.pv').innerHTML=pv==null?'':num(pv)};
function marks(cur){
  const T=abTargets(S,cur),D=dosTargets(S,cur);cls(cur.id,'can',T.length||D.length||flipped);
  if(flipped&&D.length){target(cur.id,'#1f9fbd');cls(cur.id,'par',T.length)} // dos habilidades: se toca la que se quiera
  else if(flipped&&AB[cur.ab].tgt==='foes'&&T.length)target(cur.id,'#1f9fbd'); // a todos: no se elige, se toca la propia carta
  else if(flipped)T.forEach(t=>{const d=abDmg(S,cur,t);target(t.id,t===cur?'#1f9fbd':'#6d35c4',d?-d:null)});
  else foes(S,cur).forEach(t=>{const d=dmg(cur,t);target(t.id,'#e0352a',d?-d:0)});
}
function paint(c){
  const o=C[c.id],e=o.e,v={atq:st(c,'atq'),def:st(c,'def'),vel:st(c,'vel')},key=[v.atq,v.def,v.vel].join();
  if(o.key!==key){const p=o.v;e.querySelector('.nums').innerHTML=nums(c.id,v);if(p)for(const k in v)if(p[k]!==v[k])e.querySelector(`[data-k=${k}]`).classList.add('pop');
    e.querySelector('.st').innerHTML=['atq','def','vel'].map(k=>num(v[k],tier(k,v[k]))).join('');o.key=key;o.v=v}
  const h=o.hp;e.querySelector('.bar u').style.width=Math.min(100,100*h/R.hp)+'%';e.querySelector('.hn').innerHTML=num(h);
  const n=c.freeze||c.imm;e.querySelector('.tk').innerHTML='<s></s>'.repeat(n);
  const ab=c.ab+c.used+c.exu+c.dosu;if(o.ab!==ab){o.ab=ab;e.querySelector('.back').outerHTML=back(c.id,c)}
}

/* ---------- efectos ---------- */
/*SONIDOS*/
const box=e=>e.getBoundingClientRect(),mid=r=>[r.left+r.width/2,r.top+r.height/2];
const shake=(e,p=7)=>e.animate([0,1,-1,.7,-.5,0].map(k=>({transform:`translateX(${k*p}px) rotate(${k*1.6}deg)`})),{duration:340});
const lift=id=>C[id].e.querySelector('.lift'),en=id=>mid(box(lift(id)))[0]; // en: dónde está, para el sonido
async function leap(a,t,hit){ // la figura recortada salta de su carta, golpea y vuelve
  const h=C[a].e.querySelector('.hole'),r=box(h),[tx,ty]=mid(box(lift(t))),[ax,ay]=mid(r),p=document.createElement('div');
  p.className='pup f_'+a;p.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;fx.append(p);cls(a,'out',true);snd('salto',ax);
  const dx=tx-ax,dy=ty-ay,F=(k,u,s,w)=>({transform:`translate(${dx*k}px,${dy*k-u}px) scale(${s}) rotate(${w}deg)`});
  await p.animate([F(0,0,1,0),F(.1,26,1.15,-9),F(.35,46,1.25,9),F(.65,50,1.28,-9),F(.92,20,1.3,14)],{duration:430,easing:'ease-in',fill:'forwards'}).finished;
  hit&&hit();
  await p.animate([F(.92,20,1.3,14),F(.5,60,1.2,-12),F(0,0,1,0)],{duration:330,easing:'ease-out',fill:'forwards'}).finished;
  p.remove();cls(a,'out',false);
}
// Una rara llega como su versión normal y una raya azul la redibuja de abajo arriba
function antes(id){const n=Object.keys(RARAS).find(k=>RARAS[k]===id),l=lift(id),d=document.createElement('div');d.className='antes';d.innerHTML=front(n)+tnom(n)+'<s></s>';d.querySelector('.nums').innerHTML=nums(n);l.append(d);C[id].e.classList.add('normal')}
function mejora(id){
  const e=C[id].e,l=lift(id),d=l.querySelector('.antes'),o={duration:560,delay:140,easing:'cubic-bezier(.45,.1,.5,1)',fill:'both'},me=run;e.classList.add('sube');snd('raya',en(id));
  l.animate([{transform:'none'},{transform:'scale(1.12)',offset:.18},{transform:'scale(1.12)',offset:.72},{transform:'none'}],{duration:950,easing:'ease-in-out'});
  d.querySelector('.face').animate([{clipPath:'polygon(0 0,100% 0,100% 100%,0 106%)'},{clipPath:'polygon(0 0,100% 0,100% -6%,0 0)'}],o);
  l.querySelector('.flip .face').animate([{clipPath:'polygon(0 106%,100% 100%,100% 106%,0 106%)'},{clipPath:'polygon(0 0,100% -6%,100% 106%,0 106%)'}],{...o,fill:'backwards'});
  d.querySelector('s').animate([{top:'103%',opacity:0},{top:'94%',opacity:1,offset:.08},{top:'6%',opacity:1,offset:.92},{top:'-3%',opacity:0}],o);
  setTimeout(()=>{if(me!==run)return;d.remove();e.classList.remove('normal');snd('rara',en(id));e.querySelector(':scope>.nom').animate([{transform:'scale(.7)',opacity:0},{transform:'scale(1.25)',opacity:1,offset:.5},{transform:'none'}],{duration:260})},700);
  setTimeout(()=>e.classList.remove('sube'),950);
}
function wave(id){const[x,y]=mid(box(lift(id))),R=Math.hypot(innerWidth,innerHeight);for(const d of[0,130]){const e=document.createElement('div');e.className='wave';e.style.left=x-50+'px';e.style.top=y-50+'px';fx.append(e);e.animate([{transform:'scale(.6)',opacity:.9},{transform:`scale(${R/55})`,opacity:0}],{duration:850,delay:d,easing:'ease-out',fill:'both'}).finished.then(()=>e.remove())}}
async function throwBook(a,t){const[ax,ay]=mid(box(C[a].e.querySelector('.hole'))),[tx,ty]=mid(box(lift(t))),b=document.createElement('div');b.className='book';b.style.cssText=`left:${ax-17}px;top:${ay-13}px`;fx.append(b);snd('voltea',ax);
  await b.animate([{transform:'none'},{transform:`translate(${(tx-ax)*.5}px,${(ty-ay)*.5-90}px) rotate(400deg) scale(1.9)`},{transform:`translate(${tx-ax}px,${ty-ay}px) rotate(760deg) scale(1.5)`}],{duration:560,easing:'ease-in'}).finished;b.remove()}
function floatN(id,n,c){const[x,y]=mid(box(lift(id))),e=document.createElement('div');e.className='fn';e.innerHTML=num(n,c);fx.append(e);e.style.left=x-e.offsetWidth/2+'px';e.style.top=y-40+'px';
  e.animate([{transform:'scale(.4)',opacity:0},{transform:'scale(1.25)',opacity:1,offset:.2},{transform:'translateY(-14px)',opacity:1,offset:.7},{transform:'translateY(-54px)',opacity:0}],{duration:1050,fill:'forwards'}).finished.then(()=>e.remove())}
function tear(id){
  const r=box(lift(id)),z='50% 0,44% 12%,54% 25%,46% 38%,55% 51%,45% 64%,54% 78%,47% 90%,52% 100%';snd('rompe',mid(r)[0]);
  const src=C[id].e.querySelector('.front');
  for(const s of[-1,1]){const h=src.cloneNode(true);h.className='half c_'+id;h.style.cssText=`--w:${r.width}px;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;clip-path:polygon(${s<0?'0 0,'+z+',0 100%':z+',100% 100%,100% 0'})`;h.querySelectorAll('.n').forEach(n=>{n.style.position='absolute';n.style.fontSize=r.width*.062+'px';n.style.transform='translateY(-50%)'});fx.append(h);
    h.animate([{transform:'none',opacity:1},{transform:`translate(${s*r.width*.16}px,-6px) rotate(${s*7}deg)`,opacity:1,offset:.45},{transform:`translate(${s*r.width*.42}px,${r.height*.5}px) rotate(${s*26}deg)`,opacity:0}],{duration:900,easing:'ease-in',fill:'forwards'}).finished.then(()=>h.remove())}
  C[id].e.style.transition='none';C[id].e.style.opacity=0;C[id].e.offsetWidth;C[id].e.style.transition='';
}
// copia suelta de la carta, en su sitio; la de la mesa se esconde
function suelta(id){
  const e=C[id].e,r=box(lift(id)),[x,y]=mid(r),gi=e.classList.contains('side'),w=gi?r.height:r.width,h=gi?r.width:r.height,p=document.createElement('div'),f=e.querySelector('.front').cloneNode(true);
  p.className='sola'+(e.classList.contains('low')?' low':'');p.style.cssText=`--w:${w}px;left:${x-w/2}px;top:${y-h/2}px;width:${w}px;height:${h}px;transform:rotate(${gi?90:0}deg)`;
  f.querySelectorAll('.pop').forEach(n=>n.classList.remove('pop'));p.append(f);fx.append(p);e.style.transition='none';e.style.opacity=0;e.offsetWidth;e.style.transition='';return{p,f,w,h,x,y};
}
async function borra(id){ // una goma la borra en zigzag, de arriba abajo; queda un rastro que se va
  const me=run,{p,f,w,h,x}=suelta(id),N=5,T=190,o={duration:N*T,fill:'forwards'},g=document.createElement('div'),ras=f.cloneNode(true),cl=[],mv=[];
  ras.classList.add('rastro');p.prepend(ras);g.className='goma';p.append(g);
  for(let k=0;k<N;k++){
    const a=100*k/N,b=100*(k+1)/N,der=k%2===0,P=q=>`polygon(${der?`0 ${b}%,${q}% ${b}%,${q+8}% ${a}%,100% ${a}%`:`0 ${a}%,${q-8}% ${a}%,${q}% ${b}%,100% ${b}%`},100% 100%,0 100%)`,M=q=>`translate(${w*q}px,${h*(k+(q===(der?0:1)?.2:.8))/N}px) translate(-50%,-50%) rotate(${der?-24:-14}deg)`;
    cl.push({offset:k/N,clipPath:P(der?-8:108),easing:'ease-in-out'},{offset:(k+1)/N,clipPath:P(der?100:0)});
    mv.push({offset:k/N,transform:M(der?0:1),easing:'ease-in-out'},{offset:(k+.96)/N,transform:M(der?1:0)});
    setTimeout(()=>{if(me===run)snd('goma',x)},k*T);
    for(let j=0;j<3;j++){const m=document.createElement('i');m.style.cssText=`left:${w*(.1+Math.random()*.8)}px;top:${h*(k+.7)/N}px`;p.append(m);m.animate([{opacity:1,transform:'none'},{opacity:1,offset:.6},{opacity:0,transform:`translate(${(Math.random()-.5)*w*.3}px,${h*.3}px) rotate(200deg)`}],{duration:480,delay:(k+.3+j*.2)*T,easing:'ease-in',fill:'forwards'})}
  }
  g.animate(mv,o);await f.animate(cl,o).finished;f.remove();
  g.animate({opacity:0},{duration:160,fill:'forwards'});await ras.animate({opacity:0},{duration:300,fill:'forwards'}).finished;p.remove();
}
async function vase(id){ // se va andando, balanceándose, por el lado de la pantalla que tenga más cerca
  const me=run,{p,w,h,x}=suelta(id),der=x>=innerWidth/2-9,d=der?innerWidth-x+w*.7:-(x+w*.7),N=Math.max(5,Math.min(10,Math.round(Math.abs(d)/w/.4))),T=175,q=[{transform:'none',easing:'ease-out'}];
  for(let k=0;k<N;k++){const g=(k%2?-1:1)*7,X=v=>d*v/N;
    q.push({offset:(k+.5)/N,transform:`translate(${X(k+.5)}px,${-h*.06}px) rotate(${g*.6}deg)`,easing:'ease-in'},{offset:(k+1)/N,transform:`translate(${X(k+1)}px,0) rotate(${g}deg)`,easing:'ease-out'});
    setTimeout(()=>{if(me===run)snd('paso',x+d*k/N)},(k+1)*T-20)}
  p.style.transformOrigin='50% 100%';await p.animate(q,{duration:N*T,fill:'forwards'}).finished;p.remove();
}
async function show(id,ms){const me=run;focus=id;C[id].show=true;draw();snd('voltea',en(id));await wait(ms);if(me!==run)return;focus=null;C[id].show=false;draw();await wait(380)}

/* ---------- eventos del motor ---------- */
async function play(x){
  if(M.net)M.log+=({ab:'b',dos:'c',in:'d'}[x.k]||'a')+(M.net.host||x.k==='in'?x.t:(x.t+3)%6);
  const me=run,side=S.f[S.cur].side,aj=!mia(S.f[S.cur]),A=S.f[S.cur].id,kept=clone(S),n=clone(S),ev=act(n,x);busy=true;
  const id=i=>S.f[i].id;let turnEv=null;
  // S sigue siendo lo que se ve; n es el resultado
  const peek=async i=>{S.f[i].ab=kept.f[i].ab;await show(id(i),1300)};
  flipped=false;draw();
  for(let i=0;i<ev.length;i++){
    if(me!==run)return;const e=ev[i],nx=ev[i+1];
    if(e.e==='hit'){await leap(id(e.a),id(e.t),()=>{const n=nx&&nx.e==='hurt'?nx.n:0;snd(n?'golpe':'nada',en(id(e.t)),n?Math.min(1.35,.6+n/60):1);shake(lift(id(e.t)));if(nx&&nx.e==='block')floatN(id(e.t),0);else if(nx){floatN(id(e.t),-nx.n);C[id(e.t)].hp=nx.hp;paint(S.f[e.t])}});if(nx&&nx.e==='hurt')i++}
    else if(e.e==='block'){if(kept.f[e.t].imm<=0&&kept.f[e.t].esq<=0||e.ab)await peek(e.t)}
    else if(e.e==='cast'){
      const c=id(e.a),t=id(e.t);if(aj){if(S.f[e.a].dos)C[c].e.querySelectorAll('.hab').forEach(h=>h.classList.toggle('no',(h.dataset.h==='dos')!==(x.k==='dos')));if(e.ab!=='zzz'||!C[c].zz)await show(c,1900);C[c].zz=e.ab==='zzz'}else await wait(150); // la que se repite solo se enseña la primera vez
      if(e.ab==='libro'){await throwBook(c,t);snd('libro',en(t))}
      else if(['triste','atrapa','borra','fallo','labia'].includes(e.ab))await leap(c,t,()=>snd(e.ab==='borra'?'borra':'toque',en(t)));
      else if(AB[e.ab].tgt==='foes'){ // golpea a todos a la vez
        snd(e.ab==='estornudo'?'achu':'onda',en(c));wave(c);shake(desk.parentNode,e.ab==='estornudo'?10:4);await wait(200);
        S.f.forEach((q,j)=>{if(!q.alive||(e.ab!=='estornudo'&&q.side===side))return;shake(lift(q.id),12);if(n.f[j].id===q.id)q.def=n.f[j].def;paint(q)});
        S.h.forEach((h,sd)=>{if(S.bd[sd]===n.bd[sd])return;S.bd[sd]=n.bd[sd];for(const q of h){shake(lift(q),12);const w=C[q].e.querySelector('.nums');w.innerHTML=nums(q);w.querySelector('[data-k=def]')?.classList.add('pop')}}); // la banca
        await wait(620)}
      else if(e.ab==='grito'||e.ab==='feo'){snd('grito',en(c));shake(desk.parentNode,10);shake(lift(t),12);await wait(420)}
      else{snd('poder',en(c));shake(lift(c),9);if(e.ab==='reels'||e.ab==='zzz')shake(lift(t));await wait(360)}
    }
    else if(e.e==='hurt'){const q=id(e.t);shake(lift(q),10);floatN(q,-e.n);C[q].hp=e.hp;paint(S.f[e.t]);await wait(520)}
    else if(e.e==='revive'){await wait(200);C[id(e.t)].hp=e.hp;snd('revive',en(id(e.t)));draw();await wait(500)}
    else if(e.e==='die'){ // la habilidad de Luis borra; a quien se le acaba la de Marquina se va; las demás se rompen
      const q=id(e.t),c=S.f[e.t];await wait(120);if(me!==run)return;c.alive=false;
      if(ev[0].ab==='borra')await borra(q);else if(e.t===kept.cur&&kept.f[e.t].gone)await vase(q);else{tear(q);await wait(650)}
      await wait(80)}
    else if(e.e==='ref'){const q=id(e.t),o=S.f[e.t],v=n.f[e.t].id===q?n.f[e.t]:null;await wait(260);snd('refuerzo',en(q));o.low=true;if(v)for(const k of['atq','def','vel','imm'])o[k]=v[k];draw();await wait(e.cura?550:850)}
    else if(e.e==='pas')await peek(e.t);
    else if(e.e==='steal'&&x.k==='ab'&&kept.f[e.a].ab==='atrapa'){for(const i of[e.a,e.t]){S.f[i].ab=n.f[i].ab;S.f[i].used=n.f[i].used}draw();await show(id(e.a),1300)} // lo que ha robado
    else if(e.e==='heal'){const q=id(e.t),o=S.f[e.t],v=n.f[e.t];if(v.id===q)o.atq=v.atq;C[q].hp=e.hp;paint(o);floatN(q,'+'+e.n,COL.verde);snd('cura',en(q));await wait(750)}
    else if(e.e==='in'){S.h[e.side]=S.h[e.side].filter(q=>q!==e.id);S.f[e.t]=n.f[e.t].id===e.id?{...n.f[e.t]}:entra(S,e.id,e.side);C[e.id].hp=R.hp;snd('desliza');setTimeout(()=>{if(me===run)snd('pon',en(e.id))},260);draw();await wait(620)}
    else if(e.e==='skip'){snd('pasa',en(id(e.t)));shake(lift(id(e.t)),5);await wait(420)}
    else if(e.e==='turn')turnEv=e;
    else if(e.e==='end'){S=n;return finish(e.w)}
  }
  if(me!==run)return;
  S=n;S.f.forEach(c=>C[c.id].hp=Math.max(0,c.hp));
  if(x.k==='ab'&&!turnEv&&!S.pend.length){ // habilidad recién robada: se enseña; si se puede usar, queda volteada
    if(!aj&&abTargets(S,S.f[S.cur]).length)flipped=true;else await show(A,1300);if(me!==run)return}
  busy=false;draw();
  if(M.d)pasoD();else step();
}
async function step(){
  const me=run,c=S.f[S.cur];if(S.win>=0)return;const q=queda(45);
  if(turno(S)===0)return arm(q,()=>{const x=greedy(S);mv(x)});
  busy=true;draw();
  if(M.net){
    const m=await recv();if(me!==run)return;
    const L=legal(S),all=m.k==='dos'||m.k==='ab'&&AB[c.ab].tgt==='foes',x=m.h===chk()&&L.find(q=>q.k===m.k&&(all||q.t===(m.k==='in'?m.t:(m.t+3)%6)));
    return x?play(x):finish(-1);
  }
  const[x]=await Promise.all([brain(S,M.bot),wait(650)]);if(me===run)play(x);
}
// jugada propia: se manda y se juega
const chk=()=>S.round+S.f.map(c=>c.id+c.hp).sort().join('');
function mv(x){if(M.d){disarm();shut();busy=true;draw();return M.d.manda({k:x.k,t:S.f[x.t].id,h:chk()})}if(M.net)M.net.send({k:x.k,t:x.t,h:chk()});disarm();shut();play(x)}

/* ---------- entrada ---------- */
function tap(id,el){
  if(phase==='draft'){zoom(id,turn===0&&!busy&&!mine.includes(id)&&!theirs.includes(id));return}
  if(phase==='line'){
    if(busy||!mias().includes(id))return;const l=lines.indexOf(id);if(l>=0)lines[l]=null;else{const f=lines.indexOf(null);if(f<0)return zoom(id);lines[f]=id}snd(l<0?'pon':'desliza',en(id));draw();return}
  if(phase!=='play')return;
  if(busy)return zoom(id);
  if(S.pend.length){const t=S.h[0].indexOf(id);return t>=0?mv({k:'in',t}):zoom(id)}
  const t=fi(id);
  if(C[id].e.classList.contains('tg')){const c=S.f[S.cur],D=flipped?dosTargets(S,c):[];
    if(D.length){const h=el&&el.closest('.hab'),T=abTargets(S,c),k=T.length?h?h.dataset.h:el?'':'ab':'dos';return k&&mv({k,t:S.f.indexOf((k==='dos'?D:T)[0])})}
    return mv({k:flipped?'ab':'atq',t:flipped&&AB[c.ab].tgt==='foes'?S.f.indexOf(abTargets(S,c)[0]):t})}
  zoom(id);
}
desk.addEventListener('click',()=>{if(phase==='play'&&!busy&&flipped){flipped=false;draw()}});
let zid=null;
function zoom(id,pick){
  const z=$('#zoom'),land=innerWidth/innerHeight>1.02,w=land?Math.min(innerWidth*.4,(innerHeight-120)/1.1875,470):Math.min(innerWidth*.86,(innerHeight-160)/2/1.1875);
  const c=S&&S.f[fi(id)],live=c&&c.alive;zid=id;z.style.setProperty('--w',w+'px');
  z.innerHTML=front(id)+back(id,live?c:null)+(pick?'<div class="brk"></div><button class="btn">Elegir</button>':'');
  z.firstElementChild.insertAdjacentHTML('beforeend',tnom(id));
  z.querySelector('.nums').innerHTML=nums(id,live?C[id].v:null);z.querySelector('.face').classList.toggle('low',!!(live&&c.low));z.classList.add('on');snd('voltea',C[id]&&en(id));
  if(pick){const b=z.querySelector('.btn');b.onclick=e=>{e.stopPropagation();shut();choose(id)};b.focus({preventScroll:true})}
}
const shut=()=>{$('#zoom').classList.remove('on');zid=null};
$('#zoom').addEventListener('click',()=>{shut();snd('suelta')});addEventListener('keydown',e=>{if(e.key==='Escape')shut()});

/* ---------- cuenta y glicko ---------- */
const DAY=864e5,Q=Math.LN10/400;
let A={};try{localStorage.removeItem('cartas');A=JSON.parse(localStorage.cartas2)||{}}catch(_){}
const REINICIO=1; // subirlo borra los ratings guardados en cada navegador; se conservan nombre, id y clave
if(Array.isArray(A)||A.rei!==REINICIO)A={id:A.id||[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join(''),key:A.key,name:A.name||'',r:1200,rd:350,w:0,l:0,d:0,t:Date.now(),bot:A.bot||4,rei:REINICIO};
if(!A.key)A.key=[...crypto.getRandomValues(new Uint8Array(16))].map(b=>b.toString(16).padStart(2,'0')).join('');
const save=()=>{try{localStorage.cartas2=JSON.stringify(A)}catch(_){}};save();
const rdNow=(o=A)=>Math.min(350,Math.sqrt(o.rd**2+(350**2-50**2)/365*Math.max(0,Date.now()-o.t)/DAY)); // sin jugar, la duda vuelve a crecer
function glicko(r,rd,R,RD,s){
  const g=1/Math.sqrt(1+3*Q*Q*RD*RD/Math.PI**2),E=1/(1+10**(-g*(r-R)/400)),inv=1/(rd*rd)+Q*Q*g*g*E*(1-E);
  return[Math.max(100,r+Q/inv*g*(s-E)),Math.max(45,Math.sqrt(1/inv))];
}
function rate(foe,s){const b=Math.round(A.r);[A.r,A.rd]=glicko(A.r,rdNow(),foe.r,foe.rd,s);A.t=Date.now();A[s===1?'w':s===0?'l':'d']++;delete A.pend;save();publish();return Math.round(A.r)-b}
const ABORT=5; // irse sin haber elegido ninguna carta: no cuenta como derrota, solo resta esto
function abort(){const b=Math.round(A.r);A.r=Math.max(100,A.r-ABORT);delete A.pend;save();publish();return Math.round(A.r)-b}
const elo=(r,rd)=>Math.round(r)+(rd>110?'?':'');

/* ---------- ranking ---------- */
// e/<id> es público; k/<id> guarda la clave que impide que otro escriba en tu fila. Por REST, sin gastar conexiones.
let sent=Promise.resolve(),RK=[];const api=(p,o)=>fetch(CFG.databaseURL+p,{signal:AbortSignal.timeout(9000),...o}).then(r=>{if(!r.ok)throw r.status;return r.status===204?null:r.json()});
function publish(){
  return sent=sent.then(async()=>{
    const r=Math.round(A.r),sig=[A.name,r,A.t].join();if(!A.name||!(A.w+A.l+A.d)||A.up===sig)return;
    const now={'.sv':'timestamp'};await api('/.json?print=silent',{method:'PATCH',keepalive:true,body:JSON.stringify({['k/'+A.id]:{s:A.key,t:now},['e/'+A.id]:{n:A.name,r,rd:Math.round(A.rd),p:A.t,t:now}})});
    A.up=sig;save();
  }).catch(()=>{});
}
function ranking(){
  $('#rk').replaceChildren(...RK.map(([id,o],i)=>{
    const li=document.createElement('li'),n=document.createElement('span'),r=document.createElement('span');if(id===A.id)li.className='yo';
    if(!i){const g=document.createElement('b');g.textContent='GM';li.append(g)}
    n.textContent=o.n;r.textContent=elo(o.r,rdNow({rd:o.rd,t:o.p}));li.append(n,r);return li}));
}
async function board(){
  await publish();
  try{const d=await api('/e.json?orderBy="r"&limitToLast=100')||{};RK=Object.entries(d).filter(([,o])=>o&&typeof o.n==='string'&&Number.isFinite(o.r)).sort((a,b)=>b[1].r-a[1].r||a[1].rd-b[1].rd||(a[0]<b[0]?-1:1));ranking()}catch(_){}
}
setInterval(()=>{if(phase==='menu'&&!document.hidden)board()},30000);

/* ---------- catálogo ---------- */
// Los datos se piden solo al entrar, y son de las reglas actuales: tras un cambio de balance empiezan de cero.
let CT=null,ctAt=0;
function stats(d){
  const T=Object.fromEntries(IDS.map(i=>[i,{n:0,w:0,s:0}]));let n=0;
  for(const x of Object.values(d||{})){let p;try{p=JSON.parse(x.j)}catch(_){continue}if(p.v!==VER||!Array.isArray(p.la)||!Array.isArray(p.lb))continue;n++;reparto(p.s).forEach(i=>T[i].s++); // la semilla dice qué raras salieron
    [p.la,p.lb].forEach((l,s)=>l.forEach(i=>{if(T[i]){T[i].n++;T[i].w+=p.w===2?.5:p.w===s?1:0}}))}
  return{n,T};
}
function catalog(){
  const has=CT&&CT.n,v=i=>has?(CT.T[i].w+5)/(CT.T[i].n+10):0,l=IDS.slice().sort((a,b)=>v(b)-v(a)||(has?CT.T[b].n-CT.T[a].n:0)); // con pocas partidas pesa menos
  $('#cn').textContent=CT?CT.n+(CT.n===1?' partida':' partidas'):'';
  $('#cg').innerHTML=l.map((id,k)=>{const c=has&&CT.T[id],u=c&&c.s?Math.round(100*c.n/c.s):null,w=c&&c.n?Math.round(100*c.w/c.n):null,f=(t,x,m)=>`<div class="bar2 ${m}"><u style="width:${x||0}%"></u></div><p>${t}<span>${x===null?'–':x+'%'}</span></p>`;
    return `<button data-id="${id}" aria-label="${nom(id)}"><h3>${has?`<i>${k+1}</i>`:''}${nom(id)}</h3><div class="cd">${front(id)}</div>${f('Uso',u,'us')}${f('Gana',w,'ga')}</button>`}).join('');
  for(const b of document.querySelectorAll('#cg button'))b.querySelector('.nums').innerHTML=nums(b.dataset.id);
}
async function openCat(){
  $('#menu').className='on cat';$('#x').textContent='✕';$('#x').classList.add('on');catalog();$('#cat').scrollTop=0;
  if(Date.now()-ctAt<30000)return;
  try{const d=await api('/s.json?orderBy="t"&limitToLast=500');CT=stats(d);ctAt=Date.now();if($('#menu').classList.contains('cat'))catalog()}catch(_){}
}
$('#ct').onclick=openCat;$('#cg').onclick=e=>{const b=e.target.closest('button');if(b)zoom(b.dataset.id)};

/* ---------- en línea ---------- */
let DB,bye=Promise.resolve();
/* ---------- avisos ---------- */
// En la app avisa Android, que además mantiene viva la búsqueda con la app en segundo plano (old/android). En el navegador, una notificación mientras la pestaña siga viva
const APP=window.Cartas;let sw;
function cola(si){try{ // true: empieza a buscar; false: ya no hay nada que avisar
  if(APP)return APP.cola(si);if(!('Notification'in window)||!navigator.serviceWorker||!/^http/.test(location.protocol))return;
  if(si){if(!sw)(sw=navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready)).catch(()=>{});if(Notification.permission==='default')Notification.requestPermission()}else quita()}catch(_){}}
function avisa(t,fin=true){try{if(APP)return APP.avisa(t,fin); // fin: ya hay partida
  if(document.hidden&&sw&&Notification.permission==='granted')sw.then(r=>document.hidden&&r.showNotification(t,{tag:'partida',renotify:true,requireInteraction:true,vibrate:[200,100,200],icon:'icono.png',badge:'aviso.png'})).catch(()=>{})}catch(_){}}
const quita=()=>{if(sw)sw.then(r=>r.getNotifications({tag:'partida'})).then(L=>L.forEach(n=>n.close())).catch(()=>{})};
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!APP)quita()});
// Reloj que no se frena en segundo plano: el navegador deja los de la página en uno por minuto y la cola caducaba. Devuelve cómo pararlo
const cada=(f,ms)=>{try{const w=new Worker(URL.createObjectURL(new Blob([`setInterval(()=>postMessage(0),${ms})`])));w.onmessage=f;return()=>w.terminate()}catch(_){const i=setInterval(f,ms);return()=>clearInterval(i)}};

const idle=()=>bye.then(()=>{if(DB&&phase==='menu'&&!tok)DB.goOffline()}); // se desconecta solo cuando ya salió el último mensaje
const db=()=>{if(!DB){firebase.initializeApp(CFG);DB=firebase.database()}else DB.goOnline();return DB};
const once=(ref,ms)=>new Promise(r=>{const f=ref.on('value',v=>{if(v.val()!=null){ref.off('value',f);clearTimeout(t);r(v.val())}}),t=setTimeout(()=>{ref.off('value',f);r(null)},ms)});
const clean=t=>{try{const o=JSON.parse(t),n=(v,a,b,d)=>Number.isFinite(v)?Math.min(b,Math.max(a,v)):d;return{name:String(o.name||'?').slice(0,14),r:n(o.r,100,4000,1200),rd:n(o.rd,30,350,350),seed:n(o.seed,0,4294967295,0)}}catch(_){return null}};
// Cola de un solo puesto: el primero espera ahí, el segundo se lo lleva y quedan emparejados.
async function seek(tok){
  const d=db(),q=d.ref('q/'+VER),card=x=>JSON.stringify({name:A.name,r:Math.round(A.r),rd:Math.round(rdNow()),...x});
  const off=(await d.ref('.info/serverTimeOffset').once('value')).val()||0;
  while(!tok.off){
    const id=[...crypto.getRandomValues(new Uint8Array(12))].map(b=>b.toString(16).padStart(2,'0')).join('');let took=null;
    await q.transaction(v=>{took=null;if(v&&Date.now()+off-v.at<50000){took=v.id;return null}return{id,at:firebase.database.ServerValue.TIMESTAMP}},undefined,false);
    if(took){
      const r=d.ref('r/'+took);if(tok.off){return}
      await r.child('b').set(card());const a=clean(await once(r.child('a'),9000));
      if(a)return channel(r,'b',a,a.seed);
      r.remove();continue;
    }
    const con=d.ref('.info/connected');let red;const r=d.ref('r/'+id),mine=()=>q.transaction(v=>v&&v.id===id?null:v===null?null:undefined,undefined,false);
    q.onDisconnect().remove();const hb=cada(()=>q.transaction(v=>v===null?null:v.id===id?{id,at:firebase.database.ServerValue.TIMESTAMP}:undefined,undefined,false),20000);
    const b=await new Promise(res=>{const f=r.child('b').on('value',v=>v.val()!=null&&end(v.val())),end=v=>{r.child('b').off('value',f);res(v)};tok.stop=()=>end(null);let cae=false;red=con.on('value',v=>{if(!v.val())cae=true;else if(cae)end(0)})}); // si se cayó la conexión, el servidor borró el sitio: hay que ponerse otra vez
    hb();con.off('value',red);await q.onDisconnect().cancel();if(b===0&&!tok.off){r.remove();continue}
    if(!b){await mine();return}
    const foe=clean(b);if(!foe){r.remove();continue}
    const seed=crypto.getRandomValues(new Uint32Array(1))[0];await r.child('a').set(card({seed}));return channel(r,'a',foe,seed);
  }
}
function channel(r,me,foe,seed){
  const ot=me==='a'?'b':'a',box=[];let wake=null,gone=null,over=false,live=true,fin=false,quit=false;const N={id:r.key,foe,seed,host:me==='a',onbye:null,live:()=>live};
  const left=ab=>{if(!over&&!fin&&N.onbye)N.onbye(ab)};
  r.child('m').on('child_added',v=>{let o;try{o=JSON.parse(v.val())}catch(_){return}if(o.f===me)return;if(typeof o.c==='string'){if(N.onchat)N.onchat(o.c.slice(0,80));return}if(o.q){quit=true;return}if(over)return;if(o.bye)return left(!!o.ab);if(o.fin){fin=true;return}if(o.l&&N.onl)N.onl();if(wake){const w=wake;wake=null;w(o)}else box.push(o)});
  const mx=r.child('x'+me),con=DB.ref('.info/connected');
  con.on('value',v=>{live=!!v.val();if(live&&!over){mx.onDisconnect().set(true);mx.set(false)}});
  r.child('x'+ot).on('value',v=>{clearTimeout(gone);if(v.val()===true)gone=setTimeout(()=>{quit=true;left()},20000)}); // 20 s para volver si se cae la señal
  N.send=o=>r.child('m').push(JSON.stringify({f:me,...o}));
  N.next=()=>box.length?Promise.resolve(box.shift()):new Promise(w=>wake=w);
  N.end=o=>bye=(async()=>{if(over)return;over=true;clearTimeout(gone);con.off();r.child('x'+ot).off();try{await N.send(o);await mx.onDisconnect().cancel();}catch(_){}})();
  N.close=()=>{r.child('m').off();bye=bye.then(()=>quit?r.remove():N.send({q:1})).catch(()=>{})}; // el último en salir borra la sala
  return N;
}
const recv=()=>{let t;return Promise.race([M.net.next(),new Promise(r=>t=setTimeout(r,100000))]).then(m=>{clearTimeout(t);if(m)return m;finish(M.net.live()?0:1,1);return new Promise(()=>{})})};

/* ---------- reloj (solo en línea) ---------- */
// Lo que queda para jugar. El primer Zzz de un turno da reloj nuevo a quien lo recibe; si lo vuelve a pasar, sigue el mismo
const queda=s=>{if(S.z<2||!M.hasta)M.hasta=Date.now()+s*1000;return Math.max(0,M.hasta-Date.now())/1000};
let tick;const disarm=()=>{if(tick)tick();tick=null;$('#ck').innerHTML=''};
function arm(s,f){disarm();if(!M.net&&!M.d)return;const end=Date.now()+s*1000;let u;tick=cada(()=>{const l=Math.ceil((end-Date.now())/1000);if(l<=0){disarm();shut();f()}else{if(l<=5&&l!==u)snd('tic');u=l;$('#ck').innerHTML=l<=15?num(l):''}},250)}

/* ---------- bot ---------- */
let WK;const brain=(s,l)=>new Promise(r=>{try{WK=WK||new Worker(URL.createObjectURL(new Blob([ENGINE+';onmessage=e=>postMessage(botMove(e.data[0],e.data[1]))'])));WK.onmessage=e=>r(e.data);WK.onerror=()=>r(botMove(s,l));WK.postMessage([s,l])}catch(_){r(botMove(s,l))}});

/* ---------- partida ---------- */
let M=null;
function choose(id){if(phase!=='draft'||turn!==0||busy)return;disarm();if(M.d){busy=true;draw();return M.d.manda({p:id})}if(M.net){M.net.send({p:id});if(A.pend&&A.pend.ab){delete A.pend.ab;save()}}mine.push(id);M.picks.push(id);snd('desliza',en(id));advance()}
async function advance(){
  const me=run,n=mine.length+theirs.length;
  if(n===10){busy=true;draw();await wait(650);if(me!==run)return;busy=false;lines=[null,null,null];phase='line';draw();arm(75,()=>{lines=lineup(mine,RATE)[0];ready()});return}
  turn=SNAKE[n]^(M.first?0:1);busy=turn===1;draw();
  const free=order.filter(i=>!mine.includes(i)&&!theirs.includes(i));
  if(turn===0)return arm(45,()=>choose(botPick(free,mine,theirs,3)));
  let id;if(M.net){id=(await recv()).p;if(me!==run)return;if(!free.includes(id))return finish(-1)}
  else{await wait(750);if(me!==run)return;id=botPick(free,theirs,mine,M.bot)}
  theirs.push(id);M.picks.push(id);snd('desliza',en(id));advance();
}
$('#go').addEventListener('click',e=>{e.stopPropagation();ready()});
async function ready(){
  if(phase!=='line'||busy||lines.includes(null))return;const me=run;disarm();const a=[...lines,...mias().filter(i=>!lines.includes(i))];let b;busy=true;draw();if(M.d)return M.d.manda({s:M.d.seat,l:a});
  if(M.net){
    M.net.send({l:a});b=(await recv()).l;if(me!==run)return;
    if(!Array.isArray(b)||b.length!==5||new Set(b).size!==5||!b.every(i=>theirs.includes(i)))return finish(-1);
  }else b=botLine(theirs,M.bot);
  M.la=a;M.lb=b;S=newGame(a.slice(0,3),b.slice(0,3),a.slice(3),b.slice(3),M.seed);for(const c of S.f)C[c.id].hp=R.hp;
  $('#t1').classList.remove('ok');phase='play';busy=true;snd('baraja');draw();await wait(900);if(me!==run)return;next(S,[]);busy=false;draw();step();
}
// Datos de cada partida en línea, sin nombres, vista desde el anfitrión: s/<media sala>. La escriben los dos y vale la primera. Con semilla y jugadas se puede repetir entera.
function record(w,left){
  if(!M.net||!S)return;const h=M.net.host,yo=[Math.round(M.yo.r),Math.round(M.yo.rd)],el=[Math.round(M.foe.r),Math.round(M.foe.rd)];
  const j=JSON.stringify({v:VER,a:h?yo:el,b:h?el:yo,f:M.first===h?0:1,d:M.picks,la:h?M.la:M.lb,lb:h?M.lb:M.la,s:M.seed,m:M.log,n:S.round,w:w===2||h?w:1-w,q:left?1:0});
  api('/s/'+M.net.id.slice(0,12)+'.json?print=silent',{method:'PUT',keepalive:true,body:JSON.stringify({j,t:{'.sv':'timestamp'}})}).catch(()=>{});
}
// w: 0 gané, 1 perdí, 2 empate, -1 se cortó (no cuenta). left: alguien se fue; ab: se fue sin haber elegido nada
async function finish(w,left,ab=!!left&&(w?mine:theirs).length===0){
  if(!M||M.done)return;M.done=M.fin=true;cola(false);if(w>=0)record(w,left);disarm();if(left||w<0)run++;const me=run;busy=true;focus=null;shut();
  if(M.d&&w<0)M.d.close(true); // un bot sigue por él
  if(M.net)M.net.end(w<0?{bye:1}:{fin:1});
  const d=ab&&w===1?abort():w<0||ab||!M.net?(delete A.pend,save(),0):rate(M.foe,w===0?1:w===1?0:.5);
  if(S){phase='end';S.f.forEach(c=>C[c.id].hp=Math.max(0,c.hp))}else phase='off';
  draw();tags();$('#x').classList.remove('on');if(left&&w===0)$('#rival').classList.remove('on');
  $('#end p').textContent=w<0?'Se cortó':ab?'Cancelada':left&&w===0?'Se fue':['Ganaste','Perdiste','Empate'][w];
  $('#dl').innerHTML=!M.net?'':num(Math.round(A.r))+(d?num((d>0?'+':'')+d,d>0?COL.verde:COL.rojo):'');
  await wait(500);if(me!==run)return;$('#end').classList.add('on');if(w>=0&&!ab)snd(['gana','pierde','empate'][w]);
}
function tags(falta){const D=M&&M.d;for(const t of document.querySelectorAll('.tag'))t.classList.remove('va');document.body.classList.toggle('dob',!!D);if(D){const y=D.seat&1;[['#t2',y],['#t0',y+2],['#t1',1-y],['#t3',3-y]].forEach(([k,s])=>{const e=$(k);e.textContent=D.bot[s]?'Bot '+(M.bots[s]+1):D.nom[s];e.classList.toggle('va',D.va===s&&phase!=='end');e.classList.toggle('ok',!!falta&&!falta.includes(s))});return}$('#t2').textContent=$('#t3').textContent='';for(const[k,p]of[['#t0',M&&{name:A.name,r:A.r,rd:A.rd}],['#t1',M&&M.foe]])$(k).textContent=p?p.name+(M.net?' '+elo(p.r,p.rd):''):''}
function wipe(){if(M&&M.net)M.net.close();if(M&&M.d)M.d.close(!M.fin);chatOff();run++;disarm();shut();$('#end').classList.remove('on');for(const id in C)C[id].e.remove();C={};S=null;fx.innerHTML='';mine=[];theirs=[];lines=[null,null,null];busy=false;flipped=false;focus=null;
  document.querySelectorAll('.slot,.bench,#go,.tag,#rival').forEach(e=>e.classList.remove('on','ok'))}
function start(m){
  wipe();M=m;size();M.picks=[];M.log='';M.yo={r:A.r,rd:rdNow()};$('#menu').className='';$('#x').classList.add('on');$('#x').textContent='✕';
  M.seed=m.d?m.seed:m.net?m.net.seed:Math.random()*4294967296>>>0;M.first=(die(M.seed,'first')<.5)===(m.net?m.net.host:true);
  if(m.net){A.pend={r:m.foe.r,rd:m.foe.rd,ab:1};save();m.net.onbye=ab=>finish(0,1,ab);m.net.onchat=t=>say(t,0);m.net.onl=()=>$('#t1').classList.add('ok');$('#chat').classList.add('on')}
  if(m.d){m.d.onchat=t=>say(t,0);m.d.oncorte=()=>finish(-1);if(m.d.bot.filter(b=>!b).length>1)$('#chat').classList.add('on')}
  order=reparto(M.seed);phase='draft';turn=1;tags();$('#rival').classList.add('on');
  for(const id of order){C[id]=make(id);C[id].e.style.display='none';put(id,G.DW/2,-G.ch,.7,0)}
  // se reparten una a una: dibujar todas a la vez daba un tirón mientras se acerca la cámara
  const me=run,sale=C[order[0]].e.style.transform;order.forEach((id,i)=>setTimeout(()=>{if(me!==run)return;const z=C[id].e.style,t=z.transform;z.transition='none';z.transform=sale;z.display='';C[id].e.offsetWidth;z.transition='';z.transform=t;snd('reparte',innerWidth*(.3+Math.random()*.4))},120+i*40));const sube=order.filter(rara),turno=()=>M.d?draftD():advance();if(!sube.length)return turno();
  sube.forEach(antes);draw();const t0=350+order.length*40+600,paso=Math.min(300,1200/sube.length);sube.forEach((id,i)=>setTimeout(()=>{if(me===run)mejora(id)},t0+i*paso)); // se elige cuando ya se ven las raras
  setTimeout(()=>{if(me===run)turno()},t0+(sube.length-1)*paso+1000);
}

/* ---------- chat ---------- */
let bt;const chat=$('#chat'),ci=$('#chat input');
function chatOff(){chat.className='';$('#log').innerHTML='';$('#bub').className='';ci.value='';ci.blur()}
function say(t,me){
  const e=document.createElement('p');e.textContent=t;if(me)e.className='yo';$('#log').append(e);$('#log').scrollTop=1e6;
  if(!me){snd('chat');if(!chat.classList.contains('open')){const b=$('#bub');b.textContent=t;b.className='on';clearTimeout(bt);bt=setTimeout(()=>b.className='',7000)}}
}
$('#cb').onclick=()=>{if(chat.classList.toggle('open')){$('#bub').className='';$('#log').scrollTop=1e6;ci.focus()}else ci.blur()};
$('#chat form').onsubmit=e=>{e.preventDefault();const t=ci.value.trim().slice(0,80);if(!t||!M||!M.net&&!M.d)return;if(M.d)M.d.chat(t);else M.net.send({c:t});say(t,1);ci.value=''};
$('#bub').onclick=()=>$('#cb').click();
ci.addEventListener('keydown',e=>{if(e.key==='Escape')$('#cb').click()});
addEventListener('keydown',e=>{ // Enter abre el chat; con el mensaje vacío lo cierra
  if(e.key!=='Enter'||e.repeat||e.isComposing||!chat.classList.contains('on'))return;const o=chat.classList.contains('open');
  if(o&&document.activeElement===ci&&ci.value.trim())return;e.preventDefault();e.stopPropagation();if(o&&document.activeElement!==ci)ci.focus();else $('#cb').click();
},true);

/* ---------- menú ---------- */
let tok=null;
const vsBot=()=>start({bot:A.bot-1,foe:{name:'Bot '+A.bot}});
function menu(){
  wipe();M=null;cola(false);size();phase='menu';tags();$('#x').classList.remove('on');idle();
  $('#menu').className='on '+(A.name?'home':'who');$('#nm').textContent=A.name;$('#rt').innerHTML=num(Math.round(A.r))+(rdNow()>110?'<b>?</b>':'');
  $('#wl').innerHTML=num(A.w,COL.verde)+num(A.l,COL.rojo);$('#lv').value=A.bot;level();ranking();board();
}
const level=()=>{$('#bl').innerHTML=num(A.bot)};
async function online(){
  if(tok)return;wake();$('#menu').className='on wait';const t=tok={off:false};let n=null;cola(true);
  try{n=await seek(t)}catch(_){}
  if(tok===t)tok=null;
  if(t.off){if(n){n.end({bye:1});n.close()}return idle()}if(!n)cola(false);
  if(n){avisa('¡Partida encontrada!');wake();snd('llega');start({net:n,foe:n.foe})}else menu();
}
$('#who').addEventListener('submit',e=>{e.preventDefault();const v=$('#who input').value.trim().slice(0,14);if(!v)return;A.name=v;save();menu()});
$('#nm').onclick=()=>{$('#menu').className='on who';$('#who input').value=A.name;$('#who input').focus()};
$('#lv').oninput=e=>{A.bot=+e.target.value;save();level();snd('tic')};
$('#on').onclick=online;$('#vs').onclick=vsBot;
$('#cx').onclick=()=>{if(tok){tok.off=true;if(tok.stop)tok.stop();tok=null}menu()}; // libre ya: se puede volver a buscar enseguida
$('#again').onclick=e=>{e.stopPropagation();if(M.net||M.d){const d=M.d;wipe();M=null;size();tags();if(d){phase='menu';dobles()}else online()}else vsBot()};
$('#back').onclick=e=>{e.stopPropagation();menu()};
$('#x').onclick=e=>{e.stopPropagation();const x=$('#x');if(phase==='menu')return menu();if(x.textContent==='✕'){x.textContent=M&&M.d?'¿Salir?':M&&M.net&&!mine.length?'¿Salir? −'+ABORT:'¿Rendirse?';setTimeout(()=>x.textContent='✕',2500);return}
  if(M&&!M.done){M.done=true;if(M.net){const ab=!mine.length;record(1,1);M.net.end(ab?{bye:1,ab:1}:{bye:1});ab?abort():rate(M.foe,0)}}menu()};
addEventListener('resize',()=>{size();draw()});
addEventListener('beforeunload',e=>{if(M&&!M.done){e.preventDefault();e.returnValue=''}});
if(A.pend)A.pend.ab?abort():rate(A.pend,0); // cerró la página a mitad de una partida en línea
/*DOBLES*/size();/*BOOT*/document.fonts.ready.then(menu);
