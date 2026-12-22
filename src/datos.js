// node src/datos.js [versión] : datos reales de las partidas en línea por carta. "vs elo" = victorias de más respecto a lo que tocaba por el elo de los jugadores.
const {execSync}=require('child_process'),fs=require('fs'),path=require('path'),pid=JSON.parse(fs.readFileSync(path.join(__dirname,'firebase.config.json'),'utf8')).projectId;
const {K}=require('./engine.js'),V=process.argv[2],raw=process.env.DATOS?fs.readFileSync(process.env.DATOS,'utf8'):execSync(`npx -y firebase-tools database:get /s --project ${pid}`,{cwd:path.join(__dirname,'..','firebase'),env:{...process.env,MSYS_NO_PATHCONV:'1'},stdio:['ignore','pipe','ignore'],maxBuffer:1e9}).toString();
const P=Object.values(JSON.parse(raw)||{}).map(x=>({...JSON.parse(x.j),t:x.t})).filter(p=>!V||p.v===V),Q=Math.LN10/400;
const esp=(a,b)=>1/(1+10**(-(a[0]-b[0])/400/Math.sqrt(1+3*Q*Q*(a[1]**2+b[1]**2)/Math.PI**2)));
const TR=[['<1150',0,1150],['1150-1300',1150,1300],['>1300',1300,1e9]],T=Object.fromEntries(Object.keys(K).map(i=>[i,{n:0,w:0,x:0,pos:0,tit:0,e:TR.map(()=>[0,0])}]));
for(const p of P)for(const s of[0,1]){const yo=s?p.b:p.a,el=s?p.a:p.b,l=s?p.lb:p.la,r=p.w===2?.5:p.w===s?1:0;l.forEach((id,i)=>{const c=T[id];if(!c)return;c.n++;c.w+=r;c.x+=r-esp(yo,el);c.pos+=p.d.indexOf(id)+1;c.tit+=i<3;const e=c.e[TR.findIndex(t=>yo[0]>=t[1]&&yo[0]<t[2])];e[0]+=r;e[1]++})}
const pc=(a,b)=>b?(100*a/b).toFixed(0)+'%':'-',f=(...a)=>console.log(a.map((x,i)=>i?String(x).padStart(11):String(x).padEnd(10)).join(''));
const by=k=>Object.entries(P.reduce((o,p)=>(o[p[k]]=(o[p[k]]||0)+1,o),{})).map(e=>e.join(': ')).join('  ');
console.log('partidas',P.length,'| por versión',by('v'),'| abandonos',P.filter(p=>p.q).length,'| rondas',P.length?(P.reduce((a,p)=>a+p.n,0)/P.length).toFixed(1):'-');
f('carta','elegida','puesto','titular','gana','± margen','vs elo',...TR.map(t=>t[0]));
Object.entries(T).sort((a,b)=>b[1].x/(b[1].n||1)-a[1].x/(a[1].n||1)).forEach(([i,c])=>f(i,pc(c.n,P.length),c.n?(c.pos/c.n).toFixed(1):'-',pc(c.tit,c.n),pc(c.w,c.n),c.n?(98/Math.sqrt(c.n)).toFixed(0):'-',c.n?(100*c.x/c.n).toFixed(0):'-',...c.e.map(e=>e[1]?pc(...e)+' ('+e[1]+')':'-')));
