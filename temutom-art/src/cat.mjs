// Temutom. Body poses, heads, ears, eyes, tails and paws are independent, as temutom2 spec section 15.3 requires.
import {C,at,taper,leaf,P,line,el,g,shape,rng} from './lib.mjs';
const S=C.stripe, st=(...a)=>P(leaf(...a),S);
export const EARS=['forward','relaxed','sideways','flat'],EYES=['half','open','wide','dilated','blink','aligned','derp'],MOUTHS=['neutral','scream','bite','eat','groom'],TAILS=['still','wave','hooked','flick','lash'];
const EAR={forward:['M-128,-38 C-150,-100 -158,-160 -150,-214 C-105,-192 -55,-150 -30,-92 Z','M-120,-62 C-134,-110 -138,-150 -135,-184 C-108,-165 -80,-138 -62,-98 Z'],
 relaxed:['M-134,-25 C-168,-80 -190,-135 -192,-186 C-140,-176 -75,-145 -42,-88 Z','M-128,-52 C-150,-92 -166,-130 -170,-162 C-134,-150 -98,-128 -74,-92 Z'],
 sideways:['M-122,18 C-180,-10 -236,-50 -268,-98 C-200,-118 -110,-118 -56,-82 Z','M-132,-8 C-172,-28 -210,-56 -234,-86 C-184,-94 -130,-92 -90,-70 Z'],
 flat:['M-112,40 C-170,42 -230,30 -276,2 C-230,-40 -130,-88 -66,-78 Z','M-140,18 C-178,20 -214,14 -244,2 C-208,-22 -150,-46 -108,-46 Z']};
export function ears(k='forward'){const [o,i]=EAR[k];const e=shape(o,P(i,'url(#earIn)')+line('M-118,-60 L-122,-120 M-100,-66 L-112,-130 M-84,-76 L-100,-120',C.cream,5,'opacity=".7"')+(k=='forward'||k=='relaxed'?st(-165,-205,-120,-190,18):st(-280,-20,-240,-60,16)));
 return e+g(e,'transform="scale(-1 1)"')}
const EYEP='M-44,6 C-34,-26 8,-36 42,-14 C40,18 4,34 -20,26 C-32,22 -40,14 -44,6Z'; // left eye, inner corner right
export function eyes(k='half'){
 const one=(side)=>{const c='e'+k+side+(eyes.n=(eyes.n||0)+1);
  if(k=='blink')return at(side*62,-2,line('M-42,2 C-20,20 16,20 40,0',S,9)+line('M-42,2 L-54,-6',S,6),{flip:side>0});
  const drift={derp:side<0?[-13,-9]:[-15,10]}[k]||(k=='aligned'?[0,0]:[side<0?-1:3,side<0?0:1.5]);
  const pw={half:7,open:8,wide:17,dilated:27,aligned:9,derp:19}[k],ph={dilated:27,wide:25,derp:21}[k]||24;
  const lid={half:4,open:-11,wide:-40,dilated:-30,aligned:-14,derp:-30}[k];
  const sc=k=='wide'||k=='derp'?1.16:1;
  return at(side*62,-4,`<clipPath id="${c}"><path d="${EYEP}"/></clipPath>`+P(EYEP,S,`stroke="${S}" stroke-width="13" stroke-linejoin="round"`)+g(`<rect x="-60" y="-50" width="120" height="100" fill="url(#iris)"/>`+el(0+(side<0?drift[0]:-drift[0]),drift[1]-1,pw,ph,'#12092b')+el(-9,-9,6,7,'#fff')+el(9,10,3.5,3.5,'#fff','opacity=".8"')+(k=='aligned'?P('M14,-20 l4,9 9,4 -9,4 -4,9 -4,-9 -9,-4 9,-4z','#fff'):'')
   +P(`M-70,-70 L70,-70 L70,${lid+12} L-60,${lid-14} Z`,'#d9601f')+line(`M-60,${lid-14} L60,${lid+10}`,S,9),`clip-path="url(#${c})"`)
   +(k=='wide'||k=='derp'?'':line(`M-44,${k=='half'?-22:-34} C-10,${k=='half'?-34:-46} 20,-32 46,-14`,S,k=='dilated'?12:8)),{flip:side>0,s:sc})};
 return g(one(-1)+one(1),`filter="url(#none)"`).replace('filter="url(#none)"','')}
