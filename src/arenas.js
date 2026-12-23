// Las arenas. Cada una pinta el fondo (#piso), la mesa (el canvas de #desk) y quién se sienta (#mia y #rival). Se pinta una vez por tamaño.
function lienzo(cv,w,h,k){cv.width=w*k;cv.height=h*k;const x=cv.getContext('2d');x.scale(k,k);x.lineCap='round';let r=7;x.R=()=>(r=(r*16807)%2147483647)/2147483647;
  x.suave=(c,b,f)=>{x.save();x.fillStyle='#000';x.shadowColor=c;x.shadowBlur=b*k;x.shadowOffsetX=9e3;x.translate(-9e3/k,0);x.beginPath();f();x.fill();x.restore()}; // solo la sombra: bordes difusos en cualquier navegador
  // sol por una ventana de 3x2 vidrios: esquina arriba a la derecha, ancho y alto de cada vidrio
  x.sol=(c,b,X,Y,w,h)=>{for(let i=0;i<3;i++)for(let j=0;j<2;j++){const px=X-i*w*1.12-j*h*.62,py=Y+j*h*1.07+i*w*.1;x.suave(c,b,()=>{x.moveTo(px,py);x.lineTo(px-w,py+w*.09);x.lineTo(px-w-h*.58,py+h+w*.09);x.lineTo(px-h*.58,py+h)})}};
  return x}
// Sillas con medidas reales (cm), vistas con la misma cámara que el pupitre. o: +1 la propia (abajo), -1 la del rival
const SOL=[.42,.2];
function silla(cv,o,cm,ALTO,dpr,E){
  const{W,H,land,tilt,DH,lejos}=G,mx=W*(1/lejos-1)/2,my=H*(1/lejos-1)/2,ch=Math.ceil(my+H*.3),y0=o>0?H+my-ch:-my,an=o<0?Math.min(W+2*mx,84*cm):W+2*mx,x=lienzo(cv,an,ch,dpr),t=tilt*Math.PI/180,C=Math.cos(t),Z=Math.sin(t),cy=parseFloat(desk.style.marginTop)+DH/2+H/2;
  cv.style.cssText=`left:${(W-an)/2}px;top:${y0}px;width:${an}px;height:${ch}px`;
  const P=(a,b,h)=>{b=DH/2+b;const X=a*cm,Y=o*b,k=1500/(1500-(Y*Z+h*cm*C));return[an/2+X*k,H*.4+(cy+Y*C-h*cm*Z-H*.4)*k-y0,k*cm]}; // a: ancho, b: hacia fuera de la mesa (px), h: alto sobre el tablero (cm)
  let giro=0;const p=(a,b,h)=>{const v=b+10,c=Math.cos(giro),n=Math.sin(giro);return P(a*c-v*n,(a*n+v*c-10)*cm,h)},ruta=(L,c)=>{x.beginPath();L.forEach((q,i)=>x[i?'lineTo':'moveTo'](q[0],q[1]));if(c)x.closePath()};
  const curva=L=>{const R=[];for(let i=0;i<L.length;i++){const q=L[i],r=q[3]||0;if(!r){R.push(q);continue}const a=L[i-1],b=L[(i+1)%L.length],al=v=>{const d=Math.hypot(v[0]-q[0],v[1]-q[1],v[2]-q[2]);return[0,1,2].map(j=>q[j]+(v[j]-q[j])*r/d)},s=al(a||L[L.length-1]),f=al(b);for(let k=0;k<=8;k++){const m=k/8;R.push([0,1,2].map(j=>(1-m)**2*s[j]+2*m*(1-m)*q[j]+m*m*f[j]))}}return R};
  const tubo=(L,d=2.6)=>{const Q=curva(L).map(v=>p(...v)),k=Q[0][2];x.lineJoin='round';for(const[c,g,e]of[[E.tubo[0],1,0],[E.tubo[1],.5,.12],[E.tubo[2],.16,.2]]){x.strokeStyle=c;x.lineWidth=d*g*k;x.save();x.translate(e*d*k,-e*d*k);ruta(Q);x.stroke();x.restore()}};
  const DWcm=G.DW/cm,suelo=-ALTO,as=-27,S=(a,b,h)=>p(a-SOL[0]*(h+ALTO),b+o*SOL[1]*(h+ALTO),suelo),sombra=(L,g,c)=>{const Q=curva(L).map(v=>S(...v));x.suave('rgba(34,28,38,.5)',cm*1.6,()=>{if(c)Q.forEach((q,i)=>x[i?'lineTo':'moveTo'](q[0],q[1]));else{const N=Q.map((q,i)=>{const a=Q[Math.max(0,i-1)],b=Q[Math.min(Q.length-1,i+1)],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(a[1]-b[1])/l*g*cm/2,(b[0]-a[0])/l*g*cm/2]});Q.forEach((q,i)=>x[i?'lineTo':'moveTo'](q[0]+N[i][0],q[1]+N[i][1]));for(let i=Q.length-1;i>=0;i--)x.lineTo(Q[i][0]-N[i][0],Q[i][1]-N[i][1])}})};
  const f=o<0?4:land?9:15,A=20,d=f-37,asiento=h=>[[-A,d,h,5],[A,d,h,5],[A,f,h,6],[-A,f,h,6]],U=[[-A+1,f+1,as],[-A+1,f+6,9,9],[A-1,f+6,9,9],[A-1,f+1,as]],patas=[[-A+1,f+1],[A-1,f+1],[-A+2,d+2],[A-2,d+2]];
  if(o>0&&E.patas)for(const q of[-1,1]){const a=q*(DWcm/2-5),L=[[a,-4,-1],[a+q,9,suelo]];sombra(L,5);tubo(L,4.2);tubo([[a+q*.98,8,suelo+4],[a+q,9,suelo]],5.4)} // patas del pupitre
  giro=o>0?.07:-.05;
  if(E.banco){const c=f-5,aro=(r,h,n=36)=>[...Array(n+1)].map((_,i)=>[r*Math.cos(i*2*Math.PI/n),c+r*Math.sin(i*2*Math.PI/n),h]),pt=[[-1,-1],[1,-1],[-1,1],[1,1]];sombra(aro(18,as),0,1);pt.forEach(([a,b])=>sombra([[a*10,c+b*10,as],[a*15,c+b*15,suelo]],4));
    pt.forEach(([a,b])=>tubo([[a*10,c+b*10,as],[a*15,c+b*15,suelo]],4));for(const[a,b]of[[0,1],[1,3],[3,2],[2,0]])tubo([[pt[a][0]*13,c+pt[a][1]*13,-52],[pt[b][0]*13,c+pt[b][1]*13,-52]],2.6);for(const[r,h,k]of[[18.6,as-3,E.canto],[18.6,as-1.5,E.canto]]){ruta(aro(r,h).map(v=>p(...v)),1);x.fillStyle=k;x.fill()}
    const Q=aro(18,as).map(v=>p(...v)),m=p(-6,c-6,as),g=x.createRadialGradient(m[0],m[1],2,m[0],m[1],26*m[2]);g.addColorStop(0,E.asiento[0]);g.addColorStop(1,E.asiento[1]);ruta(Q,1);x.fillStyle=g;x.fill();return}
  sombra(asiento(as),0,1);sombra(U,3);patas.forEach(([a,b])=>sombra([[a,b,as],[a*1.1,b+(b>d+9?4:-2),suelo]],3));
  patas.forEach(([a,b])=>tubo([[a,b,as],[a*1.1,b+(b>d+9?4:-2),suelo]]));for(let i=-2;i<3;i++)tubo([[i*7,f+2,-50],[i*7,d,-50]],1.2);tubo([[-A,f+2.6,-50],[A,f+2.6,-50]],1.8);
  let Q=curva(asiento(as-2)).map(v=>p(...v));ruta(Q,1);x.fillStyle=E.canto;x.fill();x.strokeStyle=E.canto;x.lineWidth=2*cm;x.stroke();
  Q=curva(asiento(as)).map(v=>p(...v));const g=x.createLinearGradient(0,p(0,f,as)[1],0,p(0,0,as)[1]);g.addColorStop(0,E.asiento[0]);g.addColorStop(1,E.asiento[1]);ruta(Q,1);x.fillStyle=g;x.fill();
  const pan=[];for(let i=0;i<=12;i++)pan.push([-A+2+i*(2*A-4)/12,f+5+Math.sin(i/12*Math.PI)*.8,7]);const baj=pan.map(v=>[v[0],v[1]-2.2,-9]).reverse(),lado=[...pan,...baj].map(v=>p(...v)),q0=p(0,f+8,7.5)[1],q1=p(0,f+5.4,-10)[1],G2=x.createLinearGradient(0,q0,0,q1);G2.addColorStop(0,E.panel[0]);G2.addColorStop(1,E.panel[1]);ruta(lado,1);x.fillStyle=G2;x.fill();x.strokeStyle='#8f8677';x.lineWidth=1;x.stroke();
  tubo(U,2.5);
}
function aula(E){
  const{W,H,land,DW,DH}=G,dpr=Math.min(devicePixelRatio||1,2),cm=DW/(land?122:88)*(E.escala||1),ALTO=E.suelo?0:64,D=ALTO*cm,e=1500/(1500+D);
  if(E.cuarto)cuarto(E,cm,ALTO);else{ // piso
    const w=W/e/G.lejos*(land?1.35:1.2),h=H/e/G.lejos*(land?1.45:1.25)+D*.5,cv=$('#piso'),x=lienzo(cv,w,h,Math.min(dpr*e,Math.sqrt(3e6/(w*h)))),T=DW*E.loseta,R=x.R;
    cv.style.cssText=`width:${w}px;height:${h}px;margin:${-h/2}px 0 0 ${-w/2}px;transform:rotateX(${land?17:10}deg) translateZ(${-D}px)`;
    x.fillStyle=E.piso;x.fillRect(0,0,w,h);const ox=w/2%T-T/2,oy=h/2%T-T/2;
    // las motas se pintan una vez en un trozo de 4x3 losetas y se repite: una a una, un móvil lento se congelaba al abrir
    const k=cv.width/w,mt=document.createElement('canvas'),y=lienzo(mt,4*T,3*T,k),Y0=y.R;
    for(let i=0;i<E.motas;i++){const q=Y0();y.fillStyle=q<.45?`rgba(98,86,72,${.12+Y0()*.3})`:q<.85?`rgba(246,238,222,${.15+Y0()*.35})`:`rgba(158,112,78,${.15+Y0()*.25})`;y.beginPath();y.ellipse(Y0()*4*T,Y0()*3*T,T*(.004+Y0()*.011),T*(.003+Y0()*.007),Y0()*3,0,7);y.fill()}
    for(let a=ox-T;a<w;a+=T)for(let b=oy-T;b<h;b+=T){x.fillStyle=R()<.5?`rgba(255,246,228,${R()*.16})`:`rgba(92,78,60,${R()*.13})`;x.fillRect(a,b,T,T)}
    for(let a=ox-T;a<w;a+=4*T)for(let b=oy-T;b<h;b+=3*T)x.drawImage(mt,a,b,4*T,3*T);
    x.lineWidth=T*.012;for(const[c,o0]of E.junta){const o=o0*T;x.strokeStyle=c;x.beginPath();for(let a=ox;a<w;a+=T){x.moveTo(a+o,0);x.lineTo(a+o,h)}for(let b=oy;b<h;b+=T){x.moveTo(0,b+o);x.lineTo(w,b+o)}x.stroke()}
    x.fillStyle=E.sombra;x.fillRect(0,0,w,h);
    const V=[w*.9,h*.12,w*.2,h*.34];x.globalCompositeOperation='soft-light';x.sol(E.sol[0],DW*.025*E.nitidez,...V);x.globalCompositeOperation='source-over';x.sol(E.sol[1],DW*.025*E.nitidez,...V);
    const X=w/2-DW/2,Y=h/2-DH/2,mesa=(dx,dy)=>()=>x.roundRect?x.roundRect(X+dx,Y+dy,DW,DH,E.radio):x.rect(X+dx,Y+dy,DW,DH);
    x.suave('rgba(30,24,30,.5)',cm*16,mesa(-cm*6,cm*4));x.suave('rgba(34,28,38,.6)',cm*3,mesa(-SOL[0]*D,SOL[1]*D)); // sombra del pupitre: difusa debajo y recortada por el sol
  }
  if(E.suelo){for(const q of['#rival','#mia',desk.querySelector('canvas')]){const v=typeof q==='string'?$(q):q;v.width=v.height=1}return} // sin mesa ni sillas: se juega en el piso
  silla($('#rival'),-1,cm,ALTO,dpr,E);silla($('#mia'),1,cm,ALTO,dpr,E);
  { // tablero
    const x=lienzo(desk.querySelector('canvas'),DW,DH,dpr),R=x.R,u=Math.min(DW,DH);
    if(E.tablero)return E.tablero(x,DW,DH,u,land);let g=x.createLinearGradient(DW,0,0,DH);E.mesa.forEach((c,i)=>g.addColorStop(i/2,c));x.fillStyle=g;x.fillRect(0,0,DW,DH);
    for(let i=0;i<DW*DH/160;i++){x.fillStyle=`rgba(${R()<.5?'110,98,80':'255,255,255'},${R()*.1})`;x.fillRect(R()*DW,R()*DH,1+R()*1.4,1+R())}
    if(land)x.sol(E.sol[2],u*.035,DW*.97,-DH*.12,DW*.23,DH*.52);else x.sol(E.sol[2],u*.05,DW*1.18,DH*.02,DW*.36,DH*.4);
    for(let i=0;i<26;i++){const a=R()*DW,b=R()*DH,l=14+R()*70,t=R()*6;x.strokeStyle=`rgba(120,108,92,${.05+R()*.12})`;x.lineWidth=.6+R()*.8;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+l*.5*Math.cos(t)+4,b+l*.5*Math.sin(t)-3,a+l*Math.cos(t),b+l*Math.sin(t));x.stroke()}
    if(E.cosa&&land)E.cosa(x,DW*.972,DH*.105,DH*.058);
  }
}

