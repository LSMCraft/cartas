// node src/datos.js [versión] : datos reales de las partidas en línea por carta. "vs trofeos" = victorias de más respecto a lo que tocaba por los trofeos de los jugadores. Las de la versión anterior no se cuentan.
const {execSync}=require('child_process'),fs=require('fs'),path=require('path'),pid=JSON.parse(fs.readFileSync(path.join(__dirname,'firebase.config.json'),'utf8')).projectId;
const {K}=require('./engine.js'),{ARENAS,arenaDe}=require('./progreso.js'),V=process.argv[2],raw=process.env.DATOS?fs.readFileSync(process.env.DATOS,'utf8'):execSync(`npx -y firebase-tools database:get /s --project ${pid}`,{cwd:path.join(__dirname,'..','firebase'),env:{...process.env,MSYS_NO_PATHCONV:'1'},stdio:['ignore','pipe','ignore'],maxBuffer:1e9}).toString();
const P=Object.values(JSON.parse(raw)||{}).map(x=>({...JSON.parse(x.j),t:x.t})).filter(p=>p.va&&(!V||p.v===V));
const esp=(a,b)=>1/(1+10**((b-a)/400));
const T=Object.fromEntries(Object.keys(K).map(i=>[i,{n:0,w:0,x:0,niv:0,tit:0,e:ARENAS.map(()=>[0,0])}]));
for(const p of P)for(const s of[0,1]){const yo=s?p.b:p.a,el=s?p.a:p.b,l=s?p.lb:p.la,nv=(s?p.vb:p.va).split(','),r=p.w===2?.5:p.w===s?1:0;l.forEach((id,i)=>{const c=T[id];if(!c)return;c.n++;c.w+=r;c.x+=r-esp(yo,el);c.niv+=+nv[i];c.tit+=i<3;const e=c.e[arenaDe(yo)];e[0]+=r;e[1]++})}
const pc=(a,b)=>b?(100*a/b).toFixed(0)+'%':'-',f=(...a)=>console.log(a.map((x,i)=>i?String(x).padStart(11):String(x).padEnd(10)).join(''));
const by=k=>Object.entries(P.reduce((o,p)=>(o[p[k]]=(o[p[k]]||0)+1,o),{})).map(e=>e.join(': ')).join('  ');
console.log('partidas',P.length,'| por versión',by('v'),'| abandonos',P.filter(p=>p.q).length,'| rondas',P.length?(P.reduce((a,p)=>a+p.n,0)/P.length).toFixed(1):'-');
f('carta','elegida','nivel','titular','gana','± margen','vs trofeos',...ARENAS.map(a=>a.n));
Object.entries(T).sort((a,b)=>b[1].x/(b[1].n||1)-a[1].x/(a[1].n||1)).forEach(([i,c])=>f(i,pc(c.n,P.length),c.n?(c.niv/c.n).toFixed(1):'-',pc(c.tit,c.n),pc(c.w,c.n),c.n?(98/Math.sqrt(c.n)).toFixed(0):'-',c.n?(100*c.x/c.n).toFixed(0):'-',...c.e.map(e=>e[1]?pc(...e)+' ('+e[1]+')':'-')));