const HEAD='M-112,-78 C-62,-112 62,-112 112,-78 C146,-48 156,-10 152,24 L176,40 L150,54 L166,76 L134,82 C116,104 88,112 62,126 C32,142 -32,142 -62,126 C-88,112 -116,104 -134,82 L-166,76 L-150,54 L-176,40 L-152,24 C-156,-10 -146,-48 -112,-78Z';
const half=m=>m+g(m,'transform="scale(-1 1)"');
const forehead=()=>half(st(-13,-104,-20,-44,6,2)+st(-44,-104,-38,-52,7,3)+st(-78,-100,-58,-58,6,3)+st(-160,-14,-118,-2,8,-4)+st(-168,36,-104,30,7,-6)+st(-160,76,-96,58,7,-8)+st(-104,-88,-92,-58,5))+st(0,-108,0,-56,5);
const whisk=half(line('M-70,62 C-120,50 -170,44 -226,52 M-70,72 C-120,72 -170,80 -218,96 M-66,82 C-104,94 -140,112 -170,136','#fff',2.6,'opacity=".9"'));
export function face(m='neutral',ey='half'){
 const open=m=='scream'||m=='bite';
 const muz=open?'M0,-6 C22,10 26,34 46,46 C84,62 86,100 60,126 C40,176 -40,176 -60,126 C-86,100 -84,62 -46,46 C-26,34 -22,10 0,-6Z':'M0,-20 C18,4 24,30 44,42 C82,50 88,84 60,104 C40,140 -40,140 -60,104 C-88,84 -82,50 -44,42 C-24,30 -18,4 0,-20Z';
 let mo='';const nose=P('M-21,38 C-10,32 10,32 21,38 C16,54 6,60 0,62 C-6,60 -16,54 -21,38Z','#d6456b',`stroke="${S}" stroke-width="4"`)+line('M-10,41 L4,40','#ffc0d0',4);
 if(m=='neutral'||m=='groom')mo=line('M0,62 L0,74 C-8,88 -30,90 -44,94 M0,74 C8,88 30,90 44,92',S,6)+(m=='groom'?P('M-14,84 C-20,124 20,124 14,84Z','#ff5f95',`stroke="${S}" stroke-width="4"`):line('M-14,108 L12,108',S,3.5,'opacity=".5"'));
 if(m=='eat')mo=line('M0,62 L0,72',S,6)+P('M-32,76 C-12,70 12,70 32,76 C28,104 -28,104 -32,76Z','#5a0f3a',`stroke="${S}" stroke-width="6"`)+P('M-16,92 C-8,84 8,84 16,92 C10,99 -10,99 -16,92Z','#ff5f95')+el(-44,100,6,5,'#a34a2a')+el(48,108,5,4,'#a34a2a');
 if(open){const b=m=='bite'?0:22;mo=P(`M-46,76 C-20,60 20,60 46,76 C${56},${110+b} 30,${146+b} 0,${148+b} C-30,${146+b} -56,${110+b} -46,76Z`,'#3d0730',`stroke="${S}" stroke-width="7"`)+P(`M-28,${130+b} C-20,${104+b} 20,${104+b} 28,${130+b} C12,${142+b} -12,${142+b} -28,${130+b}Z`,'#ff5f95')
  +P('M-36,72 L-27,104 L-17,68Z M36,72 L27,104 L17,68Z','#fff')+P(`M-26,${138+b} L-22,${116+b} L-13,${144+b}Z M26,${138+b} L22,${116+b} L13,${144+b}Z`,'#fff')+(m=='bite'?half(st(-40,20,-14,28,3)+st(-44,8,-16,18,3)):'')}
 const dots=half([[-46,68],[-56,78],[-40,82]].map(q=>el(...q,2.6,2.6,S)).join(''));
 const hd=open?HEAD.replace('32,142 -32,142','44,190 -44,190'):HEAD;
 return shape(hd,el(0,-150,130,60,'#ffc45a','opacity=".45"')+P(muz,C.cream)+half(el(-60,-34,46,14,'#ffc777','opacity=".55" transform="rotate(12 -60 -34)"'))+forehead())+(ey=='none'?'':eyes(ey))+mo+nose+dots+whisk}
