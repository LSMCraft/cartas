// Reglas puras: sin DOM. La usan la página y el simulador.
const K = {
  guti:    {cls:'ligero',   atq:25,def:10,vel:77, weak:['potente','tanque','pensador'],          ab:'aire',   ref:{t:'atq',v:15}},
  lucciano:{cls:'fuerte',   atq:35,def:15,vel:109, weak:['genio','pensador','ágil','velocista'],  ab:'bombeo', ref:{t:'vida',v:1}},
  camela:  {cls:'tanque',   atq:20,def:15,vel:65, weak:['ágil','ligero','potente','velocista'],  ab:'triste', ref:{t:'cura',v:30}},
  sebas:   {cls:'fuerte',   atq:40,def:15,vel:15, weak:['genio','pensador','ágil','velocista'],  ab:'fallo',  ref:{t:'cura',v:45}},
  tio:     {cls:'velocista',atq:20,def:0,vel:110,weak:['fuerte','potente','ágil','tanque'],     ab:'atrapa', ref:{t:'turno',v:2}},
  claudio: {cls:'ágil',     atq:25,def:10,vel:70, weak:['tanque','potente','pensador','velocista','genio'],ab:'piscinazo',ref:{t:'esq',v:2}},
  luis:    {cls:'genio',    atq:0, def:0, vel:0,  weak:[],                                       ab:'borra',  ref:{t:'turno',v:4}},
  rodrigo: {cls:'fuerte',   atq:35,def:10,vel:64, weak:['genio','pensador','potente'],           ab:'libro',  ref:{t:'cura',v:35}},
  josep:   {cls:'potente',  atq:38,def:10,vel:105, weak:['potente','pensador','ligero'],          ab:'estornudo',ref:{t:'atq',v:20}},
  marquina:{cls:'genio',    atq:10,def:0,vel:10, weak:[],                                       ab:'inmune', ref:{t:'inm',v:1}},
  diego:   {cls:'pensador', atq:30,def:0,vel:0,  weak:['genio','pensador','potente'],           ab:'reels',  ref:{t:'turno',v:3}},
  pato:    {cls:'pensador', atq:20,def:23,vel:60, weak:['genio','pensador','tanque'],            ab:'grito',  ref:{t:'cura',v:30}},
  santiago:{cls:'tanque',   atq:25,def:15,vel:12, weak:['potente','velocista','ágil'],           ab:'aguante',ref:{t:'cura',v:30}},
  palma:   {cls:'genio',    atq:15,def:10,vel:67, weak:['pensador','genio'],                     ab:'iq',     ref:{t:'vel',v:10}},
  jack:    {cls:'potente',  atq:33,def:10,vel:101,weak:['potente','pensador','ligero'],          ab:'esquizo',ref:{t:'def',v:10}},
  montes:  {cls:'ligero',   atq:30,def:12,vel:75,  weak:['potente','tanque','pensador'],          ab:'feo',    ref:{t:'turno',v:1}},
  franco:  {cls:'velocista',atq:30,def:5,vel:102,weak:['fuerte','potente','ágil','tanque'],     ab:'mano',   ref:{t:'vel',v:10}},
  jorge:   {cls:'ágil',     atq:0, def:30,vel:0,    weak:['tanque','potente','pensador','velocista','genio'],ab:'zzz',ref:{t:'turno',v:10}},
  // ex: segunda habilidad. ref2: la otra mitad de su refuerzo
  muni:    {nom:'Claudio Muni',cls:'ágil',atq:26,def:10,vel:72,weak:['tanque','potente','pensador','velocista','genio'],ab:'piscinazo',ex:'serio',ref:{t:'turno',v:2},ref2:{t:'vel',v:10}},
  spc:     {nom:'Santiago PC',cls:'tanque',atq:30,def:15,vel:11,weak:['potente','velocista','ágil'],ab:'labia',ex:'aguante',ref:{t:'cura',v:35},ref2:{t:'atq',v:10}},
  rib:     {nom:'Rodrigo ¿Ibiza?',cls:'fuerte',atq:40,def:10,vel:66,weak:['genio','pensador','potente'],ab:'facundo',ref:{t:'vida',v:1}},
  // dos: otra habilidad que también se activa; se usa una por turno, en el orden que quiera
  pol:     {nom:'Palma Olimpiadas',cls:'genio',atq:10,def:10,vel:69,weak:['pensador','genio'],ab:'iq2',dos:'regalada',ref:{t:'vel',v:10}},
};
// Cada nivel por encima del 1 suma esto
const NIVEL={max:10,atq:1,def:1};
// Los dos pueden llevar la misma carta: las del rival llevan «~» delante, con la misma ficha
const pel=id=>id[0]==='~'?id.slice(1):id,rv=id=>id[0]==='~'?id.slice(1):'~'+id;
for(const i of Object.keys(K))Object.defineProperty(K,'~'+i,{get:()=>K[i],enumerable:false});
// de más a menos sano; las raras, como su carta base. Una carta base nueva tiene que estar aquí
const SANO='marquina jorge diego luis palma montes tio guti sebas rodrigo camela pato claudio franco santiago jack josep lucciano'.split(' '),BASES={muni:'claudio',spc:'santiago',rib:'rodrigo',pol:'palma'},sano=id=>SANO.indexOf(BASES[pel(id)]||pel(id));
// tgt: enemy | self | foes (los rivales de la mesa; iq, iq2 y estornudo, también la banca) | auto (el más sano) ; inf: sin límite de usos ; pasiva: no se activa
const AB = {
  aire:{tgt:'self',v:25,n:3,cura:55}, bombeo:{tgt:'self',atq:10,n:2,cura:30}, triste:{tgt:'enemy'}, fallo:{tgt:'auto',v:60}, atrapa:{tgt:'enemy'},
  piscinazo:{pas:1,n:2}, borra:{tgt:'enemy'}, libro:{tgt:'enemy',v:70}, estornudo:{tgt:'foes',v:12}, inmune:{tgt:'self',n:4,atq:45},
  reels:{tgt:'enemy',n:3}, grito:{tgt:'enemy',v:45}, aguante:{pas:1,atq:15,min:30,cura:15}, iq:{tgt:'foes',v:10},
  esquizo:{tgt:'self',atq:20}, feo:{tgt:'auto',v:90}, mano:{tgt:'self',x:3}, zzz:{tgt:'auto',inf:1},
  labia:{tgt:'enemy'}, serio:{pas:1,p:.05,v:500}, facundo:{tgt:'foes',v:30}, iq2:{tgt:'foes',v:10}, regalada:{tgt:'foes',v:35},
};
const R = {hp:150, min:5, weak:1.5, revive:30, low:50}; // low: con menos vida que esto se activa el refuerzo propio

