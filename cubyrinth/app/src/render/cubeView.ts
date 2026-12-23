import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { TUNING, type BallId } from '../config/tuning';
import type { Cube } from '../maze/generator';
import { NORMALS, U_AXES, V_AXES, cellCol, cellFace, cellRow, type Vec3 } from '../maze/topology';
import type { Mat3 } from '../physics/orientation';
import type { BallSim } from '../physics/sim';
import { buildFaceWalls } from '../physics/walls';
import { CUP_DEPTH, PIT_DEPTH, RIMS, contactTexture, floorGeometry, floorTexture, shadeByHeight, skyEnvironment } from './look';
import { MATERIALS, type CubeMaterial, type MaterialId } from './materials';

/**
 * Draws the cube (§8): tiled floors, bevelled walls with neon along the rim, gate openings, holes
 * and a finish cup with real depth, the ball, and a fading trail. The cube is drawn tilted by
 * t × 15° so what the player sees matches what the ball feels. Drawing only – reads the
 * simulation, never changes it.
 *
 * Depth comes from the light: one low sun with real shadows, a cool fill from the front, a pink rim
 * light from the side, and shading painted into the foot of every wall (look.ts).
 */
export class CubeView {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(TUNING.CAMERA_FOV_DEG, 1, 0.1, 200);
  private tiltGroup = new THREE.Group();
  private cubeGroup = new THREE.Group();
  private ball: THREE.Mesh;
  private ballQ = new THREE.Quaternion();
  private trail: THREE.InstancedMesh;
  private trailPts: THREE.Vector3[] = [];
  private gateMat: THREE.MeshStandardMaterial | null = null;
  private finishGlow!: THREE.Mesh;
  private time = 0;
  private cube: Cube | null = null;
  private n = 3;
  private disposables: { dispose(): void }[] = [];
  private qFrom = new THREE.Quaternion();
  private qTo = new THREE.Quaternion();
  private lastFace = -1;
  reducedMotion = false;
  showTrail = true;

  constructor(private canvas: HTMLCanvasElement) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    // A low sun with crisp shadows; the other lights colour what it does not reach.
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.018;
    this.sun.shadow.radius = 2.5;
    this.rim.position.set(9, 2.2, -1);
    this.fill.position.set(1, -1.5, 9);
    this.scene.add(this.dome, this.sun, this.rim, this.fill);

    this.tiltGroup.add(this.cubeGroup);
    this.scene.add(this.tiltGroup);

