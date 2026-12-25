// The nine little people: how they are built, and how they type, sip chai, walk and nap.
import * as THREE from 'three';
import { Batch } from './build.js';

const HIP = 0.5, SHOULDER = 1.02, NECK = 1.1;

function headParts(L) {
  const b = new Batch();
  if (L.robot) {   // Claude: a friendly robot with a screen for a face
    b.box(0.92, 0.72, 0.74, 0, 0, 0, L.skin, { r: 0.16 });
    b.box(0.74, 0.46, 0.06, 0, 0.14, 0.36, '#2d2320', { r: 0.03 });
    b.box(0.1, 0.17, 0.03, -0.17, 0.29, 0.39, '#ffd9a8', { r: 0.015 }).box(0.1, 0.17, 0.03, 0.17, 0.29, 0.39, '#ffd9a8', { r: 0.015 });
    b.box(0.2, 0.04, 0.03, 0, 0.21, 0.39, '#ffd9a8', { r: 0.015 });
    b.box(0.1, 0.26, 0.26, -0.5, 0.23, 0, L.top, { r: 0.04 }).box(0.1, 0.26, 0.26, 0.5, 0.23, 0, L.top, { r: 0.04 });
    b.cyl(0.03, 0.03, 0.22, 0, 0.7, 0, '#8d7b70', { seg: 6 }).ball(0.09, 0, 0.98, 0, L.top);
    return b;
  }
  const sq = L.blocky;
  b.box(0.8, 0.74, 0.72, 0, 0, 0, L.skin, { r: sq ? 0.02 : 0.26 });
  const f = 0.36;
  for (const s of [-1, 1]) {
    b.ball(0.075, s * 0.17, 0.36, f, '#231815', 1, 1.25, 0.45, 8).ball(0.024, s * 0.17 + 0.025, 0.4, f + 0.032, '#ffffff', 1, 1, 0.5, 6);
    b.box(0.15, 0.035, 0.03, s * 0.17, 0.5, f - 0.01, L.hair, { rz: s * 0.1 });
    b.ball(0.07, s * 0.28, 0.23, f - 0.05, '#e98b73', 1, 0.6, 0.4, 8);
    if (!sq) b.ball(0.09, s * 0.41, 0.33, 0, L.skin, 0.6, 1, 0.8, 8);
  }
  b.add(new THREE.TorusGeometry(0.085, 0.02, 6, 12, Math.PI).toNonIndexed(), '#7a2f28', 0, 0.21, f - 0.005, 0, 0, Math.PI);
  const h = L.hair;
  if (L.style === 'block') b.box(0.86, 0.24, 0.78, 0, 0.58, -0.01, h).box(0.86, 0.42, 0.2, 0, 0.3, -0.32, h).box(0.3, 0.1, 0.08, -0.26, 0.52, 0.36, h);
  else if (L.style !== 'none') {
    b.box(0.88, 0.3, 0.8, 0, 0.55, -0.03, h, { r: 0.14 }).box(0.88, 0.5, 0.3, 0, 0.26, -0.28, h, { r: 0.13 });
    if (L.style === 'short') b.box(0.5, 0.16, 0.2, -0.12, 0.66, 0.3, h, { r: 0.08, rz: 0.15 });
    if (L.style === 'bun') b.ball(0.24, 0, 0.98, -0.08, h).box(0.36, 0.14, 0.14, 0.18, 0.58, 0.34, h, { r: 0.06, rz: -0.25 });
    if (L.style === 'curly') for (let i = 0; i < 11; i++) b.ball(0.17, Math.cos(i * 2.4) * 0.32, 0.72 + (i % 3) * 0.06, Math.sin(i * 2.4) * 0.28, h, 1, 1, 1, 8);
    if (L.style === 'long') b.box(0.2, 0.72, 0.42, -0.4, -0.12, -0.14, h, { r: 0.09 }).box(0.2, 0.72, 0.42, 0.4, -0.12, -0.14, h, { r: 0.09 }).box(0.5, 0.13, 0.12, 0.1, 0.58, 0.35, h, { r: 0.06 });
    if (L.style === 'beret') b.cyl(0.5, 0.42, 0.16, 0.08, 0.76, -0.04, L.hat, { rz: -0.14, seg: 18 }).ball(0.05, 0.1, 0.96, -0.04, L.hat).cyl(0.025, 0.025, 0.4, 0.44, 0.34, 0.12, '#ffd45e', { rx: 1.2, seg: 6 });
    if (L.style === 'cap') b.box(0.9, 0.28, 0.82, 0, 0.6, -0.02, L.hat, { r: 0.13 }).box(0.62, 0.06, 0.36, 0, 0.6, 0.48, L.hat, { r: 0.03 }).box(0.22, 0.14, 0.03, 0, 0.67, 0.385, '#ffffff', { r: 0.014 });
  }
  if (L.glasses) for (const s of [-1, 1]) b.add(new THREE.TorusGeometry(0.125, 0.022, 6, 16).toNonIndexed(), L.glasses, s * 0.17, 0.36, f + 0.03).box(0.03, 0.03, 0.36, s * 0.35, 0.36, 0.2, L.glasses);
  if (L.headset) {
    b.add(new THREE.TorusGeometry(0.47, 0.04, 6, 20, Math.PI).toNonIndexed(), L.headset, 0, 0.38, 0);
    for (const s of [-1, 1]) b.cyl(0.15, 0.15, 0.12, s * 0.47, 0.3, 0, L.headset, { rz: Math.PI / 2 });
    b.cyl(0.018, 0.018, 0.36, -0.38, 0.0, 0.24, L.headset, { rx: 1.1, seg: 6 }).ball(0.05, -0.36, 0.12, 0.4, '#222222');
  }
  return b;
}

