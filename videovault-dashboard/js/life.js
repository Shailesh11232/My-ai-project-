// Things that move around the building: the lift, gulls, a dolphin, confetti.
import * as THREE from 'three';
import { Batch } from './build.js';
import { H, BACK, BASE, AISLE, LIFT_X, floorAt } from './layout.js';

/** A glass cabin on a sloping rail, because every floor steps back from the one below. */
export class Lift {
  constructor(scene, solid, glass) {
    const len = Math.hypot(H, BACK) * 3, rx = Math.atan2(H, BACK), rail = new Batch(), mid = floorAt(1.5);
    for (const s of [-0.5, 0.5]) rail.box(0.14, 0.16, len + 1.6, LIFT_X + s, mid.y - 0.5, mid.z + AISLE - 0.05, '#e8644f', { rx });
    for (let i = 0; i <= 14; i++) { const o = floorAt(i / 14 * 3); rail.box(1.1, 0.07, 0.16, LIFT_X, o.y - 0.42, o.z + AISLE, '#fbf4ea', { rx }); }
    for (const f of [1, 2, 3]) { const o = floorAt(f); rail.cyl(0.11, 0.11, o.y - 0.6, LIFT_X, 0.1, o.z + AISLE - 0.1, '#fbf4ea', { seg: 10 }); rail.box(0.5, 0.12, 1.5, 6.38, o.y - 0.12, o.z + AISLE, '#fbf4ea'); }
    this.rail = rail.mesh(solid); scene.add(this.rail);
    const c = new Batch(), g = new Batch();
    c.box(1.36, 0.14, 1.46, 0, -0.14, 0, '#e23b32', { r: 0.05 }).box(1.36, 0.18, 1.46, 0, 2.55, 0, '#e23b32', { r: 0.07 }).box(0.5, 0.12, 0.5, 0, 2.73, 0, '#ffd45e', { r: 0.05 });
    for (const x of [-0.62, 0.62]) for (const z of [-0.67, 0.67]) c.box(0.08, 2.6, 0.08, x, 0, z, '#fbf4ea');
    g.box(0.02, 2.5, 1.3, 0.62, 0, 0, '#bfeaf0').box(1.2, 2.5, 0.02, 0, 0, 0.67, '#bfeaf0').box(1.2, 2.5, 0.02, 0, 0, -0.67, '#bfeaf0');
    this.root = new THREE.Group(); this.root.add(c.mesh(solid), g.mesh(glass, false)); scene.add(this.root);
    this.s = 0; this.goal = 0; this.queue = []; this.v = 0; this.set();
  }
  set() { const o = floorAt(this.s); this.root.position.set(LIFT_X, o.y, o.z + AISLE); }
  update(dt) {
    const d = this.goal - this.s, want = Math.sign(d) * Math.min(0.62, Math.abs(d) * 2 + 0.05);
    this.v += (want - this.v) * Math.min(1, dt * 5);
    if (Math.abs(d) < 0.012) { this.s = this.goal; this.v = 0; } else this.s += this.v * dt;
    this.set();
  }
}

export class Gulls {
  constructor(scene, n = 7) {
    const wing = s => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -0.16, 0, 0, 0.2, s, 0.04, 0.02], 3)); g.computeVertexNormals(); return g; };
    const m = new THREE.MeshBasicMaterial({ color: '#ffffff', side: THREE.DoubleSide }), body = new THREE.ConeGeometry(0.09, 0.7, 6).rotateX(Math.PI / 2);
    this.mat = m;
    this.list = Array.from({ length: n }, (_, i) => {
      const g = new THREE.Group(), l = new THREE.Mesh(wing(-0.95), m), r = new THREE.Mesh(wing(0.95), m); g.add(new THREE.Mesh(body, m), l, r); g.scale.setScalar(0.75 + (i % 3) * 0.18); scene.add(g);
      return { g, l, r, R: 11 + i * 2.3, y: 11 + (i * 3.7) % 9, v: (0.16 + (i % 3) * 0.05) * (i % 2 ? 1 : -1), p: i * 2.1 };
    });
  }
  update(t) {
    for (const b of this.list) {
      const a = b.p + t * b.v, flap = Math.sin(t * 7 + b.p * 3) * (Math.sin(t * 0.7 + b.p) > -0.2 ? 0.55 : 0.1);
      b.g.position.set(Math.cos(a) * b.R, b.y + Math.sin(t * 0.6 + b.p) * 0.9, Math.sin(a) * b.R * 0.85 - 3);
      b.g.rotation.set(0, -a + (b.v > 0 ? 0 : Math.PI), b.v > 0 ? 0.25 : -0.25); b.l.rotation.z = -flap; b.r.rotation.z = flap;
    }
  }
}

