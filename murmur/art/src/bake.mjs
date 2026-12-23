// node murmur/art/src/bake.mjs [name-regex]  ->  app/src/assets/art, posters, icons and splash screens
import fs from 'fs';import os from 'os';import path from 'path';import {fileURLToPath} from 'url';import {execFileSync} from 'child_process';
import {svg,B,at,C} from './paint.mjs';import * as S from './scene.mjs';import {renderer} from './render.mjs';
const here=path.dirname(fileURLToPath(import.meta.url)),app=path.resolve(here,'../../app'),out=`${app}/src/assets/art`,mk=path.resolve(here,'../marketing'),only=process.argv[2]&&new RegExp(process.argv[2]),tmp=fs.mkdtempSync(path.join(os.tmpdir(),'murmur-'));
for(const d of [out,mk])fs.mkdirSync(d,{recursive:true});
const R=await renderer(Math.min(3,os.cpus().length)),all=[],jobs=[];
const font=`<style>@font-face{font-family:'Readex Pro';font-weight:700;src:url(data:font/woff2;base64,${fs.readFileSync(`${app}/node_modules/@fontsource/readex-pro/files/readex-pro-latin-700-normal.woff2`).toString('base64')})}</style>`;
const shot=(n,body,[x,y,w,h],s,q=88,k=1)=>{if(only&&!only.test(n))return;const W=Math.round(w*s),H=Math.round(h*s);all.push(R.png(font+svg(W,H,`<g transform="scale(${s}) translate(${-x} ${-y})">${body}</g>`,k),W,H,`${tmp}/${n}.png`));jobs.push([`${tmp}/${n}.png`,`${out}/${n}.webp`,q])};
// frames must match FRAME in app/src/render/skyView.ts
const kinds=['flock','lead','stray'],sp=['starlings','swallows','geese'];
shot('birds',sp.map((s,j)=>kinds.map((q,i)=>at(i*72+4,j*72+4,S.bird(s,q))).join('')).join(''),[0,0,216,216],2.5,94);
for(let v=0;v<3;v++)shot('cloud-'+v,S.cloud(v+1),[-220,-220,440,440],1.15);
shot('post',S.post(),[-25,-45,50,90],2);shot('hawk',S.hawk(),[-125,-85,250,170],1.6);
shot('tree',S.tree(false),[-220,-250,440,440],1.1);shot('tree-lit',S.tree(true),[-220,-250,440,440],1.1);shot('thermal',S.thermal(),[0,0,240,1400],.7,80);
for(const n of ['dusk','aurora']){shot('sky-'+n,S.sky(n),[0,0,900,1950],1,84);shot('towers-'+n,S.towers(n),[0,0,900,1600],1,84)}
shot('hero',S.key(false),[0,0,1080,1920],.9,84);
if(!only){const p=(n,b,w,h)=>all.push(R.png(font+svg(w,h,b),w,h,n));p(`${mk}/murmur-poster.png`,S.key(true),1080,1920);p(`${mk}/murmur-icon.png`,S.icon(true),1024,1024);p(`${tmp}/fg.png`,at(512,512,at(-512,-512,S.icon(false)),.78),1024,1024);
 p(`${tmp}/bg.png`,`<g transform="scale(1)">${S.corridor(1080,1920)}</g>`,1024,1024);p(`${tmp}/splash.png`,B(0,0,1366,1366,C.night)+S.swirl(70,683,683,330,2,'#1d5c64')+at(683,683,at(-512,-512,S.icon(false)),.62),1366,1366)}
await Promise.all(all);await R.close();fs.writeFileSync(`${tmp}/jobs.json`,JSON.stringify({jobs,only:!!only,app,mk,tmp}));execFileSync('python3',[`${here}/pack.py`,`${tmp}/jobs.json`],{stdio:'inherit'});fs.rmSync(tmp,{recursive:true});
