import type { PlaceId } from '../../sim/types';
import { sprite } from './sprites';

/**
 * First-person backgrounds (§5.4): what the player sees from where they stand or sit, at night in a
 * neon city. Baked by temutom-art/src/places.mjs on the coordinates in content/places.ts, and kept
 * darker than the cat so he is always the brightest thing.
 */
export interface PlaceVisual { doorOpen: number; night: boolean; cupboardOpen: boolean; lidClosed: boolean }

/** The part of each place that changes when its door opens: x, y, w, h (DOOR in places.mjs) */
const DOOR: Partial<Record<PlaceId, [number, number, number, number]>> = {
  kitchen: [270, 170, 120, 322], study: [270, 160, 120, 336], bedroom: [0, 160, 118, 336], hallway: [10, 130, 212, 440],
};

export function drawPlace(ctx: CanvasRenderingContext2D, id: PlaceId, v: PlaceVisual) {
  ctx.fillStyle = '#14123c';
  ctx.fillRect(0, 0, 390, 810);
  sprite(ctx, `place-${id}`, 0, 0, 390, 810);
  const d = DOOR[id];
  if (d && v.doorOpen > 0.01) {
    const a = ctx.globalAlpha;
    ctx.globalAlpha = a * Math.min(1, v.doorOpen);
    sprite(ctx, `door-${id}`, ...d);
    ctx.globalAlpha = a;
  }
  if (id === 'kitchen' && v.cupboardOpen) sprite(ctx, 'cupboard', 0, 110, 184, 196);
  if (id === 'study' && v.lidClosed) sprite(ctx, 'lid', 56, 424, 280, 310);
  if (v.night) { ctx.fillStyle = 'rgba(8,5,38,0.3)'; ctx.fillRect(0, 0, 390, 810); }
}
