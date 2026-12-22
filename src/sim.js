// node src/sim.js [segundos] : miles de partidas al azar, % de victorias por carta como titular y como suplente, y % de veces que llega a usar su refuerzo
const {Worker,isMainThread,parentPort,workerData}=require('worker_threads');const E=require('./engine.js');
const ids=Object.keys(E.K),mk=()=>Object.fromEntries(ids.map(i=>[i,[0,0]]));
function run(sec,brain){const F=mk(),Rf=mk(),A={},T0=Date.now();let n=0,rounds=0,first=[0,0],draws=0,acts=0;const Z=mk();
  while(Date.now()-T0<sec*1000){
    const d=ids.slice();for(let i=d.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[d[i],d[j]]=[d[j],d[i]]}
    const s=E.newGame(d.slice(0,3),d.slice(3,6),d.slice(6,8),d.slice(8,10));const lastIds=s.f.map(c=>c.id);E.next(s,[]);const fs=s.f[s.cur].side;let g=0;
    while(s.win<0&&g++<500){const x=brain==='think'?E.think(s,12):E.greedy(s,4);if(x.k==='ab')A[s.f[s.cur].ab]=(A[s.f[s.cur].ab]||0)+1;for(const v of E.act(s,x)){if(v.e==='ref')Z[s.f[v.t].id===undefined?'':(lastIds[v.t]||s.f[v.t].id)][0]++;if(v.e==='in')lastIds[v.t]=v.id}acts++}
    n++;rounds+=s.round;d.slice(0,10).forEach(id=>Z[id][1]++);if(s.win===2||s.win<0){draws++;continue}first[1]++;if(s.win===fs)first[0]++;
    d.slice(0,6).forEach((id,i)=>{F[id][1]++;if((i<3?0:1)===s.win)F[id][0]++});d.slice(6,10).forEach((id,i)=>{Rf[id][1]++;if((i<2?0:1)===s.win)Rf[id][0]++});
  }return{F,Rf,Z,A,n,rounds,first,draws,acts}}
if(!isMainThread)parentPort.postMessage(run(workerData.sec,workerData.brain));
else{const sec=+process.argv[2]||15,brain=process.argv[3]||'greedy',W=Math.max(1,Math.min(6,require('os').cpus().length-2));
  Promise.all([...Array(W)].map(()=>new Promise((r,j)=>new Worker(__filename,{workerData:{sec,brain}}).on('message',r).on('error',j)))).then(rs=>{
    const m=(k,id)=>rs.reduce((a,r)=>[a[0]+r[k][id][0],a[1]+r[k][id][1]],[0,0]),p=a=>(100*a[0]/a[1]).toFixed(1),sum=k=>rs.reduce((a,r)=>a+r[k],0);
    console.log('carta titular suplente TOTAL usa-refuerzo |',brain,'partidas',sum('n'),'rondas',(sum('rounds')/sum('n')).toFixed(1),'acciones',(sum('acts')/sum('n')).toFixed(1),'empates',sum('draws'),'gana quien empieza',p([rs.reduce((a,r)=>a+r.first[0],0),rs.reduce((a,r)=>a+r.first[1],0)]));
    const o=ids.map(i=>[i,+p(m('F',i)),+p(m('Rf',i)),+p(m('Z',i))]).sort((a,b)=>b[1]-a[1]);for(const r of o)console.log(r[0].padEnd(10),String(r[1]).padStart(5),String(r[2]).padStart(6),String(+p([m('F',r[0])[0]+m('Rf',r[0])[0],m('F',r[0])[1]+m('Rf',r[0])[1]])).padStart(6),String(r[3]).padStart(6));
  })}
