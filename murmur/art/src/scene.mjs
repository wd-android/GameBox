import {C,P,L,E,B,G,F,at,lin,glow,clip,rng,id} from './paint.mjs';
// ---- birds: 64 x 64, beak up
export const BIRD={starlings:'M32,9 C35,12 36,17 36,22 C45,24 54,30 61,38 C52,36 45,37 38,39 L37,45 L41,56 L32,52 L23,56 L27,45 L26,39 C19,37 12,36 3,38 C10,30 19,24 28,22 C28,17 29,12 32,9Z',
 swallows:'M32,9 C35,12 36,17 36,21 C47,22 57,30 63,48 C55,38 47,34 38,34 L37,42 L47,62 L32,47 L17,62 L27,42 L26,34 C17,34 9,38 1,48 C7,30 17,22 28,21 C28,17 29,12 32,9Z',
 geese:'M32,1 C36,3 36,8 34.5,12 L36,22 C47,21 57,25 63,33 C54,33 46,35 39,39 L37,49 L41,55 L32,58 L23,55 L27,49 L25,39 C18,35 10,33 1,33 C7,25 17,21 28,22 L29.5,12 C28,8 28,3 32,1Z'};
export const bird=(s,kind='flock')=>{const d=BIRD[s];const half=(c,w)=>clip(d,L(d,c,w,'transform="translate(0 0)"'));
 if(kind=='stray')return glow(32,34,32,32,'#fff7c4',.95)+L(d,C.ink,5)+P(d,C.amber)+clip(d,P('M32,0 L0,0 L0,64 L32,64Z',C.ember,'opacity=".55"')+L('M32,14 V50',C.sun,2.4));
 const lead=kind=='lead';return (lead?L(d,C.lime,5,'opacity=".95"'):'')+P(d,C.ink)+clip(d,G(P(d,lead?C.sun:C.lime)+at(-(lead?4.4:3),1.6,P(d,C.ink)),'')+L('M30,24 L12,33 M31,30 L22,36',C.teal,1.8))+(lead?E(32,17,1.8,1.8,C.amber):'')};
export const tiny=(x,y,s,r,c=C.ink,k='starlings')=>at(x,y,P(BIRD[k],c,'transform="translate(-32 -32)"'),s,r);
// ---- hazards. Cloud: unit circle radius 200, so its edge is where it bites
export const cloud=v=>{const r=rng(v*77+5);let edge='',body='',puff='';const N=11;for(let i=0;i<N;i++){const a=i/N*6.283+v,q=52+r()*12,R=200-q;edge+=E(Math.cos(a)*R,Math.sin(a)*R,q+4,q+4,C.coral);body+=E(Math.cos(a)*(R-3),Math.sin(a)*(R-3),q-5,q-5,C.night)}
 for(let i=0;i<9;i++){const a=-2.6+r()*2.4,R=40+r()*85;puff+=E(Math.cos(a)*R,Math.sin(a)*R,34+r()*34,24+r()*24,['#14444d','#1d5c64','#0f3640'][i%3],'opacity=".85"')}
 return F('PN',edge+E(0,0,165,165,C.coral))+F('PN',body+E(0,0,158,158,C.night))+F('PB',puff)+F('PN',P('M14,-26 L-34,44 L-4,40 L-26,104 L42,22 L10,26 L36,-26Z',C.amber)+P('M14,-26 L-34,44 L-24,43 L20,-26Z',C.sun))};
export const post=()=>B(-25,-45,50,90,C.coral)+B(-20,-40,40,80,C.night)+[-28,-8,12].map(y=>B(-20,y,40,7,C.teal)).join('')+B(12,-40,8,80,C.lime,'opacity=".0"')+E(0,-30,7,7,C.sun);
export const hawk=()=>{const d='M0,-62 C10,-56 14,-44 14,-32 C50,-44 92,-34 116,6 C104,-2 98,-2 92,4 C86,-4 78,-4 72,6 C64,-4 56,-2 50,10 C42,4 32,8 22,18 L20,40 L34,66 L14,58 L0,70 L-14,58 L-34,66 L-20,40 L-22,18 C-32,8 -42,4 -50,10 C-56,-2 -64,-4 -72,6 C-78,-4 -86,-4 -92,4 C-98,-2 -104,-2 -116,6 C-92,-34 -50,-44 -14,-32 C-14,-44 -10,-56 0,-62Z';
 return F('PN',L(d,C.coral,11))+F('PN',P(d,C.ink)+clip(d,L('M-20,-18 C-50,-28 -84,-20 -104,0 M20,-18 C50,-28 84,-20 104,0','#1d5c64',7)+L('M-10,46 H10 M-12,54 H12',C.teal,4)))+P('M-9,-44 L-2,-40 L-8,-38Z M9,-44 L2,-40 L8,-38Z',C.sun)+P('M-4,-60 L0,-74 L4,-60Z',C.amber)};
