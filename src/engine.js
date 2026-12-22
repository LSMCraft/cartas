// Reglas puras: sin DOM. La usan la página y el simulador.
const K = {
  guti:    {cls:'ligero',   atq:30,def:10,vel:77, weak:['potente','tanque','pensador'],          ab:'aire',   ref:{t:'atq',v:15}},
  lucciano:{cls:'fuerte',   atq:35,def:20,vel:109, weak:['genio','pensador','ágil','velocista'],  ab:'bombeo', ref:{t:'vida',v:1}},
  camela:  {cls:'tanque',   atq:20,def:15,vel:65, weak:['ágil','ligero','potente','velocista'],  ab:'triste', ref:{t:'cura',v:30}},
  sebas:   {cls:'fuerte',   atq:40,def:15,vel:15, weak:['genio','pensador','ágil','velocista'],  ab:'fallo',  ref:{t:'cura',v:45}},
  tio:     {cls:'velocista',atq:20,def:0,vel:100,weak:['fuerte','potente','ágil','tanque'],     ab:'atrapa', ref:{t:'turno',v:2}},
  claudio: {cls:'ágil',     atq:25,def:10,vel:70, weak:['tanque','potente','pensador','velocista','genio'],ab:'piscinazo',ref:{t:'esq',v:2}},
  luis:    {cls:'genio',    atq:0, def:0, vel:0,  weak:[],                                       ab:'borra',  ref:{t:'turno',v:4}},
  rodrigo: {cls:'fuerte',   atq:35,def:10,vel:64, weak:['genio','pensador','potente'],           ab:'libro',  ref:{t:'cura',v:35}},
  josep:   {cls:'potente',  atq:40,def:10,vel:105, weak:['potente','pensador','ligero'],          ab:'estornudo',ref:{t:'atq',v:20}},
  marquina:{cls:'genio',    atq:10,def:0,vel:10, weak:[],                                       ab:'inmune', ref:{t:'inm',v:2}},
  diego:   {cls:'pensador', atq:30,def:0,vel:0,  weak:['genio','pensador','potente'],           ab:'reels',  ref:{t:'turno',v:3}},
  pato:    {cls:'pensador', atq:20,def:25,vel:60, weak:['genio','pensador','tanque'],            ab:'grito',  ref:{t:'cura',v:30}},
  santiago:{cls:'tanque',   atq:30,def:15,vel:12, weak:['potente','velocista','ágil'],           ab:'aguante',ref:{t:'cura',v:30}},
  palma:   {cls:'genio',    atq:30,def:10,vel:67, weak:['pensador','genio'],                     ab:'iq',     ref:{t:'turno',v:2}},
};
// tgt: enemy | self | foes (todos los rivales) | auto (el más sano) ; pasiva: no se activa
const AB = {
  aire:{tgt:'self',v:25,n:3,cura:55}, bombeo:{tgt:'self',atq:10,n:2,cura:30}, triste:{tgt:'enemy'}, fallo:{tgt:'auto'}, atrapa:{tgt:'enemy'},
  piscinazo:{pas:1,n:2}, borra:{tgt:'enemy'}, libro:{tgt:'enemy',v:70}, estornudo:{tgt:'foes',v:12}, inmune:{tgt:'self',n:4,atq:40},
  reels:{tgt:'enemy',n:3}, grito:{tgt:'enemy',v:45}, aguante:{pas:1,atq:15,min:30,cura:25}, iq:{tgt:'foes',v:10},
};
const R = {hp:100, min:5, weak:1.5, revive:30, low:40}; // low: con menos vida que esto se activa el refuerzo propio

