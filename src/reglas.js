// node src/reglas.js : escribe firebase/rules.json a partir de progreso.js, para que el servidor exija los mismos números que el juego
const fs=require('fs'),path=require('path'),P=require('./progreso.js'),F=path.join(__dirname,'..','firebase','rules.json'),R=JSON.parse(fs.readFileSync(F,'utf8'));
const n=k=>`newData.child('${k}').val()`,d=k=>`data.child('${k}').val()`,op=`newData.child('op/k').val()`,igual=(...k)=>k.map(x=>`${n(x)}===${d(x)}`).join(' && ');
const porArena=(v,f)=>'('+P.ARENAS.map((a,i)=>`(${v}===${i} && ${f(a,i)})`).join(' || ')+')';
const suelo=porArena(n('a'),a=>`${n('t')}>=${a.t}`),DIA=864e5,PERU=5*36e5;
const num=['t','a','s','w','l','d','k','bd','bn'].map(k=>`newData.child('${k}').isNumber() && ${n(k)}>=0`).join(' && ');
const crea=`!data.exists() && ${op}==='i' && ${['t','a','s','w','l','d','bd','bn'].map(k=>n(k)+'===0').join(' && ')} && ${n('k')}===now`;
// partida en línea: trofeos y céntimos dentro de lo posible, y no más de una cada 20 s
const linea=`${op}==='p' && ${n('k')}===now && now-${d('k')}>=20000 && ${n('t')}-${d('t')}<=${P.TROFEO} && ${d('t')}-${n('t')}<=${P.TROFEO} && ${n('a')}>=${d('a')} && ${suelo} && ${n('s')}>=${d('s')} && ${porArena(d('a'),a=>`${n('s')}-${d('s')}<=(${n('w')}===${d('w')}+1?${a.gana[1]}:${a.pierde[1]})`)} && ${n('w')}+${n('l')}+${n('d')}===${d('w')}+${d('l')}+${d('d')}+1 && ${n('w')}>=${d('w')} && ${n('l')}>=${d('l')} && ${n('d')}>=${d('d')} && ${igual('bd','bn')}`;
const bot=`${op}==='b' && ${n('k')}===now && now-${d('k')}>=20000 && ${igual('t','a','w','l','d')} && ${n('s')}>=${d('s')} && ${porArena(d('a'),a=>`${n('s')}-${d('s')}<=${Math.round(a.gana[1]*P.BOT.parte)}`)} && ${n('bd')}*${DIA}<=now-${PERU} && now-${PERU}<(${n('bd')}+1)*${DIA} && ((${n('bd')}===${d('bd')} && ${n('bn')}===${d('bn')}+1 && ${n('bn')}<=${P.BOT.tope}) || (${n('bd')}>${d('bd')} && ${n('bn')}===1))`;
const cofre=`${op}==='c' && ${igual('t','a','w','l','d','k','bd','bn')} && (${Object.entries(P.COFRES).map(([k,c])=>`(newData.child('op/f').val()==='${k}' && ${n('s')}===${d('s')}-${c.precio})`).join(' || ')})`;
// subir una carta de nivel: un nivel cada vez, con lo que cuesta en soles y en cartas según su rareza
const TODAS=P.ARENAS.flatMap(a=>a.cartas),RAR=Object.keys(P.RAREZAS).map(r=>[P.RAREZAS[r],TODAS.filter(i=>P.rareza(i)===r).join('|')]).filter(x=>x[1]);
const cual=`newData.child('op/i').val()`,cop=x=>`${x}.child('c').child(${cual}).val()`,niv=`(data.child('v').child(${cual}).exists()?data.child('v').child(${cual}).val():1)`;
const mejora=`${op}==='m' && ${igual('t','a','w','l','d','k','bd','bn')} && newData.child('v').child(${cual}).val()===${niv}+1 && (${RAR.map(([r,ids])=>`(${cual}.matches(/^(${ids})$/) && (${r.soles.map((s,l)=>`(${niv}===${l+1} && ${n('s')}===${d('s')}-${s} && ${cop('newData')}===${cop('data')}-${r.cartas[l]})`).join(' || ')}))`).join(' || ')})`;
const nombre=`${op}==='n' && ${igual('t','a','s','w','l','d','k','bd','bn')}`;
// cartas: cada copia que entra tiene que estar anunciada en op (i0,n0..i4,n4); solo i0 puede ser nueva y de una arena alcanzada
const U='newData.parent().parent()',H=Math.max(...Object.values(P.COFRES).map(c=>c.nuevas+c.repes)),slots=[...Array(H).keys()];
const rango=Object.entries(P.COFRES).map(([k,c])=>`(${U}.child('op/f').val()==='${k}' && (${RAR.map(([r,ids])=>`($c.matches(/^(${ids})$/) && ${slots.map(i=>`(${U}.child('op/i${i}').val()!==$c || (${i}<${c.nuevas+c.repes} && ${U}.child('op/n${i}').val()>=${r.copias[k][0]} && ${U}.child('op/n${i}').val()<=${r.copias[k][1]}))`).join(' && ')})`).join(' || ')}))`).join(' || ');
const suma=slots.map(i=>`(${U}.child('op/i${i}').val()===$c?${U}.child('op/n${i}').val():0)`).join('+');
const alcanza=P.ARENAS.map((a,i)=>`(${U}.child('a').val()>=${i} && $c.matches(/^(${a.cartas.join('|')})$/))`).join(' || ');
const carta=`newData.isNumber() && (newData.val()===data.val() || (${U}.child('op/k').val()==='i' && newData.val()===0 && $c.matches(/^(${P.BASE.join('|')})$/)) || (${U}.child('op/k').val()==='m' && ${U}.child('op/i').val()===$c && newData.val()>=0) || (${U}.child('op/k').val()==='c' && (${alcanza}) && (data.exists() || ${U}.child('op/i0').val()===$c) && (${rango}) && newData.val()===(data.exists()?data.val():0)+${suma}))`;
R.rules.u={'.read':true,'.indexOn':['t'],'$u':{'.write':`auth!==null && auth.uid===$u && newData.exists() && ${num} && ((${crea}) || (data.exists() && ((${linea}) || (${bot}) || (${cofre}) || (${mejora}) || (${nombre}))))`,'.validate':"newData.hasChildren(['n','t','a','s','m','c','op'])",
  n:{'.validate':'newData.isString() && newData.val().length>0 && newData.val().length<=14'},m:{'.validate':'newData.isString() && newData.val().length<90'},
  c:{'$c':{'.validate':carta}},v:{'$c':{'.validate':`newData.isNumber() && (newData.val()===data.val() || (${U}.child('op/k').val()==='m' && ${U}.child('op/i').val()===$c))`}},
  op:{'$o':{'.validate':'newData.isNumber() || (newData.isString() && newData.val().length<16)'}},
  ...Object.fromEntries(['t','a','s','w','l','d','k','bd','bn'].map(k=>[k,{'.validate':'newData.isNumber() && newData.val()%1===0'}])),'$o':{'.validate':false}}};
fs.writeFileSync(F,JSON.stringify(R,null,1)+'\n');console.log('reglas escritas',JSON.stringify(R.rules.u).length,'caracteres')