function bodyParts(L) {
  const b = new Batch(), r = L.blocky ? 0.02 : 0.15;
  b.box(0.64, 0.66, 0.42, 0, 0, 0, L.top, { r });
  if (L.collar) b.box(0.24, 0.3, 0.04, 0, 0.34, 0.2, L.collar, { r: 0.015 });
  if (L.tie) b.box(0.09, 0.36, 0.04, 0, 0.24, 0.225, L.tie, { r: 0.015 });
  if (L.robot) b.box(0.3, 0.2, 0.04, 0, 0.24, 0.2, '#fff3e4', { r: 0.02 });
  return b;
}
const limb = (color, hand, w, len, r) => new Batch().box(w, len, w, 0, -len, 0, color, { r }).box(w * 1.12, w * 0.9, w * 1.2, 0, -len - w * 0.45, w * 0.06, hand, { r: r && w * 0.4 });

const ease = (a, b, k) => a + (b - a) * k;
const turn = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k;

export class Character {
  constructor(def, material, floorPos, spots) {
    const L = def.look, r = L.blocky ? 0.01 : 0.08;
    this.def = def; this.id = def.id; this.floor = floorPos; this.spots = spots;
    this.seed = [...def.id].reduce((s, c) => s + c.charCodeAt(0), 0);
    this.root = new THREE.Group();
    const mk = (batch, x, y, z) => { const m = batch.mesh(material, false); m.position.set(x, y, z); m.userData.id = def.id; this.root.add(m); return m; };
    this.body = mk(bodyParts(L), 0, 0.46, 0);
    this.head = mk(headParts(L), 0, NECK, 0);
    this.armL = mk(limb(L.top, L.skin, 0.19, 0.42, r), -0.41, SHOULDER, 0);
    this.armR = mk(limb(L.top, L.skin, 0.19, 0.42, r), 0.41, SHOULDER, 0);
    this.legL = mk(limb(L.legs, '#2a2320', 0.23, 0.36, r), -0.16, HIP, 0);
    this.legR = mk(limb(L.legs, '#2a2320', 0.23, 0.36, r), 0.16, HIP, 0);
    this.cup = new Batch().cyl(0.09, 0.07, 0.16, 0, 0, 0, '#ffffff', { seg: 10 }).cyl(0.075, 0.075, 0.01, 0, 0.15, 0, '#a8642f', { seg: 10 }).mesh(material, false);
    this.cup.position.set(0, -0.6, 0.1); this.cup.rotation.x = 1.25; this.armR.add(this.cup); this.cup.visible = false;
    this.root.scale.setScalar(1.12);

    const d = def.desk, back = new THREE.Vector2(Math.sin(d.ry), Math.cos(d.ry));
    this.seat = { x: d.x - back.x * 0.85, z: d.z - back.y * 0.85, ry: d.ry };
    const side = d.x > 0.5 ? -1 : 1;   // stand up towards the middle of the room, then walk round the desk
    const out = { x: d.x + side * Math.cos(d.ry) * 1.35, z: d.z - side * Math.sin(d.ry) * 1.35 };
    this.exit = [{ x: this.seat.x + side * Math.cos(d.ry) * 1.3, z: this.seat.z - side * Math.sin(d.ry) * 1.3 }, out, { x: out.x, z: 1.75 }];
    this.pos = { x: this.seat.x, z: this.seat.z, ry: d.ry };
    this.sit = 1; this.mode = 'seat'; this.path = []; this.wait = 0; this.visit = this.seed;
    this.state = 'break';
  }

