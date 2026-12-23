import { MATERIALS, type MaterialId } from '../render/materials';

/**
 * The view behind the cube: sky, city and palms as three pictures that slide by different amounts
 * as the cube tilts, so the scene has distance in it. Moved by the browser's compositor alone.
 */
const urls = import.meta.glob('../assets/art/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
export const artUrl = (name: string): string => urls[`../assets/art/${name}.webp`];

/** Slide at full tilt, in points: the nearer, the further */
const LAYERS = [
  ['sky', 5],
  ['city', 13],
  ['palms', 34],
] as const;

let els: HTMLElement[] = [];
let shown: MaterialId | null = null;

export function setBackdrop(id: MaterialId): void {
  const bg = document.getElementById('bg')!;
  if (!els.length) {
    els = LAYERS.map(() => document.createElement('div'));
    bg.replaceChildren(...els);
  }
  if (shown === id) return;
  shown = id;
  els.forEach((el, i) => (el.style.backgroundImage = `url(${artUrl(`${MATERIALS[id].scene}-${LAYERS[i][0]}`)})`));
}

/** x and y are the cube's tilt, −1 to 1 */
export function moveBackdrop(x: number, y: number): void {
  els.forEach((el, i) => {
    const k = LAYERS[i][1];
    el.style.transform = `translate3d(${(-x * k).toFixed(2)}px, ${(-y * k * 0.5).toFixed(2)}px, 0)`;
  });
}