export const tree=lit=>{const r=rng(9);const [f,d]=lin(lit?[[0,C.sun],[1,C.amber]]:[[0,C.teal],[1,C.deep]]);let leaves='';const cl=[[-62,-60,46],[60,-66,48],[0,-112,54],[-34,-104,40],[38,-108,40],[-92,-34,30],[92,-38,30],[0,-58,52]];
 for(const [x,y,q] of cl)leaves+=E(x,y,q*1.12,q*.78,C.night);let hi='';for(const [x,y,q] of cl)hi+=E(x+q*.2,y-q*.28,q*.7,q*.34,lit?'#8a6a10':'#1a5a5c','opacity=".9"');
 return d+(lit?glow(0,-50,210,190,C.sun,.95):'')+F('P',L('M0,70 C-6,30 6,10 0,-30 M0,20 C-20,-4 -44,-16 -60,-50 M0,6 C22,-10 42,-26 58,-56 M0,-20 C-4,-50 4,-70 0,-100',C.ink,17))+F('P',leaves)+F('PB',hi)
 +F('PN',P('M-58,62 L58,62 L46,104 L-46,104Z',C.ink)+B(-38,72,76,20,f)+(lit?'':B(-38,72,76,20,C.ink,'opacity=".35"')))
 +[[-70,-30],[-24,-62],[26,-40],[72,-34],[2,-96],[48,-88],[-52,-90]].map(([x,y])=>L(`M${x},${y-14} v10`,C.ink,3)+(lit?glow(x,y+4,26,26,C.sun,.9):'')+E(x,y+3,7.5,9.5,lit?C.sun:'#2d7f7c')).join('')};
export const thermal=()=>{let s='';const r=rng(4);const [f,d]=lin([[0,C.sun,0],[.12,C.sun,.62],[.88,C.amber,.62],[1,C.amber,0]]);s+=d;for(let i=0;i<34;i++){const x=6+r()*228,h=300+r()*800,y=r()*(1400-h);s+=B(x-6,y,4+r()*18,h,f,`opacity="${.25+r()*.45}"`)}
 let c='';for(let y=90;y<1340;y+=165)c+=L(`M88,${y+34} L120,${y} L152,${y+34}`,C.ink,20,'opacity=".25"')+L(`M88,${y+30} L120,${y-4} L152,${y+30}`,C.light,12);return F('PV',s)+F('PN',c)};
// ---- framed panels, like posters down a corridor
const panel=(x,y,w,h,c,seed)=>{const r=rng(seed);let m='';const rows=3+(r()*4|0);if(r()<.35)m+=E(x+w/2,y+h*.38,w*.25,w*.25,C.ink,'opacity=".55"')+B(x+w*.2,y+h*.74,w*.6,h*.06,C.ink,'opacity=".5"');else if(r()<.5)m+=tiny(x+w/2,y+h*.42,w/64*.75,r()*60-30,C.ink)+B(x+w*.2,y+h*.78,w*.6,h*.05,C.ink,'opacity=".55"');else for(let i=0;i<rows;i++)m+=B(x+w*.18,y+h*(.16+i*.7/rows),w*(.3+r()*.36),h*.3/rows,C.ink,'opacity=".5"');
 return B(x-w*.09,y-w*.09,w*1.18,h+w*.18,C.night)+B(x,y,w,h,c)+m};
