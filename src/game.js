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
let phase,S,C={},order,mine,theirs,busy=false,flipped=false,focus=null,run=0;
const desk=$('#desk'),fx=$('#fx');

/* ---------- cartas ---------- */
const pct=(v,t)=>(100*v/t).toFixed(2)+'%';
function front(id){id=pel(id);
  const r=RP[id],f=META.figs[id];
  return `<div class="face front c_${pel(id)}"><div class="hole m_${pel(id)}" style="left:${pct(f[0],640)};top:${pct(f[1],760)};width:${pct(f[2],640)};height:${pct(f[3],760)}"></div>
  <div class="nums"></div><svg class="ring" viewBox="0 0 200 250" preserveAspectRatio="none"><path pathLength="100" d="M96 14C40 8 12 40 12 122c0 84 26 116 88 116 66 0 90-40 88-118C186 44 160 10 84 20"/></svg>${r?num(r[2],COL[r[3]]).replace('style="',`style="left:${pct(r[0],640)};top:${pct(r[1],760)};`):''}${r?r.slice(4).map(q=>num(q[0],COL[r[3]]).replace('style="',`style="left:${pct(r[0],640)};top:${pct(q[1],760)};`)).join(''):''}</div>`;
}
function nums(id,v){ // v = {atq,def,vel} o null: valores impresos, con su nivel
  const p=POS[pel(id)],k=K[id];id=v?pel(id):id;
  return ['atq','def','vel'].map((s,i)=>{
    const at=`left:${pct(p[0],640)};top:${pct(p[i+1],760)};`;
    if(!v&&(pel(id)==='luis'||(pel(id)==='diego'&&s==='vel'))){const q='q_'+pel(id),z=META.sizes[q];return `<div class="q ${q}" style="${at}width:${pct(z[0],640)};height:${pct(z[1],760)}"></div>`}
    const x=v?v[s]:k[s]+(NIVEL[s]||0)*(niv(id)-1)-(s==='def'&&S?S.bd[S.h.findIndex(h=>h.includes(id))]||0:0);return num(x,tier(s,x)).replace('class="n"',`class="n" data-k="${s}"`).replace('style="','style="'+at);
  }).join('');
}
const sinDos=c=>c.dosu||(c.dos==='regalada'&&S.luis[1-c.side]); // ya usada, o hay un Luis enfrente
const back=(id,c)=>{const ab=c?c.ab:K[id].ab,used=c&&c.used,exu=c&&c.exu;const k=K[id],w=k.weak,h=(a,u,n='')=>{const t=TX[a];return`<div class="hab${u?' used':''}" data-h="${n}"><b style="color:${COL[t[1]]}">${t[0]}</b><span>${t[2]}</span></div>`},L=[h(ab,used,'ab')];if(k.dos)L.push(h(k.dos,c&&sinDos(c),'dos'));if(k.ex)L[AB[k.ab].pas?'push':'unshift'](h(k.ex,exu)); // la habilidad nueva, abajo
  return`<div class="face back b_${pel(id)==='marquina'?'negro':DORSO[rareza(pel(id))]}"><div class="txt">${L.join('')}${w.length?`<i>Débil: ${w.join(', ')}</i>`:''}</div></div>`};
// nivel de una carta: en la partida el de cada lado, fuera el tuyo
const DORSO={comun:'verde',rara:'azul',epica:'morado',legendaria:'dorado'},niv=id=>S&&S.lv[id]||U.v[id]||1,ncon=id=>`<span${nom(id).length>12?' class="lar"':""}>${nom(id)}</span><i class="nv r_${rareza(pel(id))}">${niv(id)}</i>`;
const IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11a8 8 0 0 1 14-4l2 2M20 4v5h-5M20 13a8 8 0 0 1-14 4l-2-2M4 20v-5h5"/></svg>';
const nom=id=>{id=pel(id);return K[id].nom||(id==='tio'?'Tío':id==='camela'?'Canela':id[0].toUpperCase()+id.slice(1))};
// Arrastrar una carta: la copia sigue al dedo y al soltar vuela a su sitio. destinos() da los elementos donde puede caer;
// fin(destino) hace el cambio y devuelve [dónde aterriza, qué queda oculto mientras llega]
let lp,copia=null;
const cerca=(L,x,y)=>{let m=null,d=1e9;for(const e of L){const r=e.getBoundingClientRect(),a=x-r.left-r.width/2,b=y-r.top-r.height/2,h=Math.hypot(a,b);if(Math.abs(a)<r.width*.75&&Math.abs(b)<r.height*.75&&h<d){d=h;m=e}}return m};
function arrastra(e,id,src,destinos,fin){
  if(e.button||copia)return;const x0=e.clientX,y0=e.clientY;let g=null,r,L,tg=null;
  const marca=t=>{if(t===tg)return;if(tg)tg.classList.remove('des');tg=t;if(t)t.classList.add('des')};
  const mueve=v=>{
    if(v.pointerId!==e.pointerId)return;const dx=v.clientX-x0,dy=v.clientY-y0;
    if(!g){if(Math.hypot(dx,dy)<7||zid||!src.isConnected)return;clearTimeout(lp);r=src.getBoundingClientRect();g=copia=document.createElement('div');g.className='cd copia';g.style.setProperty('--w',r.width+'px');g.innerHTML=front(id);g.querySelector('.nums').innerHTML=nums(id);document.body.append(g);src.classList.add('ido');L=destinos();snd('slide')}
    g.style.transform=`translate(${r.left+dx}px,${r.top+dy}px) rotate(2deg) scale(1.08)`;marca(cerca(L,v.clientX,v.clientY));
  };
  const suelta=async v=>{
    if(v.pointerId!==e.pointerId)return;for(const n of['pointermove','pointerup','pointercancel'])removeEventListener(n,n==='pointermove'?mueve:suelta);if(!g)return;
    const no=c=>{c.stopPropagation();c.preventDefault()};addEventListener('click',no,true);setTimeout(()=>removeEventListener('click',no,true),60); // soltar no cuenta como toque
    const t=tg;marca(null);const[a,o]=t&&v.type==='pointerup'&&fin(t)||[src,src];if(o!==src)src.classList.remove('ido');o.classList.add('ido');
    const f=a.getBoundingClientRect();if(f.width)await g.animate({transform:`translate(${f.left}px,${f.top}px) scale(${f.width/r.width})`},{duration:190,easing:'cubic-bezier(.3,.8,.3,1)'}).finished;
    g.remove();copia=null;o.classList.remove('ido');
  };
  addEventListener('pointermove',mueve);addEventListener('pointerup',suelta);addEventListener('pointercancel',suelta);
}
function make(id){
  const e=document.createElement('div');e.className='card';e.tabIndex=0;e.setAttribute('role','button');e.setAttribute('aria-label',nom(id));
  e.innerHTML=`<div class="lift"><svg class="spot" viewBox="0 0 200 240" preserveAspectRatio="none"><path d="M3 5C60 1 140 3 197 2c2 70 0 160 2 235-60 3-140 0-197 2C0 160 3 80 3 5z"/></svg><div class="flip">${front(id)}${back(id)}</div></div><div class="under"><div class="hp"><div class="bar"><u></u></div><span class="hn"></span><span class="tk"></span></div><div class="st"></div></div><div class="pv"></div><div class="nom">${ncon(id)}</div><button class="fl" aria-label="Voltear">${IC}</button>`;
  e.querySelector('.nums').innerHTML=nums(id);desk.append(e);
  const c={id,e,rot:(Math.random()*5-2.5),hp:R.hp};let long=false;
  e.addEventListener('pointerdown',v=>{long=false;clearTimeout(lp);lp=setTimeout(()=>{long=true;zoom(id)},480)});
  for(const n of['pointerup','pointerleave','pointercancel'])e.addEventListener(n,()=>clearTimeout(lp));
  e.addEventListener('contextmenu',v=>{v.preventDefault();clearTimeout(lp);long=true;zoom(id)});
  e.addEventListener('click',v=>{v.stopPropagation();if(long){long=false;return}tap(id,v.target)});
  e.addEventListener('keydown',v=>{if(v.target===e&&(v.key==='Enter'||v.key===' ')){v.preventDefault();tap(id)}});
  e.querySelector('.fl').addEventListener('click',v=>{v.stopPropagation();if(busy)return;flipped=!flipped;snd('flip');draw()});
  return c;
}
const cls=(id,n,on)=>C[id].e.classList.toggle(n,!!on);
const fi=id=>S?S.f.findIndex(c=>c.id===id):-1;

