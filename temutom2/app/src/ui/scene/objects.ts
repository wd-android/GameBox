import { objectSprite } from './sprites';

const INK = '#12092b';

/**
 * One small, readable picture per knock-off-able object (baked by temutom-art/src/props.mjs).
 * (x, y) is the base; about 6 units tall. `broken` draws it in pieces.
 */
export function drawObject(ctx: CanvasRenderingContext2D, kind: string, x: number, y: number, opts: { broken?: boolean; outline?: boolean; rot?: number } = {}) {
  ctx.save();
  ctx.translate(x, y);
  if (opts.rot) ctx.rotate(opts.rot);
  if (opts.outline) ctx.globalAlpha = 0.35;
  if (opts.broken) {
    ctx.fillStyle = SHARD[kind] ?? '#9fb0ff';
    ctx.strokeStyle = INK; ctx.lineWidth = 0.5;
    const shards: [number, number, number][] = [[-3, -0.5, 0.4], [0.5, -1, -0.7], [3, -0.3, 1.2], [-1, -1.6, 2]];
    for (const [sx, sy, r] of shards) {
      ctx.save(); ctx.translate(sx, sy); ctx.rotate(r);
      ctx.beginPath(); ctx.moveTo(-1.2, 0.6); ctx.lineTo(0, -1); ctx.lineTo(1.3, 0.7); ctx.closePath();
      ctx.fill(); ctx.stroke(); ctx.restore();
    }
  } else objectSprite(ctx, kind, 0.1);
  ctx.restore();
}

const SHARD: Record<string, string> = {
  mug: '#5a68d8', egg: '#ffe9d2', tomato: '#ff3450', vase: '#18a7c4', photoFrame: '#8a4a9e', snowGlobe: '#4fd8ee',
  glasses: '#8df3ff', plantPot: '#e2487a', perfume: '#ff8ac8', figurine: '#bfd4ff',
};