const SALON={loseta:.25,piso:'#cfc8bc',motas:1080,junta:[['rgba(255,248,232,.35)',.01],['rgba(84,72,58,.55)',0]],sombra:'rgba(58,60,82,.3)',nitidez:1,radio:30,patas:1,
  sol:['rgba(255,222,150,1)','rgba(255,230,182,.42)','rgba(255,249,231,.68)'],mesa:['#e6e1d9','#dfd9d0','#d2cbc1'],tubo:['#171615','#4b4844','#a19b93'],canto:'#171615',asiento:['#efe8d9','#a99f8f'],panel:['#fbf5e7','#cfc5b3']};
// comedor: losetas grandes de porcelanato gris con brillo, tubo gris y tablero blanco de canto astillado
const COMEDOR={loseta:.42,piso:'#a9a7a8',motas:150,junta:[['rgba(255,255,255,.18)',.007],['rgba(38,38,44,.8)',0]],sombra:'rgba(44,48,62,.36)',nitidez:2.1,radio:9,cosa:(...a)=>taza(...a),
  sol:['rgba(236,244,255,.95)','rgba(228,238,250,.4)','rgba(255,255,255,.75)'],mesa:['#e9e9ea','#e0e0e3','#cfd0d5'],tubo:['#50565c','#8d959c','#dfe5ea'],canto:'#8a8c8e',asiento:['#f3f0e9','#aca9a4'],panel:['#fbf9f3','#cfccc6']};
function taza(x,X,Y,r){
  x.suave('rgba(40,44,60,.4)',r*.35,()=>x.ellipse(X-r*.5,Y+r*.45,r*1.05,r,0,0,7));x.lineWidth=r*.3;x.strokeStyle='#e9e4da';x.beginPath();x.ellipse(X-r*1.15,Y+r*.25,r*.42,r*.34,-.3,0,7);x.stroke();
  for(const[c,q]of[['#f7f3ea',1],['#d8d1c4',.86],['#4a2c1a',.8]]){x.fillStyle=c;x.beginPath();x.arc(X,Y,r*q,0,7);x.fill()}
  x.strokeStyle='rgba(255,236,208,.55)';x.lineWidth=r*.07;x.beginPath();x.arc(X,Y,r*.6,3.6,4.9);x.stroke()}
const plano=()=>{const{W,H,lejos}=G,mx=Math.ceil(W*(1/lejos-1)/2)+4,my=Math.ceil(H*(1/lejos-1)/2)+4,dpr=Math.min(devicePixelRatio||1,2),cv=$('#piso'),w=W+2*mx,h=H+2*my;cv.style.cssText=`left:${-mx}px;top:${-my}px;width:${w}px;height:${h}px`;const x=lienzo(cv,w,h,Math.min(dpr,Math.sqrt(3e6/(w*h))));x.translate(mx,my);return{x,mx,my,dpr}};
const aparte=(id,X,Y,w,h,dpr)=>{const cv=$(id);cv.style.cssText=`left:${X}px;top:${Y}px;width:${w}px;height:${h}px`;const x=lienzo(cv,w,h,dpr);x.translate(-X,-Y);return x};
const caja=(x,a,b,w,h,r)=>{x.beginPath();x.roundRect?x.roundRect(a,b,w,h,r):x.rect(a,b,w,h)};