// azar compartido: sale de la semilla y del nombre, así dos aparatos con la misma semilla ven lo mismo
function die(seed,key){let h=seed>>>0;for(const c of key)h=Math.imul(h^c.charCodeAt(0),2654435761)>>>0;h=Math.imul(h^h>>>15,2246822507)>>>0;h=Math.imul(h^h>>>13,3266489909)>>>0;return((h^h>>>16)>>>0)/4294967296}
function fighter(id,side,seed,lv={}){
  const n=pel(id),rnd=(a,b,s,k)=>a+s*Math.floor(die(seed,n+k)*((b-a)/s+1));
  const k=K[id], c={id,side,hp:R.hp,atq:k.atq,def:k.def,vel:k.vel,ab:k.ab,used:false,ex:k.ex||'',exu:false,dos:k.dos||'',dosu:false,na:0,buffs:[],freeze:0,imm:0,gone:false,esq:0,vida:0,low:false,burst:0,bt:0,done:false,alive:true};
  if(n==='luis'){c.atq=rnd(5,35,5,'a');c.def=rnd(0,20,5,'d');c.vel=rnd(3,103,10,'v')}   // terminan en 3 y en 8: nadie más tiene esas
  if(n==='diego')c.vel=rnd(8,98,10,'v');          // velocidades, así que nunca hay empates
  const l=(lv[id]||1)-1;c.atq+=l*NIVEL.atq;c.def+=l*NIVEL.def;
  return c;
}
// sale de la banca con la def que le hayan quitado allí
const entra=(s,id,side)=>{const c=fighter(id,side,s.seed,s.lv);c.def-=s.bd[side];return c};
// bd: def que ha perdido la banca de cada lado
// z: veces seguidas que se ha pasado este turno con Zzz
// pend: huecos {i,side} que esperan a que su dueño elija suplente; mientras haya, la partida está parada
// lv: nivel de cada carta, las del rival con «~»
// an: qué lado es el anfitrión. Solo desempata cuando las dos cartas son la misma, para que ambos aparatos vean el mismo orden
const newGame=(a,b,ha,hb,seed=Math.random()*4294967296>>>0,an=0,lv={})=>({seed,an,lv,luis:[a.concat(ha),b.concat(hb)].map(l=>l.some(i=>pel(i)==='luis')),f:[...a.map(i=>fighter(i,0,seed,lv)),...b.map(i=>fighter(i,1,seed,lv))],h:[[...ha],[...hb]],bd:[0,0],pend:[],z:0,cur:-1,round:1,win:-1,b:false,bn:0});
const clone=s=>({...s,h:[s.h[0].slice(),s.h[1].slice()],bd:s.bd.slice(),pend:s.pend.slice(),f:s.f.map(c=>({...c,buffs:c.buffs.map(b=>({...b}))}))});
const guess=s=>{const n=clone(s);n.seed=Math.random()*4294967296>>>0;return n}; // para pensar sin ver lo que aún no salió
const turno=s=>s.pend.length?s.pend[0].side:s.f[s.cur].side; // a qué lado le toca decidir
const st=(c,k)=>{let v=c[k];for(const b of c.buffs)v+=b[k]||0;return v};
const isWeak=(t,a)=>K[t.id].weak.includes(K[a.id].cls);
const foes=(s,c)=>s.f.filter(x=>x.alive&&x.side!==c.side), mates=(s,c)=>s.f.filter(x=>x.alive&&x.side===c.side);
const blocked=(a,t)=>t.imm>0||t.esq>0||(t.ab==='piscinazo'&&!t.used)||(t.ab==='iq'&&!t.iqv&&K[a.id].cls==='fuerte');
const raw=(a,t,atq)=>Math.round(Math.max(R.min,atq-st(t,'def'))*(isWeak(t,a)?R.weak:1));
// daño que se vería al pegar ahora mismo
const dmg=(a,t)=>blocked(a,t)?0:raw(a,t,st(a,'atq'));
// cambia las dos habilidades de sitio, para usar o mirar la segunda como si fuera la primera
const gira=c=>{[c.ab,c.dos]=[c.dos,c.ab];[c.used,c.dosu]=[c.dosu,c.used];return c};
const dosTargets=(s,c)=>c.dos?abTargets(s,gira({...c})):[];
function abTargets(s,c){
  const a=AB[c.ab]; if(c.used||a.pas)return[];
  const F=foes(s,c), hit=F.filter(t=>t.imm<=0);
  switch(c.ab){
    case'fallo':case'feo':{const m=Math.min(...hit.map(t=>sano(t.id)));return hit.filter(t=>sano(t.id)===m)}
    case'zzz':{const L=s.f.filter(t=>t.alive&&t!==c),m=Math.min(...L.map(t=>sano(t.id)));return L.filter(t=>sano(t.id)===m)} // de los dos lados
    case'atrapa':return F.filter(t=>!t.used&&t.ab!=='atrapa');
    case'labia':return F.filter(t=>!AB[t.ab].pas&&t.ab!=='labia'&&t.ab!=='atrapa');
    case'estornudo':case'iq':case'iq2':return F;
    case'facundo':return hit;
    case'regalada':return s.luis[1-c.side]?[]:hit;
  }
  return a.tgt==='self'?[c]:hit;
}
function abDmg(s,c,t){
  switch(c.ab){case'libro':case'grito':case'feo':return AB[c.ab].v;
    case'fallo':return Math.ceil(t.hp*AB.fallo.v/100);case'triste':return 500} return 0;
}
function hurt(s,t,n,ev){
  const i=s.f.indexOf(t); t.hp-=n; ev.push({e:'hurt',t:i,n,hp:Math.max(0,t.hp)});
  if(t.hp<=0)return kill(s,t,ev,true);
  if(!t.low&&t.hp<R.low)refuerzo(s,t,i,ev);
  const ag=t.ab==='aguante'&&!t.used,ax=t.ex==='aguante'&&!t.exu;
  if((ag||ax)&&t.hp<AB.aguante.min){if(ag)t.used=true;else t.exu=true;t.atq+=AB.aguante.atq;ev.push({e:'pas',t:i});heal(t,i,AB.aguante.cura,ev)}
}
function heal(t,i,n,ev){n=Math.min(n,R.hp-t.hp);if(n>0){t.hp+=n;ev.push({e:'heal',t:i,n,hp:t.hp})}} // nunca pasa de la vida inicial
function refuerzo(s,t,i,ev){ // una sola vez, cuando le queda poca vida
  t.low=true;const L=[K[t.id].ref,K[t.id].ref2].filter(Boolean),cu=L.find(r=>r.t==='cura');
  for(const r of L)  if(r.t==='atq'||r.t==='def'||r.t==='vel')t[r.t]+=r.v;
  else if(r.t==='turno'){t.burst+=r.v;t.bt=++s.bn} // los juega ya, interrumpiendo la ronda
  else if(r.t==='inm')t.imm+=r.v; else if(r.t!=='cura')t[r.t]+=r.v;
  ev.push({e:'ref',t:i,cura:!!cu}); if(cu)heal(t,i,cu.v,ev);
}
function kill(s,t,ev,rev){
  const i=s.f.indexOf(t);
  if(rev&&t.vida>0){t.vida--;t.hp=R.revive;ev.push({e:'revive',t:i,hp:t.hp});return}
  t.hp=0;t.alive=false;ev.push({e:'die',t:i});
  const H=s.h[t.side],libres=H.length-s.pend.filter(p=>p.side===t.side).length;
  if(H.length===1&&libres===1)mete(s,i,t.side,0,ev);else if(libres>0)s.pend.push({i,side:t.side}); // con uno solo no hay nada que elegir
}
// entra el suplente j, que hereda el turno: si la carta que cayó no había jugado, juega en esta misma ronda
function mete(s,i,side,j,ev){const c=entra(s,s.h[side].splice(j,1)[0],side);c.done=s.f[i].done;s.f[i]=c;ev.push({e:'in',t:i,id:c.id,side})}
function attack(s,a,t,ev){
  const ti=s.f.indexOf(t); ev.push({e:'hit',a:s.f.indexOf(a),t:ti});
  if(t.imm>0){ev.push({e:'block',t:ti});return}
  if(t.ab==='iq'&&!t.iqv&&K[a.id].cls==='fuerte'){t.iqv=true;ev.push({e:'block',t:ti});return}
  if(t.ab==='piscinazo'&&!t.used){t.pis=(t.pis||0)+1;t.used=t.pis>=AB.piscinazo.n;t.burst++;t.bt=++s.bn;ev.push({e:'block',t:ti,ab:1});return}
  if(t.esq>0){t.esq--;ev.push({e:'block',t:ti});return}
  const serio=a.ex==='serio'&&die(s.seed,'serio'+(a.side===s.an?1:0)+a.na++)<AB.serio.p; // igual en los dos aparatos
  hurt(s,t,serio?AB.serio.v:raw(a,t,st(a,'atq')),ev);
}
function cast(s,c,t,ev){
  const ab=c.ab,A=AB[ab],ci=s.f.indexOf(c),ti=s.f.indexOf(t); c.used=true; ev.push({e:'cast',a:ci,t:ti,ab});
  switch(ab){
    case'aire':c.buffs.push({atq:A.v,vel:A.v,n:A.n+1});heal(c,ci,A.cura,ev);break;
    case'bombeo':c.buffs.push({atq:A.atq,n:A.n+1});heal(c,ci,A.cura,ev);break;
    case'triste':hurt(s,t,500,ev);kill(s,c,ev);break;
    case'borra':kill(s,t,ev);kill(s,c,ev);break;
    case'fallo':hurt(s,t,Math.ceil(t.hp*A.v/100),ev);break;
    case'labia':c.ab=t.ab;c.used=false;ev.push({e:'steal',a:ci,t:ti});return false; // la copia: ahora elige contra quién
    case'atrapa':c.ab=t.ab;c.used=false;t.used=true;t.ab='atrapa';ev.push({e:'steal',a:ci,t:ti});break; // la usa desde su próximo turno
    case'libro':hurt(s,t,A.v,ev);c.def=1;break;
    case'grito':case'feo':hurt(s,t,A.v,ev);break;
    case'esquizo':c.burst++;c.bt=++s.bn;c.buffs.push({atq:A.atq,n:2});break; // el +20 es para el turno que gana
    case'mano':c.buffs.push({atq:c.atq*A.x,def:Math.max(0,c.def)*A.x,vel:c.vel*A.x,n:2});break;
    case'zzz':c.used=false;t.burst++;t.bt=++s.bn;break;
    case'estornudo':for(const x of s.f)if(x.alive&&x.imm<=0)x.def-=A.v;s.bd[0]+=A.v;s.bd[1]+=A.v;break;
    case'facundo':case'regalada':for(const x of foes(s,c))if(x.imm<=0)hurt(s,x,A.v,ev);break;
    case'iq':case'iq2':for(const x of foes(s,c))if(x.imm<=0)x.def-=A.v;s.bd[1-c.side]+=A.v;break;
    case'inmune':c.imm=Math.max(c.imm,1)+A.n;c.gone=true;c.atq+=A.atq;break;
    case'reels':t.freeze+=A.n;break;
  }
  return true;
}
function check(s,ev){
  const[a,b]=[0,1].map(l=>s.f.some(c=>c.alive&&c.side===l)||s.pend.some(p=>p.side===l));
  if(!a||!b){s.win=a?0:b?1:2;ev.push({e:'end',w:s.win});return true} return false;
}
// termina el turno de la carta actual y, si no hay que elegir suplente, busca la siguiente
function next(s,ev){
  if(check(s,ev))return;
  const p=s.f[s.cur],wasB=s.b; s.b=false;
  if(p){
    if(!wasB)p.done=true; // antes de que caiga: su suplente lo hereda
    for(const b of p.buffs)b.n--; p.buffs=p.buffs.filter(b=>b.n>0);
    if(p.imm>0&&--p.imm===0&&p.gone&&p.alive){kill(s,p,ev);if(check(s,ev))return}
  }
  if(!s.pend.length)sigue(s,ev);
}
function sigue(s,ev){
  for(;;){ // turnos inmediatos: primero el último que los activó
    const c=s.f.filter(c=>c.alive&&c.burst>0).sort((a,b)=>b.bt-a.bt)[0]; if(!c)break;
    c.burst--; const i=s.f.indexOf(c);
    if(c.freeze>0){c.freeze--;ev.push({e:'skip',t:i,n:c.freeze});continue}
    s.b=true;s.cur=i;ev.push({e:'turn',t:i,extra:1});return;
  }
  for(let g=0;g<400;g++){
    let q=s.f.filter(c=>c.alive&&!c.done);
    if(!q.length){s.round++;if(s.round>60){s.win=2;ev.push({e:'end',w:2});return}for(const c of s.f)c.done=false;continue}
    const m=Math.max(...q.map(c=>st(c,'vel')));q=q.filter(c=>st(c,'vel')===m);
    const c=q.sort((a,b)=>{const x=pel(a.id),y=pel(b.id);return x<y?-1:x>y?1:((a.side===s.an)===(die(s.seed,x+s.round)<.5)?-1:1)})[0];
    if(c.freeze>0){c.freeze--;c.done=true;ev.push({e:'skip',t:s.f.indexOf(c),n:c.freeze});continue}
    s.cur=s.f.indexOf(c);ev.push({e:'turn',t:s.cur});return;
  }
}
// acción: {k:'atq',t} | {k:'ab',t} | {k:'dos',t} | {k:'in',t}: el suplente t de la banca
function act(s,x){
  if(x.k==='in'){
    const ev=[];let j=x.t;
    do{const p=s.pend.shift();mete(s,p.i,p.side,j,ev);j=0}while(s.pend.length&&s.h[s.pend[0].side].length===1);
    if(!s.pend.length)sigue(s,ev);return ev;
  }
  const ev=[],c=s.f[s.cur],t=s.f[x.t],pasa=x.k==='ab'&&c.ab==='zzz';
  if(x.k==='atq')attack(s,c,t,ev);
  else{const d=x.k==='dos';if(d)gira(c);const f=cast(s,c,t,ev);if(d)gira(c);if(!f)return ev}
  next(s,ev);s.z=pasa&&s.b&&s.cur===x.t?s.z+1:0;return ev;
}
function legal(s){
  if(s.pend.length)return s.h[s.pend[0].side].map((_,t)=>({k:'in',t}));
  const c=s.f[s.cur],o=[];
  for(const t of foes(s,c))o.push({k:'atq',t:s.f.indexOf(t)});
  const T=abTargets(s,c),A=AB[c.ab];
  if(T.length)(A.tgt==='foes'?[T[0]]:T).forEach(t=>o.push({k:'ab',t:s.f.indexOf(t)}));
  const D=dosTargets(s,c);if(D.length)o.push({k:'dos',t:s.f.indexOf(D[0])});
  return o;
}
// ---- rival
// lo que se plantea un bot, o el reloj al acabarse: pasarle el turno a otro que puede devolverlo, no, o no acabaría nunca
const opc=s=>legal(s).filter(x=>!(x.k==='ab'&&s.f[s.cur].ab==='zzz'&&s.f[x.t].ab==='zzz'));
function value(s,side){
  if(s.win>=0)return s.win===2?0:s.win===side?1e4:-1e4;
  if(s.pend.length){s=clone(s);while(s.pend.length){const p=s.pend.shift();mete(s,p.i,p.side,0,[])}} // huecos por llenar: como si entrara el primero
  let v=0;const L=s.f.filter(c=>c.alive);
  for(const c of L){
    const F=L.filter(x=>x.side!==c.side);
    let out=0,inn=0;
    for(const t of F){out+=raw(c,t,st(c,'atq'));inn+=raw(t,c,st(t,'atq'))}
    out/=F.length;inn/=F.length;
    const kill=Math.max(...F.map(t=>Math.min(1,raw(c,t,st(c,'atq'))/t.hp)));
    let life=(c.hp+c.vida*R.revive+c.esq*inn+(c.ab==='piscinazo'&&!c.used?inn*(AB.piscinazo.n-(c.pis||0)):0))/Math.max(8,inn);
    if(c.imm>0)life=c.gone?c.imm*.9:life+c.imm*.5;
    let u=(12+out+10*kill)*Math.min(6,Math.sqrt(life)*1.9)+out*(c.burst+(s.b&&s.f[s.cur]===c?1:0))*.75-out*c.freeze*.9+st(c,'vel')*.08;
    if(!c.used&&!AB[c.ab].pas&&c.ab!=='zzz')u+=c.ab==='triste'||c.ab==='borra'?26:18;
    if(c.dos&&!c.dosu&&!(c.dos==='regalada'&&s.luis[1-c.side]))u+=18;
    v+=(c.side===side?1:-1)*(u+22);
  }
  const banca=i=>s.h[i].length*(95-s.bd[i]);
  return v+banca(side)-banca(1-side);
}
function greedy(s,noise=0){
  const side=turno(s);let b=null,bv=-1e9;
  for(const x of opc(s)){const n=guess(s);act(n,x);const v=value(n,side)+Math.random()*(noise+.01);if(v>bv){bv=v;b=x}}
  return b;
}
function quick(s){ // política barata para simular hasta el final
  const c=s.f[s.cur],L=opc(s);if(s.pend.length)return any(L);
  if(Math.random()<.45){const r=L.filter(x=>x.k!=='atq');if(r.length)return r[Math.floor(Math.random()*r.length)]}
  let b=null,bv=-1;for(const x of L)if(x.k==='atq'){const t=s.f[x.t],d=dmg(c,t),v=Math.min(1,d/t.hp)*3+d/60+Math.random()*.6+st(t,'atq')/90;if(v>bv){bv=v;b=x}}
  return b;
}
function think(s,ms=250,max=4000){ // prueba cada jugada muchas veces y elige la que más gana
  const side=turno(s),L=opc(s).map(x=>{const n=guess(s);act(n,x);return{x,w:0,n:0,h:value(n,side)}});
  L.sort((a,b)=>b.h-a.h);const C=L.slice(0,9),t0=Date.now();if(C.length===1)return C[0].x;
  let i=0;while(Date.now()-t0<ms&&i<max){
    const c=C[i++%C.length],n=guess(s);act(n,c.x);let g=0;while(n.win<0&&g++<300)act(n,quick(n));
    c.n++;c.w+=n.win===side?1:n.win===2?.5:0;
  }
  C.forEach((c,j)=>c.v=c.w/Math.max(1,c.n)-j*.004);C.sort((a,b)=>b.v-a.v);return C[0].x;
}
// los 3 mejores empiezan, 2 suplentes
function lineup(five,rate){const o=five.slice().sort((a,b)=>rate[pel(b)]-rate[pel(a)]);return[o.slice(0,3),o.slice(3)]}
const RATE={palma:51,josep:54,sebas:52,pato:51,lucciano:50,marquina:50,luis:50,santiago:49,rodrigo:49,tio:49,guti:45,camela:48,diego:47,claudio:47,jack:54,montes:49,franco:52,jorge:40,muni:57,spc:53,rib:55,pol:57};
// ---- bots: bobo = probabilidad de jugar al azar, ruido = despiste, it = partidas imaginadas por jugada, mix = cuántas veces no las imagina
const BOTS=[{bobo:1},{bobo:.75,ruido:30},{bobo:.45,ruido:25},{bobo:0,ruido:4},{it:60,mix:.65},{it:60,mix:.3},{it:80},{it:1500}];
const ELO=[840,970,1085,1200,1335,1425,1515,1595]; // medido con src/elo.js; el bot 4 ("juega bien pero no planea") se fijó en 1200
const any=a=>a[Math.floor(Math.random()*a.length)];
function botMove(s,l){const b=BOTS[l],L=opc(s);if(b.it)return Math.random()<b.mix?greedy(s,4):think(s,1e9,b.it);return Math.random()<b.bobo?any(L):greedy(s,b.ruido)}
function botPick(free,own,foe,l){const b=BOTS[l],w=b.it?5:b.ruido||0;if(!b.it&&Math.random()<b.bobo)return any(free);
  const sc=i=>RATE[i]+foe.reduce((a,m)=>a+(K[m].weak.includes(K[i].cls)?1.6:0)-(K[i].weak.includes(K[m].cls)?1.6:0),0)+Math.random()*(w+3);
  return free.map(i=>[sc(i),i]).sort((a,b)=>b[0]-a[0])[0][1]}
const botMazo=(pool,l)=>{const o=pool.slice(),m=[];while(m.length<5)m.push(o.splice(o.indexOf(botPick(o,m,[],l)),1)[0]);return m};
function botLine(five,l){const b=BOTS[l];return!b.it&&Math.random()<b.bobo?five.slice().sort(()=>Math.random()-.5):lineup(five,RATE).flat()}
const SNAKE=[0,1,1,0,0,1,1,0,0,1];
if(typeof module!=='undefined')module.exports={dosTargets,abTargets,K,AB,R,newGame,act,legal,greedy,think,quick,next,entra,turno,lineup,st,dmg,clone,BOTS,botMove,botPick,botLine,SNAKE,guess,NIVEL,pel,rv,die,botMazo,RATE,sano};