/* ---------- banca ---------- */
const BACK='<svg viewBox="0 0 300 240"><path fill="#1fb3cf" fill-opacity=".2" d="M10 208V74C12 30 52 12 150 11s138 20 140 63v134z"/><g fill="none" stroke-linecap="round" stroke-linejoin="round"><path stroke="#1fb3cf" stroke-width="8" d="M10 210C9 160 11 120 10 74 12 30 52 13 150 11c99 1 137 21 140 63 1 46-1 90 0 136"/><path stroke="#1fb3cf" stroke-opacity=".55" stroke-width="4" d="M24 62l30-34M58 48l24-28M222 20l26 28M250 27l28 34M103 17l-6 20M150 13v20M197 17l6 20"/><path stroke="#55504a" stroke-width="2.5" d="M3 214c60-3 200 2 294-1"/></g></svg>';
const SEAT='<svg viewBox="0 0 300 240"><g stroke="#3b3733" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"><path fill="#8d8780" d="M42 196l-3 34h11l2-34zM248 196l2 34h11l-3-34zM145 196v30h10v-30z"/><path fill="#c98a4b" d="M19 180c80-3 180 2 262-1l2 19c-90 3-180-2-265 1z"/><path fill="none" stroke-width="1.6" stroke-opacity=".6" d="M30 187c50-2 90 1 130-1M180 191c30 1 60-1 90 0"/></g></svg>';
const benches=[0,1].map(()=>[[BACK,3],[SEAT,16]].map(([h,z])=>{const e=document.createElement('div');e.className='bench';e.innerHTML=h;e.style.zIndex=z;desk.append(e);return e}));
const benchXY=sd=>{const{DW,DU:DH,cw,land}=G;return land?[DW/2+(sd?-2.09:2.15)*cw,DH*(sd?.235:.725),1]:[DW*(sd?.5:.215),DH*(sd?.062:.8),sd?.78:.97]};

/* ---------- mesa ---------- */
let G={};
function size(){
  const W=innerWidth,H=innerHeight,land=W/H>1.02,tilt=VISTAS[av].camara[land?0:1],DW=Math.min(W*(land?.89:.95),H*1.75),mini=land&&H<500,DH=H*(mini?.885:land?.8:.905),barra=mini?14:land?34:30,DU=DH-(av===2?barra*(land?1:.6):0);
  let cw=land?Math.min(DU*(mini?.31:.38)/1.1875,DW*.97/5.65):DW/3.75;
  const F=land?1.5:2;G={W,H,land,mini,tilt,bisel:mini?9:land?20:12,barra,DU,lejos:land&&!mini?.72:1,DW,DH,cw,ch:cw*1.1875,F};
  desk.style.cssText=`width:${DW}px;height:${DH}px;margin:${-DH/2-(mini?3:land?14:9)}px 0 0 ${-DW/2}px;transform:rotateX(${tilt}deg)`;
  document.documentElement.style.setProperty('--cw',cw*F+'px');document.documentElement.style.setProperty('--ch',cw*1.1875*F+'px');desk.style.setProperty('--w',cw*F+'px');desk.style.setProperty('--u',F+'px');desk.style.setProperty('--sw',cw+'px');desk.style.setProperty('--bz',G.bisel+'px');desk.style.setProperty('--bar',G.barra+'px');
  document.body.classList.toggle('small',cw<165);document.body.classList.toggle('port',!land);
  desk.parentNode.style.setProperty('--lejos',G.lejos);clearTimeout(size.t);if(size.k){size.t=setTimeout(fondo,150)}else fondo();size.k=1;
}
function put(id,x,y,s=1,r=0,z=1,o=1){const e=C[id].e;e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg) scale(${(s/G.F).toFixed(4)})`;e.style.setProperty('--k',Math.min(1.6,1/s).toFixed(3));e.style.zIndex=z;e.style.opacity=o;e.style.pointerEvents=o?'auto':'none'}
const slotXY=(side,i)=>{const{DW,DU:DH,cw,land,mini}=G,sh=land?(side?.62:-.5)*cw:0;return[DW/2+sh+(i-1)*cw*(land?1.36:1.2)+(land?0:cw*.04),land?DH*(side?(mini?.21:.235):mini?.735:.725):DH*(side?.2:.465)]};
function draw(){
  if(!order||!C[order[0]])return;
  const{DW,DH,cw,ch,land}=G,slots=[...document.querySelectorAll('.slot')];
  for(const id of order){for(const n of['fight','act','tg','par','can','me','back1','side','inm','down','low'])cls(id,n,false);C[id].e.style.removeProperty('--g')}
  slots.forEach((e,i)=>{const p=slotXY(0,i);e.classList.toggle('on',phase==='play'&&(S.pend.length?S.pend.some(p=>p.i===i):!land&&S.cur===i));e.style.transform=`translate(${p[0]}px,${p[1]}px)`});
  benches.forEach((b,sd)=>b.forEach(e=>{const[x,y,k]=benchXY(sd);e.classList.toggle('on',phase==='play'||phase==='end');e.style.transform=`translate(${x}px,${y}px) scale(${k})`}));
  if(phase==='play'||phase==='end'){
    const cur=S.f[S.cur],pe=S.pend.length>0,my=phase==='play'&&!busy&&!pe&&cur&&cur.side===0,elige=phase==='play'&&!busy&&pe&&turno(S)===0;
    const seen=new Set();
    S.f.forEach((c,i)=>{
      const id=c.id;seen.add(id);let[x,y]=slotXY(c.side,i%3),s=1,z=10,r=C[id].rot*.35;
      if(!c.alive){if(!C[id].dead){C[id].dead=true}C[id].e.style.opacity=0;C[id].e.style.pointerEvents='none';return}
      const isA=phase==='play'&&S.cur===i&&!pe;
      if(isA&&c.side===0&&!land){x=DW*.695;y=DH*.775;s=Math.min(1.68,DH*.27/ch);z=30}
      if(focus===id){x=DW/2;y=DH*(land?.5:.42);s=land?Math.min(1.5,DH*.62/ch):2.1;z=70;r=0}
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
      put(id,bx+(n===1?0:(j?1:-1)*(sd?-1:1)*.325*cw*k),by+.02*cw*k,.6*k,C[id].rot*.5,8+j);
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
let AC;function snd(k){try{AC=AC||new(window.AudioContext||webkitAudioContext)();const t=AC.currentTime,P={flip:[.09,2600,.10],hit:[.14,500,.5],tear:[.38,3400,.22],rub:[.17,1900,.2],paso:[.07,420,.35],slide:[.13,1500,.09],zap:[.3,900,.25]}[k];
  const b=AC.createBuffer(1,AC.sampleRate*P[0],AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,k==='tear'?1:2.4)*(k==='tear'?(Math.random()<.4?1:.2):1);
  const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();f.type=k==='hit'?'lowpass':'bandpass';f.frequency.value=P[1];g.gain.value=P[2];s.buffer=b;s.connect(f).connect(g).connect(AC.destination);s.start(t)}catch(_){}}
const wake=()=>{try{AC=AC||new(window.AudioContext||webkitAudioContext)();AC.resume()}catch(_){}}; // con el clic, para que suene aunque la pestaña quede detrás
function ding(){wake();try{const t=AC.currentTime+.05;[[0,784],[.13,1047],[.26,1568]].forEach(([d,f])=>[[1,.3],[3,.05]].forEach(([h,v])=>{const o=AC.createOscillator(),g=AC.createGain(),a=t+d;o.frequency.value=f*h;g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(v,a+.008);g.gain.exponentialRampToValueAtTime(.0005,a+(h>1?.25:.8));o.connect(g).connect(AC.destination);o.start(a);o.stop(a+.85)}))}catch(_){}}
const box=e=>e.getBoundingClientRect(),mid=r=>[r.left+r.width/2,r.top+r.height/2];
const shake=(e,p=7)=>e.animate([0,1,-1,.7,-.5,0].map(k=>({transform:`translateX(${k*p}px) rotate(${k*1.6}deg)`})),{duration:340});
const lift=id=>C[id].e.querySelector('.lift');
async function leap(a,t,hit){ // la figura recortada salta de su carta, golpea y vuelve
  const h=C[a].e.querySelector('.hole'),r=box(h),[tx,ty]=mid(box(lift(t))),[ax,ay]=mid(r),p=document.createElement('div');
  p.className='pup f_'+pel(a);p.style.cssText=`left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;fx.append(p);cls(a,'out',true);snd('slide');
  const dx=tx-ax,dy=ty-ay,F=(k,u,s,w)=>({transform:`translate(${dx*k}px,${dy*k-u}px) scale(${s}) rotate(${w}deg)`});
  await p.animate([F(0,0,1,0),F(.1,26,1.15,-9),F(.35,46,1.25,9),F(.65,50,1.28,-9),F(.92,20,1.3,14)],{duration:430,easing:'ease-in',fill:'forwards'}).finished;
  hit&&hit();
  await p.animate([F(.92,20,1.3,14),F(.5,60,1.2,-12),F(0,0,1,0)],{duration:330,easing:'ease-out',fill:'forwards'}).finished;
  p.remove();cls(a,'out',false);
}
function wave(id){const[x,y]=mid(box(lift(id))),R=Math.hypot(innerWidth,innerHeight);for(const d of[0,130]){const e=document.createElement('div');e.className='wave';e.style.left=x-50+'px';e.style.top=y-50+'px';fx.append(e);e.animate([{transform:'scale(.6)',opacity:.9},{transform:`scale(${R/55})`,opacity:0}],{duration:850,delay:d,easing:'ease-out',fill:'both'}).finished.then(()=>e.remove())}}
async function throwBook(a,t){const[ax,ay]=mid(box(C[a].e.querySelector('.hole'))),[tx,ty]=mid(box(lift(t))),b=document.createElement('div');b.className='book';b.style.cssText=`left:${ax-17}px;top:${ay-13}px`;fx.append(b);snd('slide');
  await b.animate([{transform:'none'},{transform:`translate(${(tx-ax)*.5}px,${(ty-ay)*.5-90}px) rotate(400deg) scale(1.9)`},{transform:`translate(${tx-ax}px,${ty-ay}px) rotate(760deg) scale(1.5)`}],{duration:560,easing:'ease-in'}).finished;b.remove()}
