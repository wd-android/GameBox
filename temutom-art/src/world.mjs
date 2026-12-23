// Set-building kit: walls, neon city windows, doors, furniture. Units are the game's own; k = pixels per unit.
import {C,P,line,el,rc,g,at,rng,id} from './lib.mjs';
import {rr,ov} from './props.mjs';
export function kit(k,W,H){
 const u=p=>p/k; // px -> units
 const lg=(a,b,x1=0,y1=0,x2=0,y2=1,mid)=>{const i=id('g');return [`url(#${i})`,`<linearGradient id="${i}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="0" stop-color="${a}"/>${mid?`<stop offset="${mid[0]}" stop-color="${mid[1]}"/>`:''}<stop offset="1" stop-color="${b}"/></linearGradient>`]};
 const rg=(c,o=.6)=>{const i=id('r');return [`url(#${i})`,`<radialGradient id="${i}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`]};
 const K={u,lg,rg};
 K.pool=(x,y,a,b,c,o)=>{const [f,d]=rg(c,o);return d+el(x,y,a,b,f)};
 K.s=(d,fill,m='',f='US')=>{const c=id('w');return `<g filter="url(#${f})"><clipPath id="${c}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"/><g clip-path="url(#${c})">${m}</g></g>`};
 K.b=(x,y,w,h,fill,r=0,m='',f)=>K.s(rr(x,y,w,h,r),fill,m,f);
 K.o=(x,y,a,c,fill,m='',f)=>K.s(ov(x,y,a,c),fill,m,f);
 K.neon=(d,c,w=u(6))=>line(d,c,w*4,'opacity=".18" filter="url(#none)"').replace(' filter="url(#none)"','')+line(d,c,w*2.2,'opacity=".35"')+line(d,c,w)+line(d,'#fff',w*.4,'opacity=".9"');
 K.sky=(x,y,w,h,seed=1,sign=true,dens=1)=>{const r=rng(seed),c=id('s'),[f,d]=lg('#0b5f8f','#a83ab0',0,0,0,1,[.55,'#1ea6c9']),z=Math.min(w,h)*dens;let o='';
  for(let L=0;L<3;L++){const col=[['#167a9e','#1f6fa6'],['#234a8c','#3a3f94'],['#141845','#1d1a55']][L];let bx=x-z*.05;while(bx<x+w){const bw=z*(.14+r()*.16),bh=h*([.72,.55,.34][L]+r()*.2-.1);o+=rc(bx,y+h-bh,bw,bh,col[r()*2|0]);
   const cw=bw/4;for(let i=0;i<14;i++){if(r()<[.35,.5,.55][L]){const q=r(),cl=[C.cyan,'#9ff6ff',C.yel,C.mag,C.pink][q*5|0],pw=cw*(.5+r()*1.2),ph=cw*(.4+r()*1.4);o+=rc(bx+r()*(bw-pw),y+h-bh+r()*(bh-ph),pw,ph,cl,0,`opacity="${(.45+r()*.5).toFixed(2)}"`)}}bx+=bw*(L==2?1.15:.92)}
   o+=rc(x,y,w,h,['#35e6f5','#b43ad0','#ff3d9a'][L],0,`opacity="${[.12,.1,.05][L]}"`)}
  if(sign){const s=z*.2,X=x+w*.5,Y=y+h*.28;o+=K.pool(X,Y,s*2,s*2,C.mag,.7)+at(X,Y,line('M-70,50 C-92,10 -84,-30 -78,-84 L-36,-56 L36,-56 L78,-84 C84,-30 92,10 70,50 C40,82 -40,82 -70,50Z',C.pink,15)+P('M-58,-14 L-10,4 L-14,18 C-34,24 -54,12 -58,-14Z M58,-14 L10,4 L14,18 C34,24 54,12 58,-14Z',C.yel)+line('M-22,44 Q0,34 22,44',C.pink,9),{s:s/84})}
  for(let i=0;i<w*h/(z*z)*70;i++){const a=x+r()*w,b=y+r()*h,l=z*(.03+r()*.07);o+=line(`M${a.toFixed(2)},${b.toFixed(2)} l${(-l*.14).toFixed(2)},${l.toFixed(2)}`,'#d5f6ff',u(1.6),'opacity=".35"')}
  return `${d}<clipPath id="${c}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${c})">${rc(x,y,w,h,f)}${o}</g>`};
 K.win=(x,y,w,h,seed,sign)=>{const t=u(9);return K.pool(x+w/2,y+h/2,w*1.5,h*1.35,C.cyan,.45)+K.b(x-t,y-t,w+2*t,h+2*t,'#1b1c52')+K.sky(x,y,w,h,seed,sign)+line(`M${x+w/2},${y} V${y+h} M${x},${y+h*.52} H${x+w}`,'#191a4c',t*.9)+P(`M${x},${y+h*.7} L${x+w*.7},${y} L${x+w*.9},${y} L${x},${y+h*.95}Z`,'#fff','opacity=".09"')+K.b(x-2*t,y+h+t*.6,w+4*t,t*2,'#4a3a9a',u(3))};
 K.shell=(wy,a,b,fa,fb,o={})=>{const [w,wd]=lg(a,b,0,0,.35,1),[f,fd]=lg(fa,fb),r=rng(o.seed||3);let s=wd+fd+rc(0,0,W,wy,w);
  for(let i=0;i<7;i++)s+=line(`M${W*i/6},0 V${wy}`,'#060818',u(3),'opacity=".28"');for(let i=0;i<90;i++){const x=r()*W,y=r()*wy,l=u(30+r()*70);s+=line(`M${x.toFixed(1)},${y.toFixed(1)} v${l.toFixed(1)}`,r()<.5?'#9fd8ff':'#050617',u(1.5),'opacity=".14"')}
  s+=rc(0,wy,W,H-wy,f);const n=9;for(let i=1;i<n;i++){const y=wy+(H-wy)*Math.pow(i/n,1.35);s+=line(`M0,${y} H${W}`,'#060818',u(2.5),'opacity=".35"')}for(let i=0;i<20;i++){const j=1+(r()*(n-1)|0),y0=wy+(H-wy)*Math.pow(j/n,1.35),y1=wy+(H-wy)*Math.pow((j+1)/n,1.35),x=r()*W;s+=line(`M${x},${y0} L${x+(x-W/2)*.05},${y1}`,'#060818',u(2.5),'opacity=".35"')}
  if(!o.noTrim)s+=rc(0,wy-u(22),W,u(26),'#0e1036')+K.neon(`M0,${wy-u(4)} H${W}`,o.trim||C.mag,u(3));
  s+=K.pool(W*.5,H*1.02,W*.95,(H-wy)*.75,C.mag,.5)+K.pool(W*.12,wy+(H-wy)*.25,W*.6,(H-wy)*.3,C.cyan,.22);return s};
 K.finish=()=>{const i=id('v');return `<radialGradient id="${i}" cx=".5" cy=".5" r=".78"><stop offset=".55" stop-color="#070518" stop-opacity="0"/><stop offset="1" stop-color="#070518" stop-opacity=".55"/></radialGradient>`+rc(0,0,W,H,`url(#${i})`)+`<g opacity=".10" style="mix-blend-mode:overlay"><rect width="${W}" height="${H}" filter="url(#paper)"/></g>`};
 K.door=(x,y,w,h,col,open=false,o={})=>{const t=u(o.t||12);let s=K.b(x-t,y-t,w+2*t,h+t,'#241f63');
  if(open)s+=K.sky(x,y,w,h,o.seed||9,false)+K.pool(x+w/2,y+h,w*1.3,h*.25,C.cyan,.6)+K.s(`M${x},${y} L${x+w*.3},${y+h*.05} L${x+w*.3},${y+h*1.03} L${x},${y+h}Z`,col);
  else{const p=(yy,hh)=>K.b(x+w*.16,y+h*yy,w*.68,h*hh,'#0d0f35',u(5),'','US').replace('fill="#0d0f35"','fill="#0d0f35" opacity=".45"');s+=K.b(x,y,w,h,col,0,'')+p(.08,.34)+p(.54,.36)+K.o(x+w*.86,y+h*.5,u(11),u(11),C.yel);if(o.glass)s+=K.sky(x+w*.2,y+h*.1,w*.6,h*.3,5,false)}
  return s};
 K.rug=(x,y,a,b,c1,c2)=>K.o(x,y,a,b,c1,`<ellipse cx="${x}" cy="${y}" rx="${a*.8}" ry="${b*.74}" fill="none" stroke="${c2}" stroke-width="${u(7)}"/><ellipse cx="${x}" cy="${y}" rx="${a*.45}" ry="${b*.42}" fill="${c2}" opacity=".35"/>`);
 K.plant=(x,y,s)=>at(x,y,[[-3.4,-12,-34],[0,-15,0],[3.4,-12,34],[-5,-8,-62],[5,-8,62]].map(([a,b,r])=>at(a*.7,b*.75,K.s('M0,5 C-3.6,1 -2.4,-5 0,-7.5 C2.4,-5 3.6,1 0,5Z','#12806f'),{r})).join('')+K.s('M-3.6,-6 L3.6,-6 L2.8,0 L-2.8,0Z','#8a2f6e'),{s});
 K.socket=(x,y,s)=>at(x,y,K.b(-2.6,-2.6,5.2,5.2,'#6b74c4',.8)+rc(-1.3,-1.1,.8,1.6,C.ink)+rc(.5,-1.1,.8,1.6,C.ink)+el(1.7,1.7,.35,.35,C.cyan),{s});
 K.sofa=(x,y,w,h,c1,c2,c3)=>K.b(x+w*.06,y,w*.88,h*.7,c1,h*.18)+K.b(x+w*.08,y+h*.45,w*.42,h*.34,c2,h*.1)+K.b(x+w*.5,y+h*.45,w*.42,h*.34,c2,h*.1)+K.b(x+w*.04,y+h*.72,w*.92,h*.26,c1,h*.06)+K.b(x,y+h*.24,w*.14,h*.76,c3||c1,h*.14)+K.b(x+w*.86,y+h*.24,w*.14,h*.76,c3||c1,h*.14);
 K.chairArm=(x,y,w,h,c1,c2)=>K.b(x+w*.1,y,w*.8,h*.72,c1,h*.2)+K.b(x+w*.12,y+h*.46,w*.76,h*.34,c2,h*.1)+K.b(x+w*.08,y+h*.74,w*.84,h*.26,c1,h*.06)+K.b(x,y+h*.26,w*.22,h*.74,c1,h*.14)+K.b(x+w*.78,y+h*.26,w*.22,h*.74,c1,h*.14);
 K.cab=(x,y,w,h,c)=>K.b(x,y,w,h,c,u(8),line(`M${x+w/2},${y} V${y+h}`,C.ink,u(4)))+K.o(x+w/2-u(20),y+h/2,u(8),u(8),C.yel)+K.o(x+w/2+u(20),y+h/2,u(8),u(8),C.yel);
 K.books=(x,y,w,h,seed)=>{const r=rng(seed);let o='',p=x;while(p<x+w-w*.1){const bw=w*(.09+r()*.07),bh=h*(.7+r()*.28);o+=K.b(p,y+h-bh,bw,bh,['#2a86c9','#c23a86','#5b3fb8','#1f9a93','#d98a2c'][r()*5|0],0,rc(p,y+h-bh*.75,bw,bh*.12,'#fff',0,'opacity=".5"'));p+=bw*1.02}return o};
 return K}
