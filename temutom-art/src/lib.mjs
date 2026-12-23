// Shared palette, lighting filters and shape helpers.
export const C={navy:'#0b0e2a',ink:'#12092b',night:'#171a45',indigo:'#2b2768',violet:'#5b2f92',mag:'#ff3d9a',pink:'#ff8ac8',
 cyan:'#35e6f5',teal:'#1593b8',deep:'#0f4f7d',yel:'#ffd84d',fur:'#ff8a1c',furHi:'#ffb03b',furLo:'#e2491f',stripe:'#43103a',cream:'#ffe9d2',eye:'#8dffd2',red:'#ff2f4f'};
let uid=0; export const id=p=>p+(++uid);
const f=n=>Math.round(n*10)/10;
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// rim-lit cel shading: cyan from the left, magenta from the right, plum core shadow, printed grain
const lit=(n,{r=8,sh=46,op=.62,out=3.5,grain=.5,k=1}={})=>{r/=k;sh/=k;out/=k;return `<filter id="${n}" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
<feOffset in="SourceAlpha" dx="${-sh*.75}" dy="${-sh}" result="o1"/><feGaussianBlur in="o1" stdDeviation="${sh*.22}" result="o1b"/>
<feFlood flood-color="#3a0f58" flood-opacity="${op}"/><feComposite in2="o1b" operator="out"/><feComposite in2="SourceAlpha" operator="in" result="shade"/>
<feTurbulence type="fractalNoise" baseFrequency="${.55*k}" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .16  0 0 0 0 .04  0 0 0 0 .25  0 0 0 -9 ${4.1+grain}" result="n"/>
<feComposite in="n" in2="SourceAlpha" operator="in" result="g0"/><feComponentTransfer in="g0" result="grain"><feFuncA type="linear" slope=".22"/></feComponentTransfer>
<feOffset in="SourceAlpha" dx="${-r}" dy="${r*.45}" result="o2"/><feFlood flood-color="${C.mag}"/><feComposite in2="o2" operator="out"/><feComposite in2="SourceAlpha" operator="in" result="rimR"/>
<feOffset in="SourceAlpha" dx="${r*.85}" dy="${r*.2}" result="o3"/><feFlood flood-color="${C.cyan}"/><feComposite in2="o3" operator="out"/><feComposite in2="SourceAlpha" operator="in" result="rimL"/>
<feMorphology in="SourceAlpha" operator="dilate" radius="${out}" result="d"/><feFlood flood-color="${C.ink}"/><feComposite in2="d" operator="in" result="line"/>
<feMerge><feMergeNode in="line"/><feMergeNode in="SourceGraphic"/><feMergeNode in="shade"/><feMergeNode in="grain"/><feMergeNode in="rimL"/><feMergeNode in="rimR"/></feMerge></filter>`};
export const defs=(k=1)=>`<defs>${lit('lit')}${lit('C',{k:5.2})}${lit('CS',{k:5.2,r:4,sh:18,out:2.5})}${lit('CD',{k:5.2,r:4,sh:60,out:2,op:.7})}${lit('U',{k})}${lit('US',{k,r:4,sh:18,out:2.5})}${lit('UD',{k,r:4,sh:60,out:2,op:.7})}${lit('litS',{r:4,sh:18,out:2.5})}${lit('litO',{r:3,sh:9,op:.5,out:2.8,grain:0})}${lit('litB',{r:16,sh:90,out:6})}${lit('litF',{r:5,sh:60,out:2.5,op:.5})}
<filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="14" result="b"/><feGaussianBlur in="SourceGraphic" stdDeviation="5" result="c"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="c"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="glowS" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="blur" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="40"/></filter><filter id="blurS" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="10"/></filter>
<filter id="paper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="2"/><feColorMatrix values="0 0 0 0 .9  0 0 0 0 .8  0 0 0 0 1  0 0 0 1.1 -.42"/></filter>
<linearGradient id="fur" x1="0" y1="0" x2=".25" y2="1"><stop offset="0" stop-color="${C.furHi}"/><stop offset=".4" stop-color="${C.fur}"/><stop offset="1" stop-color="${C.furLo}"/></linearGradient>
<linearGradient id="iris" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1fb8a8"/><stop offset="1" stop-color="#c9ffb0"/></linearGradient>
<linearGradient id="earIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb3cf"/><stop offset="1" stop-color="#b83a7d"/></linearGradient></defs>`;
export const svg=(w,h,body,k=1)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs(k)}${body}</svg>`;
export const at=(x,y,b,{s=1,r=0,flip=false}={})=>`<g transform="translate(${x} ${y}) rotate(${r}) scale(${flip?-s:s} ${s})">${b}</g>`;
export function sample(p,n=48){const o=[],m=p.length-1;for(let i=0;i<=n;i++){const u=i/n*m,k=Math.min(m-1,Math.floor(u)),t=u-k,a=p[Math.max(0,k-1)],b=p[k],c=p[k+1],d=p[Math.min(m,k+2)];
 o.push([0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t)))}return o}
// variable-width limb/tail along a spline; t0..t1 selects a band of it
export function taper(p,w,t0=0,t1=1,cap=true){const N=60,s=sample(p,N),L=[],R=[];const a=Math.round(t0*N),b=Math.round(t1*N);let wA,wB;
 for(let i=a;i<=b;i++){const q=s[Math.max(0,i-1)],r=s[Math.min(N,i+1)],dx=r[0]-q[0],dy=r[1]-q[1],l=Math.hypot(dx,dy)||1,u=i/N*(w.length-1),k=Math.min(w.length-2,Math.floor(u)),W=(w[k]+(w[k+1]-w[k])*(u-k))/2;
 if(i==a)wA=W;wB=W;L.push([s[i][0]-dy/l*W,s[i][1]+dx/l*W]);R.unshift([s[i][0]+dy/l*W,s[i][1]-dx/l*W])}
 const j=q=>q.map(v=>f(v[0])+','+f(v[1])).join(' L');return `M${j(L)} ${cap?`A${f(wB)},${f(wB)} 0 0 0 ${f(R[0][0])},${f(R[0][1])}`:''} L${j(R)} ${cap?`A${f(wA)},${f(wA)} 0 0 0 ${f(L[0][0])},${f(L[0][1])}`:''}Z`}
export const leaf=(x1,y1,x2,y2,w,b=0)=>{const mx=(x1+x2)/2,my=(y1+y2)/2,dx=x2-x1,dy=y2-y1,l=Math.hypot(dx,dy),nx=-dy/l,ny=dx/l;return `M${x1},${y1} Q${f(mx+nx*(b+w))},${f(my+ny*(b+w))} ${x2},${y2} Q${f(mx+nx*(b-w))},${f(my+ny*(b-w))} ${x1},${y1}Z`};
export const P=(d,fill,x='')=>`<path d="${d}" fill="${fill}" ${x}/>`;
export const line=(d,c,w,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
export const el=(x,y,a,b,fill,x2='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${fill}" ${x2}/>`;
export const rc=(x,y,w,h,fill,r=0,x2='')=>`<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${r}" fill="${fill}" ${x2}/>`;
export const g=(b,x='')=>`<g ${x}>${b}</g>`;
export const shape=(d,marks='',{fill='url(#fur)',filter='lit'}={})=>{const c=id('c');return `<g filter="url(#${filter})"><clipPath id="${c}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"/><g clip-path="url(#${c})">${marks}</g></g>`};