const FAR=[C.amber,'#8fd8d2','#e9f3d2','#5fb7b4',C.sun,'#8fd8d2']; // no coral out in the sky: there it means danger
const PAN=[C.amber,'#f08a5a','#8fd8d2',C.amber,'#e9f3d2','#5fb7b4'];
// ---- skies
export const SKY={dusk:{g:[[0,'#1d6a70'],[.2,'#45a097'],[.46,'#a9dccd'],[.68,'#eef6dc'],[.84,'#ffdf7e'],[1,'#f3a63c']],wall:['#2a7f80','#58aba0','#1c6167'],sun:[.66,.8,C.sun]},
 aurora:{g:[[0,'#134a63'],[.22,'#1f7f8a'],[.48,'#4fc0a4'],[.72,'#a6ecb8'],[1,'#d9f7c4']],wall:['#175e70','#2f9189','#10485a'],sun:[.4,.3,'#d8ff9a']}};
export const sky=(n,W=900,H=1950)=>{const s=SKY[n],[f,d]=lin(s.g),r=rng(n=='dusk'?5:11),vx=W*.52,vy=H*.6;let o=d+B(0,0,W,H,f)+glow(W*s.sun[0],H*s.sun[1],W*.75,W*.75,s.sun[2],.9);
 // planes of light running to a vanishing point
 let pl='';for(let i=0;i<11;i++){const a=r()*6.283,b=a+.05+r()*.13,R=H;pl+=P(`M${vx},${vy} L${vx+Math.cos(a)*R},${vy+Math.sin(a)*R} L${vx+Math.cos(b)*R},${vy+Math.sin(b)*R}Z`,i%2?C.light:s.g[1][1],`opacity="${.1+r()*.14}"`)}o+=F('PV',pl);
 if(n=='aurora'){let q='';for(let i=0;i<5;i++){const y=H*(.12+i*.12),x0=-80,cl=['#8ff0a8','#5fe6c4','#d6f7a0','#9af0b0','#5fe6c4'][i];const top=`M${x0},${y+120} C${W*.25},${y-150-i*20} ${W*.55},${y+230} ${W+90},${y-60}`;q+=P(`${top} L${W+90},${y+150} C${W*.55},${y+430} ${W*.25},${y+60} ${x0},${y+320}Z`,cl,'opacity=".3"')}o+=G(q,'filter="url(#soft)"')+F('PV',G(q,'opacity=".6"'))}
 // brushed cloud banks
 let cb='';for(let i=0;i<15;i++){const y=H*(.06+i*.064)+r()*40,x=r()*W,w=160+r()*330;cb+=E(x,y,w,13+r()*30,i%3?C.light:s.g[1][1],`opacity="${.22+r()*.34}"`)}o+=F('PB',cb);
 // far towers, pale with distance
 for(let q=0;q<2;q++){let t='';let x=-20;while(x<W){const w=46+r()*90,h=H*(q?.09:.17)*(1+r()*.9);t+=B(x,H-h,w,h+20,q?s.wall[0]:s.wall[1]);if(q)for(let j=0;j<5;j++)if(r()<.6)t+=B(x+6+r()*(w-24),H-h+10+r()*(h-30),8+r()*12,8+r()*16,[C.sun,C.amber,C.light][r()*3|0]);x+=w*(.9+r()*.5)}o+=G(F('PV',t),`opacity="${q?.62:.5}"`)}
 return o+`<rect width="${W}" height="${H}" filter="url(#wash)" opacity=".3"/><rect width="${W}" height="${H}" filter="url(#washD)" opacity=".16"/><rect width="${W}" height="${H}" filter="url(#tooth)" opacity=".2"/>`};
// two near towers that slide past, one 900 x 1600 tile; drawn three times and cropped so that it repeats without a seam
export const towers=n=>{const s=SKY[n],T=1600;const one=()=>{const r=rng(n=='dusk'?17:29);let o='';for(const side of [0,1]){const X=(x,w)=>side?900-x-w:x;let y=0;while(y<T){const h=Math.min(T-y,210+r()*260),w=62+r()*62;o+=B(X(-20,w+20),y,w+20,h,s.wall[r()*3|0])+B(X(w-9,9),y,9,h,side?s.wall[2]:C.mist,'opacity=".55"')+B(X(-20,w+34),y+h-16,w+34,16,s.wall[2]);const pw=26+r()*24;if(h>150){o+=panel(X(12,pw),y+34,pw,pw*(1.2+r()*.7),FAR[r()*6|0],y+side*7+3);if(r()<.7&&h>250)o+=panel(X(16,pw*.7),y+150,pw*.7,pw*.7,FAR[r()*6|0],y+side+91)}y+=h}}return o};
 return F('PV',[-T,0,T].map(y=>at(0,y,one())).join(''))};