function floatN(id,n,c){const[x,y]=mid(box(lift(id))),e=document.createElement('div');e.className='fn';e.innerHTML=num(n,c);fx.append(e);e.style.left=x-e.offsetWidth/2+'px';e.style.top=y-40+'px';
  e.animate([{transform:'scale(.4)',opacity:0},{transform:'scale(1.25)',opacity:1,offset:.2},{transform:'translateY(-14px)',opacity:1,offset:.7},{transform:'translateY(-54px)',opacity:0}],{duration:1050,fill:'forwards'}).finished.then(()=>e.remove())}
function tear(id){
  const r=box(lift(id)),z='50% 0,44% 12%,54% 25%,46% 38%,55% 51%,45% 64%,54% 78%,47% 90%,52% 100%';snd('tear');
  const src=C[id].e.querySelector('.front');
  for(const s of[-1,1]){const h=src.cloneNode(true);h.className='half c_'+pel(id);h.style.cssText=`--w:${r.width}px;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;clip-path:polygon(${s<0?'0 0,'+z+',0 100%':z+',100% 100%,100% 0'})`;h.querySelectorAll('.n').forEach(n=>{n.style.position='absolute';n.style.fontSize=r.width*.062+'px';n.style.transform='translateY(-50%)'});fx.append(h);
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
    setTimeout(()=>{if(me===run)snd('rub')},k*T);
    for(let j=0;j<3;j++){const m=document.createElement('i');m.style.cssText=`left:${w*(.1+Math.random()*.8)}px;top:${h*(k+.7)/N}px`;p.append(m);m.animate([{opacity:1,transform:'none'},{opacity:1,offset:.6},{opacity:0,transform:`translate(${(Math.random()-.5)*w*.3}px,${h*.3}px) rotate(200deg)`}],{duration:480,delay:(k+.3+j*.2)*T,easing:'ease-in',fill:'forwards'})}
  }
  g.animate(mv,o);await f.animate(cl,o).finished;f.remove();
  g.animate({opacity:0},{duration:160,fill:'forwards'});await ras.animate({opacity:0},{duration:300,fill:'forwards'}).finished;p.remove();
}
async function vase(id){ // se va andando, balanceándose, por el lado de la pantalla que tenga más cerca
  const me=run,{p,w,h,x}=suelta(id),der=x>=innerWidth/2-9,d=der?innerWidth-x+w*.7:-(x+w*.7),N=Math.max(5,Math.min(10,Math.round(Math.abs(d)/w/.4))),T=175,q=[{transform:'none',easing:'ease-out'}];
  for(let k=0;k<N;k++){const g=(k%2?-1:1)*7,X=v=>d*v/N;
    q.push({offset:(k+.5)/N,transform:`translate(${X(k+.5)}px,${-h*.06}px) rotate(${g*.6}deg)`,easing:'ease-in'},{offset:(k+1)/N,transform:`translate(${X(k+1)}px,0) rotate(${g}deg)`,easing:'ease-out'});
    setTimeout(()=>{if(me===run)snd('paso')},(k+1)*T-20)}
  p.style.transformOrigin='50% 100%';await p.animate(q,{duration:N*T,fill:'forwards'}).finished;p.remove();
}
async function show(id,ms){focus=id;C[id].show=true;draw();snd('flip');await wait(ms);focus=null;C[id].show=false;draw();await wait(380)}

