import * as THREE from 'three';
import { TUNING } from '../config/tuning';
import { cellCol, cellFace, cellRow } from '../maze/topology';
import type { Cube } from '../maze/generator';
import type { FaceWalls } from '../physics/walls';
import type { CubeMaterial } from './materials';

/**
 * Pictures and surroundings made in code for the cube: what its metal reflects, and the shading
 * painted into each floor. Appearance only.
 */

/** A sunset (or a neon night) all round the cube, for the ball and the glossy walls to reflect. */
export function skyEnvironment(renderer: THREE.WebGLRenderer, m: CubeMaterial): THREE.Texture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const g = c.getContext('2d')!;
  const sky = g.createLinearGradient(0, 0, 0, 512);
  m.env.sky.forEach(([at, col]) => sky.addColorStop(at, col));
  g.fillStyle = sky;
  g.fillRect(0, 0, 1024, 512);
  // A skyline round the horizon, so that reflections have shapes in them
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let x = 0; x < 1024; ) {
    const w = 14 + rnd() * 34;
    const h = 14 + rnd() * 52;
    g.fillStyle = m.env.city;
    g.fillRect(x, 268 - h, w, h);
    g.fillStyle = m.env.window;
    for (let i = 0; i < 6; i++) if (rnd() < 0.6) g.fillRect(x + 3 + rnd() * (w - 8), 268 - h + 4 + rnd() * (h - 8), 3, 3);
    x += w + rnd() * 16;
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  const parts: { dispose(): void }[] = [tex];
  const add = (geo: THREE.BufferGeometry, col: THREE.ColorRepresentation | THREE.Texture, power: number, at: [number, number, number]) => {
    const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    if (col instanceof THREE.Texture) mat.map = col;
    else mat.color.set(col).multiplyScalar(power);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(...at);
    mesh.lookAt(0, 0, 0);
    scene.add(mesh);
    parts.push(geo, mat);
    return mesh;
  };
  add(new THREE.SphereGeometry(40, 48, 24), tex, 1, [0, 0, 0]).rotation.set(0, 0, 0);
  // Brighter than white: the sun, a broad soft light overhead and a strip of neon to each side
  add(new THREE.CircleGeometry(4.2, 32), m.light.sun, 34, [-24, 20, 10]);
  add(new THREE.PlaneGeometry(26, 7), 0xffffff, 4.5, [4, 30, 6]);
  add(new THREE.PlaneGeometry(1.4, 22), m.light.rim, 11, [28, 8, 4]);
  add(new THREE.PlaneGeometry(1, 18), m.light.fill, 8, [-27, 4, -10]);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const out = pmrem.fromScene(scene, 0.012).texture;
  pmrem.dispose();
  parts.forEach((p) => p.dispose());
  return out;
}

