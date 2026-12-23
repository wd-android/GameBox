/**
 * Runtime half of the neon art (the pictures are baked by temutom-art/src/bake.mjs).
 * This file is the same in both games: edit temutom-art/src/sprites.ts and copy it across.
 */
const urls = import.meta.glob('../../assets/art/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const imgs: Record<string, HTMLImageElement> = {};

export const artUrl = (name: string) => urls[`../../assets/art/${name}.webp`];

/** Resolves when every picture has loaded; a missing one never blocks the game. */
export const artReady: Promise<unknown> = Promise.all(Object.entries(urls).map(([p, url]) => new Promise<void>((done) => {
  const im = new Image();
  im.onload = () => done(); im.onerror = () => done();
  im.src = url;
  imgs[p.slice(p.lastIndexOf('/') + 1, -5)] = im;
})));

type Ctx = CanvasRenderingContext2D;
export function sprite(ctx: Ctx, name: string, x: number, y: number, w: number, h: number) {
  const im = imgs[name];
  if (im?.complete && im.naturalWidth) ctx.drawImage(im, x, y, w, h);
}
/** Objects and icons: `u` is the size of a tenth of a room unit */
export const objectSprite = (ctx: Ctx, kind: string, u: number) => sprite(ctx, `o-${kind}`, -50 * u, -112 * u, 100 * u, 126 * u);
export const iconSprite = (ctx: Ctx, name: string, x: number, y: number, size: number) => sprite(ctx, `i-${name}`, x - size / 2, y - size / 2, size, size);
export const bowlSprite = (ctx: Ctx, full: boolean, u: number) => sprite(ctx, full ? 'bowl-full' : 'bowl-empty', -60 * u, -60 * u, 120 * u, 90 * u);

export const NEON = { ink: '#12092b', fur: '#ff8a1c', furLo: '#e2601c', lid: '#d9601f', stripe: '#43103a', tip: '#2b0a2e', cyan: '#35e6f5', mag: '#ff3d9a', yel: '#ffd84d', pink: '#ff8ac8' };

// ---------------------------------------------------------------------------
// Rim light for things drawn live: cyan from the left, magenta from the right, one bold outline

let layers: HTMLCanvasElement[] | null = null;
export function lit(ctx: Ctx, box: [number, number, number, number], draw: (c: Ctx) => void, rim = 0.5, outline = 0.45) {
  layers ??= [0, 1].map(() => document.createElement('canvas'));
  const m = ctx.getTransform();
  const s = Math.hypot(m.a, m.b) || 1;
  const [x, y, w, h] = box;
  const W = Math.max(1, Math.ceil(w * s)), H = Math.max(1, Math.ceil(h * s));
  const [a, b] = layers;
  const A = a.getContext('2d')!, B = b.getContext('2d')!;
  // Reuse the two layers; growing them only when a bigger figure comes along
  if (a.width < W || a.height < H) for (const q of layers) { q.width = Math.max(q.width, W); q.height = Math.max(q.height, H); }
  A.setTransform(1, 0, 0, 1, 0, 0); A.clearRect(0, 0, W, H);
  A.save(); A.setTransform(s, 0, 0, s, -x * s, -y * s); draw(A); A.restore();
  const flip = m.a < 0 ? -1 : 1;
  const tint = (col: string, dx: number, dy: number) => {
    B.setTransform(1, 0, 0, 1, 0, 0); B.globalCompositeOperation = 'source-over'; B.clearRect(0, 0, W, H);
    B.drawImage(a, 0, 0, W, H, 0, 0, W, H);
    B.globalCompositeOperation = 'source-in'; B.fillStyle = col; B.fillRect(0, 0, W, H);
    if (dx || dy) { B.globalCompositeOperation = 'destination-out'; B.drawImage(a, 0, 0, W, H, dx, dy, W, H); }
  };
  tint(NEON.ink, 0, 0);
  const o = outline;
  for (let i = 0; i < 8; i++) ctx.drawImage(b, 0, 0, W, H, x + Math.cos(i * Math.PI / 4) * o, y + Math.sin(i * Math.PI / 4) * o, W / s, H / s);
  ctx.drawImage(a, 0, 0, W, H, x, y, W / s, H / s);
  for (const [col, d] of [[NEON.cyan, 1], [NEON.mag, -1]] as [string, number][]) {
    tint(col, d * flip * rim * s, rim * s * (d > 0 ? 0.25 : 0.5));
    ctx.drawImage(b, 0, 0, W, H, x, y, W / s, H / s);
  }
}

// ---------------------------------------------------------------------------
// The cat, assembled from parts. Local units: temutom2/app/src/sim/body.ts, facing right, ground at y = 0.

export type BodyArt = 'sit' | 'loaf' | 'onLap' | 'stand' | 'walkA' | 'walkB' | 'crouch' | 'bellyUp' | 'sleep' | 'jump' | 'carried';
export const HEAD_AT: Record<BodyArt, [number, number, number]> = {
  sit: [26, -112, 30], loaf: [48, -70, 28], onLap: [50, -72, 29], stand: [56, -96, 27], walkA: [56, -96, 27], walkB: [56, -96, 27],
  crouch: [54, -44, 26], bellyUp: [-62, -38, 27], sleep: [34, -32, 22], jump: [52, -88, 24], carried: [0, -132, 26],
};
const TAIL_AT: Record<BodyArt, [number, number]> = {
  sit: [-43, -12], loaf: [-54, -11], onLap: [-54, -11], stand: [-52, -72], walkA: [-52, -72], walkB: [-52, -72],
  crouch: [-54, -24], bellyUp: [60, -14], sleep: [-50, -13], jump: [-52, -76], carried: [6, -14],
};
export interface CatArt {
  body: BodyArt;
  mouth: 'neutral' | 'scream' | 'bite' | 'eat' | 'groom';
  ears: 'forward' | 'relaxed' | 'sideways' | 'flat';
  eyes: 'half' | 'open' | 'wide' | 'dilated' | 'slowBlink' | 'closed';
  /** 1 = eyes in line (the Brain Cell is his), 0 = drifting apart */
  align: number;
  gaze?: { x: number; y: number } | null;
  tail: 'still' | 'wave' | 'hooked' | 'flick' | 'lash';
  paw?: 'swipe' | 'pat' | 'push' | 'knead' | null;
  headTilt?: number;
  headDy?: number;
  t: number;
}

function tailPath(ctx: Ctx, p: number[][]) {
  ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]);
  ctx.bezierCurveTo(p[1][0], p[1][1], p[2][0], p[2][1], p[3][0], p[3][1]);
}
function drawTail(ctx: Ctx, body: BodyArt, kind: CatArt['tail'], t: number) {
  const [ax, ay] = TAIL_AT[body], s = Math.sin;
  let p: number[][];
  switch (kind) {
    case 'hooked': p = [[ax, ay], [ax - 34, ay - 18], [ax - 30, ay - 74], [ax - 4 + s(t * 2) * 3, ay - 62]]; break;
    case 'flick': { const f = s(t * 16) * 11; p = [[ax, ay], [ax - 26, ay + 10], [ax - 42, ay - 4], [ax - 40 + f * 0.4, ay - 28 + f]]; break; }
    case 'lash': { const l = s(t * 11); p = [[ax, ay], [ax - 28 + l * 8, ay - 14 + l * 16], [ax - 46 - l * 20, ay - 40 + l * 24], [ax - 40 + l * 34, ay - 66]]; break; }
    case 'wave': { const w = s(t * 1.8) * 8; p = [[ax, ay], [ax - 30, ay + 10], [ax - 42, ay - 14 + w], [ax - 30 + w, ay - 44]]; break; }
    default: p = [[ax, ay], [ax - 26, ay + 11], [ax - 40, ay - 2], [ax - 32, ay - 32 + s(t * 1.4) * 1.5]];
  }
  if (body === 'sleep') p = [[ax, ay], [ax + 26, ay + 13], [ax + 66, ay + 13], [ax + 96, ay + 3]];
  if (body === 'bellyUp') p = [[ax, ay], [ax + 20, ay + 12], [ax + 34, ay + 2], [ax + 30 + s(t * 2) * 3, ay - 26]];
  if (body === 'carried') { const w = s(t * 3) * (kind === 'lash' ? 12 : 4); p = [[ax, ay], [ax + 4, ay + 16], [ax + 10 + w, ay + 28], [ax + 12 + w, ay + 46]]; }
  const right = ctx.getTransform().a >= 0 ? 1 : -1;
  ctx.lineCap = 'round';
  const st = (col: string, w: number, dx = 0) => { ctx.save(); ctx.translate(dx, 0); tailPath(ctx, p); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke(); ctx.restore(); };
  st(NEON.ink, 13.4); st(NEON.cyan, 11, -0.6 * right); st(NEON.mag, 10.6, 0.8 * right); st(NEON.furLo, 9.2);
  ctx.save(); ctx.lineCap = 'butt'; ctx.setLineDash([3.4, 5.6]); ctx.lineDashOffset = -14; st(NEON.stripe, 9.2); ctx.restore();
  const [ex, ey] = p[3], bx = p[2][0], by = p[2][1], l = Math.hypot(ex - bx, ey - by) || 1;
  ctx.beginPath(); ctx.moveTo(ex - ((ex - bx) / l) * 7, ey - ((ey - by) / l) * 7); ctx.lineTo(ex, ey); ctx.lineWidth = 9; ctx.strokeStyle = NEON.tip; ctx.stroke();
}

