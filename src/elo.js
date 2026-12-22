// node src/elo.js [segundos] : los bots juegan entre ellos partidas completas y se les calcula el ELO
const {Worker,isMainThread,parentPort,workerData}=require('worker_threads');const E=require('./engine.js'),fs=require('fs'),N=E.BOTS.length,ids=Object.keys(E.K);
function game(a,b){const T=[[],[]],lv=[a,b],f0=Math.random()<.5?0:1;for(const q of E.SNAKE){const w=q^f0,free=ids.filter(i=>!T[0].includes(i)&&!T[1].includes(i));T[w].push(E.botPick(free,T[w],T[1-w],lv[w]))}
  const l=T.map((t,i)=>E.botLine(t,lv[i])),s=E.newGame(l[0].slice(0,3),l[1].slice(0,3),l[0].slice(3),l[1].slice(3));E.next(s,[]);let g=0;while(s.win<0&&g++<600)E.act(s,E.botMove(s,lv[s.f[s.cur].side]));return s.win===0?1:s.win===1?0:.5}
if(!isMainThread){const t0=Date.now(),P=[];for(let i=0;i<N;i++)for(const d of[1,2])if(i+d<N)P.push([i,i+d]);const out=[];let k=workerData.k*3;while(Date.now()-t0<workerData.sec*1000){const p=P[k++%P.length];out.push([p[0],p[1],game(p[0],p[1])])}parentPort.postMessage(out)}
else Promise.all([...Array(9)].map((_,k)=>new Promise((r,j)=>new Worker(__filename,{workerData:{sec:+process.argv[2]||50,k}}).on('message',r).on('error',j)))).then(a=>{
  const f=process.argv[3];let G=a.flat();if(f){if(fs.existsSync(f))G=G.concat(JSON.parse(fs.readFileSync(f)));fs.writeFileSync(f,JSON.stringify(G))}
  const W={};for(const[i,j,s]of G){const c=W[i+'-'+j]=W[i+'-'+j]||[0,0];c[0]+=s;c[1]++}
  const r=Array(N).fill(0),ex=(x,y)=>1/(1+10**((y-x)/400));for(let t=0;t<20000;t++){const g=Array(N).fill(0);for(const k in W){const[i,j]=k.split('-').map(Number),d=W[k][0]-W[k][1]*ex(r[i],r[j]);g[i]+=d;g[j]-=d}for(let i=0;i<N;i++)r[i]+=g[i]*400/G.length}
  const H=Array(N).fill(0);for(const k in W){const[i,j]=k.split('-').map(Number),e=ex(r[i],r[j]),h=W[k][1]*e*(1-e)*(Math.LN10/400)**2;H[i]+=h;H[j]+=h}
  console.log('partidas',G.length);for(const k in W)console.log(k,(100*W[k][0]/W[k][1]).toFixed(0)+'% de',W[k][1]);
  const m=r[3];console.log(r.map((x,i)=>`bot ${i+1}: ${Math.round(x-m+1200)} ±${Math.round(1/Math.sqrt(H[i]))}`).join('\n'))});
