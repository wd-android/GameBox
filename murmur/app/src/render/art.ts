import { Assets, Rectangle, Texture } from 'pixi.js';
import type { SpeciesId } from '../config/tuning';

/** The painted pictures, baked by murmur/art/src/bake.mjs. */
const urls = import.meta.glob('../assets/art/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const textures = new Map<string, Texture>();

export const artUrl = (name: string): string => urls[`../assets/art/${name}.webp`];

/** Loads everything the sky needs. A picture that fails is simply not drawn; the game still runs. */
export async function loadArt(): Promise<void> {
  await Promise.all(
    Object.entries(urls).map(async ([path, src]) => {
      const name = path.slice(path.lastIndexOf('/') + 1, -5);
      if (name === 'hero') return; // the Home screen's, drawn by CSS
      try {
        // Mipmaps keep small birds and distant shapes smooth
        textures.set(name, await Assets.load<Texture>({ src, data: { autoGenerateMipmaps: true } }));
      } catch (e) {
        console.warn('Picture not loaded:', name, e);
      }
    }),
  );
}

export const art = (name: string): Texture => textures.get(name) ?? Texture.EMPTY;

const ROWS: SpeciesId[] = ['starlings', 'swallows', 'geese'];

/** One species' birds, cut from the shared sheet so that the whole flock is still one batch */
export function birdArt(species: SpeciesId): { flock: Texture; lead: Texture; stray: Texture; size: number } {
  const sheet = art('birds');
  const cell = sheet.width / 3;
  const cut = (col: number) => new Texture({ source: sheet.source, frame: new Rectangle(col * cell, ROWS.indexOf(species) * cell, cell, cell) });
  // A 64-unit bird sits in a 72-unit cell
  return { flock: cut(0), lead: cut(1), stray: cut(2), size: (cell * 64) / 72 };
}
