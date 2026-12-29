// node src/build.js src/arte src/arte/mano.woff2 : junta todo en cartas.html
// c_palma_vel y c_pol_vel: las Palmas sin «turnos extra». La versión anterior usa c_palma y c_pol
const fs=require('fs'),path=require('path'),P=require('./progreso.js'),[,,art,font]=process.argv,D=__dirname,rd=f=>fs.readFileSync(path.join(D,f),'utf8');
const b=f=>fs.readFileSync(f).toString('base64'),img=n=>`url(data:image/webp;base64,${b(path.join(art,n+'.webp'))})`,meta=JSON.parse(fs.readFileSync(path.join(art,'meta.json'),'utf8'));
let c=`@font-face{font-family:Mano;src:url(data:font/woff2;base64,${b(font)}) format("woff2")}`;
for(const id in meta.figs){const q=id;c+=`.c_${q}{background-image:${img('c_'+q+(q==='palma'||q==='pol'?'_vel':''))}}.f_${q}{background-image:${img('f_'+q)}}.m_${q}{-webkit-mask-image:${img('f_'+q)};mask-image:${img('f_'+q)}}`}
for(const n of['b_verde','b_negro',...new Set(Object.values(P.RAREZA).map(r=>'b_'+{rara:'azul',epica:'morado',legendaria:'dorado'}[r])),'q_luis','q_diego',...P.ARENAS.map(a=>'v_'+a.v)])c+=`.${n}{background-image:${img(n)}}`;
const nm={v:'vida',t:'turnos',e:'extra','+':'mas','-':'menos','x':'por'},w={'+':.62,x:.62,'-':.23};
for(const ch in meta.sizes){if(ch[0]==='q')continue;const[a,h]=meta.sizes[ch],k=nm[ch]||ch,H=w[ch]||1;c+=`.g_${k}{height:${H}em;width:${(a/h*H).toFixed(3)}em;-webkit-mask-image:${img('d_'+k)};mask-image:${img('d_'+k)}}`}
const eng=rd('engine.js').replace(/\nif\(typeof module[^\n]*/,'').replace(/\r/g,''),ver=require('crypto').createHash('sha1').update('arenas3'+eng).digest('hex').slice(0,10); // versiones distintas no se emparejan
const safe=t=>t.replace(/<\/script/gi,'<\\/script'),js=`"use strict";const META=${JSON.stringify({figs:meta.figs,sizes:meta.sizes})},VER="${ver}",CFG=${rd('firebase.config.json').trim()},ENGINE=${JSON.stringify(eng)};\n`+eng+'\n'+rd('progreso.js').replace(/\nif\(typeof module[^\n]*/,'')+'\n'+rd('arenas.js')+'\n'+rd('game.js');
const lib=['app','database','auth'].map(n=>rd(`lib/firebase-${n}-compat.js`)).join('\n');
const out=rd('index.html').replace('/*CSS*/',()=>rd('game.css')+c).replace('/*LIB*/',()=>safe(lib.replace(/\/\/# sourceMappingURL[^\n]*/g,''))).replace('/*JS*/',()=>safe(`(()=>{${js}})()`));
fs.writeFileSync(path.join(D,'..','cartas.html'),out);console.log((out.length/1e6).toFixed(2)+' MB',ver);
