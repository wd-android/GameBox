import { Container, Graphics, Particle, ParticleContainer, Sprite, Texture, TilingSprite } from 'pixi.js';
import { TUNING, type SpeciesId } from '../config/tuning';
import type { Flight, Point } from '../sim/flight';
import { cloudX } from '../world/chunk';
import { art, birdArt } from './art';

/**
 * Draws the sky (§10) in gouache: a painted backdrop, two towers that slide past more slowly than
 * the hazards, dark birds with a chartreuse edge drawn as one batch with their own wobble and
 * wing-beat, a ripple down the ribbon on sharp turns, hazards, hawk shadows, roost trees, the
 * leader's bright trace, and short effects. Appearance only. The pictures come from murmur/art.
 *
 * Colour carries meaning: chartreuse is your flock, amber is good for you, coral is danger.
 */

interface Fx {
  kind: 'feather' | 'ring' | 'spark';
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  rot: number;
  colour: number;
}

const WARN = 0xff5b45;
const DARK = 0x050f13;
const LIME = 0xc8ec1e;
const AMBER = 0xffc21a;
/** The towers move at this share of the sky's speed, so they never read as something to dodge. */
const PARALLAX = 0.35;
const TOWER_ALPHA = 0.62;
/** Picture sizes in tiles, set by the frames in murmur/art/src/bake.mjs */
const FRAME = { cloud: 2.2, hawk: 2.5 / 1.3, tree: 4.1 };

export class SkyView {
  readonly root = new Container();
  private bg = new Sprite();
  private towers = new TilingSprite({ texture: Texture.EMPTY });
  private world = new Container();
  private hazardLayer = new Container();
  private dyn = new Graphics();
  private markLayer = new Container();
  private screenFx = new Graphics();
  private birdLayer: ParticleContainer;
  private strayLayer: ParticleContainer;
  private birds: ReturnType<typeof birdArt>;
  private particles: Particle[] = [];
  private strayParticles = new Map<number, Particle>();
  private hazardGfx = new Map<number, Container>();
  private treeGfx = new Map<number, Sprite>();
  private hawkGfx = new Map<number, Sprite>();
  private fx: Fx[] = [];
  private turnHistory: number[] = [];
  private lastHeading = 0;
  private time = 0;
  private murmurBlend = 0;

  scale = 32;
  offX = 0;
  width = 390;
  height = 844;
  reducedMotion = false;
  /** Show the looping arrow round the first tree (first launch). */
  tutorialTreeArrow = false;
  /** The drawn path, and the one being drawn, in world tiles. */
  path: Point[] = [];
  drawing: Point[] = [];

  constructor(species: SpeciesId) {
    this.birds = birdArt(species);
    this.birdLayer = new ParticleContainer({ dynamicProperties: { position: true, rotation: true, vertex: true, color: false, uvs: false } });
    this.strayLayer = new ParticleContainer({ dynamicProperties: { position: true, rotation: true, vertex: true, color: false, uvs: false } });
    this.towers.alpha = TOWER_ALPHA;
    this.world.addChild(this.hazardLayer, this.dyn, this.markLayer);
    this.root.addChild(this.bg, this.towers, this.world, this.strayLayer, this.birdLayer, this.screenFx);
  }

  setSky(id: string): void {
    this.bg.texture = art(`sky-${id}`);
    this.towers.texture = art(`towers-${id}`);
    this.drawBackground();
  }

  layout(w: number, h: number): void {
    this.width = w;
    this.height = h;
    this.scale = Math.min(w / TUNING.SKY_W, h / TUNING.SKY_H);
    this.offX = (w - TUNING.SKY_W * this.scale) / 2;
    this.drawBackground();
  }

  private drawBackground(): void {
    const { width: w, height: h } = this;
    const k = Math.max(w / this.bg.texture.width, h / this.bg.texture.height);
    this.bg.scale.set(k);
    this.bg.position.set((w - this.bg.texture.width * k) / 2, h - this.bg.texture.height * k);
    this.towers.width = w;
    this.towers.height = h;
    this.towers.tileScale.set(w / this.towers.texture.width);
  }