/* ---------- cómputo: la partida ocurre dentro del monitor ---------- */
function computo(){
  const{W,H,land,DW,DH,mini}=G,{x,mx,my,dpr}=plano(),R=x.R,X0=(W-DW)/2,Y0=H/2+parseFloat(desk.style.marginTop),B=G.bisel,Yb=Y0+DH,hz=Y0+DH*(land?.5:.62),abajo=H+my,cx=W/2;
  let g=x.createLinearGradient(0,-my,0,hz);g.addColorStop(0,'#c9cbd0');g.addColorStop(1,'#e4e4e4');x.fillStyle=g;x.fillRect(-mx,-my,W+2*mx,hz+my+1);
  // monitores apagados de las otras filas, desenfocados
  const mon=(a,b,w,h)=>{x.suave('rgba(24,25,30,.92)',10,()=>x.rect(a,b,w,h));x.suave('rgba(70,76,92,.8)',14,()=>x.rect(a+w*.06,b+h*.08,w*.88,h*.8));x.suave('rgba(24,25,30,.9)',8,()=>x.rect(a+w*.44,b+h,w*.12,h*.25))};
  const mw=DW*(land?.34:.7),mh=mw*.6;mon(X0-mw*.86,hz-mh*1.18,mw,mh);mon(X0+DW-mw*.14,hz-mh*1.18,mw,mh);if(land)mon(cx-mw*.5,Y0-B-mh*.62,mw,mh);
  // mesa de cómputo, blanca y con brillo
  g=x.createLinearGradient(0,hz,0,abajo);g.addColorStop(0,'#bfc1c6');g.addColorStop(.35,'#dcdcdd');g.addColorStop(1,'#eceae6');x.fillStyle=g;x.fillRect(-mx,hz,W+2*mx,abajo-hz);x.fillStyle='rgba(80,84,96,.35)';x.fillRect(-mx,hz,W+2*mx,2);
  for(let i=0;i<W*H/900;i++){x.fillStyle=`rgba(${R()<.5?'120,122,130':'255,255,255'},${R()*.16})`;x.fillRect(-mx+R()*(W+2*mx),hz+R()*(abajo-hz),1.4,1.2)}
  x.suave('rgba(30,32,44,.42)',60,()=>x.rect(X0-B,Yb-DH*.25,DW+2*B,DH*.25+B+34));
  // pie del monitor
  const e=Math.min(DW*.17,150),py=Yb+B+Math.max(26,(abajo-Yb-B)*.3);x.suave('rgba(20,22,30,.6)',18,()=>x.ellipse(cx-6,py+e*.1,e*1.05,e*.27,0,0,7));
  g=x.createLinearGradient(cx-e,0,cx+e,0);g.addColorStop(0,'#0d0d0f');g.addColorStop(.32,'#4a4b52');g.addColorStop(.46,'#17171a');g.addColorStop(1,'#050506');x.fillStyle=g;x.beginPath();x.ellipse(cx,py,e,e*.24,0,0,7);x.fill();
  x.beginPath();x.moveTo(cx-e*.2,Yb);x.lineTo(cx+e*.2,Yb);x.quadraticCurveTo(cx+e*.2,py-e*.1,cx+e*.42,py);x.lineTo(cx-e*.42,py);x.quadraticCurveTo(cx-e*.2,py-e*.1,cx-e*.2,Yb);x.fill();
  { // teclado y ratón: lo tuyo
    const y=aparte('#mia',-mx,Yb,W+2*mx,abajo-Yb,dpr),kw=Math.min(DW*(land?.46:.72),620),kx=cx-kw*(land?.62:.6),n=15,t=kw/(n+.6),ky=py+e*.24+10;
    y.suave('rgba(20,22,30,.5)',14,()=>y.rect(kx-8,ky+8,kw+8,t*5));y.fillStyle='#161618';caja(y,kx-8,ky,kw+14,t*5.6,9);y.fill();y.fillStyle='rgba(255,255,255,.09)';caja(y,kx-8,ky,kw+14,3,2);y.fill();
    for(let f=0;f<5;f++)for(let c=0;c<n;c++){if(f===4&&c>3&&c<10)continue;const a=kx+c*t+(f%2)*t*.12,b=ky+t*.3+f*t;y.fillStyle='#2c2c31';caja(y,a,b,t*.86,t*.84,3);y.fill();y.fillStyle='#3a3a41';caja(y,a+1.5,b+1,t*.86-3,t*.6,3);y.fill()}
    const mxr=kx+kw+Math.max(40,t*2.2),mr=Math.max(t*1.25,22),myr=ky+mr*1.5;y.strokeStyle='#101012';y.lineWidth=4;y.beginPath();y.moveTo(mxr,myr-mr);y.bezierCurveTo(mxr+30,myr-mr*3,cx+e*1.6,Yb+B+30,cx+e*.5,Yb+B-10);y.stroke();
    y.suave('rgba(20,22,30,.55)',12,()=>y.ellipse(mxr-6,myr+8,mr*.95,mr*1.5,.12,0,7));const q=y.createRadialGradient(mxr-mr*.3,myr-mr*.7,2,mxr,myr,mr*1.7);q.addColorStop(0,'#6d6f78');q.addColorStop(.35,'#232428');q.addColorStop(1,'#08080a');y.fillStyle=q;y.beginPath();y.ellipse(mxr,myr,mr*.9,mr*1.45,.12,0,7);y.fill();
    y.strokeStyle='#000';y.lineWidth=1.5;y.beginPath();y.moveTo(mxr+mr*.1,myr-mr*1.4);y.lineTo(mxr,myr-mr*.35);y.stroke();y.fillStyle='#3d3e44';caja(y,mxr-mr*.02,myr-mr*1.05,mr*.17,mr*.42,4);y.fill()}
  { // el rival entra como otro cursor
    const c=Math.max(30,DH*.075),X=land?cx:cx+DW*.36,y=aparte('#rival',X-c,Y0,c*2,Math.max(c*2.2,DH*.16),dpr),a=X-c*.2,b=Y0+DH*(land?.03:.012);y.suave('rgba(0,0,0,.45)',8,()=>{y.moveTo(a+3,b+5);y.lineTo(a+3,b+c*1.25);y.lineTo(a+c*.8,b+c*.85)});
    y.beginPath();[[0,0],[0,1.15],[.27,.9],[.45,1.32],[.64,1.24],[.46,.83],[.83,.8]].forEach(([u,v],i)=>y[i?'lineTo':'moveTo'](a+u*c,b+v*c));y.closePath();y.fillStyle='#e0352a';y.fill();y.strokeStyle='#fff';y.lineWidth=c*.07;y.lineJoin='round';y.stroke()}
  { // fondo de pantalla: los campos de flores, aclarados para que se lean las cartas
    const s=lienzo(desk.querySelector('canvas'),DW,DH,dpr),R=s.R,hy=DH*.36;let g=s.createLinearGradient(0,0,0,hy);g.addColorStop(0,'#3f6f9c');g.addColorStop(1,'#bcd6e4');s.fillStyle=g;s.fillRect(0,0,DW,hy+2);
    for(let i=0;i<9;i++)s.suave(`rgba(255,255,255,${.25+R()*.35})`,26,()=>s.ellipse(R()*DW,hy*(.12+R()*.6),DW*(.05+R()*.12),hy*(.03+R()*.06),0,0,7));
    [['#5f8a5c',.0,.05],['#7a9a4e',.03,.09],['#c98d4a',.06,.12]].forEach(([c,a,b],k)=>{s.fillStyle=c;s.beginPath();s.moveTo(0,hy+DH*b);for(let i=0;i<=24;i++)s.lineTo(DW*i/24,hy-DH*.05+DH*a+Math.sin(i*.45+k*2.1)*DH*.022+DH*.03);s.lineTo(DW,DH);s.lineTo(0,DH);s.fill()});
    const fx=DW*.86,fy=hy+DH*.05,col=['#d9b43c','#e2742c','#7b9a45','#efe9dc','#c33a4a','#f3f0e8','#d1358c','#f0e6ef','#c42b7f','#e6c93d','#a8357a','#f4d95a'],N=26;
    for(let i=0;i<N;i++){const a=-DW*.75+i*DW*2.1/N,b=a+DW*2.1/N;s.fillStyle=col[i%col.length];s.beginPath();s.moveTo(fx+(a-fx)*.05,fy);s.lineTo(fx+(b-fx)*.05,fy);s.lineTo(b,DH);s.lineTo(a,DH);s.fill()}
    for(let i=0;i<2600;i++){const v=R()**.6,Y=fy+(DH-fy)*v;s.fillStyle=`rgba(${R()<.5?'60,80,30':'255,255,255'},${R()*.3})`;s.fillRect(R()*DW,Y,1+v*4,1+v*3)}
    s.fillStyle='rgba(247,246,242,.6)';s.fillRect(0,0,DW,DH);
    const th=G.barra;s.fillStyle='rgba(28,30,38,.88)';s.fillRect(0,DH-th,DW,th);const z=th*.2,lx=th*.7,ly=DH-th/2;s.fillStyle='#63b6f2';for(const[a,b]of[[0,0],[1,0],[0,1],[1,1]])s.fillRect(lx+(a-1)*(z+2),ly+(b-1)*(z+2),z,z);
    ['#e0a12c','#d9d9d9','#3f9a1f','#dc3340'].forEach((c,i)=>{s.fillStyle=c;caja(s,lx+th*(.75+i*.95),ly-z*1.05,z*2.1,z*2.1,4);s.fill()});
    s.fillStyle='#fff';s.font=`${th*.42}px Mano`;s.textAlign='right';s.textBaseline='middle';s.fillText('8:26',DW-th*.5,ly)}
}

// zapatillas de gigante: las tuyas abajo, las del rival arriba. by: borde de la mesa
function zapas(id,o,by,my,dpr,cor=['#25262b','#7e1d2c']){const{W,H,land,DW}=G,w=land?DW*.115:DW*.21,h=(o>0?H+my-by:by+my)+w*.1,y=aparte(id,W/2-w*1.5,o>0?by-w*.1:-my,w*3,h,dpr);for(const s of[-1,1]){y.save();y.translate(W/2+s*w*.66,by+o*w*.12);y.scale(1,o);y.rotate(-s*.09*1);const f=()=>{y.moveTo(-w*.46,w*3);y.lineTo(-w*.48,w*.75);y.bezierCurveTo(-w*.5,w*.1,-w*.3,0,0,0);y.bezierCurveTo(w*.3,0,w*.5,w*.1,w*.48,w*.75);y.lineTo(w*.46,w*3);y.closePath()};
      y.save();y.translate(-w*.14,w*.1*o);y.fillStyle='rgba(18,22,20,.38)';y.beginPath();f();y.fill();y.restore();y.beginPath();f();y.fillStyle='#e9e6df';y.fill();y.strokeStyle='#8f8b83';y.lineWidth=w*.02;y.stroke();
      y.beginPath();y.moveTo(-w*.4,w*3);y.lineTo(-w*.41,w*.8);y.quadraticCurveTo(-w*.4,w*.42,0,w*.4);y.quadraticCurveTo(w*.4,w*.42,w*.41,w*.8);y.lineTo(w*.4,w*3);y.closePath();y.fillStyle=cor[o>0?0:1];y.fill();
      const g=y.createLinearGradient(-w*.4,0,w*.4,0);g.addColorStop(0,'rgba(255,255,255,.2)');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.3)');y.fillStyle=g;y.fill();y.strokeStyle='#b9b5ac';y.lineWidth=w*.02;y.beginPath();y.arc(0,w*.42,w*.33,3.6,5.8);y.stroke();
      y.fillStyle='rgba(0,0,0,.35)';caja(y,-w*.17,w*.62,w*.34,w*3,w*.1);y.fill();y.strokeStyle='#f6f4ee';y.lineWidth=w*.065;for(let i=0;i<9;i++){const q=w*(.7+i*.2);y.beginPath();y.moveTo(-w*.22,q);y.lineTo(w*.22,q+w*.13);y.moveTo(w*.22,q);y.lineTo(-w*.22,q+w*.13);y.stroke()}y.restore()}}