export const head=({mouth='neutral',eye='half',ear='forward'}={})=>ears(ear)+face(mouth,eye);
// tails: base at 0,0 heading right
const T={still:[[0,0],[90,18],[165,-30],[170,-120],[140,-190]],wave:[[0,0],[100,20],[180,-40],[150,-130],[215,-210]],hooked:[[0,0],[70,-40],[90,-140],[90,-250],[150,-300],[185,-250]],
 flick:[[0,0],[100,30],[190,10],[240,-60],[200,-105],[250,-150]],lash:[[0,0],[110,40],[200,-20],[250,-120],[340,-80],[400,-170]]};
export function tail(k='still',pts){const p=pts||T[k],w=k=='lash'?[50,66,74,62,46]:[46,48,46,42,34];let m='';for(let i=0;i<5;i++)m+=P(taper(p,w.map(v=>v+4),.24+i*.115,.29+i*.115,false),S);
 return shape(taper(p,w),m+P(taper(p,w.map(v=>v+4),.84,1),'#2b0a2e'))+(k=='flick'?line('M285,-150 q14,-16 4,-34 M225,-175 q-4,-18 10,-30',C.pink,6):k=='lash'?line('M430,-130 q26,-34 8,-76 M385,-215 q-22,-12 -30,-34 M300,-30 q30,10 54,-6',C.pink,7):'')}