    const ballGeo = new THREE.SphereGeometry(TUNING.BALL_RADIUS, 48, 32);
    this.ball = new THREE.Mesh(ballGeo, new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.07, envMapIntensity: 2.4, map: ballTexture() }));
    this.ball.castShadow = true;
    this.cubeGroup.add(this.ball, this.contact);

    this.trail = new THREE.InstancedMesh(new THREE.CircleGeometry(0.07, 12), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.75, depthWrite: false }), TUNING.TRAIL_POINTS);
    this.trail.count = 0;
    this.trail.frustumCulled = false;
    this.cubeGroup.add(this.trail);
  }

  private sun = new THREE.DirectionalLight();
  private rim = new THREE.DirectionalLight();
  private fill = new THREE.DirectionalLight();
  private dome = new THREE.HemisphereLight();
  private contact = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: contactTexture(), transparent: true, depthWrite: false }));
  private envFor: MaterialId | null = null;

  /** The time of day: light and reflections to go with a material's backdrop */
  private light(m: CubeMaterial): void {
    const l = m.light;
    this.sun.color.set(l.sun);
    this.sun.intensity = l.sunPower;
    this.rim.color.set(l.rim);
    this.rim.intensity = l.rimPower;
    this.fill.color.set(l.fill);
    this.fill.intensity = l.fillPower;
    this.dome.color.set(l.skyDome);
    this.dome.groundColor.set(l.ground);
    this.dome.intensity = l.dome;
    this.scene.environmentIntensity = l.reflections;
    (this.trail.material as THREE.MeshBasicMaterial).color.set(m.trail);
    if (this.envFor === m.id) return;
    this.scene.environment?.dispose();
    this.scene.environment = skyEnvironment(this.renderer, m);
    this.envFor = m.id;
    const ball = this.ball.material as THREE.MeshStandardMaterial;
    ball.envMap = this.scene.environment;
    ball.envMapIntensity = 1.7;
  }

  setBall(id: BallId): void {
    const m = this.ball.material as THREE.MeshStandardMaterial;
    m.color.set(id === 'bronze' ? 0xf0955a : id === 'silver' ? 0xf4f6ff : 0xffc02e);
    m.roughness = id === 'silver' ? 0.05 : 0.12;
  }

  /** Builds the cube mesh from the generated data. */
  build(cube: Cube, material: MaterialId): void {
    for (const d of this.disposables) d.dispose();
    this.disposables = [];
    for (const child of [...this.cubeGroup.children]) if (child !== this.ball && child !== this.trail && child !== this.contact) this.cubeGroup.remove(child);
    this.cube = cube;
    const n = cube.n;
    this.n = n;
    const mat = MATERIALS[material];

    this.light(mat);

    // Floors: one per face, with openings cut for the holes and the finish cup.
    const H = TUNING.WALL_HEIGHT;
    const w = TUNING.WALL_THICKNESS;
    const aniso = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    const spot = (c: number): [number, number] => [cellCol(n, c) + 0.5, cellRow(n, c) + 0.5];
    const geos: THREE.BufferGeometry[] = [];
    const rimNeon: THREE.BufferGeometry[] = [];
    const innerNeon: THREE.BufferGeometry[] = [];
    for (let f = 0; f < 6; f++) {
      const walls = buildFaceWalls(cube, f);
      const cuts = cube.holes.filter((c) => cellFace(n, c) === f).map((c): [number, number, number] => [...spot(c), RIMS.hole]);
      if (cellFace(n, cube.finish) === f) cuts.push([...spot(cube.finish), RIMS.cup]);
      const tex = floorTexture(cube, f, walls, mat, aniso);
      const floorMat = new THREE.MeshStandardMaterial({ map: tex, roughness: mat.floorRoughness, metalness: 0.05 });
      const floor = new THREE.Mesh(floorGeometry(n, cuts), floorMat);
      floor.applyMatrix4(flatMatrix(f, n, 0, 0, 0));
      floor.receiveShadow = true;
      floor.castShadow = true;
      this.cubeGroup.add(floor);
      this.track(floor.geometry, floorMat, tex);

      // Walls: bevelled, dark at the foot and bright along the top. All merged into one mesh.
      for (const s of walls.segments) {
        const len = Math.hypot(s.bx - s.ax, s.by - s.ay) + w;
        const mx = (s.ax + s.bx) / 2;
        const my = (s.ay + s.by) / 2;
        const alongU = s.ay === s.by;
        const onRim = alongU ? s.ay === 0 || s.ay === n : s.ax === 0 || s.ax === n;
        const g = new RoundedBoxGeometry(len, H, w, 1, 0.03);
        shadeByHeight(g, -H / 2, H / 2, mat.wallFoot, mat.wallTop, 1.9);
        g.applyMatrix4(faceMatrix(f, n, mx, my, H / 2, alongU));
        geos.push(g);
        if (!onRim && !mat.neonWalls) continue;
        const tube = new THREE.BoxGeometry(len - w * 0.55, 0.016, 0.034);
        tube.applyMatrix4(faceMatrix(f, n, mx, my, H + 0.004, alongU));
        (onRim ? rimNeon : innerNeon).push(tube);
      }
    }
    const wallMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: mat.wallRoughness, metalness: 0.04 });
    const wallsMesh = this.addMerged(geos, wallMat);
    wallsMesh.castShadow = true;
    wallsMesh.receiveShadow = true;
    for (const [tubes, col] of [
      [rimNeon, mat.neonRim],
      [innerNeon, mat.neonInner],
    ] as [THREE.BufferGeometry[], string][]) {
      if (!tubes.length) continue;
      // Nearly white in the middle of the hue, as a lit tube is
      this.addMerged(tubes, new THREE.MeshBasicMaterial({ color: new THREE.Color(col).lerp(new THREE.Color(0xffffff), 0.35), toneMapped: false }));
    }

    // Gates glow on both sides. They pulse together, so they are one mesh.
    const bars: THREE.BufferGeometry[] = [];
    for (const g of cube.gates)
      for (const [cell, side] of [
        [g.cellA, g.sideA],
        [g.cellB, g.sideB],
      ]) {
        const f = cellFace(n, cell);
        const cx = cellCol(n, cell) + 0.5 + [0.38, 0, -0.38, 0][side];
        const cy = cellRow(n, cell) + 0.5 + [0, 0.38, 0, -0.38][side];
        bars.push(new THREE.BoxGeometry(0.72, 0.03, 0.16).applyMatrix4(faceMatrix(f, n, cx, cy, 0.016, side === 1 || side === 3)));
      }
    const gateMat = new THREE.MeshStandardMaterial({ color: mat.gate, emissive: mat.gate, emissiveIntensity: 1.2 });
    this.gateMat = gateMat;
    this.addMerged(bars, gateMat);

    // Holes: shafts that go down into the cube, lit red at the mouth and black below.
    const shaft = (f: number, x: number, y: number, radius: number, depth: number, foot: number, top: number, curve: number) => {
      const side = new THREE.CylinderGeometry(radius, radius, depth, 32, 5, true);
      shadeByHeight(side, -depth / 2, depth / 2, foot, top, curve);
      const cap = new THREE.CircleGeometry(radius, 32);
      return { side: side.applyMatrix4(faceMatrix(f, n, x, y, -depth / 2, true)), cap: cap.applyMatrix4(flatMatrix(f, n, x, y, -depth)) };
    };
    const shafts = cube.holes.map((c) => shaft(cellFace(n, c), ...spot(c), RIMS.hole, PIT_DEPTH, 0x06010f, 0xc22a5e, 2.6));
    const dish = shaft(cellFace(n, cube.finish), ...spot(cube.finish), RIMS.cup, CUP_DEPTH, 0x8a4a10, 0xffd98a, 1);
    this.addMerged([...shafts, dish].map((q) => q.side), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide }));
    if (shafts.length) {
      this.addMerged(shafts.map((q) => q.cap), new THREE.MeshBasicMaterial({ color: 0x030008 }));
      this.addMerged(
        cube.holes.map((c) => new THREE.TorusGeometry(RIMS.hole + 0.012, 0.022, 8, 32).applyMatrix4(flatMatrix(cellFace(n, c), n, ...spot(c), 0.004))),
        new THREE.MeshBasicMaterial({ color: 0xff4a5e, toneMapped: false }),
      );
    }

    // Start marker and finish cup.
    const sf = cellFace(n, cube.start);
    const start = new THREE.Mesh(new THREE.RingGeometry(0.26, 0.33, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5 }));
    start.applyMatrix4(flatMatrix(sf, n, cellCol(n, cube.start) + 0.5, cellRow(n, cube.start) + 0.5, 0.006));
    this.cubeGroup.add(start);
    this.track(start.geometry, start.material as THREE.Material);
    const ff = cellFace(n, cube.finish);
    const fx = cellCol(n, cube.finish) + 0.5;
    const fy = cellRow(n, cube.finish) + 0.5;
    const cup = new THREE.Mesh(new THREE.TorusGeometry(TUNING.FINISH_RADIUS + 0.02, 0.05, 12, 32), new THREE.MeshStandardMaterial({ color: 0xffc53a, metalness: 1, roughness: 0.14, envMapIntensity: 2 }));
    cup.applyMatrix4(flatMatrix(ff, n, fx, fy, 0.03));
    cup.castShadow = true;
    // A shallow dish with a lit floor; the ball sinks into it.
    const glow = this.addMerged([dish.cap], new THREE.MeshStandardMaterial({ color: 0xffb02e, emissive: 0xff9a1e, emissiveIntensity: 1 }));
    this.finishGlow = glow;
    this.cubeGroup.add(cup);
    this.track(cup.geometry, cup.material as THREE.Material);

    // Shadow camera covers the cube.
    const from = new THREE.Vector3(...mat.light.from).normalize().multiplyScalar(n * 2.4);
    this.sun.position.copy(from);
    const sc = this.sun.shadow.camera;
    const reach = n * 0.95 + 0.6;
    sc.left = sc.bottom = -reach;
    sc.right = sc.top = reach;
    sc.near = 0.5;
    sc.far = n * 5;
    sc.updateProjectionMatrix();

    this.trailPts = [];
    this.trail.count = 0;
    this.lastFace = -1;
    this.resize();
  }

  /** Joins shapes that share a material, so that they are drawn in one go */
  private addMerged(geos: THREE.BufferGeometry[], mat: THREE.Material): THREE.Mesh {
    const mesh = new THREE.Mesh(mergeGeometries(geos), mat);
    geos.forEach((g) => g.dispose());
    this.cubeGroup.add(mesh);
    this.track(mesh.geometry, mat);
    return mesh;
  }

  private track(...items: { dispose(): void }[]): void {
    this.disposables.push(...items);
  }

  resize(): void {
    const w = this.canvas.clientWidth || window.innerWidth;
    const hgt = this.canvas.clientHeight || window.innerHeight;
    this.renderer.setSize(w, hgt, false);
    const aspect = w / hgt;
    this.camera.aspect = aspect;
    const n = this.n;
    // Top face fills the screen width with the adjoining faces just visible.
    const vfov = (this.camera.fov * Math.PI) / 180;
    const hTan = Math.tan(vfov / 2) * aspect;
    const vTan = Math.tan(vfov / 2);
    const widthNeeded = n * 1.42;
    const heightNeeded = n * 1.55;
    const dist = Math.max(widthNeeded / (2 * hTan), heightNeeded / (2 * vTan)) + n / 2;
    const ang = (TUNING.CAMERA_ANGLE_DEG * Math.PI) / 180;
    this.camera.position.set(0, Math.cos(ang) * dist, Math.sin(ang) * dist);
    this.camera.lookAt(0, n / 2, 0);
    // Frame the cube in the upper part of the screen, so the thumb rests below it.
    this.camera.setViewOffset(w, hgt, 0, hgt * 0.1, w, hgt);
    this.camera.updateProjectionMatrix();
  }

  /** Draws one frame. `alpha` interpolates between the last two ticks; `settle` (0..1) sinks the ball into the finish cup. */
  render(sim: BallSim, alpha: number, dt: number, settle = 0): void {
    this.time += dt;
    const r = TUNING.BALL_RADIUS;

    // Orientation, and the turn.
    let opacity = 1;
    let level = 1;
    if (sim.state === 'TURNING' && sim.turn) {
      const p = sim.turnProgress;
      const e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      setQuat(this.qFrom, sim.turn.fromR);
      setQuat(this.qTo, sim.turn.toR);
      if (this.reducedMotion) {
        // A short cross-fade instead of the roll.
        this.cubeGroup.quaternion.copy(p < 0.5 ? this.qFrom : this.qTo);
        opacity = p < 0.5 ? 1 - 2 * p : 2 * p - 1;
      } else this.cubeGroup.quaternion.slerpQuaternions(this.qFrom, this.qTo, e);
      // The ball rides a quarter circle round the edge.
      const t = sim.turn;
      const phi = (this.reducedMotion ? (p < 0.5 ? 0 : 1) : e) * (Math.PI / 2);
      // The tilt is reset to level when the turn ends (§7.7): ease it out, so the cube does not snap.
      level = 1 - e;
      const pos = add3(t.edge, add3(scale3(t.N, r * Math.cos(phi)), scale3(t.d, r * Math.sin(phi))));
      this.ball.position.set(pos[0], pos[1], pos[2]);
      this.contact.visible = false;
      this.trail.count = 0;
      this.trailPts = [];
    } else {
      setQuat(this.cubeGroup.quaternion, sim.R);
      const x = sim.prev.x + (sim.p.x - sim.prev.x) * alpha;
      const y = sim.prev.y + (sim.p.y - sim.prev.y) * alpha;
      const c = sim.toCube(sim.face, x, y);
      const N = NORMALS[sim.face];
      let lift = r;
      let s = 1;
      if (sim.state === 'FALLING') {
        const fallTicks = TUNING.FALL_SECONDS * TUNING.TICK_HZ;
        const k = Math.min(1, sim.fallTick / fallTicks);
        s = 1 - k;
        lift = r - k * r * 2;
      }
      this.ball.scale.setScalar(Math.max(0.001, s));
      this.ball.position.set(c[0] + N[0] * lift, c[1] + N[1] * lift, c[2] + N[2] * lift);

      // Spin: angle = distance ÷ r about N × direction.
      const u = U_AXES[sim.face];
      const v = V_AXES[sim.face];
      const vel: Vec3 = [sim.v.x * u[0] + sim.v.y * v[0], sim.v.x * u[1] + sim.v.y * v[1], sim.v.x * u[2] + sim.v.y * v[2]];
      const sp = Math.hypot(vel[0], vel[1], vel[2]);
      if (sp > 1e-4 && sim.state === 'ROLLING') {
        const axis = new THREE.Vector3(N[1] * vel[2] - N[2] * vel[1], N[2] * vel[0] - N[0] * vel[2], N[0] * vel[1] - N[1] * vel[0]).normalize();
        const dq = new THREE.Quaternion().setFromAxisAngle(axis, (sp * dt) / r);
        this.ballQ.premultiply(dq);
        this.ball.quaternion.copy(this.ballQ);
      }

      // Trail on the current face.
      if (sim.face !== this.lastFace) {
        this.trailPts = [];
        this.lastFace = sim.face;
      }
      if (this.showTrail && sim.state === 'ROLLING' && sp > 0.3) {
        const tp = new THREE.Vector3(c[0] + N[0] * 0.004, c[1] + N[1] * 0.004, c[2] + N[2] * 0.004);
        const last = this.trailPts[this.trailPts.length - 1];
        if (!last || last.distanceTo(tp) > 0.12) {
          this.trailPts.push(tp);
          if (this.trailPts.length > TUNING.TRAIL_POINTS) this.trailPts.shift();
        }
      }
      this.updateTrail(sim.face);
      // The dark spot under the ball: on the floor while it rolls, gone as it falls
      this.contact.visible = sim.state !== 'FALLING';
      this.contact.position.set(c[0] + N[0] * 0.006, c[1] + N[1] * 0.006, c[2] + N[2] * 0.006);
      this.contact.quaternion.setFromUnitVectors(Z, new THREE.Vector3(N[0], N[1], N[2]));
      this.contact.scale.setScalar(r * 2.5);
    }

    // Tilt: the cube leans by t × 15°.
    const tilt = (TUNING.CUBE_TILT_DEG * Math.PI) / 180;
    this.tiltGroup.rotation.set(sim.t.y * tilt * level, 0, -sim.t.x * tilt * level);

    // Gates glow; the finish pulses.
    const pulse = 0.6 + 0.4 * Math.sin(this.time * 3);
    if (this.gateMat) this.gateMat.emissiveIntensity = 0.8 + 0.5 * pulse;
    (this.finishGlow.material as THREE.MeshStandardMaterial).emissiveIntensity = 0.4 + 0.8 * pulse;

    if (settle > 0) this.settle(settle);
    this.canvas.style.opacity = String(opacity);
    this.renderer.render(this.scene, this.camera);
  }

  private updateTrail(face: number): void {
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const N = NORMALS[face];
    q.setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(N[0], N[1], N[2]));
    const count = this.trailPts.length;
    for (let i = 0; i < count; i++) {
      const s = (i + 1) / count;
      m.compose(this.trailPts[i], q, new THREE.Vector3(s, s, s));
      this.trail.setMatrixAt(i, m);
    }
    this.trail.count = this.showTrail ? count : 0;
    this.trail.instanceMatrix.needsUpdate = true;
  }

  /** Settles the ball into the finish cup (after FINISHED). */
  private settle(progress: number): void {
    if (!this.cube) return;
    const n = this.n;
    const f = this.cube.finish;
    const face = cellFace(n, f);
    const c = cubePoint(face, n, cellCol(n, f) + 0.5, cellRow(n, f) + 0.5, TUNING.BALL_RADIUS - 0.12 * progress);
    this.ball.position.lerp(new THREE.Vector3(c[0], c[1], c[2]), Math.min(1, progress * 1.5));
  }

  dispose(): void {
    for (const d of this.disposables) d.dispose();
    this.scene.environment?.dispose();
    this.renderer.dispose();
  }
}

