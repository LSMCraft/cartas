/* ---------- sonido ---------- */
// Grabaciones de old/src/sonidos/. Cada una suena un poco distinta cada vez, y con varias tomas no se repite la última.
// Efecto: [toma, volumen, tono, retraso (s)]. Sin notas musicales: solo cartas, papel y mesa
const FX={
  reparte:[['reparte',.5]],desliza:[['desliza',.5]],pon:[['pon',.75]],voltea:[['voltea',.85]],suelta:[['pon',.35,.85]],baraja:[['baraja',.55],['pon',.7,1,.3],['pon',.6,.94,.42]],
  salto:[['salto',.5]],golpe:[['golpe',2],['sordo',1.8]],nada:[['nada',.7,.8]],toque:[['pon',.8,.85]],
  libro:[['libro',3,.85],['sordo',2]],rompe:[['rompe',.7],['cruje',.4,.9,.06]],
  poder:[['salto',.5,1.2],['pon',.5,1,.12]],onda:[['temblor',1.3,.8],['salto',.5,.8]],grito:[['temblor',1.5],['sordo',1.2,.8]],achu:[['achu',.42,.9],['temblor',.9,.9,.05]],paso:[['pon',.5,.8]],goma:[['raya',.3,1.25]],borra:[['raya',.5,.85],['pon',.6,.9,.1]],
  refuerzo:[['voltea',1,1.15],['sordo',1.4,1.1,.06]],revive:[['desliza',.5],['pon',.75,1,.2]],cura:[['salto',.35,.85]],
  raya:[['raya',.35,1.05,.1]],rara:[['pon',.6,.92,.1]],pasa:[['cruje',.4]],
  boton:[['boton',.42]],tic:[['tic',.8]],chat:[['plop',.9]],
  llega:[['nada',1],['nada',1,1,.2]],gana:[['baraja',.8],['golpe',1.6,1,.36]],pierde:[['temblor',1.1,.7]],empate:[['pon',.7,.9]]};
let AC,salida,gesto=0;const TOMA={},ultima={};
const abre=()=>{if(!AC){AC=new(window.AudioContext||webkitAudioContext)();const c=AC.createDynamicsCompressor();c.threshold.value=-10;c.ratio.value=6;c.attack.value=.002;c.release.value=.12;salida=AC.createGain();salida.gain.value=1.5;salida.connect(c).connect(AC.destination)}};
const wake=()=>{try{abre();if(AC.state!=='running'){gesto=performance.now();AC.resume()}}catch(_){}}; // con el clic, para que suene aunque la pestaña quede detrás
for(const n of['pointerdown','pointerup','keydown'])addEventListener(n,wake,true);
(async()=>{try{const O=new(window.OfflineAudioContext||webkitOfflineAudioContext)(1,1,44100);
  for(const k in SON){const b=await new Promise((s,n)=>O.decodeAudioData(Uint8Array.from(atob(SON[k]),c=>c.charCodeAt(0)).buffer,s,n)),d=b.getChannelData(0);let i=0;while(i<d.length&&Math.abs(d[i])<.004)i++; // el mp3 añade silencio al principio
    const g=k.replace(/\d+$/,'');(TOMA[g]=TOMA[g]||[]).push({b,i:i/b.sampleRate})}}catch(_){}})();
// x: posición en la pantalla (px), para que venga de ese lado; f: fuerza, 1 lo normal
function snd(k,x=innerWidth/2,f=1){try{
  abre();if(AC.state!=='running'&&performance.now()-gesto>400)return; // sin permiso todavía: se acumularían y sonarían juntos
  const p=AC.createStereoPanner?AC.createStereoPanner():AC.createGain();if(p.pan)p.pan.value=Math.max(-.6,Math.min(.6,(x/innerWidth*2-1)*.6));p.connect(salida);
  for(const e of FX[k]){const T=TOMA[e[0]],o=T.length>1?T.filter(z=>z!==ultima[e[0]]):T,q=ultima[e[0]]=o[Math.floor(Math.random()*o.length)],r=(e[2]||1)*(.94+Math.random()*.12)/f**.25,vol=e[1]*f*(.85+Math.random()*.2),t=e[3]||0;
    const s=AC.createBufferSource(),g=AC.createGain();s.buffer=q.b;s.playbackRate.value=r;g.gain.value=vol;s.connect(g).connect(p);s.start(AC.currentTime+t,q.i)}}catch(_){}}
document.addEventListener('click',e=>{if(e.target.closest('button:not(.fl):not(#go),#sala [data-s]'))snd('boton')},true);