/* ---------- eventos del motor ---------- */
async function play(x){
  if(M.net)M.log+=({ab:'b',dos:'c',in:'d'}[x.k]||'a')+(M.net.host||x.k==='in'?x.t:(x.t+3)%6);
  const me=run,side=S.f[S.cur].side,A=S.f[S.cur].id,kept=clone(S),n=clone(S),ev=act(n,x);busy=true;
  const id=i=>S.f[i].id;let turnEv=null;
  // S sigue siendo lo que se ve; n es el resultado
  const peek=async i=>{S.f[i].ab=kept.f[i].ab;await show(id(i),1300)};
  flipped=false;draw();
  for(let i=0;i<ev.length;i++){
    if(me!==run)return;const e=ev[i],nx=ev[i+1];
    if(e.e==='hit'){await leap(id(e.a),id(e.t),()=>{snd('hit');shake(lift(id(e.t)));if(nx&&nx.e==='block')floatN(id(e.t),0);else if(nx){floatN(id(e.t),-nx.n);C[id(e.t)].hp=nx.hp;paint(S.f[e.t])}});if(nx&&nx.e==='hurt')i++}
    else if(e.e==='block'){if(kept.f[e.t].imm<=0&&kept.f[e.t].esq<=0||e.ab)await peek(e.t)}
    else if(e.e==='cast'){
      const c=id(e.a),t=id(e.t);if(side===1){if(S.f[e.a].dos)C[c].e.querySelectorAll('.hab').forEach(h=>h.classList.toggle('no',(h.dataset.h==='dos')!==(x.k==='dos')));if(e.ab!=='zzz'||!C[c].zz)await show(c,1900);C[c].zz=e.ab==='zzz'}else await wait(150); // la que se repite solo se enseña la primera vez
      if(e.ab==='libro'){await throwBook(c,t);snd('hit')}
      else if(['triste','atrapa','borra','fallo','labia'].includes(e.ab))await leap(c,t,()=>snd('hit'));
      else if(AB[e.ab].tgt==='foes'){ // golpea a todos a la vez
        snd('zap');wave(c);shake(desk.parentNode,e.ab==='estornudo'?10:4);await wait(200);
        S.f.forEach((q,j)=>{if(!q.alive||(e.ab!=='estornudo'&&q.side===side))return;shake(lift(q.id),12);if(n.f[j].id===q.id)q.def=n.f[j].def;paint(q)});
        S.h.forEach((h,sd)=>{if(S.bd[sd]===n.bd[sd])return;S.bd[sd]=n.bd[sd];for(const q of h){shake(lift(q),12);const w=C[q].e.querySelector('.nums');w.innerHTML=nums(q);w.querySelector('[data-k=def]')?.classList.add('pop')}}); // la banca
        await wait(620)}
      else if(e.ab==='grito'||e.ab==='feo'){snd('zap');shake(desk.parentNode,10);shake(lift(t),12);await wait(420)}
      else{snd('zap');shake(lift(c),9);if(e.ab==='reels'||e.ab==='zzz')shake(lift(t));await wait(360)}
    }
    else if(e.e==='hurt'){const q=id(e.t);shake(lift(q),10);floatN(q,-e.n);C[q].hp=e.hp;paint(S.f[e.t]);await wait(520)}
    else if(e.e==='revive'){await wait(200);C[id(e.t)].hp=e.hp;snd('zap');draw();await wait(500)}
    else if(e.e==='die'){ // la habilidad de Luis borra; a quien se le acaba la de Marquina se va; las demás se rompen
      const q=id(e.t),c=S.f[e.t];await wait(120);if(me!==run)return;c.alive=false;
      if(ev[0].ab==='borra')await borra(q);else if(e.t===kept.cur&&kept.f[e.t].gone)await vase(q);else{tear(q);await wait(650)}
      await wait(80)}
    else if(e.e==='ref'){const q=id(e.t),o=S.f[e.t],v=n.f[e.t].id===q?n.f[e.t]:null;await wait(260);snd('zap');o.low=true;if(v)for(const k of['atq','def','vel','imm'])o[k]=v[k];draw();await wait(e.cura?550:850)}
    else if(e.e==='pas')await peek(e.t);
    else if(e.e==='steal'&&x.k==='ab'&&kept.f[e.a].ab==='atrapa'){for(const i of[e.a,e.t]){S.f[i].ab=n.f[i].ab;S.f[i].used=n.f[i].used}draw();await show(id(e.a),1300)} // lo que ha robado
    else if(e.e==='heal'){const q=id(e.t),o=S.f[e.t],v=n.f[e.t];if(v.id===q)o.atq=v.atq;C[q].hp=e.hp;paint(o);floatN(q,'+'+e.n,COL.verde);snd('slide');await wait(750)}
    else if(e.e==='in'){S.h[e.side]=S.h[e.side].filter(q=>q!==e.id);S.f[e.t]=n.f[e.t].id===e.id?{...n.f[e.t]}:entra(S,e.id,e.side);C[e.id].hp=R.hp;snd('slide');draw();await wait(620)}
    else if(e.e==='skip'){shake(lift(id(e.t)),5);await wait(420)}
    else if(e.e==='turn')turnEv=e;
    else if(e.e==='end'){S=n;return finish(e.w)}
  }
  if(me!==run)return;
  S=n;S.f.forEach(c=>C[c.id].hp=Math.max(0,c.hp));
  if(x.k==='ab'&&!turnEv&&!S.pend.length){ // habilidad recién robada: se enseña; si se puede usar, queda volteada
    if(side===0&&abTargets(S,S.f[S.cur]).length)flipped=true;else await show(A,1300);if(me!==run)return}
  busy=false;draw();
  step();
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
const chk=()=>S.round+S.f.map(c=>pel(c.id)+c.hp).sort().join('');
function mv(x){if(M.net)M.net.send({k:x.k,t:x.t,h:chk()});disarm();shut();play(x)}

/* ---------- entrada ---------- */
function tap(id,el){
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
function zoom(id,bot=[]){ // bot: [[texto, función, apagado]]
  const z=$('#zoom'),land=innerWidth/innerHeight>1.02,w=land?Math.min(innerWidth*.4,(innerHeight-(bot.length?190:120))/1.1875,470):Math.min(innerWidth*.86,(innerHeight-(bot.length?270:160))/2/1.1875);
  const c=S&&S.f[fi(id)],live=c&&c.alive;zid=id;z.style.setProperty('--w',w+'px');
  z.innerHTML=front(id)+back(id,live?c:null)+(bot.length?'<div class="brk"></div>'+bot.map(b=>`<button class="btn"${b[2]?' disabled':''}>${b[0]}</button>`).join(''):'');
  z.firstElementChild.insertAdjacentHTML('beforeend',`<div class="nom">${id in U.c||S?ncon(id):nom(id)}</div>`);
  z.querySelector('.nums').innerHTML=nums(id,live?C[id].v:null);z.querySelector('.face').classList.toggle('low',!!(live&&c.low));z.classList.add('on');snd('flip');
  z.querySelectorAll('.btn').forEach((b,i)=>b.onclick=e=>{e.stopPropagation();shut();bot[i][1]()});const b=z.querySelector('.btn:not([disabled])');if(b)b.focus({preventScroll:true});
}
const shut=()=>{$('#zoom').classList.remove('on');zid=null};
$('#zoom').addEventListener('click',shut);addEventListener('keydown',e=>{if(e.key==='Escape')shut()});

/* ---------- cuenta ---------- */
// U: la cuenta tal como está en u/<uid>. Sin sesión es la de invitado: las cartas básicas, contra bots y sin guardar nada.
const alAzar=l=>l.map(i=>[Math.random(),i]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]); // el primer mazo de cada uno sale al azar
const invitado=()=>({n:'',t:0,a:0,s:0,w:0,l:0,d:0,k:0,bd:0,bn:0,m:alAzar(BASE).slice(0,5).join(),c:Object.fromEntries(BASE.map(i=>[i,0])),v:{}});
let U=invitado(),UID=null,A={bot:4};try{A={...A,...JSON.parse(localStorage.cartas3||'{}')}}catch(_){} // A: lo de este aparato
const save=()=>{try{localStorage.cartas3=JSON.stringify(A)}catch(_){}},guardaU=()=>{try{localStorage['u_'+UID]=JSON.stringify(U)}catch(_){}};
const app=()=>firebase.apps.length?firebase.app():firebase.initializeApp(CFG);
const AUTH=window.__AUTH||{init(f){app();firebase.auth().useDeviceLanguage();firebase.auth().onAuthStateChanged(u=>f(u&&u.uid))},
  entra:()=>{const g=new firebase.auth.GoogleAuthProvider();g.setCustomParameters({prompt:'select_account'});return firebase.auth().signInWithPopup(g)},sale:()=>firebase.auth().signOut(),token:()=>firebase.auth().currentUser.getIdToken()};
const api=(p,o)=>fetch(CFG.databaseURL+p,{signal:AbortSignal.timeout(9000),...o}).then(r=>{if(!r.ok)throw r.status;return r.status===204?null:r.json()});
const limpia=o=>({...invitado(),...o,c:o.c||{},v:o.v||{}});
// Los cambios se aplican al momento y se mandan en orden. Si el servidor rechaza uno, vale lo que diga el servidor.
const cola=v=>{const k='cola_'+UID;if(v){localStorage[k]=JSON.stringify(v);return v}try{return JSON.parse(localStorage[k]||'[]')}catch(_){return[]}};
let envio=Promise.resolve();
function anota(op,p){
  for(const k in p){const[a,b]=k.split('/'),v=p[k]&&p[k]['.sv']?Date.now():p[k];if(b)U[a]={...U[a],[b]:v};else U[k]=v}
  if(!UID)return;if(op.k==='p'||op.k==='b')U.k=Date.now();guardaU();cola([...cola(),{op,p}]);envia();
}
const envia=()=>envio=envio.then(async()=>{const uid=UID;for(let q;uid&&uid===UID&&(q=cola()).length;){
  const{op,p}=q[0],pun='pbi'.includes(op.k),f=A.ult&&A.ult[uid]||0;if(pun&&op.k!=='i'&&Date.now()-f<21000)await wait(21000-Date.now()+f); // el servidor pide 20 s entre partidas
  if(uid!==UID)return;
  try{const d={['u/'+uid+'/op']:op};for(const k in p)d['u/'+uid+'/'+k]=p[k];if(pun)d['u/'+uid+'/k']={'.sv':'timestamp'};
    await api('/.json?print=silent&auth='+await AUTH.token(),{method:'PATCH',keepalive:true,body:JSON.stringify(d)});if(pun){A.ult={[uid]:Date.now()};save()}cola(cola().slice(1))}
  catch(e){if(typeof e==='number'&&e<500){cola([]);await trae()}return}}}).catch(()=>{});
async function trae(){const uid=UID,o=await api('/u/'+uid+'.json');if(uid!==UID)return;if(o){U=limpia(o);guardaU();if(phase==='menu')menu(1)}else if(!cola().length){U=invitado();delete localStorage['u_'+uid];if(phase==='menu')menu()}return o}
async function sesion(uid){
  UID=uid;U=invitado();if(!uid){if(phase!=='play')menu();return}
  try{U=limpia(JSON.parse(localStorage['u_'+uid]))}catch(_){}
  let o;try{if(cola().length)await envia();o=await trae()}catch(_){o=U.n?U:null;if(!o){UID=null;return menu()}} // sin conexión y sin copia: invitado
  if(A.pend&&A.pend.uid===uid&&U.n){puntua(A.pend.t,0)} // cerró la página a mitad de una partida en línea
  if(!M||M.done)menu();
}
const pendiente=()=>{delete A.pend;save()};
function mueve(d){const t=Math.max(ARENAS[U.a].t,U.t+d),a=Math.max(U.a,arenaDe(t));return{t,a}} // de una arena no se baja
function puntua(foe,s){ // s: 1 gané, 0 perdí, .5 empate
  const v={t:U.t,a:U.a},{t,a}=mueve(trofeos(U.t,foe,s)),g=entre(s===1?ARENAS[U.a].gana:ARENAS[U.a].pierde),k=s===1?'w':s===0?'l':'d';pendiente();
  anota({k:'p'},{t,a,s:U.s+g,[k]:U[k]+1});return{d:t-v.t,g,sube:a>v.a};
}
function botGanado(){ // las primeras victorias del día contra bots dan algo de dinero
  if(!UID)return{d:0,g:0};const bd=Math.floor((Date.now()-18e6)/864e5),bn=bd===U.bd?U.bn+1:1;if(bn>BOT.tope)return{d:0,g:0};
  const g=Math.round(entre(ARENAS[U.a].gana)*BOT.parte);anota({k:'b'},{s:U.s+g,bd,bn});return{d:0,g};
}
const plata=n=>{const s=Math.floor(n/100),c=n%100,x=[];if(s)x.push(s+(s===1?' sol':' soles'));if(c||!s)x.push(c+(c===1?' céntimo':' céntimos'));return x.join(' y ')};
const SOLSVG='<svg class="sol" viewBox="0 0 40 40"><circle cx="20" cy="20" r="18" fill="#b98a2e"/><circle cx="20" cy="19" r="17" fill="#ecc75a"/><circle cx="20" cy="19" r="12.500" fill="#d9d9d4" stroke="#a8803a" stroke-width="1.500"/><path d="M24 14c-2-2.500-8-2-8 1.500 0 4 8.500 2.500 8.500 6.500 0 3.500-6.500 4-9 1" fill="none" stroke="#5c5a55" stroke-width="2.600" stroke-linecap="round"/></svg>';
const COPA='<svg class="copa" viewBox="0 0 40 40"><path d="M9 5h22v9c0 8-4 13-11 13S9 22 9 14z" fill="#ecb92e" stroke="#7a5a12" stroke-width="2.400" stroke-linejoin="round"/><path d="M9 8H3c0 7 2 11 7 12M31 8h6c0 7-2 11-7 12M20 27v5M12 35h16" fill="none" stroke="#7a5a12" stroke-width="3" stroke-linecap="round"/><path d="M14 9c0 6 1 9 3 12" stroke="#fff3c4" stroke-width="2.600" fill="none" stroke-linecap="round"/></svg>';
const mazo=()=>{const m=(U.m||'').split(',').filter((i,k,l)=>i in U.c&&IDS.includes(i)&&l.indexOf(i)===k).slice(0,5);for(const i of IDS)if(m.length<5&&i in U.c&&!m.includes(i))m.push(i);return m};

/* ---------- ranking ---------- */
let RK=[];
function ranking(){ // cada quien sale en su arena, con su puesto general
  const L=[...document.querySelectorAll('#cam ol')];if(!L.length)return;L.forEach(l=>l.replaceChildren());
  RK.forEach(([id,o],i)=>{
    const li=document.createElement('li'),p=document.createElement(i?'i':'b'),n=document.createElement('span'),r=document.createElement('span');if(id===UID)li.className='yo';
    p.textContent=i?i+1:'GM';n.textContent=o.n;r.textContent=o.t;li.append(p,n,r);L[arenaDe(o.t)].append(li)});
}
async function board(){
  try{const d=await api('/u.json?orderBy="t"&limitToLast=100')||{};if(UID&&U.n&&d[UID])d[UID]={...d[UID],n:U.n,t:U.t};RK=Object.entries(d).filter(([,o])=>o&&typeof o.n==='string'&&Number.isFinite(o.t)&&o.w+o.l+o.d>0).sort((a,b)=>b[1].t-a[1].t||(a[0]<b[0]?-1:1));ranking()}catch(_){}
}
setInterval(()=>{if(phase==='menu'&&!document.hidden){if(UID&&cola().length)envia();if($('#menu').classList.contains('cam'))board()}},30000);

/* ---------- cartas y mazo ---------- */
let cambio=null;
const puede=id=>{const p=id in U.c&&precio(id,niv(id));return!!p&&U.c[id]>=p.cartas&&U.s>=p.soles};
const pinta=q=>{for(const b of document.querySelectorAll(q))b.querySelector('.nums').innerHTML=nums(b.dataset.id)},cd=id=>`<div class="cd">${front(id)}</div>`;
const fila=m=>m.map((id,i)=>`<button data-id="${id}" class="${i>2?'sup':''}" aria-label="${nom(id)}">${cd(id)}</button>`).join('');
// El mazo como en la mesa: las tres primeras son titulares y las otras dos van a la banca. Debajo, o al lado, el resto de cartas.
const copias=id=>{const p=id in U.c&&precio(id,niv(id));return p?`<em${U.c[id]>=p.cartas?' class="ya"':''}>${U.c[id]}/${p.cartas}</em>`:''};
const pieza=(id,ex='',pie='')=>`<button data-id="${id}" class="${ex}${puede(id)?' lis':''}" aria-label="${nom(id)}"><h3>${id in U.c?ncon(id):nom(id)}</h3><div class="hue"><div class="cd">${front(id)}${copias(id)}</div></div>${pie}</button>`;
function catalog(){
  const m=mazo(),t=m.map(i=>pieza(i));
  $('#mz').innerHTML=`<div class="tit">${t.slice(0,3).join('')}</div><div class="ban">${BACK}${t.slice(3).join('')}${SEAT}</div>`;$('#mz').classList.toggle('cambia',!!cambio);
  $('#cg').innerHTML=ARENAS.flatMap((ar,a)=>ar.cartas.filter(i=>!m.includes(i)).map(id=>id in U.c?pieza(id):pieza(id,'cerr',`<p>${a>U.a?ar.n:'En cofres'}</p>`))).join('');
  pinta('#mz button');pinta('#cg button');acomoda();
}
function acomoda(){ // el tamaño más grande con el que todo cabe sin desplazarse
  const z=$('#cat'),W=z.clientWidth,H=z.clientHeight,l=G.land,p=l?(G.mini?14:28):16,D=l?Math.min(W*.36,(H-p*2-60)/.95):Math.min(W-p*2,(H*.42-50)/.95),A=l?W-D-p*3.4:W-p*2,B=l?H-p*2:H-p*3-D*.95-44,n=$('#cg').children.length,x=G.mini?34:46,g=G.mini?8:12;
  let c=1,w=0;for(let k=2;k<=n;k++){const f=Math.ceil(n/k),v=Math.min((A-g*(k-1))/k,(B-g*(f-1))/f/1.1875-x/1.1875,190);if(v>w){w=v;c=k}}
  for(const[k,v]of[['--D',D+'px'],['--c',w+'px'],['--n',c],['--p',p+'px'],['--g',g+'px']])z.style.setProperty(k,v);
}
function openCat(){cambio=null;$('#menu').className='on cat';catalog()}
$('#mm').onclick=openCat;
const donde=id=>document.querySelector(`#cat [data-id="${id}"] .cd`);
function pon(a,b){ // a y b cambian de sitio; al menos una es del mazo
  const m=mazo(),i=m.indexOf(a),j=m.indexOf(b),R=new Map([...document.querySelectorAll('#cat .cd')].map(e=>[e.closest('button').dataset.id,e.getBoundingClientRect()]));
  if(i>=0)m[i]=b;if(j>=0)m[j]=a;cambio=null;snd('slide');anota({k:'n'},{m:m.join()});catalog();
  for(const[id,o]of R){const e=donde(id),n=e.getBoundingClientRect();if(id!==a&&Math.hypot(o.left-n.left,o.top-n.top)>3)e.animate([{transform:`translate(${o.left-n.left}px,${o.top-n.top}px) scale(${o.width/n.width})`},{transform:'none'}],{duration:240,easing:'cubic-bezier(.3,.8,.3,1)'})}
}
$('#cat').addEventListener('pointerdown',e=>{
  const b=e.target.closest('button');if(!b||cambio||!(b.dataset.id in U.c))return;const id=b.dataset.id,m=mazo();
  arrastra(e,b.dataset.id,b.querySelector('.cd'),()=>[...document.querySelectorAll(m.includes(id)?'#cat button:not(.cerr) .hue':'#mz .hue')].filter(x=>!b.contains(x)),t=>{pon(id,t.parentNode.dataset.id);const c=donde(id);return[c,c]});
});
$('#cat').onclick=e=>{const b=e.target.closest('button');if(!b)return;const id=b.dataset.id;
  if(cambio){if(mazo().includes(id))return pon(cambio,id);cambio=null;return catalog()}
  ficha(id)};
function ficha(id){const q=[],p=id in U.c&&precio(id,niv(id));if(id in U.c&&!mazo().includes(id))q.push(['Al mazo',()=>{cambio=id;catalog()}]);if(p)q.push([`Nivel ${niv(id)+1} · ${plata(p.soles)}`,()=>mejora(id),!puede(id)]);zoom(id,q)}
function mejora(id){if(!puede(id))return;const l=niv(id),p=precio(id,l);anota({k:'m',i:id},{s:U.s-p.soles,['c/'+id]:U.c[id]-p.cartas,['v/'+id]:l+1});catalog();ficha(id);snd('zap');for(const k in NIVEL){const e=document.querySelector(`#zoom [data-k=${k}]`);if(e)e.classList.add('pop')}}

/* ---------- camino de arenas ---------- */
function camino(){
  $('#menu').className='on cam';
  $('#cam').innerHTML=ARENAS.map((a,i)=>{const g=ARENAS[i+1],v=i<U.a?100:i>U.a?0:g?Math.max(0,Math.min(100,100*(U.t-a.t)/(g.t-a.t))):100;
    return`<section class="${i>U.a?'cerr':''}"><div class="vis v_${a.v}"></div><h3>${a.n}<span>${a.t?COPA+a.t:''}</span></h3><div class="via${g?'':' fin'}"><u style="--p:${v}%"></u>${i===U.a?`<b style="--p:${g?v:0}%">${U.t}</b>`:''}</div><div class="ks">${a.cartas.map(id=>`<button data-id="${id}" class="${id in U.c?'':'cerr'}">${cd(id)}<span>${nom(id)}</span></button>`).join('')}</div><ol></ol></section>`}).join('');ranking();board();
  pinta('#cam button');const z=$('#cam'),s=z.children[U.a];z.scrollTop=s.offsetTop-(z.clientHeight-s.offsetHeight)/2;z.scrollLeft=s.offsetLeft-(z.clientWidth-s.offsetWidth)/2;
}
$('#cam').addEventListener('wheel',e=>{const z=$('#cam');if(z.scrollWidth>z.clientWidth+4&&Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.preventDefault();z.scrollLeft+=e.deltaY}},{passive:false});
$('#rt').onclick=$('#ar').onclick=camino;$('#cam').onclick=e=>{const b=e.target.closest('button');if(b)zoom(b.dataset.id)};

/* ---------- tienda ---------- */
const DIBUJO={chico:'<svg viewBox="0 0 200 150"><path d="M22 52Q24 36 42 34H158Q176 36 178 52L184 112Q184 128 168 130H32Q16 128 16 112z" fill="#2f6fb0" stroke="#1b1a19" stroke-width="6" stroke-linejoin="round"/><path d="M24 62H176" stroke="#1b1a19" stroke-width="7"/><path d="M26 62H174" stroke="#d9d4c6" stroke-width="3" stroke-dasharray="4 4"/><path d="M160 62l16 18" stroke="#d8362a" stroke-width="8" stroke-linecap="round"/><path d="M34 82h70M34 96h44" stroke="#8fc0ea" stroke-width="4" stroke-linecap="round"/><path d="M58 36l8-26 12 3-4 23M92 35l2-30h12l2 30M126 35l10-22 11 5-8 18" fill="#f0c53a" stroke="#1b1a19" stroke-width="5" stroke-linejoin="round"/></svg>',
 grande:'<svg viewBox="0 0 200 190"><path d="M72 34C72 6 128 6 128 34" fill="none" stroke="#1b1a19" stroke-width="11"/><path d="M30 178Q22 60 58 36Q100 20 142 36Q178 60 170 178Q100 188 30 178z" fill="#8c1f2f" stroke="#1b1a19" stroke-width="6" stroke-linejoin="round"/><path d="M50 92Q100 78 150 92L156 164Q100 172 44 164z" fill="#a92c3e" stroke="#1b1a19" stroke-width="5" stroke-linejoin="round"/><path d="M48 106Q100 94 152 106" fill="none" stroke="#e8e2d4" stroke-width="4" stroke-dasharray="5 4"/><path d="M112 98l6 22" stroke="#ecc75a" stroke-width="7" stroke-linecap="round"/><path d="M46 62Q100 42 154 62" fill="none" stroke="#5e1420" stroke-width="5"/><path d="M84 128l16-9 16 9v14l-16 9-16-9z" fill="#f3efe4" stroke="#1b1a19" stroke-width="4"/></svg>'};
function tienda(){
  $('#menu').className='on shop';const falta=alcance(U.a).some(i=>!(i in U.c));
  $('#tienda').innerHTML=`<div class="din">${SOLSVG}${plata(U.s)}</div><div class="prods">`+Object.entries(COFRES).map(([k,c])=>`<div class="prod">${DIBUJO[k]}<h3>${c.n}</h3><p>${falta?c.nuevas+' nueva y ':''}${c.repes} repetidas</p><button class="btn" data-k="${k}"${U.s<c.precio?' disabled':''}>${plata(c.precio)}</button></div>`).join('')+'</div>';
}
$('#ti').onclick=tienda;
$('#tienda').onclick=async e=>{const b=e.target.closest('button');if(!b||U.s<COFRES[b.dataset.k].precio)return;const k=b.dataset.k,o=abrir(k,U),ids=[...o.nuevas,...Object.keys(o.copias).filter(i=>!o.nuevas.includes(i))];if(!ids.length)return;
  const op={k:'c',f:k},p={s:U.s-COFRES[k].precio};ids.forEach((i,j)=>{op['i'+j]=i;op['n'+j]=o.copias[i];p['c/'+i]=(U.c[i]||0)+o.copias[i]});
  anota(op,p);await muestra(ids.map(i=>({id:i,n:o.copias[i],t:o.nuevas.includes(i)?'Nueva':''})),DIBUJO[k]);if($('#menu').classList.contains('shop'))tienda()};
// enseña cartas una a una; con dibujo, primero el cofre cerrado
async function muestra(L,dib){
  const z=$('#abre'),toca=()=>new Promise(r=>z.onclick=r);z.classList.add('on');
  if(dib){z.innerHTML=`<div class="cof">${dib}</div>`;await toca();snd('zap');await z.firstChild.animate([0,1,-1,1,-1,.6,0].map((k,i)=>({transform:`rotate(${k*9}deg) scale(${1+i*.04})`})),{duration:480}).finished}
  for(const{id,n,t}of L){
    z.innerHTML=`<div class="sale" style="--w:${Math.min(innerWidth*.62,innerHeight*.5,340)}px">${front(id)}<div class="nom">${nom(id)}</div></div><div class="can">${n?`<span>×${n}</span>`:''}${t?`<b>${t}</b>`:''}</div>`;z.querySelector('.nums').innerHTML=nums(id);t?ding():snd('flip');
    z.firstChild.animate([{transform:'translateY(60px) rotateY(180deg) scale(.4)'},{transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.9,.3,1.15)'});
    if(n){const q=z.querySelector('.can span'),t0=performance.now(),f=()=>{const v=Math.min(1,(performance.now()-t0)/600);if(!q.isConnected)return;q.textContent='×'+Math.round(n*v);if(v<1)requestAnimationFrame(f)};f()}
    await toca();
  }
  z.classList.remove('on');z.onclick=null;
}
async function subida(){ // arena nueva: el sitio y las cartas que ya pueden tocar
  const z=$('#abre'),a=ARENAS[U.a];z.innerHTML=`<h2>${a.n}</h2><div class="fila" style="--w:${Math.min(innerWidth/(a.cartas.length+.8),innerHeight*.34,210)}px">${a.cartas.map(i=>`<div class="sale">${front(i)}<div class="nom">${nom(i)}</div></div>`).join('')}</div>`;
  z.querySelectorAll('.nums').forEach((e,i)=>e.innerHTML=nums(a.cartas[i]));z.classList.add('on');ding();await new Promise(r=>z.onclick=r);z.classList.remove('on');z.onclick=null;
}

/* ---------- en línea ---------- */
let DB,bye=Promise.resolve();const idle=()=>bye.then(()=>{if(DB&&phase==='menu'&&!tok)DB.goOffline()}); // se desconecta solo cuando ya salió el último mensaje
const db=()=>{if(!DB){app();DB=firebase.database()}else DB.goOnline();return DB};
const once=(ref,ms)=>new Promise(r=>{const f=ref.on('value',v=>{if(v.val()!=null){ref.off('value',f);clearTimeout(t);r(v.val())}}),t=setTimeout(()=>{ref.off('value',f);r(null)},ms)});
const clean=t=>{try{const o=JSON.parse(t),n=(v,a,b,d)=>Number.isFinite(v)?Math.min(b,Math.max(a,v)):d;const m=String(o.m||'').split(',');if(m.length!==5||new Set(m).size!==5||!m.every(i=>IDS.includes(i)))return null;const l=String(o.l||'').split(',').map(x=>n(Math.round(+x),1,NIVEL.max,1));return{name:String(o.name||'?').slice(0,14),t:n(o.t,0,1e5,0),m,l:m.map((_,i)=>l[i]||1),seed:n(o.seed,0,4294967295,0)}}catch(_){return null}};
// Cola de un solo puesto: el primero espera ahí, el segundo se lo lleva y quedan emparejados.
async function seek(tok){
  const d=db(),q=d.ref('q/'+VER),card=x=>JSON.stringify({name:U.n,t:U.t,m:tok.m.join(),l:tok.m.map(niv).join(),...x});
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
    const r=d.ref('r/'+id),mine=()=>q.transaction(v=>v&&v.id===id?null:v===null?null:undefined,undefined,false);
    q.onDisconnect().remove();const hb=setInterval(()=>q.transaction(v=>v===null?null:v.id===id?{id,at:firebase.database.ServerValue.TIMESTAMP}:undefined,undefined,false),20000);
    const b=await new Promise(res=>{const f=r.child('b').on('value',v=>v.val()!=null&&end(v.val())),end=v=>{r.child('b').off('value',f);res(v)};tok.stop=()=>end(null)});
    clearInterval(hb);await q.onDisconnect().cancel();
    if(!b){await mine();return}
    const foe=clean(b);if(!foe){r.remove();continue}
    const seed=crypto.getRandomValues(new Uint32Array(1))[0];await r.child('a').set(card({seed}));return channel(r,'a',foe,seed);
  }
}
function channel(r,me,foe,seed){
  const ot=me==='a'?'b':'a',box=[];let wake=null,gone=null,over=false,live=true,fin=false,quit=false;const N={id:r.key,foe,seed,host:me==='a',onbye:null,live:()=>live};
  const left=()=>{if(!over&&!fin&&N.onbye)N.onbye()};
  r.child('m').on('child_added',v=>{let o;try{o=JSON.parse(v.val())}catch(_){return}if(o.f===me)return;if(typeof o.c==='string'){if(N.onchat)N.onchat(o.c.slice(0,80));return}if(o.q){quit=true;return}if(over)return;if(o.bye)return left();if(o.fin){fin=true;return}if(wake){const w=wake;wake=null;w(o)}else box.push(o)});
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
let tick;const disarm=()=>{clearInterval(tick);$('#ck').innerHTML=''};
function arm(s,f){disarm();if(!M.net)return;const end=Date.now()+s*1000;tick=setInterval(()=>{const l=Math.ceil((end-Date.now())/1000);if(l<=0){disarm();shut();f()}else $('#ck').innerHTML=l<=15?num(l):''},250)}

/* ---------- bot ---------- */
let WK;const brain=(s,l)=>new Promise(r=>{try{WK=WK||new Worker(URL.createObjectURL(new Blob([ENGINE+';onmessage=e=>postMessage(botMove(e.data[0],e.data[1]))'])));WK.onmessage=e=>r(e.data);WK.onerror=()=>r(botMove(s,l));WK.postMessage([s,l])}catch(_){r(botMove(s,l))}});

/* ---------- partida ---------- */
let M=null;
// Datos de cada partida en línea, sin nombres, vista desde el anfitrión: s/<media sala>. La escriben los dos y vale la primera. Con semilla y jugadas se puede repetir entera.
function record(w,left){
  if(!M.net||!S)return;const h=M.net.host,la=M.la.map(pel),lb=M.lb.map(pel),[va,vb]=(h?[M.la,M.lb]:[M.lb,M.la]).map(l=>l.map(i=>S.lv[i]));
  const j=JSON.stringify({v:VER,a:h?M.yo:M.foe.t,b:h?M.foe.t:M.yo,la:h?la:lb,lb:h?lb:la,va:va.join(),vb:vb.join(),s:M.seed,m:M.log,n:S.round,w:w===2||h?w:1-w,q:left?1:0});
  api('/s/'+M.net.id.slice(0,12)+'.json?print=silent',{method:'PUT',keepalive:true,body:JSON.stringify({j,t:{'.sv':'timestamp'}})}).catch(()=>{});
}
// w: 0 gané, 1 perdí, 2 empate, -1 se cortó (no cuenta). left: alguien se fue
async function finish(w,left){
  if(!M||M.done)return;M.done=true;if(w>=0)record(w,left);disarm();if(left||w<0)run++;const me=run;busy=true;focus=null;shut();
  if(M.net)M.net.end(w<0?{bye:1}:{fin:1});
  const q=M.net&&w>=0?puntua(M.foe.t,w===0?1:w===1?0:.5):!M.net&&w===0?botGanado():{d:0,g:0};if(M.net)pendiente();M.sube=q.sube;
  phase='end';S.f.forEach(c=>C[c.id].hp=Math.max(0,c.hp));
  draw();tags();$('#x').classList.remove('on');if(left&&w===0)$('#rival').classList.remove('on');
  $('#end p').textContent=w<0?'Se cortó':left&&w===0?'Se fue':['Ganaste','Perdiste','Empate'][w];
  $('#dl').innerHTML=!M.net?'':COPA+num(U.t)+(q.d?num((q.d>0?'+':'')+q.d,q.d>0?COL.verde:COL.rojo):'');$('#pl').innerHTML=q.g?SOLSVG+'+'+plata(q.g):'';
  await wait(500);if(me===run)$('#end').classList.add('on');
}
function tags(){for(const[k,p]of[['#t0',M&&{name:U.n,t:U.t}],['#t1',M&&M.foe]])$(k).textContent=p?p.name+(M.net?' '+p.t:''):''}
function wipe(){if(M&&M.net)M.net.close();chatOff();run++;disarm();shut();$('#end').classList.remove('on');for(const id in C)C[id].e.remove();C={};S=null;fx.innerHTML='';mine=[];theirs=[];busy=false;flipped=false;focus=null;
  document.querySelectorAll('.slot,.bench,#rival').forEach(e=>e.classList.remove('on'))}
function start(m){
  wipe();M=m;M.log='';M.yo=U.t;$('#menu').className='';$('#x').classList.add('on');$('#x').textContent='✕';
  M.seed=m.net?m.net.seed:Math.random()*4294967296>>>0;
  mine=m.m||mazo();const lv=Object.fromEntries([...mine.map(i=>[i,niv(i)]),...m.foe.m.map((i,k)=>['~'+i,m.foe.l[k]])]);theirs=(m.net?m.foe.m:botLine(m.foe.m,m.bot)).map(i=>'~'+i);order=[...mine,...theirs];M.la=mine;M.lb=theirs; // las tres primeras del mazo salen a la mesa
  S=newGame(mine.slice(0,3),theirs.slice(0,3),mine.slice(3),theirs.slice(3),M.seed,m.net&&!m.net.host?1:0,lv);
  if(m.net){A.pend={uid:UID,t:m.foe.t};save();m.net.onbye=()=>finish(0,1);m.net.onchat=t=>say(t,0);$('#chat').classList.add('on')}
  phase='play';busy=true;tags();$('#rival').classList.add('on');
  for(const id of order){C[id]=make(id);C[id].e.style.display='none';put(id,G.DW/2,-G.ch,.7,0)}
  // se reparten una a una: dibujarlas a la vez daba un tirón mientras se acerca la cámara
  const me=run,sale=C[order[0]].e.style.transform;order.forEach((id,i)=>setTimeout(()=>{if(me!==run)return;const z=C[id].e.style,t=z.transform;z.transition='none';z.transform=sale;z.display='';C[id].e.offsetWidth;z.transition='';z.transform=t},120+i*40));
  snd('slide');draw();setTimeout(()=>{if(me!==run)return;next(S,[]);busy=false;draw();step()},1500);
}

/* ---------- chat ---------- */
let bt;const chat=$('#chat'),ci=$('#chat input');
function chatOff(){chat.className='';$('#log').innerHTML='';$('#bub').className='';ci.value='';ci.blur()}
function say(t,me){
  const e=document.createElement('p');e.textContent=t;if(me)e.className='yo';$('#log').append(e);$('#log').scrollTop=1e6;
  if(!me){snd('slide');if(!chat.classList.contains('open')){const b=$('#bub');b.textContent=t;b.className='on';clearTimeout(bt);bt=setTimeout(()=>b.className='',7000)}}
}
$('#cb').onclick=()=>{if(chat.classList.toggle('open')){$('#bub').className='';$('#log').scrollTop=1e6;ci.focus()}else ci.blur()};
$('#chat form').onsubmit=e=>{e.preventDefault();const t=ci.value.trim().slice(0,80);if(!t||!M||!M.net)return;M.net.send({c:t});say(t,1);ci.value=''};
$('#bub').onclick=()=>$('#cb').click();
ci.addEventListener('keydown',e=>{if(e.key==='Escape')$('#cb').click()});
addEventListener('keydown',e=>{ // Enter abre el chat; con el mensaje vacío lo cierra
  if(e.key!=='Enter'||e.repeat||e.isComposing||!chat.classList.contains('on'))return;const o=chat.classList.contains('open');
  if(o&&document.activeElement===ci&&ci.value.trim())return;e.preventDefault();e.stopPropagation();if(o&&document.activeElement!==ci)ci.focus();else $('#cb').click();
},true);

/* ---------- menú ---------- */
let tok=null;
const vsBot=()=>{const m=botMazo(alcance(U.a),A.bot-1);start({bot:A.bot-1,foe:{name:'Bot '+A.bot,m,l:m.map(i=>nivelBot(i,U.a))}})};
const INAPP=/Instagram|FBAN|FBAV|FB_IAB|Messenger|; wv\)/.test(navigator.userAgent); // Google no deja iniciar sesión dentro de esas apps
function menu(solo){
  if(!solo){if(M&&M.sube){wipe();M=null;phase='menu';escena(U.a);$('#menu').className='on';subida().then(()=>menu());return}wipe();M=null;phase='menu';tags();$('#x').classList.remove('on');idle()}
  else if(!$('#menu').classList.contains('home'))return;
  if(ARENAS[U.a].v!==av)escena(U.a);const g=ARENAS[U.a+1],a=ARENAS[U.a];
  $('#menu').className='on '+(UID&&!U.n?'who':'home')+(UID?'':' inv');if(UID&&!U.n)$('#who input').focus();
  $('#nm').textContent=U.n;$('#rt').innerHTML=COPA+num(U.t);$('#ar').innerHTML=`<div class="bar3"><u style="width:${g?Math.max(3,Math.min(100,100*(U.t-a.t)/(g.t-a.t))):100}%"></u></div><p><span>${a.n}</span>${g?`<span>${g.n} ${g.t}</span>`:''}</p>`;
  $('#mo').innerHTML=SOLSVG+'<span>'+plata(U.s)+'</span>';$('#in').hidden=INAPP;$('#ia').hidden=!INAPP;
  $('#mm').innerHTML=fila(mazo());pinta('#mm button');$('#mm').classList.toggle('av',IDS.some(puede));$('#ti').classList.toggle('av',U.s>=COFRES.chico.precio);$('#lv').value=A.bot;level();
}
const level=()=>{$('#bl').innerHTML=num(A.bot)};
async function online(){
  if(tok)return;wake();$('#menu').className='on wait';const t=tok={off:false,m:mazo()};let n=null;
  try{n=await seek(t)}catch(_){}
  if(tok===t)tok=null;
  if(t.off){if(n){n.end({bye:1});n.close()}return idle()}
  if(n){ding();start({net:n,foe:n.foe,m:t.m})}else menu();
}
$('#who').addEventListener('submit',e=>{e.preventDefault();const v=$('#who input').value.trim().slice(0,14);if(!v||!UID)return;const nuevo=!U.n;U.n=v;
  if(nuevo){const o=U;U.k=Date.now();anota({k:'i'},{...Object.fromEntries(['n','t','a','s','w','l','d','bd','bn','m'].map(k=>[k,o[k]])),k:{'.sv':'timestamp'},...Object.fromEntries(BASE.map(i=>['c/'+i,0]))})}else anota({k:'n'},{n:v});menu()});
$('#nm').onclick=()=>{$('#menu').className='on who ya';$('#who input').value=U.n;$('#who input').focus()};
$('#sa').onclick=()=>AUTH.sale(); // lo que falte mandar queda en su cola
$('#in').onclick=()=>{wake();AUTH.entra().catch(()=>{})};
$('#lv').oninput=e=>{A.bot=+e.target.value;save();level()};
$('#on').onclick=online;$('#vs').onclick=vsBot;
$('#cx').onclick=()=>{if(tok){tok.off=true;if(tok.stop)tok.stop()}menu()};
$('#again').onclick=async e=>{e.stopPropagation();if(M.sube){const n=M.net;wipe();M=null;phase='menu';escena(U.a);await subida();return n?online():vsBot()}if(M.net){wipe();M=null;tags();online()}else vsBot()};
$('#back').onclick=e=>{e.stopPropagation();menu()};
$('#x').onclick=e=>{e.stopPropagation();const x=$('#x');if(x.textContent==='✕'){x.textContent='¿Rendirse?';setTimeout(()=>x.textContent='✕',2500);return}
  if(M&&!M.done){M.done=true;if(M.net){record(1,1);M.net.end({bye:1});puntua(M.foe.t,0)}}menu()};
// volver al menú: el botón, tocar fuera de la mesa o Escape
const dentro=()=>/\b(cat|cam|shop)\b/.test($('#menu').className)&&!copia&&!zid&&!$('#abre').classList.contains('on');
$('#vol').onclick=()=>menu();$('#scene').addEventListener('click',e=>{if(dentro()&&!e.composedPath().includes(desk))menu()});
addEventListener('keydown',e=>{if(e.key==='Escape'&&dentro())menu()},true);
addEventListener('resize',()=>{size();draw();if($('#menu').classList.contains('cat'))acomoda()});
addEventListener('beforeunload',e=>{if(M&&!M.done){e.preventDefault();e.returnValue=''}});
escena(0);/*BOOT*/document.fonts.ready.then(()=>{menu();AUTH.init(sesion)});
