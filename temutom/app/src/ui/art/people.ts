import { DOG, INK, LINE } from './palette';
import { lit, sprite } from './sprites';
import type { StaffProfile } from '../../content/staff';

function ell(ctx: CanvasRenderingContext2D, x: number, y: number, rx: number, ry: number, rot = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
}
function fs(ctx: CanvasRenderingContext2D, fill: string, w = LINE) {
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = w; ctx.strokeStyle = INK; ctx.stroke();
}
function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export interface PersonPose {
  facing: 1 | -1;
  seated: boolean;
  walking: boolean;
  mode: string;
  t: number;
  /** Where the hand reaches (relative), for stroking / holding */
  reach: { x: number; y: number } | null;
  highlightHand: boolean;
  sprayBottle: boolean;
  task?: string;
  reduceMotion: boolean;
}

/** What each of them wears under the neon. Names and behaviour stay in content/staff.ts. */
const LOOK: Record<string, { jacket: string; quilt: string; legs: string; skin: string; hair: string; glow: string; style: 'bun' | 'crop' | 'bald' | 'curls' }> = {
  soft: { jacket: '#c93a82', quilt: '#8f1f64', legs: '#39409c', skin: '#f5b896', hair: '#5a2440', glow: '#ff8ac8', style: 'bun' },
  busy: { jacket: '#1f7f96', quilt: '#125268', legs: '#25245e', skin: '#a8653f', hair: '#1a1030', glow: '#35e6f5', style: 'crop' },
  guest: { jacket: '#6d6aa8', quilt: '#47447c', legs: '#4a3560', skin: '#efb48e', hair: '#c9c8ea', glow: '#ffd84d', style: 'bald' },
  soft2: { jacket: '#8a52e0', quilt: '#5c2fae', legs: '#2f2f70', skin: '#f7c6a4', hair: '#e6e2ff', glow: '#ff8ac8', style: 'curls' },
};
type Look = (typeof LOOK)[string];

