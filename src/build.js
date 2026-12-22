// node src/build.js src/arte src/arte/mano.woff2 : junta todo en cartas.html
const fs=require('fs'),path=require('path'),[,,art,font]=process.argv,D=__dirname,rd=f=>fs.readFileSync(path.join(D,f),'utf8');
const b=f=>fs.readFileSync(f).toString('base64'),img=n=>`url(data:image/webp;base64,${b(path.join(art,n+'.webp'))})`,meta=JSON.parse(fs.readFileSync(path.join(art,'meta.json'),'utf8'));
let c=`@font-face{font-family:Mano;src:url(data:font/woff2;base64,${b(font)}) format("woff2")}`;
for(const id in meta.figs)c+=`.c_${id}{background-image:${img('c_'+id)}}.f_${id}{background-image:${img('f_'+id)}}.m_${id}{-webkit-mask-image:${img('f_'+id)};mask-image:${img('f_'+id)}}`;
for(const n of['b_verde','b_negro','q_luis','q_diego'])c+=`.${n}{background-image:${img(n)}}`;
const nm={v:'vida',t:'turnos',e:'extra','+':'mas','-':'menos','x':'por'},w={'+':.62,x:.62,'-':.23};
for(const ch in meta.sizes){if(ch[0]==='q')continue;const[a,h]=meta.sizes[ch],k=nm[ch]||ch,H=w[ch]||1;c+=`.g_${k}{height:${H}em;width:${(a/h*H).toFixed(3)}em;-webkit-mask-image:${img('d_'+k)};mask-image:${img('d_'+k)}}`}
const eng=rd('engine.js').replace(/\nif\(typeof module[^\n]*/,'').replace(/\r/g,''),ver=require('crypto').createHash('sha1').update('chat1'+eng).digest('hex').slice(0,10); // versiones distintas no se emparejan
const safe=t=>t.replace(/<\/script/gi,'<\\/script'),js=`"use strict";const META=${JSON.stringify({figs:meta.figs,sizes:meta.sizes})},VER="${ver}",CFG=${rd('firebase.config.json').trim()},ENGINE=${JSON.stringify(eng)};\n`+eng+'\n'+rd('game.js');
const lib=rd('lib/firebase-app-compat.js')+'\n'+rd('lib/firebase-database-compat.js');
const out=rd('index.html').replace('/*CSS*/',()=>rd('game.css')+c).replace('/*LIB*/',()=>safe(lib.replace(/\/\/# sourceMappingURL[^\n]*/g,''))).replace('/*JS*/',()=>safe(`(()=>{${js}})()`));
fs.writeFileSync(path.join(D,'..','cartas.html'),out);console.log((out.length/1e6).toFixed(2)+' MB',ver);
