// A mountain valley in the same sunset light as scene.mjs, in the same three sliding layers.
// The ridge and its snowfields are traced from a photograph (sierra-trace.json holds outlines only); the rest is drawn to its composition.
import fs from 'fs';import {W,H} from './scene.mjs';
const T=JSON.parse(fs.readFileSync(new URL('./sierra-trace.json',import.meta.url)));
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let n=0;const id=p=>'s'+p+(++n),f=v=>v.toFixed(1);
const P=(d,c,x='')=>`<path d="${d}" fill="${c}" ${x}/>`,L=(d,c,w,q='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${q}/>`,E=(x,y,a,b,c,q='')=>`<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(a)}" ry="${f(b)}" fill="${c}" ${q}/>`,B=(x,y,w,h,c,q='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}" ${q}/>`,G=(b,q='')=>`<g ${q}>${b}</g>`;
const lin=(s,x1=0,y1=0,x2=0,y2=1,u='')=>{const i=id('l');return [`url(#${i})`,`<linearGradient id="${i}" ${u?'gradientUnits="userSpaceOnUse"':''} x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${s.map(([o,c,a=1])=>`<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`]};
const glow=(x,y,a,b,c,o)=>{const i=id('r');return `<radialGradient id="${i}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset=".4" stop-color="${c}" stop-opacity="${o*.36}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`+E(x,y,a,b,`url(#${i})`)};
const clip=(d,b)=>{const i=id('c');return `<clipPath id="${i}"><path d="${d}"/></clipPath>`+G(b,`clip-path="url(#${i})"`)};
// photo -> picture: the whole range fits the width, and the peaks stand about half as tall again
const X=x=>x*.93-22,Y=y=>520+(y-405)*1.65,SUN=[322,470,104];
const poly=p=>'M'+p.map(([x,y])=>f(X(x))+','+f(Y(y))).join(' L')+'Z';
export const sky=()=>{const r=rng(4),[a,d]=lin([[0,'#2b1466'],[.12,'#5a1c88'],[.24,'#b52c86'],[.33,'#f25a5c'],[.41,'#ff9a4a'],[.5,'#ffe08a']]),[sx,sy,sr]=SUN;let o='<filter id="cl2" filterUnits="userSpaceOnUse" x="-200" y="-100" width="1400" height="900" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".006 .022" numOctaves="5" seed="7" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="90" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="4"/></filter>'+d+B(0,0,W,H,a)+glow(sx,sy,760,620,'#ffb347',.8)+glow(sx,sy,260,260,'#fff1b8',.95)+E(sx,sy,sr,sr,'#fff3c4');
 for(let i=0;i<9;i++){const y=95+i*43+r()*26,x=r()*W,w=200+r()*330,h=11+r()*20;let c='',l='';for(let j=0;j<7;j++){const q=x+(j-3)*w*.27,z=h*(1.3-Math.abs(j-3)*.27)*(.7+r()*.6);c+=E(q,y,w*.26,z,'#8f2a86');l+=E(q+(sx<q?-9:9),y+z*.5,w*.24,z*.62,'#ffd08a')}o+=G(G(c,'opacity=".6"')+G(l,'opacity=".85"'),`filter="url(#cl2)" opacity="${f(.55+.04*i)}"`)}
 for(let i=0;i<7;i++){const x=640+r()*250,y=215+r()*130,q=8+r()*8;o+=L(`M${f(x-q)},${f(y-q*.35)} Q${f(x-q*.4)},${f(y-q*.6)} ${f(x)},${f(y)} Q${f(x+q*.4)},${f(y-q*.6)} ${f(x+q)},${f(y-q*.35)}`,'#2a0f45',2.6,'opacity=".75"')}
 // the range: violet rock, then three tones of snow from the photograph, warmest nearest the sun
 const line=T.ridge.map(([x,y])=>f(X(x))+','+f(Y(y))).join(' L'),mass=`M-40,1100 L-40,${f(Y(T.ridge[0][1]))} L${line} L1040,${f(Y(376))} L1040,1100Z`;
 const [rock,d1]=lin([[0,'#6b2f9a'],[.28,'#7d3398'],[.55,'#a84595'],[1,'#e8748c']],0,380,0,940,1),[lit,d2]=lin([[0,'#fffbe0'],[.55,'#ffe3b4'],[1,'#ffc0a0']],0,0,1000,0,1),[half,d3]=lin([[0,'#ffbf8e'],[.6,'#ff97a0'],[1,'#e57fb8']],0,0,1000,0,1);
 o+=d1+d2+d3+P(mass,rock);
 let folds='';const fr=rng(31);for(let i=0;i<46;i++){const x=fr()*1040-20,y=600+fr()*230,l=70+fr()*170;folds+=P(`M${f(x)},${f(y)} q${f(l*.3)},${f(l*.18)} ${f(l*.5)},${f(l*.7)} q${f(-l*.34)},${f(-l*.2)} ${f(-l*.5)},${f(-l*.7)}Z`,i%2?'#4d1f80':'#ff9a8c',`opacity="${f(.1+fr()*.16)}"`)}
 const snow=(i,c,q)=>P(T.snow[i].map(poly).join(' '),c,`fill-rule="evenodd" ${q}`);
 o+=clip(mass,folds+snow(0,'#b064b4','opacity=".7"')+G(snow(0,'#4d1f80',''),'transform="translate(5 8)" opacity=".0"')+snow(1,half,'opacity=".95"')+snow(2,lit,'')
  // long blue shadow each side of the summit crest
  +P(`M${f(X(664))},${f(Y(356))} L${f(X(738))},${f(Y(336))} L${f(X(752))},${f(Y(352))} L${f(X(700))},${f(Y(364))}Z`,'#4d1f80','opacity=".75"')
  +glow(sx,Y(420),330,240,'#ffd08a',.75)+glow(500,930,760,230,'#ffa07a',.85));
 return o+L('M'+line,'#ffe9b0',3.2,'opacity=".9"')+B(0,0,W,H,'#fff','filter="url(#grit)" opacity=".10"')};
// foliage: a dark mass, then small leaves that brighten towards the sun. One path per colour keeps it light
const leaves=(q,c,o=1)=>P(q.map(([x,y,z,a])=>{const u=Math.cos(a)*z,v=Math.sin(a)*z;return `M${f(x-u)},${f(y-v)} Q${f(x-v*.7)},${f(y+u*.7)} ${f(x+u)},${f(y+v)} Q${f(x+v*.7)},${f(y-u*.7)} ${f(x-u)},${f(y-v)}Z`}).join(''),c,`opacity="${o}"`);
const bush=(x,y,w,h,r,c=['#34124f','#7a2a7a','#ff9a5c'],k=1)=>{const s=Math.min(w,h),lobes=[];let a='';for(let i=0;i<9;i++){const t=r()*6.283,q=Math.sqrt(r())*.75,z=s*(.2+r()*.13);lobes.push([x+Math.cos(t)*q*w*.36,y+Math.sin(t)*q*h*.36,z*1.25,z])}lobes.sort((p,q)=>p[1]-q[1]);
 const z0=Math.max(1.7,Math.min(5.2,s*.021)),N=Math.round(Math.min(620,60+s*1.7)*k/9);
 for(const [lx,ly,lw,lh] of lobes){const dark=[],mid=[],hot=[];for(let i=0;i<N;i++){const t=r()*6.283,q=.8+r()*.34;dark.push([lx+Math.cos(t)*q*lw,ly+Math.sin(t)*q*lh,z0*(1+r()),r()*3.14])}for(let i=0;i<N*2;i++){const t=r()*6.283,q=Math.sqrt(r()),px=Math.cos(t)*q,py=Math.sin(t)*q,sun=-px*.5-py*.86;if(sun>.42+r()*.5)hot.push([lx+px*lw,ly+py*lh,z0*(.7+r()*.8),r()*3.14]);else if(sun>-.25+r()*.6)mid.push([lx+px*lw,ly+py*lh,z0*(.8+r()*.9),r()*3.14])}
  a+=E(lx,ly,lw,lh,c[0])+leaves(dark,c[0])+leaves(mid,c[1],.9)+leaves(hot,c[2],.95)}return a};
const cypress=(x,y,h)=>{const w=h*.17;return P(`M${x},${y-h} C${x+w*.9},${y-h*.6} ${x+w},${y-h*.2} ${x+w*.5},${y} L${x-w*.5},${y} C${x-w},${y-h*.2} ${x-w*.9},${y-h*.6} ${x},${y-h}Z`,'#2f1152')+L(`M${x-w*.25},${y-h*.9} C${x-w*.85},${y-h*.55} ${x-w*.85},${y-h*.25} ${x-w*.5},${y-4}`,'#ff9a5c',2.4)};
const pine=(x,y,h,r)=>{let o=L(`M${x},${y} V${y-h}`,'#2f1152',3);for(let i=0;i<7;i++){const yy=y-h*(.2+i*.125),w=h*(.42-i*.052);o+=P(`M${x-w},${f(yy+6+r()*5)} Q${x},${f(yy-h*.17)} ${x+w},${f(yy+6+r()*5)} Q${x},${f(yy)} ${x-w},${f(yy+8)}Z`,'#2f1152')+L(`M${x-w},${f(yy+6)} Q${x-w*.4},${f(yy-h*.06)} ${x},${f(yy-h*.09)}`,'#ff8a5c',1.8)}return o};
export const hills=()=>{const r=rng(12);let o='';
 // right: terraced hill with olive rows
 const [g1,d1]=lin([[0,'#b5478f'],[.35,'#7c2c84'],[1,'#3d1560']],0,690,0,1240,1);const rh='M430,820 C520,770 600,706 690,690 C780,676 900,700 1040,684 L1040,1330 L430,1330Z';o+=d1+P(rh,g1);let tr='';for(let i=0;i<13;i++){const y=728+i*36;tr+=L(`M470,${y+50} C620,${y-6} 800,${y+14} 1040,${y-12}`,i%2?'#ff9a78':'#4d1a70',i%2?2.4:5,`opacity="${i%2?.5:.45}"`)}for(let i=0;i<95;i++){const q=r(),x=520+r()*520,y=735+q*390,z=7+q*13;tr+=E(x+z*.8,y+z*.5,z*1.7,z*.45,'#2f1152','opacity=".5"')+E(x,y,z,z*.8,'#4a1a68')+E(x-z*.3,y-z*.3,z*.6,z*.42,'#c65a8a','opacity=".85"')}o+=clip(rh,tr);
 // left: the sunlit shoulder, falling into deep shadow
 const lh='M-40,668 C40,652 130,672 215,650 C290,640 360,668 440,712 C530,758 610,772 690,840 C760,900 800,1010 830,1330 L-40,1330Z',[g2,d2]=lin([[0,'#ffb867'],[.12,'#f0706c'],[.3,'#8a2c7c'],[.62,'#3a1458'],[1,'#2a0f45']],0,640,60,1240,1);o+=d2+P(lh,g2);
 o+=clip(lh,P('M-40,742 C60,716 150,760 250,756 C340,752 420,820 520,838 C620,856 700,930 760,1100 L760,1330 L-40,1330Z','#34125a','opacity=".8"')+glow(250,980,430,240,'#6a2a8c',.55)+[...Array(46)].map(()=>{const x=r()*640,y=680+r()*70;return L(`M${f(x)},${f(y+x*.09)} l${f(14+r()*30)},${f(3+r()*4)}`,'#ffe0a0',2,`opacity="${f(.25+r()*.4)}"`)}).join(''));
 // sheep, as in the photograph
 for(let i=0;i<13;i++){const x=300+i*15+r()*12,y=682+i*7.5+r()*10;o+=E(x+4,y+4.5,8,2,'#7a2a6a','opacity=".6"')+E(x,y,5.6,3.7,'#fff3d8')+E(x-5.6,y-.6,2,1.7,'#4a1a5a')}
 o+=pine(196,664,74,r)+pine(368,690,82,r)+pine(420,712,58,r);for(const [x,h] of [[262,92],[284,104],[300,78],[150,60],[118,52]])o+=cypress(x,662,h);
 for(const [x,y,w,h] of [[30,690,150,90],[95,716,120,80],[232,742,150,112],[330,772,120,92],[470,776,84,56],[540,792,74,54],[600,812,90,62],[150,800,190,120],[420,850,150,96],[20,820,180,130]])o+=bush(x,y,w,h,r);
 o+=glow(330,1130,620,170,'#ff8a70',.38);
 // the meadow: gold at the far end, red earth, then dusk at our feet
 const [g3,d3]=lin([[0,'#ffd27a'],[.12,'#ffa75c'],[.36,'#e2566e'],[.68,'#8a2a7c'],[1,'#34104f']],0,1180,0,2000,1);const mw='M-40,1190 C120,1166 330,1180 470,1196 C640,1212 840,1230 1040,1290 L1040,2040 L-40,2040Z';o+=d3+P(mw,g3);let m='';
 for(let i=0;i<15;i++){const t=i/14,x=-240+t*1500;m+=L(`M${f(390+(x-390)*.12)},1196 Q${f(390+(x-390)*.45)},1480 ${f(x)},2040`,i%2?'#7a1f5a':'#ffc27a',3+t*4,'opacity=".22"')}
 // patches of red earth, long evening shadows across them, then grass, taller and darker as it nears
 for(let i=0;i<34;i++){const t=Math.pow(r(),.9),y=1290+t*680,x=r()*900,w=(60+r()*160)*(.5+t);m+=E(x,y,w,w*.085,r()<.6?'#a8325c':'#5a1a62',`opacity="${f(.12+r()*.2)}" filter="url(#b8)"`)}
 for(const [x,y,w,h] of [[150,1262,300,10],[470,1385,430,15],[250,1540,520,22],[610,1650,460,24],[180,1790,560,30]])m+=E(x,y,w,h,'#4a1564','opacity=".5" filter="url(#b8)"');
 const tone=['#ffe6a4','#ffc46a','#d9b04e','#c2486a','#6e2070','#43125c'],sets=tone.map(()=>['','','']);
 for(let row=0;row<150;row++){const t=Math.pow(row/149,1.35),y=1203+t*820,step=4+t*13;for(let x=-20;x<1020;x+=step*(.6+r()*.9)){if(r()<.34)continue;const q=(3.4+r()*5)*(.55+t*3.1),b=(r()-.42)*q*.9,near=1-Math.min(1,Math.abs(x-(330+t*60))/(330+t*260));let k=r()<near*(1-t*.55)?(r()<.5?0:r()<.6?1:2):r()<.5-.3*t?1:r()<.45?3:r()<.6?4:5;sets[k][Math.min(2,t*3|0)]+=`M${f(x+(r()-.5)*6)},${f(y+(r()-.5)*5)} q${f(b*.25)},${f(-q*.65)} ${f(b)},${f(-q)} `}}
 for(let b=0;b<3;b++)for(const k of [5,4,3,2,1,0])m+=L(sets[k][b],tone[k],[1.1,1.8,2.7][b],`opacity="${[.75,.72,.62][b]}"`);
 o+=clip(mw,m)+glow(340,1215,420,70,'#fff1b8',.7);
 for(const [x,y,w,h] of [[40,1180,230,170],[185,1196,150,110],[320,1176,110,76],[560,1190,240,150],[730,1214,300,210],[930,1230,320,270]])o+=E(x+w*.08,y+h*.47,w*.52,h*.1,'#4a1564','opacity=".55" filter="url(#b8)"')+bush(x,y,w,h,r,['#2f1152','#7c2c7c','#ffab66'],1.8);return o};
const twig=(x,y,a,l,w,d,r)=>{const bend=(r()-.5)*.5,x1=x+Math.cos(a)*l,y1=y+Math.sin(a)*l,mx=(x+x1)/2+Math.cos(a+1.57)*l*bend*.4,my=(y+y1)/2+Math.sin(a+1.57)*l*bend*.4;let o=[L(`M${f(x)},${f(y)} Q${f(mx)},${f(my)} ${f(x1)},${f(y1)}`,'#2a0f45',f(w)),''];if(d>0){const k=2+(r()<.45?1:0);for(let i=0;i<k;i++){const q=twig(x1,y1,a+(i-(k-1)/2)*.62+(r()-.5)*.35,l*(.66+r()*.2),w*.64,d-1,r);o[0]+=q[0];o[1]+=q[1]}}
 if(d<2)for(let i=0;i<2;i++){if(r()<.3)continue;const px=x1+(r()-.5)*16,py=y1+(r()-.5)*15,z=3.2+r()*3.6;o[1]+=`<g transform="translate(${f(px)} ${f(py)}) rotate(${f(r()*180)})">${P(`M${-z*1.5},0 Q0,${-z} ${z*1.5},0 Q0,${z} ${-z*1.5},0Z`,['#ff8a4d','#ffc36b','#e0486c','#ffdf9a'][r()*4|0])}</g>`}return o};
export const near=()=>{const r=rng(27);let wood='',leaf='';for(const [x,y,a,l,w,d] of [[-40,1330,-1.25,120,13,5],[-45,1660,-.95,135,14,5],[-30,1930,-.85,120,10,4],[1050,1240,-1.95,125,14,5],[1045,900,-1.95,100,10,4],[1050,1560,-2.2,120,11,4]]){const q=twig(x,y,a,l,w,d,r);wood+=q[0];leaf+=q[1]}
 for(const [x,h,b] of [[205,330,-14],[222,250,10],[455,300,-26],[560,270,34],[872,470,-60],[930,560,-74],[800,300,-90]])wood+=L(`M${x},2010 q${b*.2},${-h*.55} ${b},${-h}`,'#2a0f45',7)+L(`M${f(x+b*.45)},${f(2010-h*.62)} l${b<0?22:-20},-46`,'#2a0f45',4);
 let br='';for(const [x,y,w,h] of [[930,1700,360,330],[1010,1520,240,260],[790,1850,420,300],[540,1965,420,200],[330,2010,300,150],[60,2000,360,200],[960,1950,360,300]])br+=bush(x,y,w,h,r,['#260c42','#6a2474','#ff9f5e'],2.2);
 let gr='';for(let i=0;i<150;i++){const x=r()*1040-20,q=40+r()*90,b=(r()-.5)*60;gr+=L(`M${f(x)},2010 q${f(b*.2)},${f(-q*.7)} ${f(b)},${f(-q)}`,r()<.4?'#ffb56b':'#3a1558',2.4,`opacity="${f(.55+r()*.45)}"`)}
 return G(wood,'filter="url(#rim)"')+leaf+br+gr};
// the names the game's backdrop loader expects: far, middle, near
export const LAYERS={sky,city:hills,palms:near};