export class Dolphin {
  constructor(scene, mat) {
    const b = new Batch(), c = '#5d86a8';
    b.ball(0.5, 0, 0, 0, c, 0.62, 0.62, 2, 14).ball(0.2, 0, -0.04, 1.05, c, 0.6, 0.5, 1.6, 8).ball(0.4, 0, -0.12, 0.1, '#dfeaf0', 0.6, 0.55, 2, 10);
    b.box(0.07, 0.42, 0.34, 0, 0.22, -0.15, c, { rx: -0.5, r: 0.03 }).box(0.9, 0.06, 0.3, 0, 0, -1.02, c, { r: 0.03 });
    for (const s of [-1, 1]) b.ball(0.045, s * 0.24, 0.08, 0.72, '#14202a', 1, 1, 1, 6).box(0.4, 0.05, 0.2, s * 0.42, -0.2, 0.35, c, { rz: s * -0.5, r: 0.02 });
    this.m = b.mesh(mat, false); this.m.visible = false; scene.add(this.m); this.t = -4; this.i = 0;
  }
  jump() { if (this.t < 0) this.t = 0; }
  update(dt) {
    this.t += dt;
    if (this.t < 0) { this.m.visible = false; return; }
    const k = this.t / 1.9, home = [[-15, 7], [16, 9], [-13, 13]][this.i % 3];
    if (k >= 1) { this.t = -7; this.i++; return; }
    this.m.visible = true;
    this.m.position.set(home[0] + (k - 0.5) * 7, -0.9 + Math.sin(k * Math.PI) * 3.4, home[1]);
    this.m.rotation.set(Math.cos(k * Math.PI) * -1.05, Math.PI / 2, 0, 'YXZ');
  }
}

export class Confetti {
  constructor(scene, n = 150) {
    this.m = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.16, 0.24), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), n);
    this.m.frustumCulled = false; this.m.visible = false; scene.add(this.m);
    this.p = Array.from({ length: n }, (_, i) => { this.m.setColorAt(i, new THREE.Color(['#ffd60a', '#e23b32', '#26b3a6', '#d9447f', '#ffffff', '#3d7be0'][i % 6])); return { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, a: 0 }; });
    this.o = new THREE.Object3D(); this.life = 0;
  }
  burst(x, y, z, power = 1) {
    for (const q of this.p) { const a = Math.random() * 6.28, r = Math.random() * 3.4 * power; Object.assign(q, { x, y, z, vx: Math.cos(a) * r, vz: Math.sin(a) * r + 1.5, vy: (5 + Math.random() * 5) * power, a: Math.random() * 6 }); }
    this.life = 4.5; this.m.visible = true;
  }
  update(dt) {
    if (this.life <= 0) return;
    this.life -= dt; if (this.life <= 0) { this.m.visible = false; return; }
    this.p.forEach((q, i) => {
      q.vy = Math.max(q.vy - 11 * dt, -2.3); q.vx *= 1 - dt * 0.7; q.vz *= 1 - dt * 0.7; q.x += (q.vx + Math.sin(q.a * 2) * 0.6) * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.a += dt * 5;
      this.o.position.set(q.x, q.y, q.z); this.o.rotation.set(q.a, q.a * 0.7, i); this.o.scale.setScalar(Math.min(1, this.life)); this.o.updateMatrix(); this.m.setMatrixAt(i, this.o.matrix);
    });
    this.m.instanceMatrix.needsUpdate = true;
  }
}
