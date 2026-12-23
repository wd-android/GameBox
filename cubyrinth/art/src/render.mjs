import {createRequire} from 'module';import {execSync} from 'child_process';
let pw;try{pw=createRequire(import.meta.url)('playwright')}catch{pw=createRequire(execSync('npm root -g').toString().trim()+'/')('playwright')}
async function one(){const b=await pw.chromium.launch(),p=await b.newPage();return{async png(svg,w,h,path,scale=1,opt={}){await p.setViewportSize({width:Math.ceil(w*scale),height:Math.ceil(h*scale)});
 await p.setContent(`<style>*{margin:0}body{background:${opt.bg||'transparent'}}svg{display:block;width:${w*scale}px;height:${h*scale}px}</style>${svg}`);await p.evaluate(()=>document.fonts.ready);await p.screenshot({path,omitBackground:!opt.bg})},close:()=>b.close()}}

// a small pool, so a full bake finishes quickly
export async function renderer(n=1){const a=await Promise.all(Array.from({length:n},one));const free=[...a],wait=[];const take=()=>free.length?Promise.resolve(free.pop()):new Promise(r=>wait.push(r));
 return{async png(...x){const w=await take();try{await w.png(...x)}finally{wait.length?wait.shift()(w):free.push(w)}},close:()=>Promise.all(a.map(w=>w.close()))}}
export const browser=()=>pw.chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
