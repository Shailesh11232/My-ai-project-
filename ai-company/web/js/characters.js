// The nine little people: how they are built, and how they type, sip chai, walk and nap.
import * as THREE from 'three';
import { Batch } from './build.js';
import { AISLE, LIFT_X, floorAt } from './layout.js';

const HIP = 0.5, SHOULDER = 1.02, NECK = 1.1;

function headParts(L) {
  const b = new Batch();
  if (L.robot) {   // Claude: a friendly robot with a screen for a face
    b.box(0.92, 0.72, 0.74, 0, 0, 0, L.skin, { r: 0.16 });
    b.box(0.74, 0.46, 0.06, 0, 0.14, 0.36, '#2d2320', { r: 0.03 });
    b.box(0.1, 0.26, 0.26, -0.5, 0.23, 0, L.top, { r: 0.04 }).box(0.1, 0.26, 0.26, 0.5, 0.23, 0, L.top, { r: 0.04 });
    b.cyl(0.03, 0.03, 0.22, 0, 0.7, 0, '#8d7b70', { seg: 6 }).ball(0.09, 0, 0.98, 0, L.top);
    return b;
  }
  const sq = L.blocky;
  b.box(0.8, 0.74, 0.72, 0, 0, 0, L.skin, { r: sq ? 0.02 : 0.26 });
  const f = 0.36;
  for (const s of [-1, 1]) {
    b.box(0.15, 0.035, 0.03, s * 0.17, 0.5, f - 0.01, L.hair, { rz: s * 0.1 });
    b.ball(0.07, s * 0.28, 0.23, f - 0.05, '#e98b73', 1, 0.6, 0.4, 8);
    if (!sq) b.ball(0.09, s * 0.41, 0.33, 0, L.skin, 0.6, 1, 0.8, 8);
  }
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

function eyeParts(L) {
  const b = new Batch(), f = 0.36;
  for (const s of [-1, 1]) {
    if (L.robot) b.box(0.11, 0.18, 0.03, s * 0.17, -0.09, 0.39, '#ffd9a8', { r: 0.015 });
    else b.ball(0.092, s * 0.17, 0, f, '#1d1310', 1, 1.25, 0.45, 12).ball(0.032, s * 0.17 + 0.032, 0.045, f + 0.036, '#ffffff', 1, 1, 0.5, 8).ball(0.016, s * 0.17 - 0.026, -0.04, f + 0.04, '#ffffff', 1, 1, 0.5, 6);
  }
  return b;
}
function mouthParts(L) {
  if (L.robot) return new Batch().box(0.2, 0.045, 0.03, 0, -0.02, 0.39, '#ffd9a8', { r: 0.015 });
  return new Batch().add(new THREE.CircleGeometry(0.095, 14, Math.PI, Math.PI).toNonIndexed(), '#7a2420', 0, 0.03, L.blocky ? 0.366 : 0.372).add(new THREE.CircleGeometry(0.05, 10, Math.PI, Math.PI).toNonIndexed(), '#f08a84', 0, -0.018, L.blocky ? 0.368 : 0.374);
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
const rnd = (a, b) => a + Math.random() * (b - a), one = a => a[Math.floor(Math.random() * a.length)];

/**
 * A person. `state` comes from the schedule (work / live / break / sleep). What they do about it is `act`,
 * and `steps` is the walk that gets them there: { x, z } points and { ride: floor } for the lift.
 * world = { spots: [per floor], lift, chars, say(id, text) }
 */
export class Character {
  constructor(def, material, world) {
    const L = def.look, r = L.blocky ? 0.01 : 0.08;
    this.def = def; this.id = def.id; this.f = this.homeF = def.floor; this.world = world;
    this.seed = [...def.id].reduce((s, c) => s + c.charCodeAt(0), 0); this.napper = this.seed % 3 === 0;
    this.root = new THREE.Group();
    const mk = (batch, x, y, z, to = this.root) => { const m = batch.mesh(material); m.receiveShadow = to === this.root; m.position.set(x, y, z); m.userData.id = def.id; to.add(m); return m; };
    this.body = mk(bodyParts(L), 0, 0.46, 0);
    this.head = mk(headParts(L), 0, NECK, 0);
    this.eyes = mk(eyeParts(L), 0, 0.37, 0, this.head); this.mouth = mk(mouthParts(L), 0, 0.19, 0, this.head);
    this.armL = mk(limb(L.top, L.skin, 0.19, 0.42, r), -0.41, SHOULDER, 0);
    this.armR = mk(limb(L.top, L.skin, 0.19, 0.42, r), 0.41, SHOULDER, 0);
    this.legL = mk(limb(L.legs, '#2a2320', 0.23, 0.36, r), -0.16, HIP, 0);
    this.legR = mk(limb(L.legs, '#2a2320', 0.23, 0.36, r), 0.16, HIP, 0);
    this.cup = new Batch().cyl(0.09, 0.07, 0.16, 0, 0, 0, '#ffffff', { seg: 10 }).cyl(0.075, 0.075, 0.01, 0, 0.15, 0, '#a8642f', { seg: 10 }).mesh(material, false);
    this.cup.position.set(0, -0.6, 0.1); this.cup.rotation.x = 1.25; this.armR.add(this.cup);
    this.phone = new Batch().box(0.15, 0.26, 0.03, 0, 0, 0, '#22303a', { r: 0.014 }).mesh(material, false);
    this.phone.position.set(0, -0.6, 0.12); this.phone.rotation.x = 1.9; this.armR.add(this.phone);
    this.root.scale.setScalar(1.12);

    const d = def.desk, fx = Math.sin(d.ry), fz = Math.cos(d.ry), side = d.x > 0.5 ? -1 : 1;
    this.seat = { x: d.x - fx * 0.85, z: d.z - fz * 0.85, ry: d.ry };
    const out = { x: d.x + side * fz * 1.35, z: d.z - side * fx * 1.35 };   // stand up towards the middle, then round the desk
    this.exit = [{ x: this.seat.x + side * fz * 1.3, z: this.seat.z - side * fx * 1.3 }, out, { x: out.x, z: AISLE }];
    this.pos = { x: this.seat.x, z: this.seat.z, ry: d.ry };
    this.seated = true; this.sit = 1; this.steps = []; this.act = { kind: 'desk', t: rnd(1, 6) }; this.state = 'break'; this.blink = rnd(1, 4); this.speed = rnd(1.55, 1.95);
  }

  /* ---- deciding ---- */
  setState(state, snap) {
    if (state === this.state && !snap) return;
    this.state = state;
    const nap = state === 'sleep' && this.napper;
    if (snap) {
      this.free(); this.steps = []; this.partner = null; this.f = this.homeF; const q = this.world.lift.queue, i = q.indexOf(this); if (i >= 0) q.splice(i, 1);
      if (state === 'work' || nap || (state !== 'live' && Math.random() < 0.35)) { Object.assign(this.pos, this.seat); this.seated = true; this.sit = 1; this.act = { kind: 'desk', t: rnd(3, 9) }; }
      else { const s = this.spot(); Object.assign(this.pos, { x: s.x, z: s.z, ry: s.ry }); this.seated = false; this.sit = s.kind === 'sofa' ? 1 : 0; this.act = { ...s, t: rnd(2, 8) }; }
    } else if (!this.riding && !this.errand) this.decide(); else this.again = true;
  }
  decide() {
    const s = this.state; this.errand = false;
    if (s === 'work' || (s === 'sleep' && this.napper)) { if (!this.seated) this.go({ seat: true }); else this.act = { kind: 'desk', t: 1e9 }; return; }
    if (s === 'live') { if (this.seated) this.go({ ...this.spot(), kind: 'cheer', t: 6 }); else { this.steps = []; this.act = { kind: 'cheer', t: 6 }; } return; }
    this.partner = null; this.errand = false;
    const w = this.world, p = Math.random(), away = Math.round(this.f) !== this.homeF;
    if (p < 0.3) {   // have a chat with someone who is standing around, on any floor
      const mate = one(w.chars.filter(c => c !== this && c.state !== 'work' && !c.steps.length && !c.seated && !c.partner && !c.riding && c.act.kind !== 'sofa' && c.pos.z > 1.9));
      if (mate && (mate.f === this.f || w.lift.queue.length < 2)) {
        mate.partner = this; this.partner = mate; mate.act = { ...mate.act, t: 30 };
        const s2 = mate.pos.x > 0 ? -1 : 1;
        return this.go({ f: mate.f, x: mate.pos.x + s2 * 1.15, z: mate.pos.z, kind: 'chat', t: rnd(6, 10) });
      }
    }
    if (p < 0.45 && w.lift.queue.length < 2) return this.go(this.spot(one([0, 1, 2, 3].filter(f => f !== this.f))));
    if ((p < 0.62 || away) && !this.seated) return this.go({ seat: true, t: rnd(5, 11) });
    this.go(this.spot());
  }
  free() { for (const f of this.world.spots) for (const s of f) if (s.by === this) s.by = null; }
  spot(f = Math.round(this.f)) {
    this.free();
    const open = this.world.spots[f].filter(s => !s.by), s = one(open.length ? open : this.world.spots[f]);
    s.by = this; return { f, x: s.x, z: s.z, ry: s.ry, kind: Array.isArray(s.kind) ? one(s.kind) : s.kind, t: rnd(5, 11) };
  }
  go(to) {
    const f = to.seat ? this.homeF : to.f ?? this.f, now = Math.round(this.f), S = this.seated ? this.exit.map(p => ({ ...p })) : [{ x: this.pos.x, z: AISLE }];
    if (to.seat) this.free();
    if (f !== now) S.push({ x: 5.55, z: AISLE }, { ride: f }, { x: 5.55, z: AISLE });
    if (to.seat) S.push({ x: this.exit[2].x, z: AISLE }, { ...this.exit[1] }, { ...this.exit[0] }, { ...this.seat, sit: true });
    else S.push({ x: to.x, z: AISLE }, { x: to.x, z: to.z });
    this.steps = S; this.seated = false; this.after = to.seat ? { kind: 'desk', t: to.t || 8 } : to;
  }
  /** Tapped: look at the visitor, wave and say something. */
  hello(yaw) {
    this.hi = 3.2; this.hiYaw = yaw;
    this.world.say(this.id, this.state === 'work' ? one(this.def.busy) : one(this.def.lines));
  }

  /* ---- moving ---- */
  walk(dt) {
    let step = dt * this.speed;
    const p = this.pos, k = Math.min(1, dt * 10);
    while (step > 0 && this.steps.length) {
      const n = this.steps[0];
      if (n.ride !== undefined) return this.ride(n, dt);
      const dx = n.x - p.x, dz = n.z - p.z, dist = Math.hypot(dx, dz);
      if (dist > 0.02) p.ry = turn(p.ry, Math.atan2(dx, dz), k);
      if (dist > step) { p.x += dx / dist * step; p.z += dz / dist * step; return true; }
      p.x = n.x; p.z = n.z; step -= dist; this.steps.shift(); if (n.sit) this.seated = true;
    }
    if (!this.steps.length) {
      this.act = this.after || { kind: 'sip', t: 6 };
      if (this.act.kind === 'chat') this.meet();
    }
    return true;
  }
  ride(n, dt) {
    const l = this.world.lift, p = this.pos, k = Math.min(1, dt * 8), to = (x, s = 1.5) => { const d = x - p.x; if (Math.abs(d) < dt * s) { p.x = x; return true; } p.x += Math.sign(d) * dt * s; return false; };
    if (!n.at) { n.at = 'wait'; l.queue.push(this); }
    this.riding = n.at !== 'wait';
    if (n.at === 'wait') { p.ry = turn(p.ry, Math.PI / 2, k); if (l.queue[0] === this) { l.goal = this.f; if (l.s === this.f) n.at = 'in'; } return false; }
    if (n.at === 'in') { p.ry = turn(p.ry, Math.PI / 2, k); if (to(LIFT_X)) { n.at = 'up'; l.goal = n.ride; } return true; }
    if (n.at === 'up') { p.ry = turn(p.ry, 0.5, k * 0.5); this.f = l.s; if (l.s === n.ride) n.at = 'out'; return false; }
    p.ry = turn(p.ry, -Math.PI / 2, k);
    if (to(5.55)) { this.f = n.ride; l.queue.shift(); this.steps.shift(); this.riding = false; if (this.again && !this.errand) { this.again = false; this.decide(); } }
    return true;
  }
  meet() {
    const m = this.partner;
    if (!m || m.steps.length || m.seated || m.partner !== this) { this.act = { kind: 'sip', t: 4 }; if (m?.partner === this) m.partner = null; this.partner = null; return; }
    m.act = { kind: 'chat', t: this.act.t };
    const face = (a, b) => { a.act.ry = Math.atan2(b.pos.x - a.pos.x, b.pos.z - a.pos.z) * 0.72; }; face(this, m); face(m, this);
    this.world.say(this.id, one(this.def.lines)); setTimeout(() => { if (m.act.kind === 'chat') this.world.say(m.id, one(m.def.lines)); }, 2600);
  }

  update(t, dt, still) {
    const p = this.pos, k = Math.min(1, dt * 7); let walking = false;
    if (this.hi > 0) this.hi -= dt;
    const greet = this.hi > 0 && !this.riding;
    if (still) p.ry = this.seated ? this.seat.ry : this.act.ry ?? 0;
    else if (this.steps.length && !(greet && this.steps[0].ride === undefined)) walking = this.walk(dt);
    else if (!greet && (this.act.t -= dt) < 0) {
      if (this.act.kind === 'chat') this.partner = null;
      this.decide();
    }
    const kind = this.steps.length ? 'walk' : this.act.kind, T = still ? 0 : t + this.seed;
    if (greet) p.ry = turn(p.ry, this.seated ? this.seat.ry + Math.max(-0.5, Math.min(0.5, this.hiYaw - this.seat.ry)) : this.hiYaw, k);
    else if (this.seated) p.ry = turn(p.ry, this.seat.ry, k);
    else if (!this.steps.length) p.ry = turn(p.ry, (this.act.ry ?? 0) + (kind === 'dance' ? Math.sin(T * 2.2) * 0.7 : 0), k);

    const down = this.seated || kind === 'sofa' ? 1 : 0;
    this.sit = still ? down : ease(this.sit, down, Math.min(1, dt * 8));
    const s = this.sit, work = this.seated && this.state === 'work' && !greet, sleep = this.seated && this.state === 'sleep' && this.napper && !greet;
    const browse = this.seated && !work && !sleep, cheer = kind === 'cheer', dance = kind === 'dance', phase = t * 9.5 + this.seed, stride = walking ? 1 : 0;
    const hop = cheer ? Math.abs(Math.sin(T * 5)) * 0.32 : dance ? Math.abs(Math.sin(T * 4.4)) * 0.13 : greet && !this.seated ? Math.max(0, Math.sin((3.2 - this.hi) * 9)) * 0.2 * Math.max(0, this.hi - 2) : stride * Math.abs(Math.sin(phase)) * 0.07;
    const o = floorAt(this.f);
    this.root.position.set(p.x, o.y + s * (kind === 'sofa' ? 0.1 : 0.17) + hop, o.z + p.z);
    this.root.rotation.y = p.ry; this.root.rotation.z = dance ? Math.sin(T * 4.4) * 0.1 : stride * Math.sin(phase) * 0.04;

    /* breathing, squash and stretch */
    const breathe = Math.sin(T * (sleep ? 1.4 : 2.3)), squash = cheer || dance ? Math.sin(T * (cheer ? 10 : 8.8)) * 0.04 : breathe * 0.016;
    this.body.scale.set(1 - squash * 0.6, 1 + squash, 1 - squash * 0.6);
    const H = this.head, e = still ? 1 : Math.min(1, dt * 8), talk = greet || kind === 'chat';
    H.position.y = NECK + breathe * 0.014 - (sleep ? 0.06 : 0); H.position.z = sleep ? 0.12 : 0;
    H.rotation.x = ease(H.rotation.x, sleep ? 0.55 : work ? 0.13 + Math.sin(T * 1.7) * 0.06 : kind === 'phone' ? 0.42 : kind === 'stretch' ? -0.25 : talk ? Math.sin(T * 4) * 0.08 : 0, e);
    H.rotation.y = ease(H.rotation.y, sleep ? 0.2 : greet || talk ? 0 : Math.sin(T * 0.7) * (work ? 0.22 : 0.42), e);
    H.rotation.z = Math.sin(T * (dance ? 4.4 : 0.9)) * (dance ? 0.16 : 0.04) + (greet ? 0.12 : 0);
    if (!still) this.blink -= dt; if (this.blink < -0.13) this.blink = rnd(1.6, 5);
    this.eyes.scale.y = sleep ? 0.12 : this.blink < 0 ? 0.1 : 1;
    this.mouth.scale.y = talk ? 0.55 + Math.abs(Math.sin(T * 11)) * 0.9 : cheer || dance ? 1.35 : sleep ? 0.4 : 0.8;

    const swing = stride * Math.sin(phase) * 0.75;
    this.legL.rotation.x = -1.45 * s + (swing + (dance ? Math.sin(T * 4.4) * 0.3 : 0)) * (1 - s); this.legR.rotation.x = -1.45 * s - (swing + (dance ? Math.sin(T * 4.4) * 0.3 : 0)) * (1 - s);
    const sip = !greet && (kind === 'sip' || kind === 'sofa');
    this.cup.visible = sip; this.phone.visible = kind === 'phone' && !greet;
    let L = [-swing, 0], R = [swing, 0];   // [forward, out]
    if (greet) R = [-0.15, 2.55 + Math.sin(T * 12) * 0.35], L = this.seated ? [-1.1, -0.1] : [0, 0.1];
    else if (cheer) L = [-2.8 + Math.sin(T * 10) * 0.25, 0.25], R = [-2.8 - Math.sin(T * 10) * 0.25, 0.25];
    else if (dance) L = [-1.2 + Math.sin(T * 4.4) * 1, 0.5], R = [-1.2 - Math.sin(T * 4.4) * 1, 0.5];
    else if (work) L = [-1.18 + Math.sin(T * 15) * 0.13, -0.16], R = [-1.18 + Math.sin(T * 13 + 2) * 0.13, -0.16];
    else if (sleep) L = R = [-1.3, -0.3];
    else if (browse) L = [-1.1, -0.1], R = [-1.15 + Math.max(0, Math.sin(T * 2.2)) * 0.12, -0.12];
    else if (kind === 'stretch') { const u = 0.5 + 0.5 * Math.sin(T * 1.3); L = [-2.9 * u, 0.5 * u]; R = [-2.9 * u, 0.5 * u]; }
    else if (kind === 'chat') L = [-0.5 - Math.max(0, Math.sin(T * 3.1)) * 0.7, 0.15], R = [-0.5 - Math.max(0, Math.sin(T * 2.3 + 1)) * 0.8, 0.15];
    else if (kind === 'phone') R = [-1.35, -0.25];
    else if (sip) R = [-1.2 - Math.max(0, Math.sin(T * 0.9)) * 0.6, -0.05], L = kind === 'sofa' ? [-0.7, 0] : [0, 0];
    const q = still ? 1 : Math.min(1, dt * 14), A = this.armL.rotation, B = this.armR.rotation;
    A.x = ease(A.x, L[0], q); A.z = ease(A.z, -L[1], q); B.x = ease(B.x, R[0], q); B.z = ease(B.z, R[1], q);
  }
  anchor(v) { return v.set(this.root.position.x, this.root.position.y + 2.4, this.root.position.z); }
}