  /** Called when the schedule says something new. `snap` skips the walk (used when the demo clock jumps). */
  setState(state, snap) {
    if (state === this.state && !snap) return;
    this.state = state;
    const atDesk = state === 'work' || state === 'sleep';
    if (snap) {
      this.path = [];
      if (atDesk) { this.leave(); Object.assign(this.pos, this.seat); this.mode = 'seat'; this.sit = 1; }
      else { const { x, z, ry } = this.pick(); Object.assign(this.pos, { x, z, ry }); this.goal = ry; this.mode = 'stand'; this.sit = 0; this.wait = 3 + this.seed % 7; }
    } else if (atDesk && this.mode !== 'seat') this.goDesk();
    else if (!atDesk && this.mode === 'seat') this.goSpot();
  }
  /** Take the next free place to stand on this floor, so two people never share one. */
  pick() {
    const n = this.spots.length, mine = this.spots.findIndex(s => s.by === this.id);
    if (mine >= 0) this.spots[mine].by = null;
    let i = (mine >= 0 ? mine : this.seed) + 1;
    for (let k = 0; k < n && this.spots[i % n].by; k++) i++;
    this.visit++; this.spots[i % n].by = this.id;
    return this.spots[i % n];
  }
  leave() { for (const s of this.spots) if (s.by === this.id) s.by = null; }
  goDesk() { this.leave(); this.path = [...this.exit].reverse().concat({ ...this.seat }); this.path[0] = { x: this.exit[2].x, z: 1.75 }; this.mode = 'walk'; this.then = 'seat'; }
  goSpot() {
    const { x, z, ry } = this.pick(), s = { x, z, ry };
    this.path = (this.mode === 'seat' ? [...this.exit] : [{ x: this.pos.x, z: 1.75 }]).concat({ x: s.x, z: 1.75 }, { ...s });
    this.mode = 'walk'; this.then = 'stand';
  }

  update(t, dt, still) {
    const p = this.pos, k = Math.min(1, dt * 9);
    let swing = 0, stride = 0;
    if (still) { if (this.mode === 'walk') { Object.assign(p, this.then === 'seat' ? this.seat : this.path.at(-1)); this.mode = this.then; this.path = []; } dt = 0; }
    if (this.mode === 'walk') {
      let step = dt * 1.5;
      while (step > 0 && this.path.length) {
        const n = this.path[0], dx = n.x - p.x, dz = n.z - p.z, dist = Math.hypot(dx, dz);
        if (dist > 0.02) p.ry = turn(p.ry, Math.atan2(dx, dz), k);
        if (dist <= step) { p.x = n.x; p.z = n.z; step -= dist; this.path.shift(); if (!this.path.length) { this.goal = n.ry; } }
        else { p.x += dx / dist * step; p.z += dz / dist * step; step = 0; }
      }
      swing = Math.sin(t * 9 + this.seed) * 0.65; stride = 1;
      if (!this.path.length) { this.mode = this.then; this.wait = 7 + (this.seed + this.visit * 5) % 9; }
    } else if (this.mode === 'stand') {
      p.ry = turn(p.ry, this.goal ?? 0, k);
      if (!still && (this.wait -= dt) < 0) this.state === 'live' ? this.wait = 9 : this.goSpot();
    } else p.ry = turn(p.ry, this.seat.ry, k);

    const sitting = this.mode === 'seat' ? 1 : 0;
    this.sit = still ? sitting : ease(this.sit, sitting, Math.min(1, dt * 7));
    const s = this.sit, T = still ? 0 : t + this.seed, sleep = this.state === 'sleep' && s > 0.5, cheer = this.state === 'live' && this.mode !== 'walk';
    const work = this.state === 'work' && s > 0.5;
    const hop = cheer ? Math.abs(Math.sin(T * 5)) * 0.28 : stride * Math.abs(Math.sin(t * 9 + this.seed)) * 0.06;
    this.root.position.set(this.floor.x + p.x, this.floor.y + s * 0.17 + hop, this.floor.z + p.z);
    this.root.rotation.y = p.ry;

    const breathe = Math.sin(T * (sleep ? 1.4 : 2.3));
    this.body.scale.y = 1 + breathe * 0.015;
    this.head.position.y = NECK + breathe * 0.014 - (sleep ? 0.06 : 0);
    this.head.position.z = sleep ? 0.12 : 0;
    this.head.rotation.x = ease(this.head.rotation.x, sleep ? 0.55 : work ? 0.14 + Math.sin(T * 1.7) * 0.05 : 0, still ? 1 : 0.1);
    this.head.rotation.y = sleep ? 0.2 : Math.sin(T * 0.7) * (work ? 0.18 : 0.38);
    this.head.rotation.z = Math.sin(T * 0.9) * 0.04;
    this.legL.rotation.x = -1.45 * s + swing * (1 - s); this.legR.rotation.x = -1.45 * s - swing * (1 - s);
    const sip = this.mode === 'stand' && !cheer;
    this.cup.visible = sip;
    let aL = -swing, aR = swing, z = 0;
    if (cheer) { aL = -2.7 + Math.sin(T * 10) * 0.25; aR = -2.7 - Math.sin(T * 10) * 0.25; z = 0.25; }
    else if (work) { aL = -1.18 + Math.sin(T * 13) * 0.09; aR = -1.18 + Math.sin(T * 11 + 2) * 0.09; z = -0.16; }
    else if (sleep) { aL = aR = -1.3; z = -0.3; }
    else if (sip) aR = -1.25 - Math.max(0, Math.sin(T * 0.8)) * 0.55;
    this.armL.rotation.set(aL, 0, -z); this.armR.rotation.set(aR, 0, z);
  }
  /** Where the bubble hangs. */
  anchor(v) { return v.set(this.root.position.x, this.root.position.y + 2.35, this.root.position.z); }
}