const Z = new THREE.Vector3(0, 0, 1);

// ── Helpers ────────────────────────────────────────────────────────────

function add3(a: Vec3, b: Vec3): Vec3 {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}
function scale3(a: Vec3, k: number): Vec3 {
  return [a[0] * k, a[1] * k, a[2] * k];
}

function setQuat(q: THREE.Quaternion, R: Mat3): void {
  const m = new THREE.Matrix4().set(R[0], R[1], R[2], 0, R[3], R[4], R[5], 0, R[6], R[7], R[8], 0, 0, 0, 0, 1);
  q.setFromRotationMatrix(m);
}

/** Cube-coordinate point on a face at height h above the floor. */
function cubePoint(f: number, n: number, x: number, y: number, h: number): Vec3 {
  const N = NORMALS[f];
  const u = U_AXES[f];
  const v = V_AXES[f];
  const a = x - n / 2;
  const b = y - n / 2;
  const k = n / 2 + h;
  return [N[0] * k + u[0] * a + v[0] * b, N[1] * k + u[1] * a + v[1] * b, N[2] * k + u[2] * a + v[2] * b];
}

/** Places a box modelled with length on X, height on Y, width on Z onto a face. */
function faceMatrix(f: number, n: number, x: number, y: number, h: number, alongU: boolean): THREE.Matrix4 {
  const N = NORMALS[f];
  const u = U_AXES[f];
  const v = V_AXES[f];
  // Right-handed basis (determinant +1) so the box's faces keep their winding.
  const along = alongU ? u : v;
  const across: Vec3 = alongU ? [-v[0], -v[1], -v[2]] : u;
  const p = cubePoint(f, n, x, y, h);
  return new THREE.Matrix4().set(along[0], N[0], across[0], p[0], along[1], N[1], across[1], p[1], along[2], N[2], across[2], p[2], 0, 0, 0, 1);
}

/** Places a flat XY-plane shape (normal +Z) onto a face. */
function flatMatrix(f: number, n: number, x: number, y: number, h: number): THREE.Matrix4 {
  const N = NORMALS[f];
  const u = U_AXES[f];
  const v = V_AXES[f];
  const p = cubePoint(f, n, x, y, h);
  return new THREE.Matrix4().set(u[0], v[0], N[0], p[0], u[1], v[1], N[1], p[1], u[2], v[2], N[2], p[2], 0, 0, 0, 1);
}

function ballTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 64;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 128, 64);
  // Engraved bands and dimples: enough to see it roll, without dulling the reflections
  ctx.fillStyle = 'rgba(30,10,50,0.55)';
  ctx.fillRect(0, 26, 128, 2);
  ctx.fillRect(0, 36, 128, 2);
  ctx.fillStyle = 'rgba(30,10,50,0.35)';
  for (let i = 0; i < 4; i++)
    for (const y of [14, 50]) {
      ctx.beginPath();
      ctx.ellipse(16 + i * 32, y, 4.5, 3, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