// ---- the starling: folded wings hang like a long coat, chartreuse at the seams
export const hero=()=>{const coatL='M486,694 C420,712 352,760 326,860 C288,1010 286,1180 250,1372 L236,1470 C300,1476 372,1470 430,1436 C486,1300 500,1010 520,800Z',coatR='M594,694 C660,712 728,760 754,860 C792,1010 794,1180 830,1372 L844,1470 C780,1476 708,1470 650,1436 C594,1300 580,1010 560,800Z';
 const r=rng(3);let sp='';for(let i=0;i<44;i++){const y=770+r()*560,x=540+(r()-.5)*(80+(y-770)*.05);sp+=P(`M${x},${y} l5,9 l-5,8 l-5,-8Z`,[C.sea,C.amber,C.mist][i%3],'opacity=".85"')}
 const feather=(x0,y0,x1,y1,c)=>L(`M${x0},${y0} Q${(x0+x1)/2+10},${(y0+y1)/2-10} ${x1},${y1}`,c,7,'opacity=".75"');
 const bars=[0,1,2,3,4].map(i=>feather(330-i*9,960+i*92,470-i*8,1010+i*84,i%2?'#1f7270':C.night)+feather(750+i*9,960+i*92,610+i*8,1010+i*84,i%2?'#2f8f80':C.night)).join('');
 return F('PL',P('M470,1330 L450,1660 L540,1742 L630,1660 L610,1330Z',C.ink)+L('M540,1340 V1700 M500,1360 L486,1650 M580,1360 L594,1650',C.deep,6))
 +F('PL',P('M480,640 L600,640 C660,680 690,790 690,960 C690,1190 640,1400 540,1470 C440,1400 390,1190 390,960 C390,790 420,680 480,640Z',C.ink))+F('PN',sp)
 +F('PL',P(coatL,'#0c3b41'))+F('PL',P(coatR,'#17605f'))+F('PN',bars)+F('PN',L('M520,800 C500,1010 486,1300 430,1436',C.lime,8)+L('M560,800 C580,1010 594,1300 650,1436',C.lime,11))
 +F('PN',[0,1,2,3].map(i=>E(622+i*9,905+i*120,13,13,C.ink)+E(618+i*9,901+i*120,4,4,C.sea)).join(''))
 // sleeve panels
 +F('PN',L('M770,900 h34 v26 h-34 z M776,944 h36 v44 h-36 z M784,956 h18 M784,972 h12',C.lime,5))
 // the collar
 +F('PL',P('M500,752 C440,742 372,700 316,600 C392,612 452,640 512,700Z',C.deep)+P('M580,752 C640,742 708,700 764,600 C688,612 628,640 568,700Z','#1e6d66'))+F('PN',L('M316,600 C392,612 452,640 512,700',C.limeLo,6)+L('M764,600 C688,612 628,640 568,700',C.lime,11))
 +headArt()
 // feet on the cable
 +F('PN',L('M492,1470 l-24,26 M492,1470 l2,30 M492,1470 l26,24 M588,1470 l-26,24 M588,1470 l-2,30 M588,1470 l24,26',C.ember,17)+L('M492,1470 l-24,26 M588,1470 l24,26',C.sun,6))};