/* ---------- patio: eres un gigante y la cancha es la mesa ---------- */
function patio(){
  const{W,H,land,DW,DH,tilt}=G,{x,mx,my,dpr}=plano(),R=x.R,L=Math.max(DW,DH),m=(land?DW:DH)/28,t=tilt*Math.PI/180,Co=Math.cos(t),Se=Math.sin(t),cy=parseFloat(desk.style.marginTop)+DH/2+H/2;
  const P=(a,b,h=0)=>{const k=1500/(1500-(b*Se+h*Co));return[W/2+a*k,H*.4+(cy+b*Co-h*Se-H*.4)*k]},poli=(q,c)=>{x.beginPath();q.forEach((v,i)=>x[i?'lineTo':'moveTo'](...P(...v)));x.closePath();x.fillStyle=c;x.fill()};
  const A=DW/2,B=DH/2,S=1.6*m,V=[A+S*1.9,B+S*1.7]; // borde de la cancha, vereda rayada y paredes
  x.fillStyle='#8d8f8c';x.fillRect(-mx,-my,W+2*mx,H+2*my);poli([[-V[0],-V[1]],[V[0],-V[1]],[V[0],V[1]],[-V[0],V[1]]],'#9fa19d');
  const raya=(a,b,c,d)=>poli([[a,b],[c,b],[c,d],[a,d]],'#d9dad4'),pr=m*.55;for(let a=-V[0];a<V[0];a+=pr*2){raya(a,-V[1],a+pr,-B);raya(a,B,a+pr,V[1])}for(let b=-B;b<B;b+=pr*2){raya(-V[0],b,-A,b+pr);raya(A,b,V[0],b+pr)}
  // gradas marrones con filo amarillo
  const g1=m*.9;for(const s of[-1,1]){const u=land?0:1,p=(q,r,h)=>u?[r,s*q,h]:[s*q,r,h],q0=V[u],l=(u?A:B)*.86;poli([p(q0-g1,-l,m*.45),p(q0-g1,l,m*.45),p(q0,l,m*.45),p(q0,-l,m*.45)],'#7a5b49');poli([p(q0-g1,-l,m*.45),p(q0-g1,l,m*.45),p(q0-g1,l,0),p(q0-g1,-l,0)],'#5f4537');poli([p(q0-g1,-l,m*.45),p(q0-g1,l,m*.45),p(q0-g1*.82,l,m*.45),p(q0-g1*.82,-l,m*.45)],'#e3b22e')}
  // paredes del colegio, que suben hacia ti: blancas, con pisos, ventanas y columnas marrones
  const alto=land?9*m:7*m,pared=(f,n,sol)=>{const q=(a,h0,b,h1,c)=>poli([f(a,h0),f(b,h0),f(b,h1),f(a,h1)],c);q(0,0,1,alto,sol?'#ece8dc':'#cdccc6');for(let p=0;p<3;p++){const h=alto*p/3,d=alto/3;q(0,h,1,h+d*.1,sol?'#8b6a55':'#6f5749');for(let i=0;i<n;i++){const a=(i+.14)/n,b=(i+.86)/n;q(a,h+d*.36,b,h+d*.8,'#3b4650');q(a+(b-a)*.04,h+d*.4,a+(b-a)*.47,h+d*.76,sol?'#8fb0c4':'#66808f');q(a+(b-a)*.53,h+d*.4,a+(b-a)*.96,h+d*.76,sol?'#7da1b8':'#5a7382')}}
    for(let i=0;i<=n;i++)q(i/n-.006*8/n,0,i/n+.006*8/n,alto,sol?'#7d5f4c':'#5f4a3d')};
  const[a,b]=V,nx=Math.round(2*a/m/4),ny=Math.round(2*b/m/4);pared((u,h)=>[-a+u*2*a,-b,h],nx,1);pared((u,h)=>[-a,-b+u*2*b,h],ny,1);pared((u,h)=>[a,-b+u*2*b,h],ny,0);
  // alumnos mirando desde el borde
  const gente=(X,Y,c)=>{const[u,v]=P(X,Y,m*1.2),r=m*.27;x.suave('rgba(20,24,30,.55)',4,()=>x.ellipse(u-r*1.5,v+r*.9,r*1.6,r*.8,-.4,0,7));x.fillStyle=c;x.beginPath();x.ellipse(u,v,r*1.25,r*.72,R()*.8-.4,0,7);x.fill();x.fillStyle=['#2a1c14','#1b1512','#3b261a'][R()*3|0];x.beginPath();x.arc(u,v,r*.62,0,7);x.fill()};
  for(let i=0;i<16;i++){const c=['#8c1f2f','#8c1f2f','#f1efe9','#2b3f6b'][R()*4|0],s=R()<.5?-1:1;if(R()<.5)gente(s*(A+S*(.35+R()*.7)),(R()*2-1)*B*.9,c);else{const q=(R()*2-1)*A*.92;if(Math.abs(q)>DW*.2)gente(q,s*(B+S*(.3+R()*.6)),c)}}
  for(const[id,o]of[['#mia',1],['#rival',-1]])zapas(id,o,P(0,o*B)[1],my,dpr);
  { // la cancha
    const c=lienzo(desk.querySelector('canvas'),DW,DH,dpr),R=c.R,w=land?DW:DH,h=land?DH:DW;c.save();if(!land){c.translate(DW,0);c.rotate(Math.PI/2)}
    const VE='#2f7253',NA='#cf6d2c',AM='#e9bd2f',BL='#eef0ea',lin=(k,g,f)=>{c.strokeStyle=k;c.lineWidth=g;c.beginPath();f();c.stroke()},l=m*.09,ex=m*2.3,ey=h*.15,ct=[w/2,h/2];
    c.fillStyle=NA;c.fillRect(0,0,w,h);c.fillStyle=VE;c.fillRect(ex,ey,w-2*ex,h-2*ey);
    for(const s of[0,1]){c.save();if(s){c.translate(w,0);c.scale(-1,1)}c.fillStyle=NA;c.beginPath();c.moveTo(ex,h*.3);c.lineTo(ex+m*4.6,h*.36);c.lineTo(ex+m*4.6,h*.64);c.lineTo(ex,h*.7);c.fill();lin(AM,l,()=>{c.moveTo(ex,h*.3);c.lineTo(ex+m*4.6,h*.36);c.lineTo(ex+m*4.6,h*.64);c.lineTo(ex,h*.7)});lin(AM,l,()=>c.arc(ex+m*.4,h/2,h*.4,-1.35,1.35));lin(AM,l,()=>c.arc(ex+m*4.6,h/2,m*1.5,-1.57,1.57));lin(BL,l*.8,()=>{c.moveTo(ex+m*7.4,ey);c.lineTo(ex+m*7.4,h-ey)});c.restore()}
    lin(BL,l*1.2,()=>c.rect(ex,ey,w-2*ex,h-2*ey));lin(BL,l,()=>{c.moveTo(w/2,0);c.lineTo(w/2,h)});c.fillStyle=NA;c.beginPath();c.arc(...ct,m*1.8,0,7);c.fill();lin(AM,l*1.3,()=>c.arc(...ct,m*1.8,0,7));lin(BL,l,()=>{c.moveTo(w/2,h/2-m*1.8);c.lineTo(w/2,h/2+m*1.8)});c.fillStyle=BL;c.beginPath();c.arc(...ct,l*1.6,0,7);c.fill();
    // desgaste, brillo del esmalte y sombra del edificio
    for(let i=0;i<70;i++){const a=R()*w,b=R()*h,q=8+R()*50,t=R()*6;c.strokeStyle=`rgba(${R()<.5?'20,30,24':'240,235,225'},${.06+R()*.12})`;c.lineWidth=.6+R()*1.6;c.beginPath();c.moveTo(a,b);c.lineTo(a+q*Math.cos(t),b+q*Math.sin(t));c.stroke()}
    for(let i=0;i<w*h/220;i++){c.fillStyle=`rgba(${R()<.5?'15,25,20':'255,255,255'},${R()*.1})`;c.fillRect(R()*w,R()*h,1.4,1.2)}c.restore();
    for(let i=0;i<5;i++)c.suave(`rgba(255,255,255,${.05+R()*.07})`,40,()=>c.ellipse(R()*DW,R()*DH,DW*(.05+R()*.1),DH*(.03+R()*.07),0,0,7));
    c.suave('rgba(16,26,40,.36)',10,()=>{c.moveTo(DW*.7,-9);c.lineTo(DW+9,-9);c.lineTo(DW+9,DH+9);c.lineTo(DW*(land?.88:.95),DH+9);c.lineTo(DW*(land?.79:.72),DH*.52);c.lineTo(DW*(land?.745:.62),DH*.5)})}
}
const matraz=(x,X,Y,r,c)=>{x.suave('rgba(0,0,0,.5)',r*.4,()=>x.ellipse(X-r*.45,Y+r*.45,r*1.05,r,0,0,7));let g=x.createRadialGradient(X-r*.35,Y-r*.35,r*.1,X,Y,r);g.addColorStop(0,'#fff');g.addColorStop(.16,c[0]);g.addColorStop(1,c[1]);x.fillStyle=g;x.beginPath();x.arc(X,Y,r,0,7);x.fill();
  x.strokeStyle='rgba(235,246,250,.85)';x.lineWidth=r*.09;x.stroke();x.fillStyle='rgba(255,255,255,.28)';x.beginPath();x.arc(X,Y,r*.42,0,7);x.fill();x.strokeStyle='#eef6f8';x.lineWidth=r*.11;x.stroke();x.strokeStyle='rgba(255,255,255,.75)';x.beginPath();x.arc(X,Y,r*.76,3.5,4.6);x.stroke()};
/* ---------- cuartos: la mesa con las paredes del lugar alrededor, copiadas de fotos del colegio ---------- */
// P(a,b,h): a y b en px desde el centro de la mesa, h en cm sobre el tablero. El piso está a -ALTO
function cuarto(E,cm,ALTO){
  const{W,H,land,DW,DH,tilt}=G,{x,mx,my,dpr}=plano(),R=x.R,t=tilt*Math.PI/180,Co=Math.cos(t),Se=Math.sin(t),cy=parseFloat(desk.style.marginTop)+DH/2+H/2,A=DW/2,B=DH/2;
  const P=(a,b,h=0)=>{const z=h*cm,k=1500/Math.max(260,1500-(b*Se+z*Co));return[W/2+a*k,H*.4+(cy+b*Co-z*Se-H*.4)*k]},poli=(q,c)=>{x.beginPath();q.forEach((v,i)=>x[i?'lineTo':'moveTo'](v[0],v[1]));x.closePath();x.fillStyle=c;x.fill()};
  const Bz=B+E.fondo[land?0:1]*cm,Az=A+E.lado[land?0:1]*cm,S=-ALTO,HM=E.hm||Math.min(110,1050/cm);
  { // piso de baldosas
    const X=W/.4+300,Y=H/.4+300;x.fillStyle=E.piso;x.fillRect(-mx,-my,W+2*mx,H+2*my);const mt=E.mota||[1,.5],T=E.loseta*cm,na=Math.ceil(Az/T)+1,nb=Math.ceil(Bz/T)+1,nf=Math.ceil((B+230*cm)/T);
    for(let i=-na;i<na;i++)for(let j=-nb;j<nf;j++)if(R()<.7)poli([P(i*T,j*T,S),P(i*T+T,j*T,S),P(i*T+T,j*T+T,S),P(i*T,j*T+T,S)],R()<.5?`rgba(255,250,238,${R()*.14})`:`rgba(70,60,50,${R()*.1})`);
    for(let i=0;i<W*H/(E.moteado||1e9);i++){x.fillStyle=`rgba(${['92,78,62','255,252,244','150,120,92','60,56,54'][R()*4|0]},${(.12+R()*.35)*mt[0]})`;x.fillRect(-mx+R()*(W+2*mx),-my+R()*(H+2*my),(1+R()*2)*mt[1]*2,(1+R()*1.4)*mt[1]*2)}
    x.strokeStyle=E.junta[0];x.lineWidth=Math.max(1,cm*E.junta[1]);x.beginPath();for(let i=-na;i<=na;i++){x.moveTo(...P(i*T,-Bz,S));x.lineTo(...P(i*T,nf*T,S))}for(let j=-nb;j<nf;j++){x.moveTo(...P(-na*T,j*T,S));x.lineTo(...P(na*T,j*T,S))}x.stroke();
    if(ALTO)for(const[d,b,c]of[[14,14,.3],[4,5,.42]]){const q=[[-A,-B],[A,-B],[A,B],[-A,B]].map(([a,e])=>P(a-d*cm,e+d*cm*.6,S));x.suave(`rgba(30,24,26,${c})`,cm*b,()=>q.forEach((v,i)=>x[i?'lineTo':'moveTo'](v[0],v[1])))} }
  // cara de una pared: f fondo, i izquierda, d derecha. q pinta un rectángulo en cm; en(u,h,dibujo) dibuja de pie sobre ella, en cm y con y hacia abajo
  const cara=(l,o=0)=>{const pt=(u,h)=>l==='f'?P(u*cm,-Bz+o*cm,h):P((l==='i'?-1:1)*(Az-o*cm),u*cm,h);const c={pt,l,q:(u0,h0,u1,h1,k)=>poli([pt(u0,h0),pt(u1,h0),pt(u1,h1),pt(u0,h1)],k),
    en:(u,h,f)=>{const p=pt(u,h),a=pt(u+(l==='d'?1:l==='i'?-1:1),h),b=pt(u,h+1);x.save();x.transform(a[0]-p[0],a[1]-p[1],p[0]-b[0],p[1]-b[1],p[0],p[1]);f(x);x.restore()}};return c};
  const u0=-Az/cm,u1=Az/cm,v0=-Bz/cm,v1=(B+my*2)/cm+60;
  const sombraSuelo=c=>{const[a,b]=c.l==='f'?[u0,u1]:[v0,v1];for(let i=0;i<7;i++)c.q(a,S,b,S+6+i*7,'rgba(24,20,24,.075)')};
  E.pared({x,R,P,poli,cara,cm,A,B,Az,Bz,S,HM,land,u0,u1,v0,v1,sombraSuelo,mx,my,W,H});
}
/* biblioteca: estantes blancos de metal con agujeros, enciclopedias viejas y stickers fosforescentes */
const COLECCIONES=[[['#3b2620','#4a2f26','#2f1f1b'],3.4,.8],[['#1c1b1f','#26242a','#1c1b1f'],3.8,.84,'#8e2b2b'],[['#1f3a30','#28473a','#1a3028'],3.5,.82],[['#3f9d4c','#46a853','#388f45'],2.7,.72],[['#8d9296','#9aa0a4','#83888c'],2.6,.8],[['#e9e1cb','#d8cba9','#f1ebdc','#cbb78f'],1.8,.7],[['#7a4fa0','#8a5cb0','#6d4592'],1.7,.62],[['#e2672a','#e98a3a','#d9531f'],1.8,.62],
  [['#2f66b0','#3b7ac8','#2a5a9c'],2,.68],[['#8c2530','#a83440','#6f1c26'],3.2,.8],[['#d9b23c','#5a8f3c','#c94f3a','#3b7ac8','#e9e1cb','#2c2c30'],1.9,.68],[['#5a463a','#6d5546','#4b3a30'],3,.76]];
