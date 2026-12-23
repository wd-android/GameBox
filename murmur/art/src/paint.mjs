// Gouache kit: palette, dry-brush filters and shape helpers.
export const C={ink:'#050f13',night:'#08222a',deep:'#0d3a42',teal:'#16606a',jade:'#2c8f86',sea:'#6dbcae',mist:'#c4e7da',light:'#effbf0',
 lime:'#c8ec1e',limeLo:'#7fa414',amber:'#ffc21a',sun:'#ffe873',ember:'#e88a12',coral:'#ff5b45',blood:'#b52a2a',eye:'#3df0a0'};
// paint: wobbly brushed edges, dry-brush streaks and a hard strip of coloured light down the right-hand side.
const paint=(n,{k=1,rim=C.lime,r=7,left=C.sea,lr=0,wob=7,light=.2,dark=.4,ang='v'})=>{const b=v=>(v*k).toFixed(4),bl=ang=='v'?`${b(.11)} ${b(.007)}`:`${b(.007)} ${b(.11)}`;
 return `<filter id="${n}" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="${b(.022)}" numOctaves="3" seed="3" result="t"/><feDisplacementMap in="SourceGraphic" in2="t" scale="${wob/k}" xChannelSelector="R" yChannelSelector="G" result="s"/><feColorMatrix in="s" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0" result="a"/>
<feTurbulence type="fractalNoise" baseFrequency="${bl}" numOctaves="3" seed="8"/><feColorMatrix values="0 0 0 0 .8 0 0 0 0 1 0 0 0 0 .92 0 0 0 9 -5.1" result="n1"/><feComposite in="n1" in2="a" operator="in"/><feComponentTransfer result="hi"><feFuncA type="linear" slope="${light}"/></feComponentTransfer>
<feTurbulence type="fractalNoise" baseFrequency="${bl}" numOctaves="3" seed="21"/><feColorMatrix values="0 0 0 0 .01 0 0 0 0 .05 0 0 0 0 .07 0 0 0 9 -5" result="n2"/><feComposite in="n2" in2="a" operator="in"/><feComponentTransfer result="lo"><feFuncA type="linear" slope="${dark}"/></feComponentTransfer>
<feTurbulence type="fractalNoise" baseFrequency="${b(.05)}" numOctaves="2" seed="5"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 14 -5" result="gap"/>
<feOffset in="a" dx="${-r/k}" dy="${r*.35/k}" result="o"/><feFlood flood-color="${rim}"/><feComposite in2="o" operator="out"/><feComposite in2="a" operator="in"/><feComposite in2="gap" operator="in" result="R"/>
<feOffset in="a" dx="${lr/k}" dy="${lr*.3/k}" result="ol"/><feFlood flood-color="${left}" flood-opacity="${lr?.75:0}"/><feComposite in2="ol" operator="out"/><feComposite in2="a" operator="in"/><feComposite in2="gap" operator="in" result="L"/>
<feMerge><feMergeNode in="s"/><feMergeNode in="hi"/><feMergeNode in="lo"/><feMergeNode in="L"/><feMergeNode in="R"/></feMerge></filter>`};
export const defs=(k=1)=>`<defs>${paint('P',{k})}${paint('PL',{k,r:11,lr:6,wob:10})}${paint('PB',{k,r:0,wob:16,light:.3,dark:.3,ang:'h'})}${paint('PV',{k,r:0,wob:10,light:.24,dark:.2})}${paint('PW',{k,r:0,wob:9,light:.13,dark:.09})}${paint('PC',{k,rim:C.coral,r:6,lr:3,left:C.jade})}${paint('PA',{k,rim:C.sun,r:6,light:.3,dark:.2})}${paint('PS',{k,r:3.5,wob:3,light:.12,dark:.25})}${paint('PN',{k,r:0,wob:4,light:.15,dark:.2})}
<filter id="soft" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${34/k}"/></filter><filter id="soft2" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${10/k}"/></filter>
<filter id="wash" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${(.004*k).toFixed(4)} ${(.02*k).toFixed(4)}" numOctaves="5" seed="12"/><feColorMatrix values="0 0 0 0 .95 0 0 0 0 1 0 0 0 0 .94 0 0 0 3.4 -1.55"/></filter>
<filter id="washD" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${(.005*k).toFixed(4)} ${(.016*k).toFixed(4)}" numOctaves="5" seed="31"/><feColorMatrix values="0 0 0 0 .02 0 0 0 0 .2 0 0 0 0 .24 0 0 0 3.4 -1.6"/></filter>
<filter id="tooth" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${(.8*k).toFixed(3)}" numOctaves="2" seed="2"/><feColorMatrix values="0 0 0 0 0 0 0 0 0 .1 0 0 0 0 .12 0 0 0 1.2 -.5"/></filter></defs>`;
export const svg=(w,h,body,k=1)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs(k)}${body}</svg>`;
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let n=0;export const id=p=>p+(++n);
export const P=(d,f,x='')=>`<path d="${d}" fill="${f}" ${x}/>`,L=(d,c,w,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`,
 E=(x,y,a,b,f,q='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${q}/>`,B=(x,y,w,h,f,q='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${q}/>`,
 G=(b,q='')=>`<g ${q}>${b}</g>`,F=(f,b)=>G(b,`filter="url(#${f})"`),at=(x,y,b,s=1,r=0,sx=1)=>G(b,`transform="translate(${x} ${y}) rotate(${r}) scale(${s*sx} ${s})"`);
export const lin=(stops,x1=0,y1=0,x2=0,y2=1)=>{const i=id('l');return [`url(#${i})`,`<linearGradient id="${i}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o,c,a=1])=>`<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`]};
export const glow=(x,y,a,b,c,o)=>{const i=id('r');return `<radialGradient id="${i}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`+E(x,y,a,b,`url(#${i})`)};
export const clip=(d,b)=>{const i=id('c');return `<clipPath id="${i}"><path d="${d}"/></clipPath>`+G(b,`clip-path="url(#${i})"`)};