export const paw=(x,y,s=1,r=0,claws=false)=>at(x,y,(claws?P('M-34,14 L-42,52 L-20,20Z M-10,18 L-10,58 L8,20Z M20,16 L30,54 L36,10Z','#fff',`stroke="${S}" stroke-width="3"`):'')+shape('M-48,4 C-50,-30 -24,-42 0,-42 C24,-42 50,-30 48,4 C48,26 24,30 0,30 C-24,30 -48,26 -48,4Z',el(0,16,60,22,'#ffc777','opacity=".5"'),{filter:'litS'})+line('M-17,28 C-19,18 -18,8 -14,2 M17,28 C19,18 18,8 14,2',S,5),{s,r});
export const leg=(p,w=[110,84,70],{ps=1,pr=0,bands=3,claws=false,noPaw=false}={})=>{let m='';for(let i=0;i<bands;i++)m+=P(taper(p,w.map(v=>v*(i%2?.72:.86)),.38+i*.17,.43+i*.17,false),S);const e=p[p.length-1];return shape(taper(p,w),m)+(noPaw?'':paw(e[0],e[1],ps,pr,claws))};
// raised arm showing pads
export const pads=(x,y,s=1,r=0,claws=true)=>at(x,y,(claws?P('M-62,-40 L-82,-92 L-40,-62Z M-28,-62 L-32,-120 L-4,-70Z M14,-68 L28,-122 L40,-62Z M48,-48 L82,-92 L66,-28Z','#fff',`stroke="${S}" stroke-width="4"`):'')+shape('M-72,-6 C-86,-50 -58,-74 -40,-66 C-34,-92 -4,-92 2,-74 C14,-92 44,-86 44,-62 C66,-66 86,-40 72,-4 C74,46 40,64 0,64 C-40,64 -74,46 -72,-6Z')+[[-50,-32,13,17,-20],[-18,-52,13,18,-6],[20,-52,13,18,8],[52,-30,13,17,22]].map(q=>`<ellipse cx="${q[0]}" cy="${q[1]}" rx="${q[2]}" ry="${q[3]}" transform="rotate(${q[4]} ${q[0]} ${q[1]})" fill="#5a1440"/>`).join('')+P('M-34,20 C-38,-6 -14,-18 0,-18 C14,-18 38,-6 34,20 C28,40 10,30 0,32 C-10,30 -28,40 -34,20Z','#5a1440')+line('M-20,8 C-14,-6 -4,-8 4,-8',C.pink,5,'opacity=".7"'),{s,r});
const ros=(x0,y0,x1,y1,seed,n=12,sz=1)=>{const r=rng(seed);let o='',q=[];for(let i=0;i<500&&q.length<n;i++){const x=x0+r()*(x1-x0),y=y0+r()*(y1-y0);if(q.some(v=>Math.hypot(v[0]-x,v[1]-y)<11*sz))continue;q.push([x,y]);const a=r()*50-25,w=(3.1+r()*1.7)*sz,h=(2+r()*1.1)*sz;o+=`<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed()})"><ellipse rx="${w.toFixed(1)}" ry="${h.toFixed(1)}" fill="${S}"/><ellipse cx=".5" cy=".3" rx="${(w*.45).toFixed(1)}" ry="${(h*.42).toFixed(1)}" fill="#c4401f"/></g>`}return o};
// ---- bodies: authored in the game's own local units (temutom2/app/src/sim/body.ts), facing right, ground at y=0
const F='fur',pw=(x,y,s=.2,r=0,cl=false)=>paw(x,y,s,r,cl);
const lg=(p,w=[21,17,13],o={})=>{const n=o.bands??3;let m='';for(let i=0;i<n;i++)m+=P(taper(p,w.map(v=>v*(i%2?.72:.86)),.4+i*.17,.45+i*.17,false),S);return [taper(p,w),m]};
// several shapes sharing one silhouette: outline and rim light run round the outside only
export const multi=(parts,filter='C')=>{let o='';for(const [d,m,fill] of parts){const c='m'+(multi.n=(multi.n||0)+1);o+=`<clipPath id="${c}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill||'url(#fur)'}"/><g clip-path="url(#${c})">${m||''}</g>`}return `<g filter="url(#${filter})">${o}</g>`};
const crease=d=>line(d,'#8f2a2a',1.6,'opacity=".75"');
const back=(x0,x1,y,n=3)=>Array.from({length:n},(_,i)=>{const x=x0+(x1-x0)*i/(n-1);return st(x,y,x-3,y+22,2.4,3)}).join('');
const LOAF='M-62,-20 C-66,-54 -34,-71 4,-69 C44,-68 67,-46 65,-20 C65,-4 54,0 40,0 L-42,0 C-56,0 -61,-6 -62,-20Z';
const STAND='M-58,-64 C-60,-90 -30,-93 0,-90 C26,-89 46,-104 66,-94 C72,-70 60,-44 40,-37 C12,-28 -20,-31 -44,-36 C-56,-42 -58,-52 -58,-64Z';
const stand=(a,b,c,d)=>{const L=(x,f,far)=>lg(x>0?[[x-2,-60],[x+f*.3,-30],[x+f,-5]]:[[x-4,-58],[x-9+f*.2,-30],[x+f,-5]],x>0?[25,17,13]:[34,18,13]);
 return multi([L(-24,b),L(33,c)],'CD')+pw(-22+b,-4,.17)+pw(35+c,-4,.17)+multi([[STAND,el(4,-32,44,9,C.cream,'opacity=".8"')+ros(-54,-88,46,-40,7,22)+back(20,42,-96)],L(-40,a),L(47,d)])+crease('M-28,-66 C-22,-54 -24,-46 -30,-38 M36,-70 C34,-58 36,-50 38,-42')+pw(-38+a,-4,.18)+pw(49+d,-4,.18)};