export const headArt=()=>F('PL',P('M540,366 C556,340 580,322 612,300 C602,332 604,344 600,358 C622,344 644,338 668,336 C650,356 642,372 640,392 C672,430 684,486 672,548 C662,622 610,700 540,720 C470,700 418,622 408,548 C396,486 408,430 440,392 C470,368 506,360 540,366Z',C.ink))
 +F('PN',P('M640,392 C672,430 684,486 672,548 C662,622 610,700 556,716 C612,660 640,600 640,520 C640,470 636,430 616,400Z','#124a50')+L('M452,430 C470,410 500,398 530,398 M462,456 C480,438 504,428 528,428',C.teal,7,'opacity=".9"'))
 // stern green eyes
 +F('PN',P('M424,520 C446,494 486,498 514,534 C490,556 446,556 424,520Z M656,520 C634,494 594,498 566,534 C590,556 634,556 656,520Z',C.eye))
 +glow(470,528,60,44,C.eye,.45)+glow(610,528,60,44,C.eye,.45)+E(474,526,14,17,C.ink)+E(606,526,14,17,C.ink)+E(469,519,5,5,'#fff')+E(601,519,5,5,'#fff')
 +F('PN',P('M414,512 C440,478 492,486 522,532 C490,506 446,500 414,512Z M666,512 C640,478 588,486 558,532 C590,506 634,500 666,512Z',C.ink)+L('M420,500 L516,522 M660,500 L564,522',C.ink,12))
 // beak
 +F('PN',P('M540,540 C564,552 576,576 572,592 L540,668 L508,592 C504,576 516,552 540,540Z',C.ember)+P('M540,540 C564,552 576,576 572,592 L540,668Z',C.sun)+L('M512,596 L540,612 L568,596',C.ink,5));
export const corridor=(W=1080,H=1920)=>{const vx=540,vy=800;const [wl,d1]=lin([[0,'#3f9a92'],[.75,'#cdeee0'],[1,C.light]],0,0,1,0),[wr,d2]=lin([[0,C.light],[.3,'#c9ebdf'],[1,'#3d9791']],0,0,1,0),[fl,d3]=lin([[0,C.light],[.3,'#a8dacd'],[1,'#1f6a6c']]),[cl,d4]=lin([[0,C.ink],[.7,C.deep],[1,'#2f8b88']]);
 const wx=150,wt=150,wb=200;let o=d1+d2+d3+d4+B(0,0,W,H,'#4aa39b');
 o+=F('PW',P(`M-40,-60 L${vx-wx},${vy-wt} L${vx-wx},${vy+wb} L-40,${H+60}Z`,wl)+P(`M${W+40},-60 L${vx+wx},${vy-wt} L${vx+wx},${vy+wb} L${W+40},${H+60}Z`,wr)+P(`M-40,${H+60} L${vx-wx},${vy+wb} L${vx+wx},${vy+wb} L${W+40},${H+60}Z`,fl)+P(`M-40,-60 L${vx-wx},${vy-wt} L${vx+wx},${vy-wt} L${W+40},-60Z`,cl)+B(vx-wx,vy-wt,wx*2,wt+wb,C.light));
 o+=glow(vx,vy,420,460,'#fffbe0',1);
 // skirting shadow, ceiling lights
 o+=F('PW',P(`M0,${H} L0,1560 L${vx-wx},${vy+wb-26} L${vx-wx},${vy+wb}Z M${W},${H} L${W},1560 L${vx+wx},${vy+wb-26} L${vx+wx},${vy+wb}Z`,C.teal));
  const slab=(t0,t1,a,b)=>{const p=(t,x)=>{const k=1-t*(1-wx/540);return [vx+(x)*540*k,(vy-wt)*t]};const A=p(t0,a),Bb=p(t0,b),Cc=p(t1,b),D=p(t1,a);return `M${A} L${Bb} L${Cc} L${D}Z`};
 for(const [a,b] of [[0,.2],[.36,.56],[.68,.8],[.87,.93]])for(const s of [[.28,.78],[-.78,-.28]])o+=F('PA',P(slab(a,b,s[0],s[1]),C.sun));
 o+=glow(300,170,330,200,C.sun,.5)+glow(790,170,330,200,C.sun,.5);
 // framed panels on both walls, in perspective
 const wall=(side)=>{const r=rng(side>0?8:2);let s='';for(let i=0;i<9;i++){const t0=[.05,.05,.24,.26,.43,.45,.6,.62,.74][i],w=[.13,.1,.12,.1,.1,.08,.08,.06,.07][i],v0=[.26,.55,.2,.5,.3,.56,.24,.52,.36][i],v1=v0+[.2,.12,.22,.13,.18,.1,.2,.14,.2][i];const pt=(t,v)=>{const x=side<0?t*(vx-wx):W-t*(W-vx-wx),yt=t*(vy-wt),yb=H-t*(H-vy-wb);return [x.toFixed(1),(yt+(yb-yt)*v).toFixed(1)]};const Q=(a,b,c,e)=>`M${pt(a,c)} L${pt(b,c)} L${pt(b,e)} L${pt(a,e)}Z`;s+=P(Q(t0-.012,t0+w+.012,v0-.014,v1+.014),C.night)+P(Q(t0,t0+w,v0,v1),PAN[(i*5+(side>0?2:0))%6]);const n=2+(r()*3|0);for(let j=0;j<n;j++){const a=v0+(v1-v0)*(.18+j*.68/n);s+=P(Q(t0+w*.2,t0+w*(.5+r()*.32),a,a+(v1-v0)*.28/n),C.ink,'opacity=".6"')}}return s};
 return o+F('PN',wall(-1)+wall(1))};