  /** World tiles → screen px. */
  toScreen(p: Point, camY: number): Point {
    return { x: this.offX + p.x * this.scale, y: this.height - (p.y - camY) * this.scale };
  }

  toWorld(px: number, py: number, camY: number): Point {
    return { x: (px - this.offX) / this.scale, y: camY + (this.height - py) / this.scale };
  }

  reset(): void {
    for (const g of this.hazardGfx.values()) g.destroy();
    this.hazardGfx.clear();
    for (const g of this.treeGfx.values()) g.destroy();
    this.treeGfx.clear();
    for (const g of this.hawkGfx.values()) g.destroy();
    this.hawkGfx.clear();
    this.strayLayer.removeParticles();
    this.strayParticles.clear();
    this.birdLayer.removeParticles();
    this.particles = [];
    this.fx = [];
    this.turnHistory = [];
  }

  // ── Effects triggered by the game ─────────────────────────

  feathers(at: Point, count: number): void {
    for (let i = 0; i < Math.min(30, 4 + count * 3); i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 1 + Math.random() * 2.5;
      this.fx.push({ kind: 'feather', x: at.x, y: at.y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0, max: 0.9 + Math.random() * 0.4, rot: a, colour: DARK });
    }
  }

  flash(at: Point, colour = LIME): void {
    this.fx.push({ kind: 'ring', x: at.x, y: at.y, vx: 0, vy: 0, life: 0, max: 0.35, rot: 0, colour });
  }

  sparks(at: Point, colour = AMBER): void {
    for (let i = 0; i < 26; i++) {
      const a = (i / 26) * Math.PI * 2;
      this.fx.push({ kind: 'spark', x: at.x, y: at.y, vx: Math.cos(a) * 3, vy: Math.sin(a) * 3, life: 0, max: 0.8, rot: 0, colour });
    }
  }

  // ── Every frame ───────────────────────────────────────────

  render(f: Flight, dt: number): void {
    this.time += dt;
    const s = this.scale;
    const camY = f.camY;
    this.world.position.set(this.offX, this.height + camY * s);
    this.world.scale.set(s, -s);
    this.towers.tilePosition.y = camY * s * PARALLAX;
    this.syncHazards(f);
    this.drawDynamic(f);
    this.drawStrays(f);
    this.drawBirds(f, dt);
    this.drawFx(dt, camY);
  }

  private syncHazards(f: Flight): void {
    const alive = new Set<number>();
    for (const c of f.clouds) {
      alive.add(c.id);
      let g = this.hazardGfx.get(c.id);
      if (!g) {
        // A storm cloud: the coral edge sits on the radius that bites.
        g = picture(`cloud-${c.id % 3}`, c.r * FRAME.cloud);
        this.hazardLayer.addChild(g);
        this.hazardGfx.set(c.id, g);
      }
      g.position.set(cloudX(c, f.t), c.baseY + c.y);
    }
    for (const w of f.wires) {
      alive.add(w.id);
      if (this.hazardGfx.has(w.id)) continue;
      const g = new Graphics();
      for (const [a, b] of w.spans) {
        g.moveTo(a, w.y).lineTo(b, w.y).stroke({ color: WARN, width: 0.17 });
        g.moveTo(a, w.y).lineTo(b, w.y).stroke({ color: DARK, width: 0.08 });
        // Insulators, so that a wire is a shape and not only a colour
        for (let x = Math.ceil(a / 1.5) * 1.5; x <= b; x += 1.5) g.rect(x - 0.05, w.y - 0.13, 0.1, 0.26).fill({ color: DARK });
      }
      this.hazardLayer.addChild(g);
      this.hazardGfx.set(w.id, g);
    }
    for (const p of f.pylons) {
      alive.add(p.id);
      if (this.hazardGfx.has(p.id)) continue;
      const g = picture('post', p.w, p.h);
      g.position.set(p.x + p.w / 2, p.y + p.h / 2);
      this.hazardLayer.addChild(g);
      this.hazardGfx.set(p.id, g);
    }
    for (const t of f.thermals) {
      alive.add(t.id);
      if (this.hazardGfx.has(t.id)) continue;
      const g = picture('thermal', t.w, t.h);
      g.position.set(t.x + t.w / 2, t.y + t.h / 2);
      this.hazardLayer.addChildAt(g, 0);
      this.hazardGfx.set(t.id, g);
    }
    for (const [id, g] of this.hazardGfx) {
      if (alive.has(id)) continue;
      g.destroy();
      this.hazardGfx.delete(id);
    }
  }