const EYE = typeof Path2D === 'undefined' ? null : new Path2D('M-44,6 C-34,-26 8,-36 42,-14 C40,18 4,34 -20,26 C-32,22 -40,14 -44,6Z');
/** Eyes, in head-picture units */
function drawEyes(ctx: Ctx, kind: CatArt['eyes'], align: number, gaze: CatArt['gaze']) {
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 62, -4);
    ctx.scale(-side, 1);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = NEON.stripe;
    if (kind === 'closed' || kind === 'slowBlink') {
      ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-42, 4); ctx.bezierCurveTo(-20, 22, 16, 22, 40, 2); ctx.stroke();
      ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-42, 4); ctx.lineTo(-54, -4); ctx.stroke();
      ctx.restore(); continue;
    }
    const big = kind === 'wide' ? 1.16 : kind === 'dilated' ? 1.08 : 1;
    ctx.scale(big, big);
    ctx.lineWidth = 13; ctx.stroke(EYE!);
    ctx.save(); ctx.clip(EYE!);
    const g = ctx.createLinearGradient(0, -36, 0, 34); g.addColorStop(0, '#1fb8a8'); g.addColorStop(1, '#c9ffb0');
    ctx.fillStyle = g; ctx.fillRect(-60, -50, 120, 100);
    const m = gaze ? Math.hypot(gaze.x, gaze.y) || 1 : 1;
    const apart = (1 - align) * 13;
    const px = ((gaze ? (gaze.x / m) * 13 : 0) + side * apart) * -side;
    const py = (gaze ? (gaze.y / m) * 8 : 0) + side * apart * 0.55;
    const [pw, ph] = { half: [8, 27], open: [9, 24], wide: [15, 24], dilated: [27, 27] }[kind];
    ctx.fillStyle = NEON.ink; ctx.beginPath(); ctx.ellipse(px, py, pw, ph, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(px - side * -7, py - 9, 5.5, 6.5, 0, 0, Math.PI * 2); ctx.fill();
    // The heavy upper lid: contempt
    const lid = { half: 2, open: -12, wide: -42, dilated: -32 }[kind];
    ctx.fillStyle = NEON.lid; ctx.beginPath(); ctx.moveTo(-70, -70); ctx.lineTo(70, -70); ctx.lineTo(70, lid + 12); ctx.lineTo(-60, lid - 14); ctx.closePath(); ctx.fill();
    ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-60, lid - 14); ctx.lineTo(60, lid + 10); ctx.stroke();
    ctx.restore();
    if (kind !== 'wide') { ctx.lineWidth = kind === 'dilated' ? 12 : 8; ctx.beginPath(); ctx.moveTo(-44, kind === 'half' ? -22 : -34); ctx.bezierCurveTo(-10, kind === 'half' ? -34 : -46, 20, -32, 46, -14); ctx.stroke(); }
    ctx.restore();
  }
}