function estante(o,c,a,b,desde,alto,n){ // de a a b, n repisas desde "desde"
  const{x,R}=o;c.q(a,o.S,b,o.HM,'#d3d5d8');
  for(let i=0;i<n;i++){const h=desde+i*alto;if(h>o.HM)break;c.q(a,h,b,h+alto,'#c3c6ca');c.q(a,h+alto*.72,b,h+alto,'#a9adb3');let u=a+1,set=null,q=0;
    while(u<b-2){if(q--<=0){set=COLECCIONES[[0,0,0,1,1,2,2,11,11,5,5,5,3,4,4,8,9,9,10,6,7][R()*21|0]];q=5+R()*13|0;if(R()<.12)u+=3+R()*7}const w=set[1]*(.82+R()*.4),hh=alto*set[2]*(.93+R()*.12),k=set[0][R()*set[0].length|0],s=set[1]<2.5&&R()<.16?(R()-.3)*5:0;if(u+w>b-1)break;
      const p=c.pt;o.poli([p(u,h),p(u+w*.94,h),p(u+w*.94+s,h+hh),p(u+s,h+hh)],k);c.q(u+w*.8,h,u+w*.98,h+hh*.98,'rgba(0,0,0,.28)');
      if(set[3])c.q(u+w*.14,h+hh*.52,u+w*.78,h+hh*.7,set[3]);if(set[1]>2.5){c.q(u+w*.12,h+hh*.8,u+w*.8,h+hh*.83,'rgba(226,190,110,.75)');c.q(u+w*.12,h+hh*.4,u+w*.8,h+hh*.43,'rgba(226,190,110,.6)')}
      if(R()<.62)c.q(u+w*.12,h+alto*.05,u+w*.76,h+alto*.17,['#ff6a2b','#f3ee3a','#6df04a','#ff6a2b'][R()*4|0]);u+=w+.12}
    c.q(a,h-3.4,b,h,'#fbfbfc');c.q(a,h-3.9,b,h-3.4,'rgba(60,64,72,.45)');
    for(let g=a+12+R()*30;g<b-14;g+=55+R()*60)c.en(g,h-.1,y=>{y.fillStyle=['#2f66c0','#d8487a','#2f9ec0'][R()*3|0];y.fillRect(0,0,14,4.6);y.fillStyle='#fff';y.fillRect(.8,.8,12.4,3);y.fillStyle='rgba(60,60,80,.7)';y.fillRect(3,1.6,8,.5);y.fillRect(4.500,2.700,5,.4)})}
  for(let u=a;u<=b+1;u+=86){c.q(u-1.9,o.S,u+1.9,o.HM,'#f6f7f8');c.q(u+1.3,o.S,u+1.9,o.HM,'rgba(60,64,72,.3)');for(let h=o.S+2;h<o.HM;h+=3.4)c.q(u-.5,h,u+.5,h+1.7,'#6d727a')}
}
const cuaderno=(x,X,Y,w,h,a,f)=>{x.save();x.translate(X,Y);x.rotate(a);x.suave('rgba(60,66,80,.45)',w*.1,()=>x.rect(-w/2-w*.05,-h/2+w*.07,w,h));f(w,h);x.restore()};
const BIBLIOTECA={cuarto:1,fondo:[13,9],lado:[13,9],piso:'#cfccc6',loseta:32,junta:['rgba(96,92,88,.7)',.5],radio:10,tubo:['#a9adb3','#dfe2e5','#ffffff'],canto:'#b4b8bd',asiento:['#ffffff','#d3d6da'],panel:['#ffffff','#dfe2e6'],
  pared(o){for(const l of['f','i','d']){const c=o.cara(l),[a,b]=l==='f'?[o.u0,o.u1]:[o.v0,o.v1];estante(o,c,a,b,o.S+3,o.land?27:24,12);o.sombraSuelo(c)}},
  tablero(x,DW,DH,u,land){const R=x.R,g=x.createLinearGradient(0,0,DW,DH);g.addColorStop(0,'#ffffff');g.addColorStop(.55,'#f4f5f7');g.addColorStop(1,'#e4e7eb');x.fillStyle=g;x.fillRect(0,0,DW,DH);
    for(const[a,b,w,h]of[[.2,.2,.13,.07],[.52,.24,.13,.07],[.24,.75,.15,.08],[.6,.79,.15,.08]])x.suave('rgba(255,255,255,1)',u*.06,()=>x.ellipse(DW*a,DH*b,DW*w,DH*h,0,0,7));for(const s of[.02,.98])x.suave('rgba(120,96,80,.16)',u*.07,()=>x.rect(DW*s-u*.03,0,u*.06,DH));x.suave('rgba(110,92,84,.2)',u*.07,()=>x.rect(0,-u*.03,DW,u*.05));
    if(!land)return;const r=DH*.058;cuaderno(x,DW*.968,DH*.15,r*1.75,r*2.4,.2,(w,h)=>{x.fillStyle='#b9e02c';x.fillRect(-w/2,-h/2,w,h);x.fillStyle='rgba(255,255,255,.55)';x.beginPath();x.arc(w*.05,-h*.05,w*.13,0,7);x.fill();x.strokeStyle='rgba(120,160,20,.6)';x.lineWidth=1.5;x.strokeRect(-w/2,-h/2,w,h)});
    cuaderno(x,DW*.962,DH*.1,r*1.65,r*2.3,-.14,(w,h)=>{x.fillStyle='#f3efe4';x.fillRect(-w/2+2,-h/2+2,w,h);x.fillStyle='#8a63b4';x.fillRect(-w/2,-h/2,w,h);x.fillStyle='#2fb091';x.fillRect(-w*.34,-h*.3,w*.78,h*.7);x.fillStyle='#17493f';x.fillRect(-w*.26,-h*.22,w*.5,h*.05);x.fillRect(-w*.26,-h*.13,w*.36,h*.05);x.fillStyle='#ff6a2b';x.fillRect(-w*.48,h*.32,w*.16,h*.12)})}};

/* laboratorio: mesas de mayólica crema con caño y lavadero de acero, y bancos de madera */
const mayolica=(x,a,b,w,h,T,R)=>{for(let i=0;i*T<w;i++)for(let j=0;j*T<h;j++){const v=R();x.fillStyle=`rgb(${[243,240,226].map(c=>c-6*v|0)})`;x.fillRect(a+i*T,b+j*T,Math.min(T,w-i*T),Math.min(T,h-j*T));x.fillStyle=`rgba(255,255,255,${.25+R()*.4})`;x.fillRect(a+i*T+T*.05,b+j*T+T*.05,Math.min(T*.9,w-i*T),T*.045)}
  x.strokeStyle='#4c4a45';x.lineWidth=T*.026;x.beginPath();for(let i=1;i*T<w;i++){x.moveTo(a+i*T,b);x.lineTo(a+i*T,b+h)}for(let j=1;j*T<h;j++){x.moveTo(a,b+j*T);x.lineTo(a+w,b+j*T)}x.stroke()};
const lavadero=(x,X,Y,r)=>{let g=x.createRadialGradient(X-r*.2,Y-r*.2,r*.1,X,Y,r);g.addColorStop(0,'#7b8489');g.addColorStop(.75,'#b9c1c6');g.addColorStop(.8,'#eef2f4');g.addColorStop(1,'#a7afb4');x.suave('rgba(50,48,44,.35)',r*.2,()=>x.arc(X-r*.08,Y+r*.1,r,0,7));x.fillStyle=g;x.beginPath();x.arc(X,Y,r,0,7);x.fill();x.fillStyle='#2c3236';x.beginPath();x.arc(X,Y,r*.14,0,7);x.fill();
  x.lineCap='round';for(const[c,w,d]of[['rgba(40,38,36,.35)',.2,.14],['#8b959b',.2,0],['#f2f6f8',.08,-.03]]){x.strokeStyle=c;x.lineWidth=r*w;x.beginPath();x.moveTo(X+r*(1.02-d),Y-r*(.95-d));x.quadraticCurveTo(X+r*(.75-d),Y-r*(1.15-d*2),X+r*(.18-d*.6),Y-r*(.12-d));x.stroke()}x.fillStyle='#59636a';x.beginPath();x.arc(X+r*1.02,Y-r*.95,r*.17,0,7);x.fill()};
