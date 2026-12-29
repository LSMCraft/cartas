/* ---------- 2v2 ---------- */
// Cuatro sillas: la 0 y la 2 contra la 1 y la 3. Las vacías, y las de quien se va, las juega un bot.
// Todo pasa por un registro numerado, r/<sala>/m/e000, e001...: la primera escritura vale y los cuatro lo leen en orden.
// b0 a b3: nivel del bot de cada silla
// Órdenes: {g,b,s} empieza (semilla, niveles, sillas) · {p} elige · {s,l} alinea · {k,t,h} juega · {o} la silla pasa a un bot · {i} vuelve su dueño
const hex=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>b.toString(16).padStart(2,'0')).join(''),LUGAR=[0,1,2,3],VIVA=90000,COLA='d2',nivel=x=>Math.min(8,Math.max(1,x|0)); // COLA: cambiarla si cambian las órdenes, para no juntar versiones distintas
// Se sienta en una sala. null: llena o ya empezada
async function sienta(id,off){
  const r=DB.ref('r/'+id),m=r.child('m'),q=DB.ref('q/'+VER+COLA),con=DB.ref('.info/connected'),yo=hex(3),L=[],P=[null,null,null,null];let T=[],lat,corte,espera=null,sale=null,plazo=0,pensada=-1,t0=0,listo=false,desde=0;
  const B=[4,4,4,4],D={id,yo,P,B,seat:-1,k:0,mio:null,bot:[0,0,0,0],nom:['','','',''],own:{},fin:false,va:-1,onsala:null,onorden:null,onchat:null,oncorte:null};
  const clave=k=>'e'+String(k).padStart(3,'0'),silla=()=>JSON.stringify({n:A.name,i:yo,r:listo?1:0});
  const pon=(k,o)=>m.child(clave(k)).transaction(v=>v===null?JSON.stringify(o):undefined,undefined,false).catch(()=>{});
  const mira=()=>{if(sale&&L[D.k]){const f=sale;sale=null;f(L[D.k])}};
  const lee=v=>{if(D.fin)return;const k=v.key,x=v.val();try{
    if(k[0]==='e'){L[+k.slice(1)]=JSON.parse(x);mira()}
    else if(k[0]==='s'){P[+k[1]]=JSON.parse(x);cambia()}
    else if(k[0]==='b'){B[+k[1]]=nivel(x);if(D.onsala)D.onsala()}
    else if(k[0]==='c'){const o=JSON.parse(x);if(o.i!==yo&&D.onchat)D.onchat(String(o.n).slice(0,14)+': '+String(o.c).slice(0,80))}}catch(_){}};
  const cambia=()=>{if(D.fin||D.seat<0)return;if(sale&&espera)vigila();else if(!L[0])sala()};
  const ocupa=async s=>{const j=await m.child('s'+s).transaction(v=>v===null||v.includes('"'+yo+'"')?silla():undefined,undefined,false);if(!j.committed)return false;m.child('s'+s).onDisconnect().remove();return true};
  const libera=async s=>{await m.child('s'+s).onDisconnect().cancel();await m.child('s'+s).remove()};
  // empieza cuando todos están listos, o 30 s después del primero
  const sala=()=>{if(D.onsala)D.onsala();const H=LUGAR.filter(s=>P[s]),n=H.filter(s=>P[s].r).length;clearTimeout(plazo);if(!n){desde=0;return}
    if(!desde)desde=Date.now();const go=()=>pon(0,{g:crypto.getRandomValues(new Uint32Array(1))[0],b:B,s:P.map(p=>p?[p.n,p.i]:0)}),rg=Math.max(0,H.indexOf(D.seat));
    plazo=setTimeout(go,n===H.length?rg*3000:Math.max(0,30000-Date.now()+desde)+rg*3000)};
  // Mientras se espera una orden: el primero de los presentes juega por los bots; si no responde, el siguiente. A quien no está, o no contesta, lo releva un bot
  function vigila(){
    T.forEach(clearTimeout);T=[];const k=D.k,{falta,piensa,lim}=espera;if(D.mio)pon(k,D.mio);
    const rg=LUGAR.filter(s=>!D.bot[s]&&(s===D.seat||P[s])).indexOf(D.seat);if(rg<0)return;let uno=false;
    for(const s of falta){
      if(D.bot[s]){if(uno||pensada===k)continue;uno=true;T.push(setTimeout(async()=>{pensada=k;const o=await piensa(s);if(!D.fin)pon(k,o)},Math.max(0,700+rg*10000-Date.now()+t0)))}
      else if(s!==D.seat)T.push(setTimeout(()=>pon(k,{o:s}),P[s]?Math.max(0,lim*1000+15000+rg*5000-Date.now()+t0):8000+rg*3000));
    }
  }
  // siguiente orden, o null si solo cambió quién lleva una silla
  D.orden=async(falta,piensa,lim=20)=>{
    espera={falta,piensa,lim};t0=Date.now();const x=await new Promise(f=>{sale=f;vigila();mira()});T.forEach(clearTimeout);T=[];D.k++;
    if(D.mio&&JSON.stringify(D.mio)===JSON.stringify(x))D.mio=null;
    if(x.o>=0){D.bot[x.o]=1;if(x.o===D.seat)D.mio={i:D.seat};return null}
    if(x.i>=0){D.bot[x.i]=0;return null}
    return x};
  D.manda=o=>{D.mio=o;if(sale&&espera)vigila()};
  D.chat=t=>m.child('c'+m.push().key).set(JSON.stringify({i:yo,n:A.name,c:t})).catch(()=>{});
  D.listo=()=>{listo=true;m.child('s'+D.seat).set(silla())};
  D.mueve=async s=>{if(D.moviendo||P[s]||L[0])return;D.moviendo=true;const a=D.seat;try{if(await ocupa(s)){D.seat=s;await libera(a);cambia()}}finally{D.moviendo=false}};
  D.nivel=(s,n)=>{if(!L[0])m.child('b'+s).set(String(nivel(n))).catch(()=>{})};
  D.empieza=()=>new Promise(f=>{sale=f;mira()});
  D.arranca=()=>{clearTimeout(plazo);if(lat)lat();D.k=1;q.transaction(v=>v&&v.id===id?null:v===null?null:undefined,undefined,false).catch(()=>{})};
  D.close=(quito)=>{if(D.fin)return;D.fin=true;T.forEach(clearTimeout);clearTimeout(plazo);clearTimeout(corte);if(lat)lat();m.off();con.off('value',enlace);const s=D.seat,solo=!LUGAR.some(x=>x!==s&&P[x]);
    bye=bye.then(async()=>{if(s>=0){if(quito&&!solo)await Promise.race([pon(D.k,{o:s}),wait(2500)]);await libera(s)}
      if(!Object.keys((await m.once('value')).val()||{}).some(x=>x[0]==='s')){ // el último en salir borra la sala
        await r.remove();if(!L[0])await q.transaction(v=>v&&v.id===id?null:v===null?null:undefined,undefined,false)}}).catch(()=>{})};
  const enlace=v=>{clearTimeout(corte);if(v.val()){if(D.seat>=0)ocupa(D.seat).catch(()=>{})}else if(D.seat>=0)corte=setTimeout(()=>{if(!D.fin&&D.oncorte)D.oncorte()},45000)};
  const ya=(await m.once('value')).val()||{};if(ya.e000)return null;
  m.on('child_added',lee);m.on('child_changed',lee);m.on('child_removed',v=>{if(D.fin||v.key[0]!=='s')return;const s=+v.key[1];P[s]=null;if(s===D.seat&&!D.moviendo)ocupa(s).catch(()=>{});cambia()});
  for(const s of LUGAR)if(await ocupa(s)){D.seat=s;break}
  if(D.seat<0){D.fin=true;m.off();return null}
  for(const s of LUGAR)m.child('b'+s).transaction(v=>v===null?String(nivel(A.bot)):undefined,undefined,false).catch(()=>{}); // el primero en llegar trae el suyo
  con.on('value',enlace);const late=()=>q.transaction(v=>v===null||v.id===id||Date.now()+off-v.at>VIVA?{id,at:firebase.database.ServerValue.TIMESTAMP}:undefined,undefined,false).catch(()=>{});lat=cada(late,20000);cambia();return D;
}
// Todos los que buscan 2v2 van a la misma sala, hasta que empieza
async function dobles(){
  if(tok)return;wake();$('#menu').className='on wait';const t=tok={off:false};let D=null,e=null,gente=1;cola(true);
  t.stop=()=>{if(D)D.close()};
  try{
    const d=db(),no=[],off=(await d.ref('.info/serverTimeOffset').once('value')).val()||0;
    while(!t.off&&!e){
      const nu=hex(12),z=await d.ref('q/'+VER+COLA).transaction(v=>v&&Date.now()+off-v.at<VIVA&&!no.includes(v.id)?undefined:{id:nu,at:firebase.database.ServerValue.TIMESTAMP},undefined,false),id=(z.snapshot.val()||{}).id;
      if(!id)continue;no.push(id);D=await sienta(id,off);if(t.off){t.stop();break}if(!D)continue;
      D.onsala=()=>{if(t.off)return;const H=LUGAR.filter(s=>D.P[s]).length;if(H>gente&&(APP||document.hidden))avisa('Hay alguien en el 2v2',false);gente=H;$('#menu').className='on sala';for(const b of document.querySelectorAll('#sala [data-s]')){const p=D.P[b.dataset.s];b.textContent=p?p.n:'Bot '+D.B[b.dataset.s];b.className=p?(b.dataset.s==D.seat?'yo':'')+(p.r?' ok':''):'bot'}$('#sl').disabled=!!(D.P[D.seat]||{}).r};
      t.D=D;D.onsala();const x=await Promise.race([D.empieza(),new Promise(f=>t.sal=f)]);if(!x)break;
      if(x.s[D.seat]&&x.s[D.seat][1]===D.yo)e=x;else{D.close();D=null}
    }
  }catch(_){}
  if(tok===t)tok=null;if(t.off)return idle();if(!e){if(D)D.close();return menu()}
  D.arranca();D.onsala=null;D.bot=e.s.map(p=>p?0:1);D.nom=e.s.map(p=>p?String(p[0]).slice(0,14):'');D.gira=Math.floor(die(e.g,'silla')*4);avisa('¡Empieza el 2v2!');if(e.s.filter(Boolean).length>1){wake();snd('llega')}
  start({d:D,bots:LUGAR.map(s=>nivel(e.b[s])-1),seed:e.g>>>0});
}
const lado=s=>(s^M.d.seat)&1,mias=()=>M&&M.d?mine.filter(i=>M.d.own[i]===M.d.seat):mine; // lado 0: mi equipo
async function draftD(){
  const me=run,D=M.d;
  while(mine.length+theirs.length<12){
    const s=(SNAKE4[mine.length+theirs.length]+D.gira)%4,free=order.filter(i=>!mine.includes(i)&&!theirs.includes(i));D.va=s;turn=s===D.seat&&!D.bot[s]?0:1;busy=turn===1||!!D.mio;draw();tags();
    if(!busy)arm(20,()=>choose(botPick(free,mine,theirs,3)));
    const e=await D.orden([s],s=>({p:lado(s)?botPick(free,theirs,mine,M.bots[s]):botPick(free,mine,theirs,M.bots[s])}));if(me!==run)return;disarm();if(!e)continue;
    if(!free.includes(e.p))return finish(-1);if(zid&&turn===0)shut();
    D.own[e.p]=s;(lado(s)?theirs:mine).push(e.p);snd('desliza',en(e.p));
  }
  busy=true;D.va=-1;draw();tags();await wait(650);if(me!==run)return;
  const L=[],falta=LUGAR.slice(),de=s=>order.filter(i=>D.own[i]===s);lines=[null,null];phase='line';arm(30,()=>{lines=lineup(mias(),RATE)[0].slice(0,2);ready()});
  while(falta.length){
    busy=!falta.includes(D.seat)||D.bot[D.seat]||!!D.mio;draw();
    const e=await D.orden(falta,s=>({s,l:botLine(de(s),M.bots[s])}),30);if(me!==run)return;if(!e)continue;
    if(!falta.includes(e.s))continue;if(!Array.isArray(e.l)||e.l.length!==3||new Set(e.l).size!==3||!e.l.every(i=>D.own[i]===e.s))return finish(-1);
    L[e.s]=e.l;falta.splice(falta.indexOf(e.s),1);if(e.s===D.seat){disarm();lines=e.l.slice(0,2)}tags(falta);
  }
  const m=D.seat&1,yo=[m,m+2],el=[1-m,3-m],f=q=>q.flatMap(s=>L[s].slice(0,2)),h=q=>q.map(s=>L[s][2]);
  disarm();shut();S=newGame(f(yo),f(el),h(yo),h(el),M.seed,D.own);for(const c of S.f)C[c.id].hp=R.hp;
  phase='play';busy=true;snd('baraja');draw();tags();await wait(900);if(me!==run)return;next(S,[]);busy=false;pasoD();
}
async function pasoD(){
  const me=run,D=M.d;
  while(S.win<0){
    const s=D.own[S.f[S.cur].id];D.va=s;busy=s!==D.seat||!!D.bot[s]||!!D.mio;draw();tags();
    const q=queda(20);if(!busy)arm(q,()=>mv(greedy(S)));
    const e=await D.orden([s],()=>brain(S,M.bots[s]).then(x=>({k:x.k,t:S.f[x.t].id,h:chk()})));if(me!==run)return;disarm();if(!e)continue;
    const x=e.h===chk()&&legal(S).find(q=>q.k===e.k&&S.f[q.t].id===e.t);if(!x)return finish(-1);
    return play(x);
  }
}
$('#dd').onclick=dobles;$('#sl').onclick=()=>{if(tok&&tok.D)tok.D.listo()};
$('#sc').onclick=()=>{if(tok){tok.off=true;tok.stop();if(tok.sal)tok.sal(null);tok=null}menu()};
for(const b of document.querySelectorAll('#sala [data-n]'))b.onclick=()=>{const D=tok&&tok.D,s=b.parentNode.querySelector('[data-s]').dataset.s;if(D)D.nivel(s,D.B[s]+ +b.dataset.n)};
for(const b of document.querySelectorAll('#sala [data-s]'))b.onclick=()=>{if(tok&&tok.D&&!(tok.D.P[tok.D.seat]||{}).r)tok.D.mueve(+b.dataset.s)};