  /** Trees, hawk shadows, the leader's trace and the drawn path: redrawn each frame. */
  private drawDynamic(f: Flight): void {
    const g = this.dyn.clear();
    // Roost trees.
    for (const t of f.trees) {
      const lit = t.banked;
      const inside = Math.hypot(f.leader.x - t.x, f.leader.y - t.y) <= TUNING.TREE_RADIUS;
      const dashes = 28;
      const spin = this.reducedMotion ? 0 : this.time * 0.4;
      for (let k = 0; k < dashes; k += 2) {
        const a0 = (k / dashes) * Math.PI * 2 + spin;
        const a1 = ((k + 1) / dashes) * Math.PI * 2 + spin;
        g.moveTo(t.x + Math.cos(a0) * TUNING.TREE_RADIUS, t.y + Math.sin(a0) * TUNING.TREE_RADIUS)
          .arc(t.x, t.y, TUNING.TREE_RADIUS, a0, a1)
          .stroke({ color: lit ? AMBER : DARK, width: lit ? 0.12 : 0.08, alpha: lit ? 1 : 0.55 });
      }
      if (inside && !lit && Math.abs(t.sum) > 0.05) {
        const a0 = t.last! - t.sum;
        for (const [color, width] of [
          [DARK, 0.34],
          [LIME, 0.2],
        ])
          g.moveTo(t.x + Math.cos(a0) * TUNING.TREE_RADIUS, t.y + Math.sin(a0) * TUNING.TREE_RADIUS)
            .arc(t.x, t.y, TUNING.TREE_RADIUS, a0, t.last!, t.sum < 0)
            .stroke({ color, width });
      }
      // The tree itself; its lanterns come on once banked.
      let pic = this.treeGfx.get(t.id);
      if (!pic) {
        pic = picture('tree', FRAME.tree);
        this.hazardLayer.addChild(pic);
        this.treeGfx.set(t.id, pic);
      }
      pic.position.set(t.x, t.y + 0.25);
      const want = art(lit ? 'tree-lit' : 'tree');
      if (pic.texture !== want) pic.texture = want;
      if (this.tutorialTreeArrow && !lit) {
        const r = TUNING.TREE_RADIUS + 0.6;
        const a0 = this.time * 1.5;
        g.moveTo(t.x + Math.cos(a0) * r, t.y + Math.sin(a0) * r).arc(t.x, t.y, r, a0, a0 + Math.PI * 1.5).stroke({ color: DARK, width: 0.3 });
        g.moveTo(t.x + Math.cos(a0) * r, t.y + Math.sin(a0) * r).arc(t.x, t.y, r, a0, a0 + Math.PI * 1.5).stroke({ color: LIME, width: 0.16 });
        const ah = a0 + Math.PI * 1.5;
        const hx = t.x + Math.cos(ah) * r;
        const hy = t.y + Math.sin(ah) * r;
        const tx = -Math.sin(ah);
        const ty = Math.cos(ah);
        g.poly([hx + tx * 0.5, hy + ty * 0.5, hx + Math.cos(ah) * 0.35, hy + Math.sin(ah) * 0.35, hx - Math.cos(ah) * 0.35, hy - Math.sin(ah) * 0.35]).fill({ color: LIME }).stroke({ color: DARK, width: 0.07 });
      }
    }
    sweep(this.treeGfx, f.trees);
    // Hawk shadows: fixed to the sky, darkening as the dive comes.
    for (const h of f.hawks) {
      const k = 1 - h.left / h.total;
      const { x, y } = h.spot;
      const R = TUNING.HAWK_RADIUS;
      g.poly(ring(x, y, R)).fill({ color: DARK, alpha: 0.12 + 0.5 * k });
      g.poly(ring(x, y, R)).stroke({ color: WARN, width: 0.1, alpha: 0.6 + 0.4 * k });
      // Sights closing in: a shape as well as a colour
      const gap = R + 0.55 * (1 - k);
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        g.moveTo(x + dx * gap, y + dy * gap).lineTo(x + dx * (gap + 0.35), y + dy * (gap + 0.35)).stroke({ color: WARN, width: 0.12 });
      // The hawk itself, closing in from above.
      let pic = this.hawkGfx.get(h.id);
      if (!pic) {
        pic = picture('hawk', FRAME.hawk, (FRAME.hawk * 170) / 250);
        // It dives down the screen, so head first
        pic.scale.y *= -1;
        this.markLayer.addChild(pic);
        this.hawkGfx.set(h.id, pic);
      }
      pic.position.set(x, y + (1 - k) * 6);
      pic.alpha = 0.35 + 0.65 * k;
    }
    sweep(this.hawkGfx, f.hawks);
    // The leader's bright trace.
    const tr = f.trail;
    const head = tr.length - 1;
    for (let i = head; i > 0 && tr[head].s - tr[i].s < 3.5; i--) {
      const a = 1 - (tr[head].s - tr[i].s) / 3.5;
      g.moveTo(tr[i - 1].x, tr[i - 1].y).lineTo(tr[i].x, tr[i].y).stroke({ color: LIME, width: 0.12, alpha: 0.9 * a });
    }
    // A drawn path: a faint dotted trail ahead of the leader.
    const dots = (pts: Point[], alpha: number) => {
      let acc = 0;
      for (let i = 1; i < pts.length; i++) {
        acc += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
        if (acc >= 0.35) {
          acc = 0;
          g.circle(pts[i].x, pts[i].y, 0.1).fill({ color: DARK, alpha });
          g.circle(pts[i].x, pts[i].y, 0.06).fill({ color: LIME, alpha });
        }
      }
    };
    dots(this.path, 0.75);
    dots(this.drawing, 1);
  }