const micro=y=>{y.fillStyle='rgba(30,28,26,.3)';y.beginPath();y.ellipse(-2,0,13,3,0,0,7);y.fill();y.fillStyle='#17181b';y.fillRect(-9,-3,18,3);y.lineCap='round';y.strokeStyle='#1d1f23';y.lineWidth=4;y.beginPath();y.moveTo(6,-2);y.quadraticCurveTo(12,-16,3,-24);y.stroke();y.fillRect(-9,-12,14,2);y.lineWidth=5;y.beginPath();y.moveTo(-1,-15);y.lineTo(1,-26);y.stroke();y.lineWidth=3.4;y.beginPath();y.moveTo(1,-26);y.lineTo(-7,-33);y.stroke();y.strokeStyle='#c4ccd2';y.lineWidth=1.6;y.beginPath();y.moveTo(-2,-13);y.lineTo(-1.500,-16);y.stroke()};
const LABORATORIO={cuarto:1,fondo:[36,18],lado:[20,11],piso:'#c9bfae',loseta:30,junta:['rgba(58,50,42,.85)',.8],moteado:26,radio:4,banco:1,tubo:['#2a1712','#4f2e24','#7d5140'],canto:'#2a1712',asiento:['#7a4a3a','#3b211a'],
  pared(o){const{x,cm,S,HM,poli,P,R,land}=o,f=o.cara('f');f.q(o.u0-90,S,o.u1+90,HM,'#e6e0d2');
    // ventanas de reja negra con vidrio esmerilado, ventilador, periódico mural rojo y lámina de anatomía
    const vn=(a,b,h0,h1)=>{f.q(a,h0,b,h1,'#1d2024');const n=2,m=2;for(let i=0;i<n;i++)for(let j=0;j<m;j++){const w=(b-a)/n,h=(h1-h0)/m;f.q(a+i*w+1.5,h0+j*h+1.5,a+(i+1)*w-1.5,h0+(j+1)*h-1.5,j?'#f4f8f6':'#dcebe2')}f.q(a+3,h0+3,a+(b-a)*.44,h0+(h1-h0)*.16,'rgba(80,190,130,.55)')};
    const e=land?1:.6;vn(-58*e,-4*e,-40,24);vn(4*e,58*e,-40,24);
    f.en(-84*e,-20,y=>{y.fillStyle='#f0c93a';y.fillRect(-15,-24,30,44);y.fillStyle='#cf2f36';y.fillRect(-12,-21,24,38);y.fillStyle='#fff';y.fillRect(-9,-18,8,10);y.fillRect(1,-16,8,7);y.fillStyle='#f6d9a0';y.fillRect(-8,-4,9,8)});
    f.en(84*e,-18,y=>{y.fillStyle='#2b5a73';y.fillRect(-16,-26,32,48);y.fillStyle='#bcd8df';y.fillRect(-14,-24,28,44);y.fillStyle='#b8553f';for(const d of[-7,1,8]){y.beginPath();y.ellipse(d,-17,1.900,2.300,0,0,7);y.fill();y.fillRect(d-2.200,-14.500,4.400,10);y.fillRect(d-2,-4.500,1.600,10);y.fillRect(d+.4,-4.500,1.600,10);y.fillRect(d-3.800,-14,1.200,8);y.fillRect(d+2.600,-14,1.200,8)}y.fillStyle='#e9e2c4';for(let i=0;i<4;i++)y.fillRect(-12+i*6.200,9,5,8)});
    f.en(0,30,y=>{y.fillStyle='#22252a';y.beginPath();y.arc(0,0,3,0,7);y.fill();y.strokeStyle='#2b2f34';y.lineWidth=.8;for(let r=5;r<14;r+=3){y.beginPath();y.arc(0,0,r,0,7);y.stroke()}for(let i=0;i<12;i++){y.beginPath();y.moveTo(0,0);y.lineTo(13*Math.cos(i*.524),13*Math.sin(i*.524));y.stroke()}});
    f.q(o.u0-90,S,o.u1+90,S+8,'#b9ad99');o.sombraSuelo(f);
    // las otras mesas, a los lados
    for(const s of[-1,1]){const a0=o.Az,a1=o.Az+95*cm,T=20*cm;for(const[b0,b1]of[[-o.B*1.02,o.B*.42],[o.B*.86,o.B*3]]){
      const c=[P(s*(a0-15*cm),b0,S),P(s*(a0-15*cm),b1,S),P(s*a1,b1,S),P(s*a1,b0,S)];x.suave('rgba(40,32,28,.42)',cm*6,()=>c.forEach((v,i)=>x[i?'lineTo':'moveTo'](v[0],v[1])));
      const pinta=(p,n,m,k)=>{for(let i=0;i<n;i++)for(let j=0;j<m;j++)poli([p(i/n,j/m),p((i+1)/n,j/m),p((i+1)/n,(j+1)/m),p(i/n,(j+1)/m)],`rgb(${[240,237,223].map(c=>(c-R()*7)*k|0)})`);x.strokeStyle='#4c4a45';x.lineWidth=Math.max(1,cm*.4);x.beginPath();for(let i=0;i<=n;i++){x.moveTo(...p(i/n,0));x.lineTo(...p(i/n,1))}for(let j=0;j<=m;j++){x.moveTo(...p(0,j/m));x.lineTo(...p(1,j/m))}x.stroke()};
      const n=Math.max(2,Math.round((b1-b0)/T));pinta((u,v)=>P(s*a0,b0+(b1-b0)*u,S*.98+(-S*.98)*v),n,3,.74);if(b0>0)0;pinta((u,v)=>P(s*(a0+(a1-a0)*u),b1,S*.98-S*.98*v),5,3,.86);pinta((u,v)=>P(s*(a0+(a1-a0)*v),b0+(b1-b0)*u,0),n,5,1);
      const L=P(s*(a0+12.500*cm),b0+(b1-b0)*.3),r=8.500*cm;lavadero(x,L[0],L[1],r);const m=P(s*(a0+9.500*cm),b0+(b1-b0)*.84);x.save();x.translate(...m);x.scale(cm*.62*s,cm*.62);micro(x);x.restore();
      if(b0<0)continue;const z=P(s*(a0+9*cm),b0+7*cm);matraz(x,z[0],z[1],3.8*cm,['#c9f05a','#7fc41e']);matraz(x,z[0]+s*8*cm,z[1]+3*cm,3.400*cm,['#5b8df0','#123a9c']);matraz(x,z[0]+s*1*cm,z[1]+9*cm,3*cm,['#ff9a6a','#e0451c'])}
      // bancos sueltos
      for(const q of[.08,.62]){const X=s*(o.A+13*cm),Y=o.B*(q*2-1);if(!land)continue;const p=P(X,Y,-22);x.strokeStyle='#3b211a';x.lineWidth=3.2*cm;for(const[u,v]of[[-1,-1],[1,-1],[1,1],[-1,1]]){x.beginPath();x.moveTo(...P(X+u*5*cm,Y+v*5*cm,-24));x.lineTo(...P(X+u*10*cm,Y+v*10*cm,S));x.stroke()}const g=x.createRadialGradient(p[0]-3*cm,p[1]-3*cm,1,...p,11*cm);g.addColorStop(0,'#80503f');g.addColorStop(1,'#3b211a');x.fillStyle=g;x.beginPath();x.arc(...p,9.5*cm,0,7);x.fill()}}},
  tablero(x,DW,DH,u,land){const n=land?9:6,T=DW/n;mayolica(x,0,0,DW,DH,T,x.R);x.save();x.globalCompositeOperation='soft-light';x.suave('rgba(255,255,255,1)',u*.05,()=>{for(const s of[.16,.4]){x.moveTo(DW*s,0);x.lineTo(DW*(s+.19),0);x.lineTo(DW*(s+.12),DH);x.lineTo(DW*(s-.09),DH);x.closePath()}});x.restore();
    x.suave('rgba(120,200,160,.16)',u*.05,()=>x.rect(DW*.1,DH*.02,DW*.46,DH*.09));x.suave('rgba(255,255,255,.75)',u*.02,()=>{for(const s of[.17,.4])x.rect(DW*s,DH*.03,DW*.17,DH*.05)});const g=x.createLinearGradient(0,0,DW,DH);g.addColorStop(0,'rgba(255,255,255,.1)');g.addColorStop(1,'rgba(110,96,74,.2)');x.fillStyle=g;x.fillRect(0,0,DW,DH);
    if(land)lavadero(x,DW*.955,DH*.13,DH*.066)}};

