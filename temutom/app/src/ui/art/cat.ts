import { catArt, headArt, sprite, type BodyArt, type CatArt } from './sprites';

export interface CatPose {
  facing: 1 | -1;
  action: string;
  t: number; // seconds, for animation
  eyesApart: boolean; // Brain Cell away
  content: boolean; // inside the band: half-closed eyes
  lash: number; // 0..1 tail lashing when outside the band
  mouthOpen: number; // 0..1 screaming
  puffed: boolean; // outburst
  flat: boolean; // stunned / sprayed
  inBox: boolean;
  held: boolean;
  reduceMotion: boolean;
}

/** Room units per cat unit: he is about 26 units tall, sitting */
const K = 0.17;

/**
 * Temutom: large, very orange, with the real cat's rosettes and a fixed expression of contempt.
 * Anchor (x, y) is the point he sits on.
 */
export function drawCat(ctx: CanvasRenderingContext2D, x: number, y: number, p: CatPose, scale = 1) {
  const t = p.reduceMotion ? 0 : p.t;
  const moving = p.action === 'moving';
  let body: BodyArt = 'sit';
  if (moving) body = p.reduceMotion ? 'stand' : (['walkA', 'stand', 'walkB', 'stand'] as const)[Math.floor(p.t * 9) % 4];
  if (p.puffed || p.flat) body = 'crouch';
  if (p.held) body = 'carried';
  const blink = !p.reduceMotion && Math.sin(t * 0.9) > 0.985;
  const eyes: CatArt['eyes'] = p.puffed ? 'dilated' : p.action === 'staring' || p.mouthOpen > 0.05 || p.flat ? 'wide' : p.content ? (blink ? 'slowBlink' : 'half') : 'open';
  const art: CatArt = {
    body, eyes, t,
    mouth: p.puffed ? 'bite' : p.mouthOpen > 0.05 ? 'scream' : 'neutral',
    ears: p.puffed || p.flat ? 'flat' : p.lash > 0.5 || p.held ? 'sideways' : p.content ? 'relaxed' : 'forward',
    align: p.eyesApart ? 0 : 1,
    tail: p.lash > 0.5 || p.puffed ? 'lash' : p.content ? 'wave' : moving ? 'hooked' : 'still',
    paw: p.action === 'smacking' ? 'swipe' : null,
    headTilt: p.action === 'staring' ? 0 : Math.sin(t * 0.7) * 0.03,
  };
  ctx.save();
  ctx.translate(x, y);
  if (p.inBox) {
    ctx.translate(0, -13);
    headArt(ctx, 5, { ...art, align: 0, ears: 'relaxed', eyes: 'wide' });
    ctx.restore();
    return;
  }
  if (!p.held) {
    ctx.fillStyle = 'rgba(5,3,20,0.45)';
    ctx.beginPath(); ctx.ellipse(0, 0.2, 10 * scale, 2 * scale, 0, 0, Math.PI * 2); ctx.fill();
  }
  const bob = moving ? Math.abs(Math.sin(t * 14)) * 0.7 : 0;
  ctx.translate(0, -bob);
  ctx.scale(p.facing * K * scale, K * scale);
  if (p.flat) ctx.scale(1.08, 0.86);
  if (!moving && !p.flat) ctx.scale(1, 1 + Math.sin(t * 1.8) * 0.006); // breathing
  catArt(ctx, art);
  ctx.restore();
}

/** The box itself (drawn in the room where there is one) */
export function drawBox(ctx: CanvasRenderingContext2D, x: number, y: number) {
  sprite(ctx, 'box-back', x - 12.5, y - 14, 25, 15);
  sprite(ctx, 'box-front', x - 12.5, y - 14, 25, 15);
}

export function drawBoxFront(ctx: CanvasRenderingContext2D, x: number, y: number) {
  sprite(ctx, 'box-front', x - 12.5, y - 14, 25, 15);
}
