// Posters, icons and splash art.
import {C,P,line,el,rc,at,g,leaf,rng} from './lib.mjs';
import {kit} from './world.mjs';
import {cat,head,face,ears,eyes,pads,ARM} from './cat.mjs';
import {ICON,OBJ,PROP,bowl} from './props.mjs';
const title=(x,y,big,small,sz=150)=>`<g font-family="Readex Pro" text-anchor="middle"><text x="${x}" y="${y}" font-size="${sz}" font-weight="700" fill="#fff" stroke="${C.ink}" stroke-width="22" paint-order="stroke" stroke-linejoin="round" letter-spacing="-3">${big}</text><g filter="url(#glowS)"><text x="${x}" y="${y+sz*.52}" font-size="${sz*.4}" font-weight="600" fill="${C.cyan}" stroke="${C.ink}" stroke-width="12" paint-order="stroke">${small}</text></g></g>`;
export const city=(W,H,seed=4,sign=false)=>{const T=kit(1,W,H);return T.sky(0,0,W,H,seed,sign,.42)+T.pool(W/2,H,W,H*.5,C.mag,.75)+T.pool(W/2,H*.2,W*.8,H*.3,C.cyan,.35)};
const steam=(x,y)=>[[0,0,34],[26,-46,44],[-14,-92,52],[20,-150,46],[-8,-206,36],[22,-250,24]].map(([a,b,r],i)=>el(x+a,y+b,r,r*.8,i%2?'#8ff4ff':'#4fc4e8',`opacity="${.55-i*.06}"`)).join('');
const holo=(x,y,s)=>{const T=kit(1,1080,1920);return T.pool(x,y,s*2,s*1.7,C.mag,.75)+at(x,y,g(line('M-70,50 C-92,10 -84,-30 -78,-84 L-36,-56 L36,-56 L78,-84 C84,-30 92,10 70,50 C40,82 -40,82 -70,50Z',C.pink,12)+P('M-58,-14 L-10,4 L-14,18 C-34,24 -54,12 -58,-14Z M58,-14 L10,4 L14,18 C34,24 54,12 58,-14Z',C.yel)+line('M-22,46 Q0,34 22,46',C.pink,8),'filter="url(#glowS)" opacity=".92"'),{s:s/84})};
export const poster1=(words=true)=>{const T=kit(1,1080,1920);
 // a hand from each side: his staff
 const arm=(x,y,flip,col,skin,item)=>at(x,y,item+T.s('M-420,170 L-420,20 L-120,-34 L-70,50 L-110,120Z',col,[-330,-250,-170].map(v=>line(`M${v},-20 q-16,90 6,190`,C.ink,7,'opacity=".6"')).join(''),'U')+T.b(-124,-36,40,160,C.ink,16)+T.s('M-94,0 C-40,-26 20,-22 62,0 C78,10 70,30 48,30 L110,34 C130,38 128,62 106,62 L40,66 C10,100 -60,104 -94,90Z',skin,line('M40,48 L104,48',C.ink,5,'opacity=".5"'),'U'),{flip,s:1});
 return city(1080,1920,14)+holo(540,360,190)
 +rc(0,1500,1080,420,'#0d0f35')+T.b(-40,1480,1160,70,'#4a3fb8',10)+T.neon('M0,1566 H1080',C.mag,6)+T.pool(540,1500,560,70,C.mag,.7)
 +Array.from({length:7},(_,i)=>T.b(-60+i*180+(i%2)*20,1590,160,70,'#1c1b58',6)+T.b(-140+i*180,1680,160,70,'#1c1b58',6)).join('')
 +steam(930,1390)+T.s('M850,1484 L870,1400 L990,1400 L1010,1484Z','#2c3170',[1420,1440,1460].map(y=>line(`M840,${y} H1020`,C.ink,6)).join(''),'U')
 +at(500,1484,cat({pose:'sit',eye:'half',tail:'hooked'}),{s:6.3})
 +at(664,606,ICON.crown(),{s:2.2,r:5})
 +arm(150,1010,false,'#c22f6e','#f3b08f',at(56,-6,bowl(true),{s:1.7}))+arm(930,1170,true,'#1f8f96','#a8653f',at(70,2,PROP.pouch(),{s:3}))
 +(words?rc(0,1610,1080,310,'#0b0e2a',0,'opacity=".55"')+title(540,1760,'Temutom','Staff Management',170):'')+T.finish()};
const claws=(pts,w=34)=>pts.map(([a,b,c,d,q])=>P(leaf(a+7,b+10,c+7,d+10,w+10,q),C.ink,'opacity=".55"')+g(P(leaf(a,b,c,d,w+7,q),C.mag),'filter="url(#glowS)"')+P(leaf(a,b,c,d,w*.62,q),'#fff')).join('');
export const poster2=(words=true)=>{const T=kit(1,1080,1920);
 return city(1080,1920,8)+holo(850,240,120)+T.pool(540,1050,620,560,'#070518',.55)
 +at(540,1010,ears('sideways')+face('neutral','half'),{s:3.05})
 +at(850,1500,pads(0,0,3.3,-14,false))
 +claws([[70,560,560,1330,40],[190,480,700,1300,46],[320,430,830,1230,50],[460,400,930,1110,48]],38)
 +at(170,300,g(at(0,0,ICON.plaster(),{s:1.5})+at(130,30,ICON.plaster(),{s:1.5,r:38}),''),{r:-6})
 +(words?rc(0,1560,1080,360,'#0b0e2a',0,'opacity=".6"')+title(540,1740,'Temutom','Living with',170).replace(/<g filter="url\(#glowS\)"><text x="540" y="[\d.]+"/,`<g filter="url(#glowS)"><text x="540" y="1598"`):'')+T.finish()};
export const icon1=(bg=true)=>(bg?city(1024,1024,21)+rc(0,0,1024,1024,'#1a1050',0,'opacity=".45"'):'')+at(512,bg?640:600,head({eye:'half'}),{s:bg?2.45:1.55})+at(512,bg?330:404,ICON.crown(),{s:bg?2.5:1.55});
export const icon2=(bg=true)=>(bg?city(1024,1024,33)+rc(0,0,1024,1024,'#3a1050',0,'opacity=".45"'):'')+at(bg?480:500,bg?600:560,head({eye:'open',ear:'sideways'}),{s:bg?2.7:1.6})+(bg?claws([[560,60,900,640,30],[650,50,960,560,30],[750,50,1000,470,26],[850,60,1020,370,20]],34):claws([[540,250,720,640,18],[600,250,770,590,18],[660,260,800,540,16]],22));