// azar compartido: sale de la semilla y del nombre, así dos aparatos con la misma semilla ven lo mismo
function die(seed,key){let h=seed>>>0;for(const c of key)h=Math.imul(h^c.charCodeAt(0),2654435761)>>>0;h=Math.imul(h^h>>>15,2246822507)>>>0;h=Math.imul(h^h>>>13,3266489909)>>>0;return((h^h>>>16)>>>0)/4294967296}
function fighter(id,side,seed){
  const rnd=(a,b,s,k)=>a+s*Math.floor(die(seed,id+k)*((b-a)/s+1));
  const k=K[id], c={id,side,hp:R.hp,atq:k.atq,def:k.def,vel:k.vel,ab:k.ab,used:false,buffs:[],freeze:0,imm:0,gone:false,extra:0,esq:0,vida:0,low:false,burst:0,bt:0,again:false,done:false,ex:false,alive:true};
  if(id==='luis'){c.atq=rnd(5,35,5,'a');c.def=rnd(0,20,5,'d');c.vel=rnd(3,103,10,'v')}   // terminan en 3 y en 8: nadie más tiene esas
  if(id==='diego')c.vel=rnd(8,98,10,'v');          // velocidades, así que nunca hay empates
  return c;
}
const newGame=(a,b,ha,hb,seed=Math.random()*4294967296>>>0)=>({seed,f:[...a.map(i=>fighter(i,0,seed)),...b.map(i=>fighter(i,1,seed))],h:[[...ha],[...hb]],cur:-1,round:1,win:-1,b:false,bn:0});
const clone=s=>({...s,h:[s.h[0].slice(),s.h[1].slice()],f:s.f.map(c=>({...c,buffs:c.buffs.map(b=>({...b}))}))});
const guess=s=>{const n=clone(s);n.seed=Math.random()*4294967296>>>0;return n}; // para pensar sin ver lo que aún no salió
const st=(c,k)=>{let v=c[k];for(const b of c.buffs)v+=b[k]||0;
  return Math.max(0,v)};