export const BODY={
 sit:()=>multi([lg([[36,-64],[40,-30],[40,-6]],[20,16,13])],'CD')+pw(42,-5,.18)
  +multi([['M4,-108 C-22,-94 -48,-62 -51,-30 C-52,-8 -42,0 -20,0 L26,0 C40,-2 45,-22 44,-46 C48,-70 50,-92 44,-108Z',P('M28,-108 C22,-84 26,-52 46,-26 L58,-40 L56,-108Z',C.cream)+ros(-46,-84,18,-8,11,16)+back(-8,14,-100)],['M-47,-14 C-49,-46 -14,-58 5,-36 C13,-20 8,0 -14,0 L-36,0 C-44,0 -47,-6 -47,-14Z',ros(-44,-44,2,-4,5,7)],lg([[20,-62],[22,-30],[22,-6]],[24,18,14])])
  +crease('M-20,-51 C-4,-53 8,-42 9,-24')+pw(0,-5,.19)+pw(23,-5,.2),
 loaf:()=>multi([[LOAF,ros(-58,-64,40,-6,9,20)+back(8,36,-72)+P('M50,-46 C58,-34 58,-18 50,-8 L70,-6 L70,-46Z',C.cream,'opacity=".8"')]])+crease('M-34,-44 C-10,-44 0,-22 -10,-2')+pw(30,-5,.2)+pw(52,-5,.2),
 onLap:()=>multi([[LOAF,ros(-58,-64,40,-6,9,20)+back(8,36,-72)]])+crease('M-34,-44 C-10,-44 0,-22 -10,-2'),
 stand:()=>stand(0,0,0,0), walkA:()=>stand(14,-12,-13,13), walkB:()=>stand(-12,13,14,-14),
 crouch:()=>multi([lg([[34,-18],[46,-8],[58,-5]],[18,15,12],{bands:2})],'CD')+pw(60,-4,.17)+multi([['M-60,-28 C-62,-60 -38,-66 -18,-61 C12,-55 42,-54 60,-36 C64,-14 54,0 36,0 L-40,0 C-54,0 -60,-12 -60,-28Z',ros(-56,-58,38,-6,12,18)+back(18,38,-56)]])+crease('M-34,-46 C-10,-46 -2,-22 -12,-2')+pw(-10,-4,.19)+multi([lg([[30,-14],[40,-8],[48,-5]],[18,15,13],{bands:1})])+pw(50,-4,.19),
 bellyUp:()=>multi([lg([[-10,-44],[-12,-66],[-4,-80]],[19,15,12]),lg([[44,-44],[52,-64],[38,-80]],[24,16,12])],'CD')+pw(-3,-82,.17,180)+pw(37,-82,.17,180)
  +multi([['M-62,-30 C-62,-56 -30,-65 4,-65 C44,-65 67,-52 67,-28 C67,-8 50,0 10,0 L-30,0 C-52,0 -62,-12 -62,-30Z',el(4,-48,46,18,C.cream)+[[-20,-50],[0,-44],[20,-52],[34,-44],[8,-56]].map(q=>el(q[0],q[1],2.6,1.8,S,'opacity=".7"')).join('')+ros(-46,-26,62,0,3,9)]])
  +multi([lg([[-26,-42],[-34,-62],[-24,-76]],[20,15,12])])+pw(-23,-79,.18,175)+multi([lg([[24,-40],[26,-62],[14,-78]],[24,17,13])])+pw(13,-81,.19,190),
 sleep:()=>multi([['M-56,-26 C-58,-50 -30,-57 0,-57 C32,-57 58,-46 57,-26 C56,-6 40,0 0,0 C-40,0 -55,-6 -56,-26Z',ros(-52,-54,30,-12,6,16)+back(-2,20,-60)]])+crease('M-30,-40 C-10,-40 -4,-24 -10,-12'),
 jump:()=>multi([lg([[-34,-66],[-56,-54],[-74,-44]],[26,16,12]),lg([[30,-66],[56,-56],[74,-54]],[20,15,12])],'CD')+pw(-76,-42,.17,60)+pw(77,-54,.17,-60)
  +multi([['M-56,-66 C-56,-90 -26,-94 4,-93 C34,-93 56,-96 62,-82 C64,-62 44,-48 14,-47 C-20,-45 -54,-48 -56,-66Z',ros(-52,-90,40,-52,8,17)+el(4,-46,40,7,C.cream,'opacity=".8"')],lg([[-40,-62],[-60,-40],[-68,-24]],[30,18,13]),lg([[36,-66],[60,-68],[82,-72]],[21,16,13])])+pw(-69,-22,.18,30)+pw(85,-73,.18,-80),
 carried:()=>multi([['M-20,-116 C-30,-90 -34,-50 -30,-26 C-24,-4 24,-4 30,-26 C34,-50 30,-90 20,-116Z',P('M-13,-112 C-20,-70 -18,-30 0,-18 C18,-30 20,-70 13,-112Z',C.cream,'opacity=".95"')+[0,1,2,3].map(i=>el(i%2?7:-7,-84+i*14,2.6,1.7,S,'opacity=".7"')).join('')+ros(-32,-100,-16,-20,3,5)+ros(16,-100,32,-20,5,5)],lg([[-18,-34],[-20,-16],[-16,-4]],[24,17,13]),lg([[18,-34],[20,-16],[16,-4]],[24,17,13]),lg([[-18,-96],[-40,-92],[-58,-96]],[19,16,13]),lg([[18,-96],[40,-92],[58,-96]],[19,16,13])])+pw(-15,-1,.18)+pw(17,-1,.18)+pw(-61,-97,.18,80)+pw(61,-97,.18,-80),
};
export const ARM={ // shoulder at 0,0
 up:()=>multi([lg([[0,0],[14,-22],[12,-50]],[22,18,16])])+pads(12,-60,.24,8,true),
 out:()=>multi([lg([[0,0],[20,2],[40,-6]],[22,17,14])])+pw(44,-7,.21,-70),
 pads:()=>pads(0,0,.3,0,true)};