  private drawStrays(f: Flight): void {
    const alive = new Set<number>();
    for (const st of f.strays) {
      alive.add(st.id);
      let p = this.strayParticles.get(st.id);
      if (!p) {
        p = new Particle({ texture: this.birds.stray, anchorX: 0.5, anchorY: 0.5 });
        this.strayLayer.addParticle(p);
        this.strayParticles.set(st.id, p);
      }
      const sp = this.toScreen(st, f.camY);
      const bob = this.reducedMotion ? 0 : Math.sin(this.time * 3 + st.id) * 2;
      p.x = sp.x;
      p.y = sp.y + bob;
      const sc = (this.scale * 0.95) / this.birds.size;
      p.scaleX = sc * (0.8 + 0.25 * Math.sin(this.time * 9 + st.id));
      p.scaleY = sc;
    }
    for (const [id, p] of this.strayParticles) {
      if (alive.has(id)) continue;
      this.strayLayer.removeParticle(p);
      this.strayParticles.delete(id);
    }
  }

  private drawBirds(f: Flight, dt: number): void {
    const n = f.birds.length;
    while (this.particles.length < n) {
      const p = new Particle({ texture: this.particles.length ? this.birds.flock : this.birds.lead, anchorX: 0.5, anchorY: 0.5 });
      this.particles.push(p);
      this.birdLayer.addParticle(p);
    }
    while (this.particles.length > n) this.birdLayer.removeParticle(this.particles.pop()!);
    // Turn rate history, for the ripple that runs down the ribbon.
    const heading = Math.atan2(f.vel.y, f.vel.x);
    let d = heading - this.lastHeading;
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    this.lastHeading = heading;
    this.turnHistory.unshift(Math.max(-0.3, Math.min(0.3, d)));
    if (this.turnHistory.length > 240) this.turnHistory.pop();
    // Murmuration: the flock swirls into a ball.
    this.murmurBlend += ((f.murmuring ? 1 : 0) - this.murmurBlend) * Math.min(1, dt * 6);
    const s = this.scale;
    const sz = (s * 0.68) / this.birds.size;
    for (let i = 0; i < n; i++) {
      let b = f.birds[i];
      const next = i > 0 ? f.birds[i - 1] : { x: b.x, y: b.y + 1 };
      let rot = Math.atan2(-(next.y - b.y), next.x - b.x) + Math.PI / 2;
      if (!this.reducedMotion) {
        // Personal wobble, and a ripple travelling down the ribbon after a sharp turn.
        const ripple = (this.turnHistory[Math.min(this.turnHistory.length - 1, i * 2)] ?? 0) * 2.2;
        const wob = Math.sin(this.time * 2.3 + i * 1.7) * 0.05;
        b = { x: b.x + ripple + wob, y: b.y + Math.cos(this.time * 2.9 + i) * 0.04 };
      }
      if (this.murmurBlend > 0.01) {
        const a = this.time * 3 + i * 2.399;
        const rad = 0.3 + 1.2 * Math.sqrt((i % 37) / 37);
        const ball = { x: f.leader.x + Math.cos(a) * rad, y: f.leader.y - 1 + Math.sin(a * 1.3) * rad * 0.8 };
        b = { x: b.x + (ball.x - b.x) * this.murmurBlend, y: b.y + (ball.y - b.y) * this.murmurBlend };
        rot = a;
      }
      const p = this.particles[i];
      const sp = this.toScreen(b, f.camY);
      p.x = sp.x;
      p.y = sp.y;
      p.rotation = rot;
      const beat = this.reducedMotion ? 1 : 0.65 + 0.35 * Math.abs(Math.sin(this.time * 11 + i * 0.9));
      p.scaleX = sz * (i === 0 ? 1.4 : 1) * beat;
      p.scaleY = sz * (i === 0 ? 1.4 : 1);
    }
  }