function trainer(ctx: CanvasRenderingContext2D, x: number, y: number, c: Look) {
  ctx.beginPath(); ctx.moveTo(x - 2.6, y + 0.8); ctx.lineTo(x - 2.6, y - 2.2); ctx.quadraticCurveTo(x - 0.4, y - 3, x + 0.6, y - 1.6); ctx.quadraticCurveTo(x + 4, y - 1.2, x + 4, y + 0.8); ctx.closePath();
  ctx.fillStyle = '#2b2768'; ctx.fill();
  ctx.fillStyle = c.glow; ctx.fillRect(x - 2.6, y + 0.1, 6.6, 0.9);
}
function quilt(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: Look) {
  rr(ctx, x, y, w, h, 3.6); ctx.fillStyle = c.jacket; ctx.fill();
  ctx.save(); ctx.clip(); ctx.strokeStyle = c.quilt; ctx.lineWidth = 0.6;
  for (let q = y + 4.6; q < y + h; q += 4.2) { ctx.beginPath(); ctx.moveTo(x, q); ctx.quadraticCurveTo(x + w / 2, q + 1.4, x + w, q); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(x + w * 0.68, y); ctx.lineTo(x + w * 0.68, y + h); ctx.lineWidth = 0.9; ctx.stroke();
  ctx.fillStyle = c.quilt; ctx.fillRect(x, y + h - 1.8, w, 1.8);
  ctx.fillStyle = c.glow; ctx.fillRect(x + 1.6, y + 7, 2.4, 1.3); ctx.fillRect(x + 1.6, y + 8.9, 1.5, 0.6);
  ctx.restore();
}

/**
 * Staff are drawn simply: big legs and laps, hands and trainers, a small head near the top.
 * That is how he sees them. Anchor (x, y) is the feet (standing) or the seat (seated).
 */
export function drawPerson(ctx: CanvasRenderingContext2D, x: number, y: number, prof: StaffProfile, p: PersonPose) {
  const c = LOOK[prof.id];
  const t = p.reduceMotion ? 0 : p.t;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(p.facing, 1);
  if (p.mode === 'recoiling') ctx.rotate(-0.12 * Math.sin(Math.min(1, t * 6) * Math.PI));
  ctx.fillStyle = 'rgba(5,3,20,0.45)';
  if (p.seated) ell(ctx, 1, 12, 10, 2.2); else ell(ctx, 0, 0.6, 8, 1.9);
  ctx.fill();
  const seat = p.seated;
  const shoulder: [number, number] = seat ? [-2.5, -19] : [2, -35.5];
  const hand = handAt(shoulder, p, seat);
  // The box has to hold the longest reach
  const l = Math.min(-12, hand[0] - 5), r = Math.max(14, hand[0] + 5), top = Math.min(-54, hand[1] - 10), bot = Math.max(15, hand[1] + 5);
  lit(ctx, [l, top, r - l, bot - top], (q) => {
    if (seat) {
      rr(q, 5.2, -2, 5.2, 13, 2); q.fillStyle = c.legs; q.fill();
      trainer(q, 7.6, 11.4, c);
      rr(q, -7, -4.4, 17.4, 6.4, 3); q.fillStyle = c.legs; q.fill();
      quilt(q, -8.4, -24, 10, 22, c);
      drawHeadPerson(q, -3.4, -29, c, p, t);
    } else {
      const stride = p.walking ? Math.sin(t * 9) * 3 : 0;
      q.lineCap = 'round'; q.strokeStyle = c.legs; q.lineWidth = 4.8;
      for (const [hx, f] of [[2.6, -stride], [-2.6, stride]]) {
        q.beginPath(); q.moveTo(hx, -20); q.lineTo(hx + f * 0.3, -10); q.lineTo(hx + f, -4); q.stroke();
        q.fillStyle = c.skin; q.fillRect(hx + f - 1.5, -4.4, 3, 2.6);
        trainer(q, hx + f, -0.6, c);
      }
      quilt(q, -6, -40, 12.4, 22.5, c);
      drawHeadPerson(q, 0.4, -45, c, p, t);
    }
    drawArm(q, shoulder, hand, p, c);
  });
  // A hand he may smack: ringed, outside the lighting so that it stays bright
  if (p.highlightHand) {
    ell(ctx, hand[0], hand[1], 4.6, 4.6);
    ctx.fillStyle = 'rgba(0,245,245,0.12)'; ctx.fill();
    ctx.lineWidth = 0.8; ctx.strokeStyle = '#00f5f5'; ctx.stroke();
  }
  ctx.restore();
}

function drawHeadPerson(ctx: CanvasRenderingContext2D, hx: number, hy: number, c: Look, p: PersonPose, t: number) {
  const hair = (x: number, y: number, a: number, b: number) => { ell(ctx, hx + x, hy + y, a, b); ctx.fillStyle = c.hair; ctx.fill(); };
  if (c.style === 'bun') { hair(-3, -5.4, 2.4, 2.2); hair(-1.2, -0.6, 4.7, 5); }
  if (c.style === 'curls') for (const [a, b] of [[-3.8, 1.6], [-4.4, -1.4], [-3, -4], [-0.2, -5], [2.6, -4.4]]) hair(a, b, 2.5, 2.4);
  ctx.fillStyle = c.skin;
  ctx.fillRect(hx - 1.8, hy + 2.6, 3, 3.6); // neck
  ell(ctx, hx - 3.6, hy + 0.4, 1, 1.3); ctx.fill();
  // An angular jaw, chin forward
  ctx.beginPath(); ctx.moveTo(hx - 3.8, hy - 2.6); ctx.quadraticCurveTo(hx - 3, hy - 5, hx + 0.6, hy - 5); ctx.quadraticCurveTo(hx + 4.4, hy - 4.6, hx + 4.4, hy - 0.6); ctx.lineTo(hx + 4, hy + 2.6); ctx.lineTo(hx + 1.8, hy + 4.8); ctx.quadraticCurveTo(hx - 2.8, hy + 4.4, hx - 3.8, hy + 0.6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = c.hair;
  if (c.style === 'bald') {
    ctx.beginPath(); ctx.ellipse(hx - 3.2, hy + 0.2, 1.2, 2.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(hx + 2.4, hy + 1.7, 2.1, 0.8, 0, 0, Math.PI * 2); ctx.fill(); // the moustache
  } else {
    ctx.beginPath(); ctx.moveTo(hx - 4.6, hy + 0.4); ctx.quadraticCurveTo(hx - 5, hy - 6, hx + 0.4, hy - 6); ctx.quadraticCurveTo(hx + 4.8, hy - 5.8, hx + 4.7, hy - 2.2);
    if (c.style === 'crop') ctx.lineTo(hx + 1, hy - 3.2); else { ctx.lineTo(hx + 2.4, hy - 1.9); ctx.lineTo(hx + 1.2, hy - 2.4); }
    ctx.lineTo(hx - 2, hy - 2); ctx.lineTo(hx - 2.8, hy + 0.6); ctx.closePath(); ctx.fill();
  }
  // Eyes: looking at him when attending
  ctx.fillStyle = INK;
  const look = p.mode === 'attending' || p.mode === 'asking' || p.mode === 'stroking' || p.mode === 'holding' || p.mode === 'evicting' ? 1.1 : 0.4;
  const blink = Math.sin(t * 0.9) > 0.97 ? 0.2 : 1;
  ell(ctx, hx + look, hy - 0.2, 0.55, 0.85 * blink); ctx.fill();
  ell(ctx, hx + look + 2.4, hy - 0.2, 0.55, 0.85 * blink); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 0.45; ctx.lineCap = 'round';
  const up = p.mode === 'recoiling' ? -0.7 : 0;
  ctx.beginPath(); ctx.moveTo(hx + look - 0.8, hy - 1.6 + up); ctx.lineTo(hx + look + 0.6, hy - 1.7 + up); ctx.moveTo(hx + look + 1.8, hy - 1.7 + up); ctx.lineTo(hx + look + 3, hy - 1.5 + up); ctx.stroke();
  // Mouth
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  if (p.mode === 'recoiling') { ell(ctx, hx + 2, hy + 2.7, 0.8, 1); ctx.fill(); }
  else if (p.mode === 'asking') { ell(ctx, hx + 2, hy + 2.6, 0.7, 0.4 + Math.abs(Math.sin(t * 10)) * 0.5); ctx.fill(); }
  else if (c.style !== 'bald') { ctx.moveTo(hx + 1, hy + 2.5); ctx.quadraticCurveTo(hx + 2, hy + (p.mode === 'stroking' ? 3.6 : 2.8), hx + 3, hy + 2.4); ctx.stroke(); }
}

function handAt([sx, sy]: [number, number], p: PersonPose, seated: boolean): [number, number] {
  if (p.reach) return [p.reach.x * p.facing, p.reach.y];
  if (p.task === 'phone' || p.task === 'read') return [sx + 6, sy + 5];
  if (p.task === 'work') return [sx + 9, sy + 6];
  if (p.task === 'cook' || p.task === 'tidy') return [sx + 8 + Math.sin(p.t * 5) * 1.5, sy + 5];
  if (seated) return [sx + 6, sy + 11];
  return [sx + 2.5, sy + 14];
}

function drawArm(ctx: CanvasRenderingContext2D, [sx, sy]: [number, number], [hx, hy]: [number, number], p: PersonPose, c: Look) {
  const curve = () => { ctx.beginPath(); ctx.moveTo(sx, sy); ctx.quadraticCurveTo((sx + hx) / 2 + 2, (sy + hy) / 2 + 2, hx, hy); };
  ctx.lineCap = 'round';
  curve(); ctx.lineWidth = 4.6; ctx.strokeStyle = c.quilt; ctx.stroke();
  curve(); ctx.lineWidth = 3.8; ctx.strokeStyle = c.jacket; ctx.stroke();
  ell(ctx, hx, hy, 2.1, 1.8); ctx.fillStyle = c.skin; ctx.fill();
  if (p.task === 'phone' && !p.reach) { rr(ctx, hx - 1, hy - 3.6, 2.4, 4, 0.5); ctx.fillStyle = INK; ctx.fill(); ctx.fillStyle = '#8df3ff'; ctx.fillRect(hx - 0.6, hy - 3.1, 1.6, 2.8); }
  if (p.sprayBottle) {
    rr(ctx, hx - 1.6, hy - 6, 3.2, 5.4, 0.8); ctx.fillStyle = '#35e6f5'; ctx.fill();
    rr(ctx, hx - 1, hy - 8.4, 3.4, 2.4, 0.4); ctx.fillStyle = '#ff3d9a'; ctx.fill();
  }
}

export interface DogPose {
  facing: 1 | -1;
  mode: string;
  t: number;
  walking: boolean;
  reduceMotion: boolean;
}

/**
 * Biscuit: a dopey, mischievous Doberman. Natural floppy ears (uncropped), a long whippy tail (undocked),
 * black and tan, tongue out, nothing behind the eyes.
 */
export function drawDog(ctx: CanvasRenderingContext2D, x: number, y: number, p: DogPose) {
  const t = p.reduceMotion ? 0 : p.t;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(p.facing, 1);
  ell(ctx, 0, 0.5, 14, 2.4); ctx.fillStyle = 'rgba(5,3,20,0.45)'; ctx.fill();
  lit(ctx, [-30, -38, 60, 44], (q) => drawDogBody(q, p, t));
  ctx.restore();
}

function drawDogBody(ctx: CanvasRenderingContext2D, p: DogPose, t: number) {
  if (p.mode === 'sprawl') {
    // Flat out, legs everywhere, tail thumping
    const thump = Math.sin(t * 5) * 0.3;
    drawTail(ctx, -13, -4, 0.2 + thump, t, 6);
    rr(ctx, -14, -8, 26, 8, 4); fs(ctx, DOG.coat);
    ell(ctx, 10, -2, 4.2, 2); fs(ctx, DOG.tan, 0.6);
    for (const lx of [-10, -4, 4, 9]) { rr(ctx, lx, -2, 6, 2.4, 1.2); fs(ctx, DOG.coat, 0.6); ell(ctx, lx + 6, -0.8, 1.5, 1.1); fs(ctx, DOG.tan, 0.5); }
    drawDogHead(ctx, 15, -6, t, 0.25, p.mode);
    return;
  }
  const gait = p.walking ? Math.sin(t * 12) : 0;
  const wag = Math.sin(t * (p.mode === 'dazed' ? 3 : 14));
  drawTail(ctx, -12, -15, wag, t, 11);
  // Legs: long and thin
  ctx.lineCap = 'round';
  for (const [lx, ph] of [[-9, 0], [-6, Math.PI], [7, Math.PI], [10, 0]] as [number, number][]) {
    const sw = gait * Math.cos(ph) * 2;
    ctx.beginPath();
    ctx.moveTo(lx, -10);
    ctx.lineTo(lx + sw, -1);
    ctx.lineWidth = 3.6; ctx.strokeStyle = INK; ctx.stroke();
    ctx.lineWidth = 2.4; ctx.strokeStyle = DOG.coat; ctx.stroke();
    ell(ctx, lx + sw + 0.6, -0.8, 1.7, 1); fs(ctx, DOG.tan, 0.5);
  }
  // Body: deep chest, tuck-up waist
  ctx.beginPath();
  ctx.moveTo(-12, -16);
  ctx.quadraticCurveTo(-2, -21, 9, -18);
  ctx.quadraticCurveTo(14, -15, 12, -9);
  ctx.quadraticCurveTo(4, -6, -2, -10);
  ctx.quadraticCurveTo(-8, -9, -12, -12);
  ctx.closePath();
  fs(ctx, DOG.coat);
  ctx.strokeStyle = DOG.sheen; ctx.lineWidth = 0.7;
  ctx.beginPath(); ctx.moveTo(-8, -17); ctx.quadraticCurveTo(0, -20, 7, -18); ctx.stroke();
  // Tan chest patch
  ell(ctx, 11, -12, 2.2, 2.6); ctx.fillStyle = DOG.tan; ctx.fill();
  // Collar
  rr(ctx, 9.5, -20, 4, 2, 0.8); fs(ctx, DOG.collar, 0.5);
  const tilt = p.mode === 'tilt' ? 0.45 : p.mode === 'dazed' ? Math.sin(t * 4) * 0.2 : Math.sin(t * 1.5) * 0.05;
  drawDogHead(ctx, 13, -23, t, tilt, p.mode);
}

function drawTail(ctx: CanvasRenderingContext2D, x: number, y: number, wag: number, _t: number, len: number) {
  ctx.beginPath();
  ctx.moveTo(x + 1, y);
  ctx.quadraticCurveTo(x - len * 0.6, y - 2 + wag * 4, x - len, y - len * 0.8 + wag * 6);
  ctx.lineCap = 'round';
  ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke();
  ctx.lineWidth = 1.4; ctx.strokeStyle = DOG.coat; ctx.stroke();
}

function drawDogHead(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, tilt: number, mode: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  // Skull and long muzzle
  ell(ctx, 0, 0, 4.4, 4); fs(ctx, DOG.coat);
  ctx.beginPath();
  ctx.moveTo(2, -1.8); ctx.lineTo(9.5, 0.2); ctx.quadraticCurveTo(10.6, 2.6, 8.6, 3.4); ctx.lineTo(2, 3.4); ctx.closePath();
  fs(ctx, DOG.coat);
  // Tan muzzle and brow dots
  ctx.beginPath();
  ctx.moveTo(3, 1.6); ctx.lineTo(9.6, 1.4); ctx.quadraticCurveTo(10.2, 3, 8.6, 3.4); ctx.lineTo(3, 3.4); ctx.closePath();
  ctx.fillStyle = DOG.tan; ctx.fill();
  ell(ctx, 1.4, -2.4, 0.8, 0.55); ctx.fill();
  ell(ctx, 10, 0.4, 0.9, 0.7); ctx.fillStyle = '#111'; ctx.fill();
  // Tongue out, always
  rr(ctx, 6, 3, 1.8, 2.8 + Math.abs(Math.sin(t * 7)) * 0.8, 0.9); fs(ctx, DOG.tongue, 0.4);
  // Eyes: dopey, mismatched gaze
  ell(ctx, 1.8, -0.8, 1.05, 1.05); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 0.4; ctx.strokeStyle = INK; ctx.stroke();
  ell(ctx, 2.1 + Math.sin(t * 0.8) * 0.3, -0.5, 0.5, 0.55); ctx.fillStyle = '#3b2412'; ctx.fill();
  // Floppy, natural ears
  const flap = Math.sin(t * 6) * 0.15;
  ctx.beginPath();
  ctx.moveTo(-2, -3);
  ctx.quadraticCurveTo(-5.5, -2 + flap * 4, -5, 3.5 + flap * 2);
  ctx.quadraticCurveTo(-3, 3.6, -1, -0.5);
  ctx.closePath();
  fs(ctx, DOG.sheen, 0.7);
  if (mode === 'dazed') {
    ctx.fillStyle = '#ffd54a';
    for (let i = 0; i < 3; i++) {
      const a = t * 4 + (i * Math.PI * 2) / 3;
      star(ctx, Math.cos(a) * 6, -7 + Math.sin(a) * 1.6, 1.2);
    }
  }
  if (mode === 'tilt') {
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = INK; ctx.lineWidth = 0.5;
    ctx.font = 'bold 7px "Readex Pro", sans-serif';
    ctx.strokeText('?', 4, -6); ctx.fillText('?', 4, -6);
  }
  ctx.restore();
}

function star(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const rr2 = i % 2 ? r * 0.45 : r;
    ctx.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2);
  }
  ctx.closePath();
  ctx.fill();
}

/** The Hoover: upright, red, loud, and permanently cross */
export function drawHoover(ctx: CanvasRenderingContext2D, x: number, y: number, running: boolean, t: number) {
  ctx.save();
  const shake = running ? Math.sin(t * 60) * 0.35 : 0;
  ctx.translate(x + shake, y);
  ell(ctx, 0, 0.5, 8, 1.8); ctx.fillStyle = 'rgba(5,3,20,0.45)'; ctx.fill();
  // Cable
  ctx.beginPath(); ctx.moveTo(-3, -6); ctx.quadraticCurveTo(-12, -2, -18, 0);
  ctx.lineWidth = 0.6; ctx.strokeStyle = '#ff8ac8'; ctx.stroke();
  sprite(ctx, 'hoover', -8, -33, 16, 35);
  if (running) {
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 0.6;
    for (let i = 0; i < 3; i++) {
      const r = 8 + ((t * 18 + i * 4) % 10);
      ctx.beginPath(); ctx.arc(0, -8, r, -0.6, 0.6); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, -8, r, Math.PI - 0.6, Math.PI + 0.6); ctx.stroke();
    }
  }
  ctx.restore();
}
