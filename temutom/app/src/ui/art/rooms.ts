import type { RoomId } from '../../sim/types';
import { sprite } from './sprites';

/**
 * Room backgrounds: night in a neon city, baked by temutom-art/src/rooms.mjs on the coordinates in
 * content/rooms.ts. Kept darker than the cat so that he stays the brightest thing on screen.
 */
export interface RoomVisualState { doors: Record<string, boolean>; bowlFull: boolean; night: boolean; seated: Set<string> }

/** The part of each room that changes when its door opens: x, y, w, h (DOOR in rooms.mjs) */
const DOOR: Record<RoomId, [string, number, number, number, number]> = {
  kitchen: ['back', 80, 23, 20, 42],
  living: ['hall', 80, 11, 20, 40],
  study: ['study', 80, 45, 20, 36],
  bedroom: ['bed', 0, 31, 18, 41],
  hallway: ['front', 0, 12, 28, 50],
};

export function drawRoomBack(ctx: CanvasRenderingContext2D, id: RoomId, v: RoomVisualState) {
  ctx.fillStyle = '#14123c';
  ctx.fillRect(0, 0, 100, 130);
  sprite(ctx, `room-${id}`, 0, 0, 100, 130);
  const [door, x, y, w, h] = DOOR[id];
  if (v.doors[door]) sprite(ctx, `door-${id}`, x, y, w, h);
  if (v.night) { ctx.fillStyle = 'rgba(8,5,38,0.28)'; ctx.fillRect(0, 0, 100, 130); }
}