/** Fixed pseudo-random numbers, so a cube looks the same each time it is built */
function dice(seed: number): () => number {
  let s = seed * 7919 + 13;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

/**
 * One face's floor: tiles, light spilling from the neon, and the soft darkness that gathers at the
 * foot of every wall and round every hole. That last part is what makes the walls look planted.
 * Drawn with stacked strokes, because blurred drawing is not available in every phone's web view.
 */
export function floorTexture(cube: Cube, face: number, walls: FaceWalls, m: CubeMaterial, anisotropy: number): THREE.CanvasTexture {
  const n = cube.n;
  const px = n <= 4 ? 192 : 144;
  const c = document.createElement('canvas');
  c.width = c.height = n * px;
  const g = c.getContext('2d')!;
  // Work in cells with y up, as the maze does
  g.setTransform(px, 0, 0, -px, 0, n * px);
  const r = dice(face + 1);
  const base = g.createLinearGradient(0, n, n, 0);
  base.addColorStop(0, m.floor[0]);
  base.addColorStop(1, m.floor[1]);
  g.fillStyle = base;
  g.fillRect(0, 0, n, n);
  // Small tiles, each a slightly different tone, under a faint checker that marks the cells
  const q = 4;
  for (let i = 0; i < n * q; i++)
    for (let j = 0; j < n * q; j++) {
      const v = r();
      g.fillStyle = v < 0.5 ? `rgba(0,10,50,${0.09 * (1 - v)})` : `rgba(255,255,255,${0.13 * (v - 0.5)})`;
      g.fillRect(i / q, j / q, 1 / q, 1 / q);
    }
  g.lineWidth = 0.014;
  g.strokeStyle = m.grout;
  g.beginPath();
  for (let i = 0; i <= n * q; i++) {
    g.moveTo(i / q, 0);
    g.lineTo(i / q, n);
    g.moveTo(0, i / q);
    g.lineTo(n, i / q);
  }
  g.stroke();
  for (let i = 0; i < n; i++)
    for (let j = 0; j < n; j++)
      if ((i + j) % 2) {
        g.fillStyle = m.checker;
        g.fillRect(i, j, 1, 1);
      }
  const soft = (path: () => void, col: string, from: number, to: number, steps: number, alpha: number) => {
    g.lineCap = 'round';
    g.strokeStyle = col;
    for (let i = 0; i < steps; i++) {
      g.globalAlpha = alpha;
      g.lineWidth = from + ((to - from) * i) / (steps - 1);
      g.beginPath();
      path();
      g.stroke();
    }
    g.globalAlpha = 1;
  };
  const rim = (s: { ax: number; ay: number; bx: number; by: number }) => (s.ax === s.bx && (s.ax === 0 || s.ax === n)) || (s.ay === s.by && (s.ay === 0 || s.ay === n));
  const trace = (pick: (s: FaceWalls['segments'][number]) => boolean) => () => {
    for (const s of walls.segments)
      if (pick(s)) {
        g.moveTo(s.ax, s.ay);
        g.lineTo(s.bx, s.by);
      }
  };
  // Neon spill first, then the darkness on top of it
  g.globalCompositeOperation = 'lighter';
  soft(trace(rim), m.neonRim, 1.1, 0.3, 12, 0.022);
  if (m.neonWalls) soft(trace((s) => !rim(s)), m.neonInner, 0.95, 0.25, 10, 0.026);
  g.globalCompositeOperation = 'source-over';
  soft(trace(() => true), m.shade, 0.66, 0.14, 16, 0.042);
  const spots = (cells: number[]) => cells.filter((k) => cellFace(n, k) === face).map((k) => [cellCol(n, k) + 0.5, cellRow(n, k) + 0.5]);
  for (const [x, y] of spots(cube.holes)) {
    for (let i = 0; i < 12; i++) {
      g.globalAlpha = 0.07;
      g.fillStyle = m.shade;
      g.beginPath();
      g.arc(x, y, 0.5 - i * 0.016, 0, Math.PI * 2);
      g.fill();
    }
    g.globalAlpha = 1;
  }
  const lamp = (x: number, y: number, rad: number, col: string, a: number) => {
    const l = g.createRadialGradient(x, y, 0, x, y, rad);
    l.addColorStop(0, col);
    l.addColorStop(1, 'rgba(0,0,0,0)');
    g.globalCompositeOperation = 'lighter';
    g.globalAlpha = a;
    g.fillStyle = l;
    g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
    g.globalAlpha = 1;
    g.globalCompositeOperation = 'source-over';
  };
  for (const [x, y] of spots([cube.finish])) lamp(x, y, 0.95, '#ffb347', 0.85);
  // Gates: light through the opening, and road-paint arrows pointing out of it
  for (const gate of cube.gates)
    for (const [cell, side] of [
      [gate.cellA, gate.sideA],
      [gate.cellB, gate.sideB],
    ]) {
      if (cellFace(n, cell) !== face) continue;
      const dx = [1, 0, -1, 0][side];
      const dy = [0, 1, 0, -1][side];
      const x = cellCol(n, cell) + 0.5;
      const y = cellRow(n, cell) + 0.5;
      lamp(x + dx * 0.45, y + dy * 0.45, 0.95, m.gate, 0.8);
      g.strokeStyle = '#ffffff';
      g.lineJoin = 'miter';
      g.lineCap = 'butt';
      g.lineWidth = 0.075;
      for (const k of [-0.2, 0.0]) {
        g.globalAlpha = k ? 0.55 : 0.95;
        g.beginPath();
        g.moveTo(x + dx * k + dy * 0.2, y + dy * k + dx * 0.2);
        g.lineTo(x + dx * (k + 0.17), y + dy * (k + 0.17));
        g.lineTo(x + dx * k - dy * 0.2, y + dy * k - dx * 0.2);
        g.stroke();
      }
      g.globalAlpha = 1;
    }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anisotropy;
  return t;
}

/** A flat face with round openings cut in it, so that holes have real depth behind them */
export function floorGeometry(n: number, holes: [number, number, number][]): THREE.ShapeGeometry {
  const s = new THREE.Shape([new THREE.Vector2(0, 0), new THREE.Vector2(n, 0), new THREE.Vector2(n, n), new THREE.Vector2(0, n)]);
  for (const [x, y, r] of holes) {
    const h = new THREE.Path();
    h.absarc(x, y, r, 0, Math.PI * 2, true);
    s.holes.push(h);
  }
  const g = new THREE.ShapeGeometry(s, 24);
  const uv = g.getAttribute('uv') as THREE.BufferAttribute;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) / n, uv.getY(i) / n);
  return g;
}

/** Shades a shape from one colour at its foot to another at its top */
export function shadeByHeight(g: THREE.BufferGeometry, y0: number, y1: number, foot: THREE.ColorRepresentation, top: THREE.ColorRepresentation, curve = 1): void {
  const pos = g.getAttribute('position');
  const a = new THREE.Color(foot);
  const b = new THREE.Color(top);
  const c = new THREE.Color();
  const out = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const k = Math.min(1, Math.max(0, (pos.getY(i) - y0) / (y1 - y0)));
    c.lerpColors(a, b, Math.pow(k, curve)).toArray(out, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(out, 3));
}

/** The soft dark spot where the ball touches the floor */
export function contactTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  const l = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  l.addColorStop(0, 'rgba(10,2,40,0.95)');
  l.addColorStop(0.35, 'rgba(10,2,40,0.6)');
  l.addColorStop(1, 'rgba(10,2,40,0)');
  g.fillStyle = l;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

export const PIT_DEPTH = 0.85;
/** The finish cup is as deep as the ball sinks when it settles */
export const CUP_DEPTH = 0.13;
export const RIMS = { hole: TUNING.HOLE_RADIUS, cup: TUNING.FINISH_RADIUS };