const isWeak=(t,a)=>K[t.id].weak.includes(K[a.id].cls);
const foes=(s,c)=>s.f.filter(x=>x.alive&&x.side!==c.side), mates=(s,c)=>s.f.filter(x=>x.alive&&x.side===c.side);
const blocked=(a,t)=>t.imm>0||t.esq>0||(t.ab==='piscinazo'&&!t.used)||(t.ab==='iq'&&!t.iqv&&K[a.id].cls==='fuerte');
const raw=(a,t,atq)=>Math.round(Math.max(R.min,atq-st(t,'def'))*(isWeak(t,a)?R.weak:1));
// daño que se vería al pegar ahora mismo
const dmg=(a,t)=>blocked(a,t)?0:raw(a,t,st(a,'atq'));
function abTargets(s,c){
  const a=AB[c.ab]; if(c.used||a.pas)return[];
  const F=foes(s,c), hit=F.filter(t=>t.imm<=0);
  switch(c.ab){
    case'fallo':{const m=Math.max(...hit.map(t=>t.hp));return hit.filter(t=>t.hp===m)}
    case'atrapa':return F.filter(t=>!t.used&&t.ab!=='atrapa');
    case'estornudo':case'iq':return F;
  }
  return a.tgt==='self'?[c]:hit;
}
function abDmg(s,c,t){
  switch(c.ab){case'libro':case'grito':return AB[c.ab].v;
    case'fallo':return Math.ceil(t.hp/2);case'triste':return 500} return 0;
}
function hurt(s,t,n,ev){
  const i=s.f.indexOf(t); t.hp-=n; ev.push({e:'hurt',t:i,n,hp:Math.max(0,t.hp)});
  if(t.hp<=0)return kill(s,t,ev,true);
  if(!t.low&&t.hp<R.low)refuerzo(s,t,i,ev);
  if(t.ab==='aguante'&&!t.used&&t.hp<AB.aguante.min){t.used=true;t.atq+=AB.aguante.atq;ev.push({e:'pas',t:i});heal(t,i,AB.aguante.cura,ev)}
}
function heal(t,i,n,ev){n=Math.min(n,R.hp-t.hp);if(n>0){t.hp+=n;ev.push({e:'heal',t:i,n,hp:t.hp})}} // nunca pasa de 100
function refuerzo(s,t,i,ev){ // una sola vez, cuando le queda poca vida
  const r=K[t.id].ref; t.low=true;
  if(r.t==='atq'||r.t==='def'||r.t==='vel')t[r.t]+=r.v;
  else if(r.t==='turno'){t.burst+=r.v;t.bt=++s.bn} // los juega ya, interrumpiendo la ronda
  else if(r.t==='inm')t.imm+=r.v; else if(r.t!=='cura')t[r.t]+=r.v;
  ev.push({e:'ref',t:i,cura:r.t==='cura'}); if(r.t==='cura')heal(t,i,r.v,ev);
}
function kill(s,t,ev,rev){
  const i=s.f.indexOf(t);
  if(rev&&t.vida>0){t.vida--;t.hp=R.revive;ev.push({e:'revive',t:i,hp:t.hp});return}
  t.hp=0;t.alive=false;ev.push({e:'die',t:i});
  if(s.h[t.side].length){const c=fighter(s.h[t.side].shift(),t.side,s.seed);c.done=true;s.f[i]=c;ev.push({e:'in',t:i,id:c.id,side:c.side})} // entra un suplente, juega desde la ronda siguiente
}
function attack(s,a,t,ev){
  const ti=s.f.indexOf(t); ev.push({e:'hit',a:s.f.indexOf(a),t:ti});
  if(t.imm>0){ev.push({e:'block',t:ti});return}
  if(t.ab==='iq'&&!t.iqv&&K[a.id].cls==='fuerte'){t.iqv=true;ev.push({e:'block',t:ti});return}
  if(t.ab==='piscinazo'&&!t.used){t.pis=(t.pis||0)+1;t.used=t.pis>=AB.piscinazo.n;t.extra++;ev.push({e:'block',t:ti,ab:1});return}
  if(t.esq>0){t.esq--;ev.push({e:'block',t:ti});return}
  hurt(s,t,raw(a,t,st(a,'atq')),ev);
}
function cast(s,c,t,ev){
  const ab=c.ab,A=AB[ab],ci=s.f.indexOf(c),ti=s.f.indexOf(t); c.used=true; ev.push({e:'cast',a:ci,t:ti,ab});
  switch(ab){
    case'aire':c.buffs.push({atq:A.v,vel:A.v,n:A.n+1});heal(c,ci,A.cura,ev);break;
    case'bombeo':c.buffs.push({atq:A.atq,n:A.n+1});heal(c,ci,A.cura,ev);break;
    case'triste':hurt(s,t,500,ev);kill(s,c,ev);break;
    case'borra':kill(s,t,ev);kill(s,c,ev);break;
    case'fallo':hurt(s,t,Math.ceil(t.hp/2),ev);break;
    case'atrapa':c.ab=t.ab;c.used=false;t.used=true;t.ab='atrapa';ev.push({e:'steal',a:ci,t:ti});return false;
    case'libro':hurt(s,t,A.v,ev);c.def=1;break;
    case'grito':hurt(s,t,A.v,ev);break;
    case'estornudo':for(const x of s.f)if(x.alive&&x.imm<=0)x.def=Math.max(0,x.def-A.v);break;
    case'iq':for(const x of foes(s,c))if(x.imm<=0)x.def=Math.max(0,x.def-A.v);break;
    case'inmune':c.imm=A.n+1;c.gone=true;c.atq+=A.atq;break;
    case'reels':t.freeze+=A.n;break;
  }
  return true;
}
function check(s,ev){
  const a=s.f.some(c=>c.alive&&c.side===0),b=s.f.some(c=>c.alive&&c.side===1);
  if(!a||!b){s.win=a?0:b?1:2;ev.push({e:'end',w:s.win});return true} return false;
}
// termina el turno de la carta actual y busca la siguiente
function next(s,ev){
  if(check(s,ev))return;
  const p=s.f[s.cur],wasB=s.b; s.b=false;
  if(p){
    for(const b of p.buffs)b.n--; p.buffs=p.buffs.filter(b=>b.n>0);
    if(p.imm>0&&--p.imm===0&&p.gone&&p.alive){kill(s,p,ev);if(check(s,ev))return}
    if(!wasB){if(p.alive&&p.extra>0&&!p.ex&&!p.freeze){p.extra--;p.ex=p.again=true}else p.done=true}
  }
  for(;;){ // turnos inmediatos: primero el último que los activó
    const c=s.f.filter(c=>c.alive&&c.burst>0).sort((a,b)=>b.bt-a.bt)[0]; if(!c)break;
    c.burst--; const i=s.f.indexOf(c);
    if(c.freeze>0){c.freeze--;ev.push({e:'skip',t:i,n:c.freeze});continue}
    s.b=true;s.cur=i;ev.push({e:'turn',t:i,extra:1});return;
  }
  const ag=s.f.find(c=>c.again); if(ag){ag.again=false;if(ag.alive){s.cur=s.f.indexOf(ag);ev.push({e:'turn',t:s.cur,extra:1});return}}
  for(let g=0;g<400;g++){
    let q=s.f.filter(c=>c.alive&&!c.done);
    if(!q.length){s.round++;if(s.round>60){s.win=2;ev.push({e:'end',w:2});return}for(const c of s.f){c.done=false;c.ex=false}continue}
    const m=Math.max(...q.map(c=>st(c,'vel')));q=q.filter(c=>st(c,'vel')===m);
    const c=q.sort((a,b)=>a.id<b.id?-1:1)[0];
    if(c.freeze>0){c.freeze--;c.done=true;ev.push({e:'skip',t:s.f.indexOf(c),n:c.freeze});continue}
    s.cur=s.f.indexOf(c);ev.push({e:'turn',t:s.cur});return;
  }
}
// acción: {k:'atq',t} | {k:'ab',t}
function act(s,x){
  const ev=[],c=s.f[s.cur],t=s.f[x.t];
  if(x.k==='atq')attack(s,c,t,ev);
  else if(!cast(s,c,t,ev))return ev;
  next(s,ev);return ev;
}
function legal(s){
  const c=s.f[s.cur],o=[];
  for(const t of foes(s,c))o.push({k:'atq',t:s.f.indexOf(t)});
  const T=abTargets(s,c),A=AB[c.ab];
  if(T.length)(A.tgt==='foes'?[T[0]]:T).forEach(t=>o.push({k:'ab',t:s.f.indexOf(t)}));
  return o;
}
// ---- rival
function value(s,side){
  if(s.win>=0)return s.win===2?0:s.win===side?1e4:-1e4;
  let v=0;const L=s.f.filter(c=>c.alive);
  for(const c of L){
    const F=L.filter(x=>x.side!==c.side);
    let out=0,inn=0;
    for(const t of F){out+=raw(c,t,st(c,'atq'));inn+=raw(t,c,st(t,'atq'))}
    out/=F.length;inn/=F.length;
    const kill=Math.max(...F.map(t=>Math.min(1,raw(c,t,st(c,'atq'))/t.hp)));
    let life=(c.hp+c.vida*R.revive+c.esq*inn+(c.ab==='piscinazo'&&!c.used?inn*(AB.piscinazo.n-(c.pis||0)):0))/Math.max(8,inn);
    if(c.imm>0)life=c.gone?c.imm*.9:life+c.imm*.5;
    let u=(12+out+10*kill)*Math.min(6,Math.sqrt(life)*1.9)+out*(c.extra+c.burst)*.75-out*c.freeze*.9+st(c,'vel')*.08;
    if(!c.used&&!AB[c.ab].pas)u+=c.ab==='triste'||c.ab==='borra'?26:18;
    v+=(c.side===side?1:-1)*(u+22);
  }
  return v+(s.h[side].length-s.h[1-side].length)*95;
}
function greedy(s,noise=0){
  const side=s.f[s.cur].side;let b=null,bv=-1e9;
  for(const x of legal(s)){const n=guess(s);act(n,x);const v=value(n,side)+Math.random()*(noise+.01);if(v>bv){bv=v;b=x}}
  return b;
}
function quick(s){ // política barata para simular hasta el final
  const c=s.f[s.cur],L=legal(s);
  if(Math.random()<.45){const r=L.filter(x=>x.k!=='atq');if(r.length)return r[Math.floor(Math.random()*r.length)]}
  let b=null,bv=-1;for(const x of L)if(x.k==='atq'){const t=s.f[x.t],d=dmg(c,t),v=Math.min(1,d/t.hp)*3+d/60+Math.random()*.6+st(t,'atq')/90;if(v>bv){bv=v;b=x}}
  return b;
}
function think(s,ms=250,max=4000){ // prueba cada jugada muchas veces y elige la que más gana
  const side=s.f[s.cur].side,L=legal(s).map(x=>{const n=guess(s);act(n,x);return{x,w:0,n:0,h:value(n,side)}});
  L.sort((a,b)=>b.h-a.h);const C=L.slice(0,9),t0=Date.now();if(C.length===1)return C[0].x;
  let i=0;while(Date.now()-t0<ms&&i<max){
    const c=C[i++%C.length],n=guess(s);act(n,c.x);let g=0;while(n.win<0&&g++<300)act(n,quick(n));
    c.n++;c.w+=n.win===side?1:n.win===2?.5:0;
  }
  C.forEach((c,j)=>c.v=c.w/Math.max(1,c.n)-j*.004);C.sort((a,b)=>b.v-a.v);return C[0].x;
}
// los 3 mejores empiezan, 2 suplentes
function lineup(five,rate){const o=five.slice().sort((a,b)=>rate[b]-rate[a]);return[o.slice(0,3),o.slice(3)]}
const RATE={lucciano:56,josep:54,palma:53,marquina:53,sebas:52,pato:52,tio:50,luis:50,santiago:49,rodrigo:49,guti:46,camela:46,diego:45,claudio:44};
// ---- bots: bobo = probabilidad de jugar al azar, ruido = despiste, it = partidas imaginadas por jugada, mix = cuántas veces no las imagina
const BOTS=[{bobo:1},{bobo:.75,ruido:30},{bobo:.45,ruido:25},{bobo:0,ruido:4},{it:60,mix:.65},{it:60,mix:.3},{it:80},{it:1500}];
const ELO=[840,970,1085,1200,1335,1425,1515,1595]; // medido con src/elo.js; el bot 4 ("juega bien pero no planea") se fijó en 1200
const any=a=>a[Math.floor(Math.random()*a.length)];
function botMove(s,l){const b=BOTS[l],L=legal(s);if(b.it)return Math.random()<b.mix?greedy(s,4):think(s,1e9,b.it);return Math.random()<b.bobo?any(L):greedy(s,b.ruido)}
function botPick(free,own,foe,l){const b=BOTS[l],w=b.it?5:b.ruido||0;if(!b.it&&Math.random()<b.bobo)return any(free);
  const sc=i=>RATE[i]+foe.reduce((a,m)=>a+(K[m].weak.includes(K[i].cls)?1.6:0)-(K[i].weak.includes(K[m].cls)?1.6:0),0)+Math.random()*(w+3);
  return free.map(i=>[sc(i),i]).sort((a,b)=>b[0]-a[0])[0][1]}
function botLine(five,l){const b=BOTS[l];return!b.it&&Math.random()<b.bobo?five.slice().sort(()=>Math.random()-.5):lineup(five,RATE).flat()}
const SNAKE=[0,1,1,0,0,1,1,0,0,1];
if(typeof module!=='undefined')module.exports={K,AB,R,newGame,act,legal,greedy,think,quick,next,lineup,st,dmg,clone,BOTS,botMove,botPick,botLine,SNAKE,guess};