/** The head centred on (0, 0); r is the head's radius in the current units */
export function headArt(ctx: Ctx, r: number, a: Pick<CatArt, 'mouth' | 'ears' | 'eyes' | 'align' | 'gaze'>) {
  ctx.save();
  ctx.scale(r / 140, r / 140);
  // Keep the light coming from the same sides when he faces left: the head is symmetrical, so draw it unflipped
  const g = a.gaze ? { ...a.gaze } : null;
  if (ctx.getTransform().a < 0) { ctx.scale(-1, 1); if (g) g.x = -g.x; }
  sprite(ctx, `ears-${a.ears}`, -290, -230, 580, 440);
  sprite(ctx, `head-${a.mouth}`, -290, -230, 580, 440);
  drawEyes(ctx, a.eyes, a.align, g);
  ctx.restore();
}

export function catArt(ctx: Ctx, a: CatArt) {
  const [hx, hy, hr] = HEAD_AT[a.body];
  const under = a.body !== 'sleep';
  if (under) drawTail(ctx, a.body, a.tail, a.t);
  sprite(ctx, `body-${a.body}`, -100, -130, 200, 150);
  if (!under) drawTail(ctx, a.body, a.tail, a.t);
  const front = a.body === 'sit' ? [22, -56] : a.body === 'crouch' ? [36, -22] : a.body === 'stand' ? [44, -62] : [38, -30];
  const arm = (name: 'arm-up' | 'arm-out', x: number, y: number, rot = 0) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
    if (name === 'arm-up') sprite(ctx, name, -40, -110, 100, 130); else sprite(ctx, name, -40, -50, 110, 90);
    ctx.restore();
  };
  if (a.paw === 'knead' && (a.body === 'stand' || a.body === 'walkA' || a.body === 'walkB')) {
    // Standing on someone's knees: one paw lifts, then the other
    const k = Math.sin(a.t * 6);
    arm('arm-out', 36, -40, 0.95 - Math.max(0, k) * 0.5); arm('arm-out', 26, -38, 1.05 - Math.max(0, -k) * 0.5);
  } else if (a.paw === 'knead' || a.body === 'onLap') {
    const k = a.paw === 'knead' ? Math.sin(a.t * 6) : 0;
    arm('arm-out', 4, -12 - Math.max(0, k) * 6, 0.12); arm('arm-out', 26, -10 - Math.max(0, -k) * 6, 0.12);
  }
  if (a.paw === 'pat') arm('arm-out', front[0], front[1] + 14 - Math.abs(Math.sin(a.t * 8)) * 12, 0.1);
  ctx.save();
  ctx.translate(hx, hy + (a.headDy ?? 0));
  ctx.rotate((a.headTilt ?? 0) + (a.body === 'bellyUp' ? -0.6 : a.body === 'sleep' ? 0.12 : 0));
  headArt(ctx, hr, a);
  ctx.restore();
  if (a.paw === 'push') arm('arm-out', front[0], front[1] + 4, -0.15);
  if (a.paw === 'swipe') arm('arm-up', front[0] + 14, front[1] - 4, 0.25);
}
