// Progreso: arenas, soles, cofres, rarezas y niveles. Sin DOM: lo usan la página y el simulador.
// El dinero va en céntimos: 625 = 6 soles y 25 céntimos.
// gana/pierde: céntimos por partida en línea en esa arena [mín, máx]. cartas: las que se pueden desbloquear desde ahí. bot: nivel de las cartas de los bots. v: escenario en arenas.js
const ARENAS=[
  {n:'Salón',      t:0,   v:0,bot:1,gana:[62,98],    pierde:[21,39],   cartas:['guti','lucciano','rodrigo','pato','santiago','sebas']},
  {n:'Comedor',    t:90,  v:1,bot:1,gana:[118,176],  pierde:[41,68],   cartas:['camela','claudio','montes']},
  {n:'Biblioteca', t:200, v:5,bot:2,gana:[210,330],  pierde:[74,122],  cartas:['diego','palma']},
  {n:'Cómputo',    t:330, v:2,bot:3,gana:[340,530],  pierde:[120,190], cartas:['tio','jack']},
  {n:'Laboratorio',t:480, v:4,bot:4,gana:[490,760],  pierde:[175,275], cartas:['josep','spc']},
  {n:'Patio',      t:650, v:3,bot:5,gana:[680,1040], pierde:[240,380], cartas:['franco','jorge','muni']},
  {n:'Secretaría', t:840, v:6,bot:6,gana:[920,1390], pierde:[330,510], cartas:['luis','pol']},
  {n:'Galería',    t:1050,v:7,bot:8,gana:[1230,1870],pierde:[440,690], cartas:['marquina','rib']},
];
const BASE=ARENAS[0].cartas,TROFEO=60;
// De menos a más. Lo que cuesta pasar al nivel 2, 3... 10. copias: cuántas trae cada cofre de una carta de esa rareza
// Se consiguen más tarde cuanto más raras: rara desde Laboratorio, épica desde Patio o Secretaría, legendaria desde Galería
const RAREZAS={
  comun:     {cartas:[20,35,60,95,140,200,275,370,500],soles:[90,170,320,560,940,1500,2350,3600,5400],copias:{chico:[23,71],grande:[64,148]}},
  rara:      {cartas:[4,7,12,19,28,40,55,74,100],soles:[260,480,850,1450,2400,3800,5800,8700,13000],copias:{chico:[2,7],grande:[6,15]}},
  epica:     {cartas:[2,3,5,8,11,15,20,26,33],soles:[600,1050,1800,3000,4800,7500,11500,16500,23500],copias:{chico:[1,2],grande:[2,4]}},
  legendaria:{cartas:[1,2,3,4,5,6,8,10,12],soles:[1200,2000,3300,5200,8000,12000,18000,26000,36000],copias:{chico:[1,1],grande:[1,1]}},
};
const RAREZA={muni:'rara',spc:'rara',rib:'rara',pol:'rara'},rareza=id=>RAREZA[id]||'comun'; // las que no están aquí son comunes
// nuevas: cartas que desbloquea seguro, si quedan. repes: cuántas cartas repetidas trae
const COFRES={
  chico: {n:'Cartuchera',precio:600, nuevas:1,repes:2},
  grande:{n:'Mochila',   precio:2500,nuevas:1,repes:4},
};
const BOT={parte:.3,tope:5}; // contra bots: esta parte de lo que daría en línea, y solo las primeras victorias del día
const entre=([a,b],r=Math.random)=>a+Math.floor(r()*(b-a+1));
const arenaDe=t=>{let a=0;while(a<ARENAS.length-1&&t>=ARENAS[a+1].t)a++;return a};
const trofeos=(yo,el,s)=>Math.round(TROFEO*(s-1/(1+10**((el-yo)/400))));
const alcance=a=>ARENAS.slice(0,a+1).flatMap(x=>x.cartas);
const TOPE=RAREZAS.comun.cartas.length+1;
const precio=(id,l)=>l<TOPE?{cartas:RAREZAS[rareza(id)].cartas[l-1],soles:RAREZAS[rareza(id)].soles[l-1]}:null; // del nivel l al siguiente
const nivelBot=(id,a)=>Math.max(1,ARENAS[a].bot-3*Object.keys(RAREZAS).indexOf(rareza(id)));
// u: {a:arena, c:{carta:copias}, v:{carta:nivel}}
function abrir(k,u,r=Math.random){
  const F=COFRES[k],pool=alcance(u.a),mezcla=l=>l.map(x=>[r(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
  const nuevas=mezcla(pool.filter(i=>!(i in u.c))).slice(0,F.nuevas),rep=mezcla(pool.filter(i=>!nuevas.includes(i)&&i in u.c&&((u.v||{})[i]||1)<TOPE)).slice(0,F.repes);
  return{nuevas,copias:Object.fromEntries([...nuevas,...rep].map(i=>[i,entre(RAREZAS[rareza(i)].copias[k],r)]))};
}
if(typeof module!=='undefined')module.exports={ARENAS,BASE,TROFEO,COFRES,RAREZAS,RAREZA,rareza,precio,nivelBot,TOPE,BOT,entre,arenaDe,trofeos,alcance,abrir};
