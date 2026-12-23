// node temutom-art/src/bake.mjs 1|2 [name-regex]  ->  renders every picture for that game. See ../README.md
import fs from 'fs';import os from 'os';import path from 'path';import {fileURLToPath} from 'url';import {execFileSync} from 'child_process';
import {svg,at,rc} from './lib.mjs';import {BODY,ears,EARS,HEADS,ARM} from './cat.mjs';import * as PR from './props.mjs';import * as R1 from './rooms.mjs';import * as R2 from './places.mjs';import * as A from './keyart.mjs';import {renderer} from './render.mjs';
const game=process.argv[2]||'1',root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),app=`${root}/${game=='1'?'temutom':'temutom2'}/app`,out=`${app}/src/assets/art`,mk=`${root}/temutom-art/marketing`,tmp=fs.mkdtempSync('/tmp/bake-');
fs.mkdirSync(out,{recursive:true});fs.mkdirSync(mk,{recursive:true});
const only=process.argv[3]&&new RegExp(process.argv[3]),R=await renderer(Math.max(1,Math.min(6,os.cpus().length))),jobs=[],all=[];
const f=w=>fs.readFileSync(`${app}/node_modules/@fontsource/readex-pro/files/readex-pro-latin-${w}-normal.woff2`).toString('base64');
const FONT=`<style>${[600,700].map(w=>`@font-face{font-family:'Readex Pro';font-weight:${w};src:url(data:font/woff2;base64,${f(w)})}`).join('')}</style>`;
const shot=(name,body,[x0,y0,w,h],s,k=1,q=88)=>{if(only&&!only.test(name))return;const W=Math.round(w*s),H=Math.round(h*s);all.push(R.png(FONT+svg(W,H,`<g transform="scale(${s}) translate(${-x0} ${-y0})">${body}</g>`,k),W,H,`${tmp}/${name}.png`));jobs.push([`${tmp}/${name}.png`,`${out}/${name}.webp`,q])};
// cat: frames must match FRAME in the games' sprites.ts
const bodies=Object.keys(BODY);
for(const b of bodies)shot('body-'+b,BODY[b](),[-100,-130,200,150],4.5,5.2);
for(const e of EARS)shot('ears-'+e,ears(e),[-290,-230,580,440],1.5);
for(const h of ['neutral','scream','bite','eat','groom'])shot('head-'+h,HEADS(h),[-290,-230,580,440],1.5);
shot('arm-up',ARM.up(),[-40,-110,100,130],4,5.2);shot('arm-out',ARM.out(),[-40,-50,110,90],4,5.2);shot('pads',ARM.pads(),[-40,-50,80,80],5,5.2);
for(const [n,b] of Object.entries(PR.OBJ))shot('o-'+n,b(),[-50,-112,100,126],2);
shot('bowl-empty',PR.bowl(false),[-60,-60,120,90],3);shot('bowl-full',PR.bowl(true),[-60,-60,120,90],3);
for(const [n,b] of Object.entries(PR.ICON))shot('i-'+n,b(),[-60,-60,120,120],2);
shot('hoover',PR.PROP.hoover(),[-80,-330,160,350],1.6);shot('box-back',PR.PROP.boxBack(),[-125,-140,250,150],2);shot('box-front',PR.PROP.boxFront(),[-125,-140,250,150],2);
if(game=='1'){
 for(const n of Object.keys(R1.ROOM)){shot('room-'+n,R1.room(n),[0,0,100,130],11,11,84);shot('door-'+n,R1.room(n,{open:true}),R1.DOOR[n],11,11,84)}
 shot('city',A.city(780,1690,14),[0,0,780,1690],1,1,78);
}else{
 for(const n of ['pouch','treat','kettle','jar','cspoon','cmug'])shot('p-'+n,PR.PROP[n](),[-60,-70,120,110],3);
 for(let i=0;i<6;i++)shot('g-'+i,PR.garment(i),[-50,-40,100,80],3);
 for(const n of Object.keys(R2.PLACE)){shot('place-'+n,R2.place(n),[0,0,390,810],2.8,2.8,84);if(R2.DOOR[n])shot('door-'+n,R2.place(n,{door:true}),R2.DOOR[n],2.8,2.8,84)}
 shot('cupboard',R2.place('kitchen',{cupboard:true}),R2.CUPBOARD,2.8,2.8,84);shot('lid',R2.place('study',{lid:true}),R2.LID,2.8,2.8,84);
}
// posters, icons and splash screens
const P=game=='1'?A.poster1:A.poster2,I=game=='1'?A.icon1:A.icon2,nm=game=='1'?'temutom':'temutom2';
if(!only){all.push(R.png(FONT+svg(1080,1920,P(true)),1080,1920,`${mk}/${nm}-poster.png`));
all.push(R.png(svg(1024,1024,I(true)),1024,1024,`${mk}/${nm}-icon.png`));all.push(R.png(svg(1024,1024,I(false)),1024,1024,`${tmp}/fg.png`));
all.push(R.png(svg(2732,2732,A.city(2732,2732,14)+rc(0,0,2732,2732,'#0b0e2a',0,'opacity=".5"')+at(1366,1366,I(false).replace(/^/,''),{s:1.1}).replace('translate(1366 1366)','translate(803 803)')),2732,2732,`${tmp}/splash.png`));}
await Promise.all(all);await R.close();fs.writeFileSync(`${tmp}/jobs.json`,JSON.stringify({only:!!only,jobs,app,mk,nm,tmp}));
execFileSync('python3',[path.join(path.dirname(fileURLToPath(import.meta.url)),'pack.py'),`${tmp}/jobs.json`],{stdio:'inherit'});fs.rmSync(tmp,{recursive:true});