  private drawFx(dt: number, camY: number): void {
    const g = this.screenFx.clear();
    const s = this.scale;
    this.fx = this.fx.filter((e) => (e.life += dt) < e.max);
    for (const e of this.fx) {
      const k = e.life / e.max;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      if (e.kind === 'feather') e.vy -= 1.5 * dt;
      const p = this.toScreen(e, camY);
      if (e.kind === 'ring') g.circle(p.x, p.y, s * (0.2 + 1.2 * k)).stroke({ color: e.colour, width: 4, alpha: 1 - k });
      else if (e.kind === 'spark') g.circle(p.x, p.y, 4 * (1 - k)).fill({ color: e.colour, alpha: 1 - k });
      else {
        const ang = e.rot + k * 6;
        g.ellipse(p.x, p.y, 4, 1.6).fill({ color: e.colour, alpha: 1 - k });
        void ang;
      }
    }
  }
}

/** A picture centred on its position. The world's y axis points up, so pictures are turned over. */
function picture(name: string, w: number, h = w): Sprite {
  const p = new Sprite(art(name));
  p.anchor.set(0.5);
  p.scale.set(w / p.texture.width, -h / p.texture.height);
  return p;
}

/** A smooth circle: the world is drawn in tiles, too small a unit for Pixi's own to look round */
function ring(x: number, y: number, r: number): number[] {
  return Array.from({ length: 96 }, (_, i) => (i % 2 ? y + Math.sin((i >> 1) * (Math.PI / 24)) * r : x + Math.cos((i >> 1) * (Math.PI / 24)) * r));
}

/** Drops the pictures of things that have left the sky */
function sweep(pics: Map<number, Sprite>, alive: { id: number }[]): void {
  for (const [id, p] of pics) {
    if (alive.some((a) => a.id === id)) continue;
    p.destroy();
    pics.delete(id);
  }
}