export const swirl=(n,cx,cy,R,seed,c=C.ink)=>{const r=rng(seed);let o='';for(let i=0;i<n;i++){const t=i/n,a=t*9+seed,q=R*(.25+t*.85);o+=tiny(cx+Math.cos(a)*q*1.35+(r()-.5)*50,cy+Math.sin(a)*q*.75+(r()-.5)*50,(.35+t*.85)*(.8+r()*.4),a*57+100,c)}return o};
const grain=(W,H)=>`<rect width="${W}" height="${H}" filter="url(#wash)" opacity=".16"/><rect width="${W}" height="${H}" filter="url(#tooth)" opacity=".22"/>`;
export const key=(title)=>{const W=1080,H=1920;return corridor()+F('PN',swirl(90,540,640,470,2,C.night))+glow(540,1500,420,70,C.ink,.5)+F('PL',P('M-30,1488 Q540,1524 1110,1470 L1110,1500 Q540,1556 -30,1518Z',C.ink))+hero()+(title?(()=>{const [f,d]=lin([[0,C.ink,0],[.55,C.ink,.92],[1,C.ink,1]]);return d+B(0,1430,W,490,f)+`<text x="540" y="1786" font-family="Readex Pro" font-weight="700" font-style="italic" font-size="196" letter-spacing="-5" text-anchor="middle" fill="${C.light}">Murmur</text>`+F('PN',P('M262,1822 C440,1806 660,1808 822,1816 L812,1836 C640,1826 440,1826 270,1838Z',C.lime))})():'')+grain(W,H)};
export const icon=(bg=true)=>{const b=F('PL',P('M470,640 L610,640 L640,800 L440,800Z',C.ink)+P('M250,1180 C270,900 400,740 540,726 C680,740 810,900 830,1180Z',C.ink))+F('PL',P('M500,752 C440,742 372,700 316,600 C392,612 452,640 512,700Z',C.deep)+P('M580,752 C640,742 708,700 764,600 C688,612 628,640 568,700Z','#1e6d66')+P('M250,1180 C250,980 330,790 500,752 C486,880 440,1040 420,1180Z','#0c3b41')+P('M830,1180 C830,980 750,790 580,752 C594,880 640,1040 660,1180Z','#17605f'))+F('PN',L('M316,600 C392,612 452,640 512,700',C.limeLo,6)+L('M764,600 C688,612 628,640 568,700',C.lime,13)+L('M580,752 C594,880 640,1040 660,1180',C.lime,13)+L('M500,752 C486,880 440,1040 420,1180',C.lime,8))+headArt();
 const pose=s=>at(512,bg?512:512,at(-540,-600,b),s);if(!bg)return pose(1);
 const [f,d]=lin([[0,'#2f8b88'],[.55,'#c9ebdf'],[1,C.sun]]);return d+B(0,0,1024,1024,f)+F('PA',P('M-20,-20 L380,-20 L300,150 L-20,230Z M1044,-20 L644,-20 L724,150 L1044,230Z',C.sun))+F('PN',swirl(34,512,470,430,4,C.deep))+pose(1.42)+grain(1024,1024)};