/* secretaría: escritorio rojizo, la ventana ámbar, los armarios con papeles pegados y la ventana al hall */
const papel=(y,a,b,w,h,c='#eef1f2')=>{y.fillStyle='rgba(20,10,6,.35)';y.fillRect(a+.6,b+.6,w,h);y.fillStyle=c;y.fillRect(a,b,w,h);y.fillStyle='rgba(50,60,80,.55)';for(let i=0;i<h/2.4-2;i++)y.fillRect(a+w*.14,b+2+i*2.200,w*(i%3===2?.45:.72),.6)};
const SECRETARIA={cuarto:1,fondo:[15,10],lado:[15,9],piso:'#aaa192',loseta:33,junta:['rgba(38,30,26,.8)',.7],radio:6,tubo:['#0c0c0e','#2c2d31','#6d7076'],canto:'#0c0c0e',asiento:['#3a3b40','#121214'],panel:['#33343a','#141416'],
  pared(o){const{x,S,HM,u0,u1,v0,v1,R,land}=o,f=o.cara('f'),e=land?1:.62;f.q(u0,S,u1,HM,'#8f8c86');
    // ventana encendida, con reja negra y persianas crema
    const a=-62*e,b=62*e,h0=-12,g=x.createLinearGradient(0,f.pt(0,h0)[1],0,f.pt(0,Math.min(HM,34))[1]);g.addColorStop(0,'#c98a3a');g.addColorStop(.5,'#f0bd6c');g.addColorStop(1,'#ffe0a0');f.q(a,h0,b,HM,'#17130f');for(let i=0;i<3;i++)for(let j=0;j<5;j++){const w=(b-a)/3;f.q(a+i*w+2,h0+j*24+2,a+(i+1)*w-2,Math.min(HM,h0+(j+1)*24-2),g)}
    for(const[s,n]of[[-1,5],[1,5]])for(let i=0;i<n;i++){const c=s<0?a-22*e+i*5*e:b-1*e+i*5*e;f.q(c,h0-8,c+4.4*e,HM,'#d9cfb8');f.q(c+3.4*e,h0-8,c+4.4*e,HM,'rgba(70,54,36,.45)')}
    x.suave('rgba(255,190,96,.4)',o.cm*10,()=>{const p=f.pt(a,h0+2),q=f.pt(b,h0+2),r=f.pt(b,HM),t=f.pt(a,HM);x.moveTo(...p);x.lineTo(...q);x.lineTo(...r);x.lineTo(...t)});
    // aparador con el cuadro, los santos, la planta y las placas
    const m=o.cara('f',6),A=72*e;m.q(-A,S,A,-20,'#5a1f14');m.q(-A,-22,A,-20,'#a34a30');for(let i=0;i<4;i++){m.q(-A+i*A/2+1,S+4,-A+(i+1)*A/2-1,-30,'#6b271a');m.q(-A+(i+1)*A/2-6,-44,-A+(i+1)*A/2-4,-40,'#d8b04a')}
    m.en(-14*e,-20,y=>{y.fillStyle='#8a6420';y.fillRect(-12,-34,24,34);y.fillStyle='#e0b452';y.fillRect(-11,-33,22,32);y.fillStyle='#5a3a22';y.fillRect(-8.500,-30.500,17,27);y.fillStyle='#17181d';y.beginPath();y.moveTo(-7.500,-3.500);y.quadraticCurveTo(-6,-14,0,-15);y.quadraticCurveTo(6,-14,7.500,-3.500);y.fill();y.fillStyle='#c79a78';y.beginPath();y.ellipse(0,-20,3.600,4.600,0,0,7);y.fill()});
    const santo=(u,c,k)=>m.en(u*e,-20,y=>{y.fillStyle=c;y.beginPath();y.moveTo(-4,0);y.quadraticCurveTo(-3.500,-11,0,-14);y.quadraticCurveTo(3.500,-11,4,0);y.fill();y.fillStyle=k;y.fillRect(-1.200,-11,2.400,11);y.fillStyle='#b98a68';y.beginPath();y.arc(0,-15.500,2.300,0,7);y.fill();y.strokeStyle='#f0c95a';y.lineWidth=.7;y.beginPath();y.arc(0,-16,3.700,0,7);y.stroke()});santo(8,'#1b1b20','#f0ece2');santo(18,'#3b86b8','#f4f0e6');
    m.en(34*e,-20,y=>{y.fillStyle='#b8452c';y.beginPath();y.moveTo(-5,-8);y.lineTo(5,-8);y.lineTo(3.600,0);y.lineTo(-3.600,0);y.fill();for(let i=0;i<13;i++){y.fillStyle=['#3f7d34','#5a9a44','#2f6428'][i%3];y.save();y.translate(0,-8);y.rotate(-1.300+i*.217);y.beginPath();y.ellipse(0,-7,1.900,7,0,0,7);y.fill();y.restore()}});
    for(const u of[47,59])m.en(u*e,-20,y=>{y.fillStyle='#1d3f86';y.fillRect(-5,-9,10,9);y.fillStyle='#e6e8ea';y.fillRect(-3.600,-7.500,7.200,6)});
    // armarios altos a la derecha
    const d=o.cara('d',4);for(let u=v0,i=0;u<v1;u+=34,i++){d.q(u,S,u+33.4,HM,i%2?'#6a2518':'#742b1c');d.q(u+16.4,S,u+17,HM,'#3a120a');d.q(u+13.500,-26,u+15,-14,'#d8b04a');d.q(u+18.500,-26,u+20,-14,'#d8b04a');d.q(u+1,S,u+3,HM,'rgba(255,170,120,.12)');if(i%2===0)d.en(u+(i%4?25:9),-16,y=>{papel(y,-6,-12,12,17);if(i%4)papel(y,-6,7,12,9,'#f0a63a')})}
    // ventana al hall con papeles pegados, marco de madera
    const z=o.cara('i');z.q(v0,S,v1,HM,'#8b8883');z.q(v0+12,-34,v1,HM,'#7a4526');z.q(v0+16,-30,v1,HM,'#cfe0dc');z.q(v0+16,-30,v1,-10,'#e6efe6');for(let u=v0+20,i=0;u<v1;u+=15,i++)for(let j=0;j<4;j++)if(R()<.82)z.en(u,-26+j*20,y=>{papel(y,-12,-17,12,17,['#f7f8f8','#eef1f2','#fbf5e2','#f7f8f8'][R()*4|0]);if(R()<.16){y.fillStyle=['#c8342e','#2f79b8','#e0a83a'][R()*3|0];y.fillRect(-12,-17,12,8)}});
    for(const c of[f,d,z])o.sombraSuelo(c);const q=x.createRadialGradient(o.W/2,-o.my*.2,o.W*.1,o.W/2,o.H*.4,o.W*.85);q.addColorStop(0,'rgba(255,196,110,.16)');q.addColorStop(.5,'rgba(30,18,14,.12)');q.addColorStop(1,'rgba(14,8,8,.5)');x.fillStyle=q;x.fillRect(-o.mx,-o.my,o.W+2*o.mx,o.H+2*o.my)},
  tablero(x,DW,DH,u,land){const R=x.R,g=x.createLinearGradient(0,0,0,DH);g.addColorStop(0,'#8a3f28');g.addColorStop(.4,'#6e2a1b');g.addColorStop(1,'#521c12');x.fillStyle=g;x.fillRect(0,0,DW,DH);for(let i=0;i<DH/2.2;i++){const b=R()*DH,a=(R()-.3)*DW,l=DW*(.25+R()*.8),q=(R()-.5)*DH*.02;x.strokeStyle=R()<.6?'#36100a':'#b8603e';x.globalAlpha=.08+R()*.24;x.lineWidth=.6+R()*1.7;x.beginPath();x.moveTo(a,b);x.bezierCurveTo(a+l*.3,b+q,a+l*.6,b-q,a+l,b+q);x.stroke()}x.globalAlpha=1;
    // la ventana ámbar reflejada en el barniz
    const w=DW*(land?.17:.27),h=DH*(land?.3:.2);x.globalCompositeOperation='screen';for(let i=0;i<3;i++)x.suave('rgba(255,176,84,.3)',u*.018,()=>{const a=DW/2+(i-1.5)*w*1.05;x.moveTo(a,0);x.lineTo(a+w,0);x.lineTo(a+w+(i-1)*w*.12,h);x.lineTo(a+(i-1)*w*.12,h)});x.suave('rgba(255,180,96,.16)',u*.14,()=>x.ellipse(DW/2,h*.8,DW*.36,DH*.3,0,0,7));x.globalCompositeOperation='source-over';
    x.strokeStyle='rgba(30,8,4,.6)';x.lineWidth=u*.006;x.strokeRect(u*.012,u*.012,DW-u*.024,DH-u*.024);
    if(land){const r=DH*.05,X=DW*.965,Y=DH*.1;cuaderno(x,X,Y+r*1.6,r*2,r*2.5,.12,(w,h)=>{x.fillStyle='#f2f3f1';x.fillRect(-w/2,-h/2,w,h);x.fillStyle='rgba(60,70,90,.6)';for(let i=0;i<7;i++)x.fillRect(-w*.36,-h*.36+i*h*.1,w*(i%3===2?.45:.72),h*.025)});
      x.suave('rgba(20,6,4,.55)',r*.3,()=>x.rect(X-r*1.2,Y-r*.7,r*2,r*1.7));x.fillStyle='#e9e4d6';caja(x,X-r,Y-r*.8,r*2,r*1.6,r*.25);x.fill();x.fillStyle='#d4cebd';caja(x,X-r*.9,Y-r*.7,r*.55,r*1.4,r*.25);x.fill();x.fillStyle='#f7f4ea';caja(x,X-r*.98,Y-r*.78,r*.7,r*.45,r*.18);x.fill();caja(x,X-r*.98,Y+r*.34,r*.7,r*.45,r*.18);x.fill();x.fillStyle='#4c4a48';for(let i=0;i<3;i++)for(let j=0;j<4;j++)x.fillRect(X+r*(-.1+i*.32),Y+r*(-.45+j*.28),r*.2,r*.16)}}};

/* galería de ex alumnos: la vitrina de trofeos, las letras doradas, el busto y la puerta de reja */
const trofeo=(y,t,s,R)=>{const oro=t%4===1,g=y.createLinearGradient(-4*s,0,4*s,0);(oro?['#8a5f16','#f6d878','#c08a24','#ffe9a8','#7a5212']:['#5a5f63','#f2f5f6','#9ba2a6','#ffffff','#54595d']).forEach((c,i)=>g.addColorStop(i/4,c));y.scale(s,s);y.fillStyle='#17171a';y.fillRect(-3,-3,6,3);y.fillStyle=t%3?'#17171a':'#6e4322';y.fillRect(-2.300,-5,4.600,2);y.fillStyle=g;
  if(t%5===4){y.fillRect(-.7,-9,1.400,4);y.beginPath();y.arc(0,-13.500,5,0,7);y.fill();y.strokeStyle='rgba(40,40,44,.5)';y.lineWidth=.5;y.beginPath();y.arc(0,-13.500,3.500,0,7);y.stroke();return} // plato
  if(t%5===3){for(const a of[-2,2]){y.fillRect(a-.6,-13,1.200,8)}y.fillRect(-3,-14,6,1.200);y.beginPath();y.arc(0,-18.500,1.300,0,7);y.fill();y.fillRect(-.8,-17.500,1.600,3.500);y.fillRect(0,-20,2.800,.8);return} // columnas con figura
  y.fillRect(-.7,-9,1.400,4);y.beginPath();y.moveTo(-3.800,-18);y.lineTo(3.800,-18);y.quadraticCurveTo(3.600,-10,0,-8.500);y.quadraticCurveTo(-3.600,-10,-3.800,-18);y.fill();y.strokeStyle=oro?'#d9a838':'#c3cacd';y.lineWidth=.8;for(const q of[-1,1]){y.beginPath();y.moveTo(q*3.600,-17);y.quadraticCurveTo(q*7,-16.500,q*2.800,-11);y.stroke()}if(t%5===0){y.beginPath();y.moveTo(-3,-18);y.quadraticCurveTo(0,-22.500,3,-18);y.fill();y.fillRect(-.5,-23,1,2.500)}if(t%7===2){y.fillStyle='#c8202c';y.fillRect(-.9,-11,.9,6);y.fillStyle='#f5f2ea';y.fillRect(0,-11,.9,6)}};
