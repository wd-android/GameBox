import type { Display, Pose } from '../../sim/types';
import { POSE_GEOMETRY, CLOSE_UP } from '../../sim/body';
import { catArt, headArt, HEAD_AT, type BodyArt } from './sprites';

/**
 * Temutom, assembled each frame from parts (A2, §15.3): body pose, head, ears, eyes, tail, paws.
 * The parts are baked by temutom-art/src/cat.mjs on the shapes in sim/body.ts, so what you see is
 * what you touch. The markings are the real cat's: rosettes, white muzzle, green eyes, a ringed
 * tail with a dark tip, and big ears.
 */
export interface CatDraw {
  x: number; y: number; scale: number; facing: 1 | -1;
  display: Display;
  t: number;
  reduceMotion: boolean;
  /** Screen-space point to turn the head towards (bites) */
  biteAt?: { x: number; y: number } | null;
}

const BODY: Record<Exclude<Pose, 'closeUp' | 'walk'>, BodyArt> = {
  sit: 'sit', loaf: 'loaf', stand: 'stand', crouch: 'crouch', bellyUp: 'bellyUp', onLap: 'onLap', sitOn: 'loaf', sleep: 'sleep', jump: 'jump', carried: 'carried',
};
const WALK: BodyArt[] = ['walkA', 'stand', 'walkB', 'stand'];

/** The head on its own, centred at (0, 0), r = head radius */
export function drawHead(ctx: CanvasRenderingContext2D, r: number, d: Display, t: number, gazeLocal: { x: number; y: number } | null) {
  headArt(ctx, r, { mouth: d.head, ears: d.ears, eyes: d.eyes, align: d.align, gaze: gazeLocal });
  drawMarks(ctx, r, d, t);
}

/** The glint when the Brain Cell arrives, and the question mark when it leaves */
function drawMarks(ctx: CanvasRenderingContext2D, r: number, d: Display, t: number) {
  const k = r / 30;
  if (d.glint) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 + t; const q = i % 2 ? 1.4 * k : 6 * k; ctx.lineTo(24 * k + Math.cos(a) * q, -17 * k + Math.sin(a) * q); }
    ctx.fill();
  }
  if (d.confused) {
    ctx.save();
    if (ctx.getTransform().a < 0) ctx.scale(-1, 1); // keep the mark the right way round
    ctx.fillStyle = '#ffd84d'; ctx.strokeStyle = '#12092b'; ctx.lineWidth = 4 * k; ctx.lineJoin = 'round';
    ctx.font = `bold ${24 * k}px "Readex Pro", sans-serif`; ctx.textAlign = 'center';
    ctx.strokeText('?', 0, -46 * k); ctx.fillText('?', 0, -46 * k);
    ctx.restore();
  }
}

/** Draw him. Coordinates are screen points; local units are those of the touch zones. */
export function drawCat(ctx: CanvasRenderingContext2D, o: CatDraw) {
  const d = o.display;
  const t = o.reduceMotion ? 0 : o.t;
  if (d.pose === 'closeUp') { drawCloseUp(ctx, d, t); return; }
  const body = d.pose === 'walk' ? (o.reduceMotion ? 'stand' : WALK[Math.floor(t * 8) % 4]) : BODY[d.pose];
  const g = POSE_GEOMETRY[d.pose];
  const [bx, , brx] = g.body;
  const [hx, hy] = HEAD_AT[body];
  ctx.save();
  ctx.translate(o.x, o.y);
  ctx.scale(o.scale * o.facing, o.scale);
  const tremor = d.rumble === 'tremor' && !o.reduceMotion ? (Math.random() - 0.5) * 1.6 : 0;
  ctx.translate(tremor, 0);
  if (d.pose !== 'carried') {
    ctx.beginPath(); ctx.ellipse(bx, 1, brx * 1.12, d.pose === 'jump' ? 5 : 9, 0, 0, Math.PI * 2); ctx.fillStyle = 'rgba(5,3,20,0.45)'; ctx.fill();
  }
  // Breathing; deeper while he purrs
  ctx.scale(1, 1 + Math.sin(t * 2.2) * (d.rumble === 'purr' ? 0.014 : 0.006));
  let tilt = d.head === 'eat' ? 0.35 : 0;
  if (d.head === 'bite' && o.biteAt) tilt = Math.atan2(o.biteAt.y - (o.y + hy * o.scale), (o.biteAt.x - (o.x + hx * o.scale * o.facing)) * o.facing) * 0.5;
  const gaze = d.gaze ? { x: (d.gaze.x - (o.x + hx * o.scale * o.facing)) * o.facing, y: d.gaze.y - (o.y + hy * o.scale) } : null;
  if (d.wiggle) ctx.rotate(Math.sin(t * 14) * 0.02);
  catArt(ctx, {
    body, t, mouth: d.head, ears: d.ears, eyes: d.eyes, align: d.align, gaze, tail: d.tail,
    paw: d.paw === 'swipeL' || d.paw === 'swipeR' ? 'swipe' : d.paw,
    headTilt: tilt, headDy: (d.head === 'eat' ? 14 : 0) + (d.wiggle ? Math.sin(t * 9) * 1.5 : 0),
  });
  if (d.glint || d.confused) { ctx.translate(hx, hy); drawMarks(ctx, g.head[2], d, t); }
  ctx.restore();
}

function drawCloseUp(ctx: CanvasRenderingContext2D, d: Display, t: number) {
  ctx.save();
  ctx.translate(CLOSE_UP.cx, CLOSE_UP.cy + Math.sin(t * 1.5) * 2);
  // Edge vignette so the face reads as pressed up against the glass
  const g = ctx.createRadialGradient(0, 0, 120, 0, 0, 520);
  g.addColorStop(0, 'rgba(8,5,32,0.25)'); g.addColorStop(1, 'rgba(8,5,32,0.8)');
  ctx.fillStyle = g; ctx.fillRect(-400, -500, 800, 1000);
  drawHead(ctx, 168, d, t, { x: 0, y: 0.6 });
  ctx.restore();
}
