import { STRINGS as S } from '../config/strings';
import { TUNING } from '../config/tuning';

/** The two cube materials in v1 (§3), each with its own time of day. The ids are kept in saves. */
export type MaterialId = 'violet' | 'neon';

export interface CubeMaterial {
  id: MaterialId;
  name: string;
  price: number;
  /** Backdrop pictures: <scene>-sky, -city and -palms in src/assets/art */
  scene: 'sunset' | 'night';
  /** Two ends of a gradient across each face */
  floor: [string, string];
  floorRoughness: number;
  grout: string;
  checker: string;
  /** The colour shadows gather to */
  shade: string;
  wallFoot: number;
  wallTop: number;
  wallRoughness: number;
  neonRim: string;
  neonInner: string;
  /** Neon along the inner walls as well as the rim */
  neonWalls: boolean;
  gate: string;
  trail: number;
  light: { sun: number; sunPower: number; from: [number, number, number]; rim: number; rimPower: number; fill: number; fillPower: number; skyDome: number; ground: number; dome: number; reflections: number };
  env: { sky: [number, string][]; city: string; window: string };
}

export const MATERIALS: Record<MaterialId, CubeMaterial> = {
  violet: {
    id: 'violet',
    name: S.materials.violet,
    price: 0,
    scene: 'sunset',
    floor: ['#3fe6da', '#19b4cc'],
    floorRoughness: 0.42,
    grout: 'rgba(225,255,250,0.28)',
    checker: 'rgba(0,30,80,0.13)',
    shade: '#1c0a5e',
    wallFoot: 0xb52a86,
    wallTop: 0xffe6d2,
    wallRoughness: 0.46,
    neonRim: '#ff4fa3',
    neonInner: '#ffd27a',
    neonWalls: false,
    gate: '#fff06a',
    trail: 0xfff3c0,
    light: { sun: 0xffcf9a, sunPower: 5.2, from: [-7, 8, 4.2], rim: 0xff2f92, rimPower: 2.6, fill: 0x6a48ff, fillPower: 1.5, skyDome: 0xc9b6ff, ground: 0xff6a94, dome: 1.25, reflections: 0.55 },
    env: { sky: [[0, '#f2f0ff'], [0.16, '#c9c2ff'], [0.3, '#f08ac0'], [0.38, '#ff5a5a'], [0.5, '#ffc56a'], [0.53, '#d9548a'], [0.72, '#3a1668'], [1, '#12a0b0']], city: '#3a1558', window: '#ffe08a' },
  },
  neon: {
    id: 'neon',
    name: S.materials.neon,
    price: TUNING.MATERIAL_PRICE,
    scene: 'night',
    floor: ['#4a35b8', '#2b1f8a'],
    floorRoughness: 0.2,
    grout: 'rgba(150,130,255,0.16)',
    checker: 'rgba(120,100,255,0.10)',
    shade: '#05021c',
    wallFoot: 0x1a0d52,
    wallTop: 0x7b4dff,
    wallRoughness: 0.3,
    neonRim: '#ff3fa8',
    neonInner: '#2fe9ff',
    neonWalls: true,
    gate: '#fff06a',
    trail: 0x9ffcff,
    light: { sun: 0xa9b8ff, sunPower: 4.2, from: [6, 9, 3.4], rim: 0xff2fa0, rimPower: 2.6, fill: 0x18c8ff, fillPower: 1.3, skyDome: 0x7a5cff, ground: 0xff3fa0, dome: 1.1, reflections: 0.8 },
    env: { sky: [[0, '#e6ecff'], [0.16, '#8f9cff'], [0.32, '#8a3ae0'], [0.45, '#c02f9a'], [0.51, '#ff6ab8'], [0.54, '#4a1a80'], [0.8, '#0a0628'], [1, '#0d5a80']], city: '#0d0628', window: '#7ff3ff' },
  },
};

export const MATERIAL_ORDER: MaterialId[] = ['violet', 'neon'];