// se mira hacia la reja de la entrada: a la izquierda las letras, las promociones y el busto; a la derecha la vitrina. Sin mesa: las cartas van en el piso encerado
const GALERIA={cuarto:1,suelo:1,escala:.3,hm:150,fondo:[26,16],lado:[26,8],piso:'#e2dcca',loseta:58,junta:['rgba(104,84,62,.6)',.8],moteado:13,mota:[.55,.4],
  pared(o){const{x,P,poli,HM,u0,u1,v0,v1,R,land,cm,A,B,Az,Bz,W,H}=o,f=o.cara('f'),z=o.cara('i'),d=o.cara('d'),muro='#d3d1c3',N='#15171a';
    // reflejos en el piso encerado: la luz de la reja y la vitrina
    const rf=(p,c,b)=>x.suave(c,b,()=>p.forEach((v,i)=>x[i?'lineTo':'moveTo'](v[0],v[1])));
    for(const[a,b,al]of[[-.62,-.3,.75],[-.16,.12,.95],[.34,.6,.7]])rf([P(a*A,-Bz),P(b*A,-Bz),P(b*A*.94,B*(.1+al*.5)),P(a*A*.94,B*(.1+al*.5))],`rgba(255,255,255,${al*.5})`,cm*22);
    for(let i=0;i<4;i++)rf([P(Az,(v0+i*70)*cm),P(Az,(v0+i*70+52)*cm),P(Az-46*cm,(v0+i*70+50)*cm),P(Az-46*cm,(v0+i*70+2)*cm)],'rgba(48,56,58,.2)',cm*14);
    for(let i=0;i<7;i++){f.q(u0,0,u1,0,N);poli([P(-Az,-Bz),P(Az,-Bz),P(Az,-Bz+i*3*cm),P(-Az,-Bz+i*3*cm)],'rgba(40,34,30,.05)');poli([P(-Az,-Bz),P(-Az+i*3*cm,-Bz),P(-Az+i*3*cm,B*3),P(-Az,B*3)],'rgba(40,34,30,.05)');poli([P(Az,-Bz),P(Az-i*3*cm,-Bz),P(Az-i*3*cm,B*3),P(Az,B*3)],'rgba(40,34,30,.06)')}
    // reja de la entrada
    f.q(u0,0,u1,HM,N);const g=17,n=Math.floor((u1-u0-8)/g),of=(u1-u0-n*g)/2;for(let i=0;i<n;i++)for(let h=5;h<HM;h+=g){const cen=Math.abs(i-n/2+.5)<n*.17;f.q(u0+of+i*g+2,h,u0+of+i*g+g-1.500,h+g-3,cen?['#fffdf6','#fbf3e2','#fff'][R()*3|0]:['#efe9da','#e6d9c4','#f6efe0','#d9c3a8'][R()*4|0])}
    for(const k of[-.17,.17])f.q((u0+u1)/2+k*n*g-2.500,0,(u0+u1)/2+k*n*g+2.500,HM,N);
    // pared de la izquierda
    z.q(v0,0,v1,HM,muro);z.q(v0,0,v1,6,'#bdb8a6');x.save();x.globalCompositeOperation='multiply';for(let i=0;i<5;i++)z.q(v0,0,v0+14+i*10,HM,'rgba(210,204,190,.35)');x.restore();
    const foto=(u,h,i)=>z.en(u,h,y=>{y.fillStyle='rgba(50,40,30,.35)';y.fillRect(-16.500,-11,35,25);y.fillStyle='#5f1d17';y.fillRect(-17,-12.500,34,25);y.fillStyle='#7d2c22';y.fillRect(-17,-12.500,34,1.200);y.fillStyle='#f0ece2';y.fillRect(-15,-10.500,30,21);y.fillStyle=['#b9c7c9','#a9b59a','#c4b79e','#9aa7a0'][i%4];y.fillRect(-14,-9.500,28,18);y.fillStyle=['#6f8a5a','#8b8676','#7c7466'][i%3];y.fillRect(-14,4,28,4.500);
      for(let r=0;r<3;r++)for(let k=0;k<9-r%2;k++){const X=-11.600+k*2.900+(r%2)*1.450,Y=-3.500+r*3.600;y.fillStyle=i%3===1?['#e9e6dc','#d8d4c8'][k%2]:['#5d1620','#6e1c28'][k%2];y.fillRect(X-1.150,Y,2.300,4);y.fillStyle=['#c99a76','#b98660','#d8ab88'][(k+r)%3];y.beginPath();y.arc(X,Y-.7,.95,0,7);y.fill();y.fillStyle='#1f1512';y.beginPath();y.arc(X,Y-1,.95,3.1,6.300);y.fill()}});
    for(let u=v0+30,i=0;u<v1;u+=42,i++){foto(u,70,i*2);foto(u,40,i*2+1)}
    const L='GALERÍA DE EX ALUMNOS',lc=land?-8:-30;z.en(lc,106,y=>{y.font='700 22px "Times New Roman",Georgia,serif';y.textAlign='center';const w=y.measureText(L).width,k=Math.min(1,(v1-v0)*.9/w,(land?205:260)/w);y.scale(k,k*1.150);y.fillStyle='rgba(70,56,30,.55)';y.fillText(L,1.200,1.300);const g=y.createLinearGradient(0,-16,0,1);g.addColorStop(0,'#f3d784');g.addColorStop(.5,'#bd8a26');g.addColorStop(1,'#e2b850');y.fillStyle=g;y.fillText(L,0,0)});
    // vitrina: marco negro, repisas de vidrio, llena de copas
    d.q(v0,0,v1,HM,'#3a4341');d.q(v0,0,v1,5,N);for(let h=5,j=0;h<HM;h+=33,j++){d.q(v0,h,v1,h+33,j%2?'#56625f':'#4c5755');for(let q=0;q<2;q++)for(let u=v0+6+q*4;u<v1-4;u+=9+R()*5)d.en(u,h+1+q*2.500,y=>{y.globalAlpha=q?1:.55;trofeo(y,R()*40|0,(q?1.050:.9)+R()*.32,R)});d.q(v0,h-.8,v1,h+.8,'rgba(205,232,226,.85)')}
    for(let u=v0;u<v1;u+=62)d.q(u,0,u+4,HM,N);x.save();x.globalCompositeOperation='screen';for(let u=v0+14;u<v1;u+=62)poli([d.pt(u,5),d.pt(u+15,5),d.pt(u+34,HM),d.pt(u+19,HM)],'rgba(210,232,230,.16)');x.restore();
    // busto de bronce sobre su pedestal claro, con la placa dorada
    const pb=land?48:70,r=13,h0=48,a0=-Az+3*cm,c=(a,b,h)=>P(a0+a*cm,(pb+b)*cm,h);rf([c(4,-r,0),c(2*r+14,-r+4,0),c(2*r+14,r+9,0),c(0,r+9,0)],'rgba(40,32,26,.5)',cm*5);
    poli([c(2*r,-r,0),c(2*r,r,0),c(2*r,r,h0),c(2*r,-r,h0)],'#cfc7b2');poli([c(0,r,0),c(2*r,r,0),c(2*r,r,h0),c(0,r,h0)],'#e4decd');poli([c(2*r,-r,0),c(2*r,-r,h0),c(0,-r,h0),c(0,-r,0)],'#bfb7a2');poli([c(2*r,-7,16),c(2*r,7,16),c(2*r,7,40),c(2*r,-7,40)],'#b98a2c');poli([c(2*r,-3.500,28),c(2*r,3.500,28),c(2*r,3.500,36),c(2*r,-3.500,36)],'#8c1f2f');poli([c(0,-r,h0),c(2*r,-r,h0),c(2*r,r,h0),c(0,r,h0)],'#f4efe2');
    const p=c(r,0,h0),q=c(r,0,h0+10),e=c(r,1,h0),k=Math.hypot(e[0]-p[0],e[1]-p[1]),y=x;x.save();x.translate(...p);x.rotate(Math.atan2(q[0]-p[0],p[1]-q[1]));x.scale(k*1.250,k*1.150);const gb=y.createLinearGradient(-9,0,9,0);gb.addColorStop(0,'#4f2c15');gb.addColorStop(.4,'#b0713f');gb.addColorStop(1,'#43240f');y.fillStyle=gb;
    y.beginPath();y.moveTo(-5,1);y.quadraticCurveTo(-11,-5,-10,-12);y.quadraticCurveTo(-4,-15,-3,-17);y.lineTo(3,-17);y.quadraticCurveTo(4,-15,10,-12);y.quadraticCurveTo(11,-5,5,1);y.fill();y.beginPath();y.ellipse(0,-22,4.700,6.200,0,0,7);y.fill();y.fillRect(-5.600,-23,1.300,3);y.fillRect(4.300,-23,1.300,3);y.strokeStyle='rgba(40,20,8,.6)';y.lineWidth=.6;y.beginPath();y.moveTo(0,1);y.lineTo(-3.500,-13);y.moveTo(0,1);y.lineTo(3.500,-13);y.moveTo(-2,-19);y.quadraticCurveTo(0,-18.200,2,-19);y.moveTo(-3,-23);y.lineTo(-1,-23);y.moveTo(1,-23);y.lineTo(3,-23);y.stroke();x.restore()}};

// camara: inclinación en horizontal y vertical
const VISTAS=[{camara:[17,10],pinta:()=>aula(SALON)},{camara:[17,10],pinta:()=>aula(COMEDOR)},{camara:[0,0],pinta:computo},{camara:[17,10],pinta:patio,osc:1},
  {camara:[17,10],pinta:()=>aula(LABORATORIO)},{camara:[17,10],pinta:()=>aula(BIBLIOTECA)},{camara:[17,10],pinta:()=>aula(SECRETARIA),osc:1},{camara:[17,10],pinta:()=>aula(GALERIA)}]; // osc: fondo oscuro, letras blancas
let av=0;
function fondo(){VISTAS[av].pinta()}
function escena(n){const a=ARENAS[n].v;document.body.className=document.body.className.replace(/\b(a\d|osc)\b/g,'').trim()+' a'+a+(VISTAS[a].osc?' osc':'');if(a===av&&size.k)return;av=a;size.k=0;size()}