// head without eyes: the game draws those live
export const HEADS=m=>{const h=face(m,'none');return h};
export const LOC={sit:[26,-112,30],loaf:[48,-70,28],stand:[56,-96,27],walkA:[56,-96,27],walkB:[56,-96,27],crouch:[54,-44,26],bellyUp:[-62,-38,27],onLap:[50,-72,29],sleep:[34,-32,22],jump:[52,-88,24],carried:[0,-132,26]};
const TB={sit:[-43,-14],loaf:[-54,-10],onLap:[-54,-10],stand:[-54,-72],walkA:[-54,-72],walkB:[-54,-72],crouch:[-54,-24],bellyUp:[58,-14],jump:[-52,-76],carried:[4,-14]};
const HS=1/140;
// full assembly for key art and proofs
export function cat({pose='sit',mouth='neutral',eye='half',ear='forward',tail:tk='still',tilt=0,over='',under='',headDy=0}={}){const [x,y,r]=LOC[pose],b=TB[pose];
 const tl=pose=='sleep'?multi([[taper([[-50,-12],[-20,-3],[20,-3],[46,-9]],[9,10,8]),[0,1,2,3].map(i=>P(taper([[-50,-12],[-20,-3],[20,-3],[46,-9]],[11,12,10],.2+i*.17,.26+i*.17,false),S)).join('')]],'CS'):b?at(b[0],b[1],tail(tk),{s:.2,flip:pose!='bellyUp',r:pose=='carried'?70:0}):'';
 return under+(pose=='sleep'?'':tl)+BODY[pose]()+(pose=='sleep'?tl:'')+at(x,y+headDy,head({mouth,eye,ear}),{s:r*HS,r:tilt+(pose=='bellyUp'?-34:pose=='sleep'?8:0)})+over}
