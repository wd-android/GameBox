// node cubyrinth/art/src/bake.mjs [layers|hero]  ->  app/src/assets/art, poster, icons and splash screens. See ../README.md
import fs from 'fs';import os from 'os';import path from 'path';import {fileURLToPath,pathToFileURL} from 'url';import {execFileSync} from 'child_process';import {createRequire} from 'module';
import * as S from './scene.mjs';import {renderer,browser} from './render.mjs';
const here=path.dirname(fileURLToPath(import.meta.url)),app=path.resolve(here,'../../app'),out=`${app}/src/assets/art`,mk=path.resolve(here,'../marketing'),only=process.argv[2],tmp=fs.mkdtempSync(path.join(os.tmpdir(),'cuby-')),jobs=[];
for(const d of [out,mk])fs.mkdirSync(d,{recursive:true});
const R=await renderer(3),add=(n,q=86)=>jobs.push([`${tmp}/${n}.png`,`${out}/${n}.webp`,q]);
if(only!='hero')await Promise.all(['sunset','night'].flatMap(k=>['sky','city','palms'].map(l=>{add(`${k}-${l}`,l=='sky'?82:86);return R.png(S.svg(S.W,S.H,S[l](k)),S.W,S.H,`${tmp}/${k}-${l}.png`)})));
if(only!='layers'){ // the cube itself is photographed with the game's own renderer
 const {createServer}=await import(pathToFileURL(createRequire(app+'/').resolve('vite')).href.replace(/index\.cjs$/,'dist/node/index.js'));
 const srv=await createServer({root:app,configFile:app+'/vite.config.ts',server:{port:5290},logLevel:'error'});await srv.listen();const b=await browser(),p=await b.newPage();await p.goto('http://localhost:5290/');
 const cube=(o)=>p.evaluate(async o=>{const {CubeView}=await import('/src/render/cubeView.ts'),{codeCube}=await import('/src/game/levels.ts'),{BallSim}=await import('/src/physics/sim.ts'),{BALLS}=await import('/src/config/tuning.ts');
  const c=document.createElement('canvas');c.style.cssText=`position:fixed;left:0;top:0;width:${o.px/2}px;height:${o.px/2}px;z-index:99`;document.body.append(c);const v=new CubeView(c);v.renderer.setPixelRatio(2);v.setBall('silver');const q=codeCube(o.n,o.seed,true);v.build(q,o.mat);const s=new BallSim(q,{ball:BALLS.silver,mode:'tilt',reducedMotion:false});s.p.x=s.prev.x=o.at[0];s.p.y=s.prev.y=o.at[1];s.t.x=s.t.y=0;
  v.camera.clearViewOffset();v.camera.fov=o.fov;v.camera.position.set(...o.cam.map(z=>z*o.n));v.camera.lookAt(0,o.look*o.n,0);v.camera.updateProjectionMatrix();v.render(s,1,0);const u=c.toDataURL('image/png');v.dispose();c.remove();return u},o);
 const shot={n:4,seed:27,mat:'violet',at:[2.5,2.5],px:1400,fov:36,cam:[1.55,1.95,2.15],look:-.06};
 const hero=await cube(shot),night=await cube({...shot,mat:'neon'});await b.close();await srv.close();
 for(const [n,u] of [['hero',hero],['hero-night',night]])fs.writeFileSync(`${tmp}/${n}.png`,Buffer.from(u.split(',')[1],'base64'));add('hero',90);add('hero-night',90);
 if(!only){const font=`<style>@font-face{font-family:'Readex Pro';font-weight:700;src:url(data:font/woff2;base64,${fs.readFileSync(`${app}/node_modules/@fontsource/readex-pro/files/readex-pro-latin-700-normal.woff2`).toString('base64')})}</style>`,im=(u,x,y,w)=>`<image href="${u}" x="${x}" y="${y}" width="${w}" height="${w}"/>`,scene=(k,t)=>`<g transform="${t}">${S.sky(k)}${S.city(k)}${S.palms(k)}</g>`;
  await Promise.all([R.png(font+S.svg(1080,1920,scene('sunset','translate(0 -150) scale(1.08)')+`<ellipse cx="540" cy="1370" rx="330" ry="38" fill="#1a0838" opacity=".55" filter="url(#air)"/>`+im(hero,-60,300,1200)+S.title(540,1690,196,'Cubyrinth')),1080,1920,`${mk}/cubyrinth-poster.png`),
   R.png(S.svg(1024,1024,scene('sunset','translate(-330 -560) scale(1.6)')+im(hero,-88,-68,1200)),1024,1024,`${mk}/cubyrinth-icon.png`),R.png(S.svg(1024,1024,im(hero,92,92,840)),1024,1024,`${tmp}/fg.png`),
   R.png(S.svg(1366,1366,scene('sunset','translate(-220 -620) scale(1.8)')+im(hero,383,383,600)),1366,1366,`${tmp}/splash.png`)])}}
await R.close();fs.writeFileSync(`${tmp}/jobs.json`,JSON.stringify({jobs,only:!!only,app,mk,tmp}));execFileSync('python3',[`${here}/pack.py`,`${tmp}/jobs.json`],{stdio:'inherit'});if(process.env.KEEP)console.log(tmp);else fs.rmSync(tmp,{recursive:true});process.exit(0);
