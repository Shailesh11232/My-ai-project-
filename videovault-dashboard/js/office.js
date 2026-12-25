// The office tower, the sea around it, and the sky that follows India time.
import * as THREE from 'three';
import { Batch, panel } from './build.js';
import { Character } from './characters.js';
import { TEAM, FLOORS } from './team.js';

const W = 12, D = 7, H = 3.7, BACK = 2.7, BASE = 1.5;   // floor width, depth, height, step back per floor, ground height
const floorAt = f => ({ x: 0, y: BASE + f * H, z: -f * BACK });

/* ---------- light through the day: hour, sky top, horizon, deep water, near water, light colour, light, fill, lamps ---------- */
const HOURS = [
  [0, '#0b1a40', '#2b3d74', '#0a2c42', '#1f5570', '#9fb6ff', 0.55, 0.75, 1],
  [5.3, '#122250', '#4a4f86', '#0c3247', '#2b6078', '#a9b8ff', 0.6, 0.8, 1],
  [6.6, '#5b86c4', '#ffc79a', '#19607a', '#e8a98a', '#ffc08a', 1.9, 1.3, 0.55],
  [8.2, '#3f9fdf', '#d3f0fb', '#0d7288', '#4cc0c6', '#fff0d2', 2.7, 1.75, 0],
  [15.5, '#3f9be0', '#dcf1f6', '#0d7288', '#4cc0c6', '#fff0cf', 2.7, 1.75, 0],
  [17.3, '#5477bd', '#ffc27d', '#17627c', '#b99a96', '#ffb36b', 2.3, 1.4, 0.35],
  [18.4, '#2f3c80', '#e07d72', '#134a66', '#5f6f92', '#f59a86', 1.2, 1, 0.9],
  [19.6, '#0f1f4a', '#38406f', '#0a3046', '#27596f', '#a4b4ff', 0.6, 0.78, 1],
  [24, '#0b1a40', '#2b3d74', '#0a2c42', '#1f5570', '#9fb6ff', 0.55, 0.75, 1],
];
export function lightAt(min) {
  const h = min / 60, i = Math.max(1, HOURS.findIndex(r => r[0] > h)), a = HOURS[i - 1], b = HOURS[i] || a;
  const k = b === a ? 0 : (h - a[0]) / (b[0] - a[0]);
  const c = n => new THREE.Color(a[n]).lerp(new THREE.Color(b[n]), k), v = n => a[n] + (b[n] - a[n]) * k;
  return { top: c(1), horizon: c(2), deep: c(3), near: c(4), sun: c(5), sunI: v(6), fill: v(7), lamp: v(8) };
}

const WOOD = '#c98a52', DARKWOOD = '#8b5a36', WHITE = '#fbf4ea', METAL = '#5a6572';
const ROOMS = [   // ground floor first: floor, wall, rug
  { floor: '#e8d6b8', wall: '#ffd9b0', rug: '#e8644f' }, { floor: '#d9b48c', wall: '#bfe3dc', rug: '#2c8f91' },
  { floor: '#e3c49a', wall: '#ffe2a6', rug: '#4f9d69' }, { floor: '#b67d50', wall: '#f6cfc0', rug: '#28497c' },
];

const plant = (b, x, y, z, s = 1) => b.prop('plant', x, y, z, x * 3, s * 1.05);
function desk(b, d, big) {
  const w = big ? 2.3 : 1.9;
  b.group(d.x, 0, d.z, d.ry, g => {
    g.box(w, 0.1, 0.92, 0, 0.86, 0, big ? DARKWOOD : WOOD, { r: 0.04 });
    g.box(0.1, 0.86, 0.8, -w / 2 + 0.12, 0, 0, WHITE).box(0.46, 0.86, 0.8, w / 2 - 0.3, 0, 0, WHITE, { r: 0.03 });
    for (const y of [0.16, 0.42, 0.66]) g.box(0.3, 0.04, 0.03, w / 2 - 0.3, y, 0.41, METAL);
    g.prop('laptop', 0, 0.96, 0, Math.PI, 1.9);
    g.cyl(0.07, 0.06, 0.14, -w / 2 + 0.32, 0.96, 0.18, '#e8644f', { seg: 10 });
    g.box(0.3, 0.07, 0.22, w / 2 - 0.3, 0.96, 0.05, '#f0b429').box(0.27, 0.06, 0.2, w / 2 - 0.31, 1.03, 0.04, '#2c8f91', { ry: 0.2 });
    g.prop('chair', 0, 0, -0.93, 0, 1.2);
  });
}
function palm(b, x, z, h, lean) {
  for (let i = 0; i < 7; i++) b.cyl(0.17 - i * 0.012, 0.21 - i * 0.012, h / 7 + 0.03, x + lean * (i / 7) ** 2, BASE - 0.05 + i * h / 7, z, i % 2 ? '#a9764a' : '#97663d', { seg: 8 });
  b.group(x + lean, BASE + h - 0.05, z, x, g => {
    for (let i = 0; i < 9; i++) g.leaf(2.1, 0, 0, 0, 1.25 + (i % 3) * 0.24, i * 0.7, i % 2 ? '#3da35d' : '#2c8450', 0.17);
    g.ball(0.15, 0.12, -0.1, 0.1, '#7a4a28').ball(0.15, -0.13, -0.12, 0.05, '#6a3f22');
  });
}

function buildTower(b, glow, glass) {
  /* ground: island, plaza, pier */
  b.cyl(11.5, 12.6, 1.6, 0.4, -0.7, 0, '#e9cf9c', { seg: 40 }).cyl(10.9, 11.4, 0.5, 0.4, 0.75, -0.3, '#7fbf6a', { seg: 40 });
  b.box(W + 2.4, 0.4, D + 2.6, 0, BASE - 0.42, 0.7, '#e8dfd0', { r: 0.12 });
  b.box(2.2, 0.16, 8, -3.2, 0.75, 12.2, WOOD);
  for (let i = 0; i < 9; i++) b.box(2.24, 0.03, 0.1, -3.2, 0.91, 8.7 + i * 0.88, DARKWOOD);
  for (const x of [-4.2, -2.2]) for (const z of [10.5, 13, 15.8]) b.cyl(0.13, 0.13, 2.2, x, -1, z, DARKWOOD, { seg: 8 });
  palm(b, -8.6, 2.6, 4.6, -0.7); palm(b, 8.8, 3.2, 3.9, 0.8); palm(b, 9.4, -2.6, 5.2, 0.5); palm(b, -9, -3.5, 5.4, -0.5);
  for (const [x, z, s] of [[-7.6, 5.4, 0.8], [7.9, 5.6, 0.9], [-9.3, 0.3, 0.6], [6.2, 7.3, 0.6]]) b.ball(s, x, BASE - 0.05, z, '#4fa45c', 1.2, 0.85, 1).ball(s * 0.7, x + s * 0.8, BASE - 0.1, z + 0.2, '#3d8f4d');

  for (let f = 0; f < 4; f++) {
    const o = floorAt(f), R = ROOMS[f];
    b.group(o.x, o.y, o.z, 0, g => {
      g.box(W + 0.5, 0.36, D + 0.3, 0, -0.36, 0, WHITE, { r: 0.06 }).box(W, 0.03, D, 0, 0, 0, R.floor);
      for (let i = 1; i < 6; i++) g.box(0.025, 0.012, D, -W / 2 + i * 2, 0.028, 0, new THREE.Color(R.floor).multiplyScalar(0.86));
      g.box(W - 4.5, 0.035, 2, 0, 0.015, 1.9, R.rug, { r: 0.015 }).box(W - 4.9, 0.036, 1.6, 0, 0.022, 1.9, new THREE.Color(R.rug).lerp(new THREE.Color('#ffffff'), 0.16), { r: 0.015 });
      /* back wall with real openings: you can see the water through them */
      const zb = -D / 2 + 0.1, top = H - 0.36;
      g.box(W, 0.75, 0.2, 0, 0, zb, R.wall).box(W, 0.4, 0.2, 0, top - 0.4, zb, R.wall);
      for (const x of [-W / 2 + 0.25, -2, 2, W / 2 - 0.25]) g.box(x === -2 || x === 2 ? 0.9 : 0.5, top, 0.22, x, 0, zb, R.wall);
      for (const x of [-3.9, 0, 3.9]) g.box(0.08, top - 1.1, 0.1, x, 0.72, zb, WHITE).box(3.2, 0.09, 0.28, x, 0.72, zb + 0.05, WHITE);
      /* left wall: floor to ceiling glass */
      const xl = -W / 2 + 0.08;
      for (const z of [-D / 2 + 0.1, -1.1, 1.2, D / 2 - 0.1]) if (z < 0.9 || f === 3) g.box(0.14, z > 1 ? 1.05 : top, 0.14, xl, 0, z, WHITE);
      g.box(0.14, 0.12, D, xl, 0, 0, WHITE).box(0.12, 0.1, 2.7, xl, 1.02, 2.1, WHITE);
      /* front and right: low glass rail */
      g.box(W, 0.07, 0.07, 0, 0.62, D / 2 - 0.06, WHITE).box(0.07, 0.07, D, W / 2 - 0.05, 0.62, 0, WHITE);
      for (let x = -W / 2 + 0.05; x <= W / 2; x += (W - 0.1) / 6) g.box(0.06, 0.64, 0.06, x, 0, D / 2 - 0.06, WHITE);
      if (f < 3) for (const x of [-W / 2 + 0.3, W / 2 - 0.3]) g.cyl(0.16, 0.16, top, x, 0, 0.55, WHITE, { seg: 12 });
      plant(g, W / 2 - 0.65, 0, 2.85, 0.95); plant(g, -W / 2 + 0.7, 0, 2.8, 0.85);
    });
    glass.group(o.x, o.y, o.z, 0, g => {
      g.box(W, 0.6, 0.03, 0, 0.03, D / 2 - 0.06, '#bfeaf0').box(0.03, 0.6, D, W / 2 - 0.05, 0.03, 0, '#bfeaf0');
      g.box(0.03, H - 0.4, 4.3, -W / 2 + 0.08, 0, -1.3, '#bfeaf0').box(W, H - 1.5, 0.03, 0, 0.75, -D / 2 + 0.1, '#bfeaf0');
    });
    for (const x of [-3.2, 0, 3.2]) if (f < 3) {   // ceiling lamps
      b.cyl(0.02, 0.02, 0.5, x, o.y + H - 0.86, o.z + 0.2, METAL, { seg: 6 }).cyl(0.12, 0.34, 0.24, x, o.y + H - 1.06, o.z + 0.2, '#e8644f');
      glow.cyl(0.29, 0.29, 0.03, x, o.y + H - 1.08, o.z + 0.2, '#fff0bd');
    }
    for (const t of TEAM) if (t.floor === f) b.group(o.x, o.y, o.z, 0, g => desk(g, t.desk, f === 3));
  }

  const on = (f, fn) => { const o = floorAt(f); b.group(o.x, o.y, o.z, 0, g => glow.group(o.x, o.y, o.z, 0, gl => fn(g, gl))); };
  on(3, (g, gl) => {   // owner's cabin
    g.prop('sofa', 5.1, 0, -1.2, -Math.PI / 2, 1.2);
    g.box(0.12, 2.3, 3.4, 0.2, 0, -1.7, '#e9b48f').box(0.2, 0.1, 3.5, 0.2, 2.3, -1.7, WHITE);
    g.box(1.5, 1.9, 0.34, -4.9, 0, -3.1, DARKWOOD);
    for (let i = 0; i < 12; i++) g.box(0.13, 0.36, 0.2, -5.42 + (i % 6) * 0.2, 0.55 + Math.floor(i / 6) * 0.62, -2.95, ['#e8644f', '#f0b429', '#2c8f91', '#fbf4ea'][i % 4]);
    g.cyl(0.13, 0.17, 0.1, -1.7, 0.96, -0.55, DARKWOOD).cyl(0.13, 0.06, 0.22, -1.7, 1.05, -0.55, '#ffc62e');   // trophy
    g.cyl(0.05, 0.22, 1.7, -5.3, 0, 0.7, METAL, { seg: 8 }).cyl(0.2, 0.36, 0.36, -5.3, 1.6, 0.7, '#ffe2a6'); gl.cyl(0.32, 0.32, 0.03, -5.3, 1.6, 0.7, '#fff0bd');
  });
  on(2, (g, gl) => {   // research, script, code
    g.box(1.9, 1.15, 0.08, -3.9, 1.05, -3.2, '#c99663');
    ['#ffd45e', '#ff9d8a', '#9fdcc0', '#fff6dd', '#ffd45e', '#a7d3ff'].forEach((c, i) => g.box(0.4, 0.34, 0.03, -4.5 + (i % 3) * 0.58, 1.2 + Math.floor(i / 3) * 0.5, -3.14, c, { rz: (i % 2 ? 1 : -1) * 0.07 }));
    for (let i = 0; i < 6; i++) g.box(0.5, 0.09, 0.36, -1.7, i * 0.09, -2.7, ['#e8644f', '#2c8f91', '#f0b429'][i % 3], { ry: i * 0.22 });
    g.prop('flipchart', 1.9, 0, -2.1, 0.25, 1.3).prop('rack', 5.35, 0, -2.7, 0, 1.5);
    for (let i = 0; i < 4; i++) gl.box(0.5, 0.05, 0.02, 5.35, 0.4 + i * 0.36, -2.2, ['#7ef0c1', '#ffd45e', '#7cc7ff'][i % 3]);
  });
  on(1, (g, gl) => {   // voice booth + render racks
    for (let i = 0; i < 15; i++) g.box(0.62, 0.5, 0.12 + (i % 2) * 0.09, -5 + (i % 5) * 0.68, 0.85 + Math.floor(i / 5) * 0.55, -3.2, i % 2 ? '#2f6f86' : '#3d879b');
    g.box(0.1, 2.5, 3.2, -0.2, 0, -1.8, '#93cfc6');
    g.cyl(0.03, 0.03, 0.62, -2.95, 0.95, -0.35, METAL, { rx: 0.25, seg: 6 }).ball(0.13, -2.95, 1.62, -0.2, '#30363d', 1, 1.35, 1);
    for (const x of [4.35, 5.25]) {
      g.box(0.78, 2.3, 0.8, x, 0, -2.7, '#2c3540', { r: 0.04 });
      for (let i = 0; i < 8; i++) gl.box(0.52, 0.06, 0.02, x, 0.28 + i * 0.24, -2.29, i % 3 ? '#66d9ff' : '#ff8a65');
    }
    g.prop('camera', 4.5, 0, 0.7, -2.5, 1.05).prop('light', -4.9, 0, 0.5, 0.9, 1.1);
    for (let i = 0; i < 4; i++) g.box(0.42, 0.42, 0.42, 0.75 + (i % 2) * 0.46, Math.floor(i / 2) * 0.42, -2.9, ['#67b45a', '#b5794a', '#e6c56b', '#7aa7d9'][i]);
  });
  on(0, (g, gl) => {   // publishing desk + analytics + chai counter
    g.box(0.1, 2.5, 2.4, 0, 0, -2.2, '#f3bd8c');
    g.box(1.5, 0.95, 0.7, 5, 0, -2.6, DARKWOOD, { r: 0.04 }).box(1.6, 0.07, 0.8, 5, 0.95, -2.6, WHITE).prop('coffee', 4.7, 1.02, -2.65, 0, 1.5);
    for (const x of [5.2, 5.4, 5.6]) g.cyl(0.07, 0.055, 0.13, x, 1.02, -2.5, '#e8644f', { seg: 8 });
    g.cyl(0.2, 0.2, 0.1, -1.8, 0.96, -0.32, '#3a3f47'); gl.cyl(0.15, 0.15, 0.09, -1.8, 1.05, -0.32, '#ff4d3d');   // the big publish button
  });
  /* roof */
  const r = floorAt(4);
  b.box(W - 0.6, 0.34, 5, 0, r.y - 0.36, r.z + 0.6, WHITE, { r: 0.06 }).box(W - 1.2, 0.05, 4.4, 0, r.y - 0.02, r.z + 0.6, '#d9e4d2');
  for (const x of [-W / 2 + 0.6, W / 2 - 0.6]) b.cyl(0.14, 0.14, H - 0.36, x, r.y - H, r.z + 2.7, WHITE, { seg: 10 });
  for (const x of [-3.6, 3.6]) b.box(0.12, 0.7, 0.12, x, r.y, r.z + 1.7, METAL);
  plant(b, 5, r.y, r.z + 1.9, 0.9); plant(b, -5, r.y, r.z + 1.9, 0.9);
  b.cyl(0.05, 0.08, 2.6, 4.3, r.y, r.z - 0.6, METAL, { seg: 8 }).cyl(0.9, 0.2, 0.26, -3.9, r.y + 0.6, r.z - 0.3, '#eef2f4', { rx: 0.7 }).cyl(0.07, 0.07, 0.7, -3.9, r.y, r.z - 0.4, METAL);
  glow.ball(0.12, 4.3, r.y + 2.7, r.z - 0.6, '#ff5a4e');
}

function buildBackdrop(b, glow) {
  const rnd = (n => () => (n = (n * 16807) % 2147483647) / 2147483647)(77);
  for (let i = 0; i < 46; i++) {   // far city, seen across the water
    const x = -150 + i * 6.7 + rnd() * 3, h = 4 + rnd() * 13 * (0.5 + 0.5 * Math.sin(i * 0.5 + 1)), w = 3.4 + rnd() * 3, z = -118 - rnd() * 16;
    b.box(w, h, 4, x, 0, z, ['#8fb0c4', '#a5bfcd', '#7fa3ba'][i % 3]);
    for (let k = 0; k < h / 1.6 - 1; k++) if (rnd() > 0.35) glow.box(w * 0.55 * rnd() + 0.4, 0.34, 0.1, x + (rnd() - 0.5) * w * 0.3, 1 + k * 1.6, z + 2.1, '#ffd98a');
  }
  for (const [x, z, s] of [[-72, -96, 15], [-52, -104, 10], [66, -100, 13], [92, -92, 17]]) b.ball(s, x, -1, z, '#6f9f8c', 1.9, 0.62, 0.8, 20);
}

const boat = (mat, sail, hull) => {
  const b = new Batch();
  b.box(2.6, 0.5, 1, 0, 0, 0, hull, { r: 0.2 }).box(2.2, 0.08, 0.8, 0, 0.48, 0, '#f4dfbd').cyl(0.04, 0.05, 3, 0.1, 0.5, 0, DARKWOOD, { seg: 6 });
  const tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1.5, 0, 0, 0, 2.5, 0, 1.5, 0, 0, 0, 0, 0, 0, 2.5, 0], 3)); tri.computeVertexNormals();
  b.add(tri, sail, 0.2, 0.8, 0).add(tri, '#fff6e6', -0.05, 0.8, 0, 0, Math.PI, 0, 0.7, 0.8, 1);
  return b.mesh(mat, false);
};

const NOISE = `float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4537.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}`;
const OUT = '\n#include <colorspace_fragment>\n}';

export class Office {
  /** opts: { still, onPick(id) } */
  constructor(canvas, opts = {}) {
    this.canvas = canvas; this.still = !!opts.still; this.onPick = opts.onPick || (() => {});
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'low-power' });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
    const s = this.scene = new THREE.Scene(), cam = this.cam = new THREE.PerspectiveCamera(30, 1, 1, 400);
    this.solid = new THREE.MeshLambertMaterial({ vertexColors: true });
    this.people = new THREE.MeshLambertMaterial({ vertexColors: true });
    this.glow = new THREE.MeshBasicMaterial({ vertexColors: true });
    this.cityGlow = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false });
    this.city = new THREE.MeshBasicMaterial({ vertexColors: true });
    this.glassMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.16, depthWrite: false });

    const b = new Batch(), glow = new Batch(), glass = new Batch(), far = new Batch(), farGlow = new Batch();
    buildTower(b, glow, glass); buildBackdrop(far, farGlow);
    this.tower = b.mesh(this.solid);
    s.add(this.tower, glow.mesh(this.glow, false), far.mesh(this.city, false), farGlow.mesh(this.cityGlow, false));
    const gm = glass.mesh(this.glassMat, false); gm.renderOrder = 3; s.add(gm);

    /* light */
    this.sun = new THREE.DirectionalLight('#fff', 2); this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1536, 1536); this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.04;
    Object.assign(this.sun.shadow.camera, { left: -15, right: 15, top: 17, bottom: -13, near: 5, far: 70 });
    this.sun.target.position.set(0, 7, -3);
    this.hemi = new THREE.HemisphereLight('#fff', '#d9b893', 1.4);
    s.add(this.sun, this.sun.target, this.hemi);
    this.lamps = [0, 1, 2, 3].map(f => { const o = floorAt(f), l = new THREE.PointLight('#ffc985', 0, 13, 1.3); l.position.set(0, o.y + 2.6, o.z + 1.4); s.add(l); return l; });

    /* sky */
    this.sky = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, sun: { value: new THREE.Color() }, dir: { value: new THREE.Vector3() }, night: { value: 0 }, t: { value: 0 } },
      vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform vec3 top,hor,sun,dir;uniform float night,t;varying vec3 d;${NOISE}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(hor,top,smoothstep(0.,.34,y));
float a=max(dot(v,normalize(dir)),0.);float disc=smoothstep(.9993,.9995,a);
vec2 q=vec2(atan(v.x,-v.z)*7.+t*.006,v.y*30.);float cl=smoothstep(.52,.8,n(q)*.62+n(q*2.3)*.38)*smoothstep(.015,.06,v.y)*(1.-smoothstep(.2,.42,v.y));
c=mix(c,mix(hor,vec3(1.),.75),cl*(.8-night*.68));
c+=sun*pow(a,90.)*.35*(1.-night*.6);c=mix(c,mix(vec3(1.,.95,.8),vec3(.95,.96,1.),night),disc);
vec2 g=vec2(atan(v.x,-v.z)*110.,v.y*110.);float st=step(.982,h(floor(g)))*smoothstep(.3,.05,length(fract(g)-.5));
c+=st*night*smoothstep(.03,.1,v.y)*(.6+.4*sin(t*1.5+h(floor(g))*40.));gl_FragColor=vec4(c,1.);${OUT}`,
    });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), this.sky); dome.renderOrder = -2; s.add(dome);

    /* water */
    this.sea = new THREE.ShaderMaterial({
      uniforms: { deep: { value: new THREE.Color() }, near: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, t: { value: 0 }, lamp: { value: 0 } },
      vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: `uniform vec3 deep,near,hor;uniform float t,lamp;varying vec3 w;${NOISE}
void main(){float dist=length(w.xz);float far=smoothstep(30.,135.,-w.z);
vec2 p=w.xz*vec2(.42,1.15);float a=n(p+vec2(t*.35,t*.12)),b=n(p*1.9-vec2(t*.28,-t*.2));
vec3 c=mix(deep,near,.22+.5*a*b+far*.35);float r=smoothstep(.66,.74,a*.55+b*.6)*(1.-far);c=mix(c,mix(near,vec3(1.),.4),r*.38);
float e=length((w.xz-vec2(.4,0.))*vec2(1.,1.));float foam=smoothstep(14.1,12.4,e+sin(t*1.1+atan(w.z,w.x)*9.)*.22+a*.7);c=mix(c,mix(near,vec3(1.),.7),foam*.75);
c+=vec3(1.,.72,.38)*lamp*.32*smoothstep(26.,12.,e)*b;
c=mix(c,hor,far*.72);c=mix(c,deep,smoothstep(20.,34.,w.z)*.85);gl_FragColor=vec4(c,1.);${OUT}`,
    });
    const sea = new THREE.Mesh(new THREE.PlaneGeometry(700, 460), this.sea); sea.rotation.x = -Math.PI / 2; sea.position.set(0, 0, -100); s.add(sea);

    this.boats = [['#ffffff', '#e23b32', -26, -34, 0.45, 1.5], ['#ffd45e', '#24406e', 34, -52, -0.35, 1.9], ['#ff9d8a', '#2c8f91', 22, 4, -0.22, 1.1]].map(([sail, hull, x, z, v, k]) => {
      const m = boat(this.solid, sail, hull); m.position.set(x, 0, z); m.scale.setScalar(k); m.userData = { v }; s.add(m); return m;
    });

    /* signs and wall screens */
    const font = (n, w = 700) => `${w} ${n}px "Baloo 2", "Noto Sans Devanagari", sans-serif`;
    this.labels = [];
    const sign = (m, x, y, z, paint, ry = 0) => { m.position.set(x, y, z); m.rotation.y = ry; s.add(m); this.labels.push([m, paint]); return m; };
    const top = floorAt(4), logo = (g, w, h) => {
      g.fillStyle = '#e23b32'; g.beginPath(); g.roundRect(0, 0, w, h, h * 0.24); g.fill();
      g.fillStyle = '#fff6e6'; g.beginPath(); g.moveTo(h * 0.36, h * 0.26); g.lineTo(h * 0.36, h * 0.74); g.lineTo(h * 0.8, h * 0.5); g.fill();
      g.textBaseline = 'middle'; g.font = font(h * 0.62); g.fillText('The Video Vault', h * 0.98, h * 0.55, w - h * 1.2);
    };
    this.sign = sign(panel(8.6, 1.6, 90, logo, { transparent: true }), 0, top.y + 1.35, top.z + 1.72, logo);
    FLOORS.forEach((text, f) => {
      const o = floorAt(f), paint = (g, w, h) => { g.fillStyle = '#5b3b2a'; g.font = font(h * 0.86, 600); g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(text, w / 2, h * 0.56, w); };
      sign(panel(7, 0.34, 110, paint, { transparent: true }), 0, o.y - 0.18, o.z + D / 2 + 0.17, paint);
    });
    const bars = (g, w, h) => {
      g.fillStyle = '#17323b'; g.fillRect(0, 0, w, h); g.fillStyle = '#5fd3c4';
      const v = this.views?.length ? this.views : [], mx = Math.max(1, ...v), bw = (w - 40) / Math.max(1, v.length);
      v.forEach((n, i) => g.fillRect(20 + i * bw, h - 16 - (h - 40) * n / mx, bw * 0.7, (h - 40) * n / mx));
    };
    const o0 = floorAt(0), o1 = floorAt(1);
    this.wall = sign(panel(2.5, 1.35, 90, bars), 2.5, o0.y + 1.65, o0.z - 3.2, bars);
    const onAir = (g, w, h) => { g.fillStyle = this.air ? '#e23b32' : '#4a3a36'; g.beginPath(); g.roundRect(0, 0, w, h, 14); g.fill(); g.fillStyle = this.air ? '#fff' : '#b9a59d'; g.font = font(h * 0.7); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ON AIR', w / 2, h * 0.56); };
    this.airSign = sign(panel(1.7, 0.55, 90, onAir, { transparent: true }), -2.6, o1.y + 2.62, o1.z - 3.05, onAir);
    const liveB = (g, w, h) => { g.fillStyle = this.liveOn ? '#e23b32' : '#3e6470'; g.beginPath(); g.roundRect(0, 0, w, h, 14); g.fill(); g.fillStyle = '#fff'; g.font = font(h * 0.62); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(this.liveOn ? 'LIVE!' : this.nextText || 'NEXT', w / 2, h * 0.56, w - 20); };
    this.liveSign = sign(panel(2.6, 0.8, 90, liveB, { transparent: true }), -2.9, o0.y + 2.2, o0.z - 3.15, liveB);
    document.fonts?.load?.('700 40px "Baloo 2"', 'Video पब्लिश').then(() => { this.repaint(); this.dirty = true; }).catch(() => {});

    /* people */
    const spots = FLOORS.map(() => [[-4.3, 2.3, 0.5], [-2, 2.9, 0], [0.4, 2.4, 0.3], [2.4, 2.9, 0], [4.3, 2.2, -0.3]].map(([x, z, ry]) => ({ x, z, ry, by: null })));
    this.chars = TEAM.map(t => { const c = new Character(t, this.people, floorAt(t.floor), spots[t.floor]); s.add(c.root); return c; });
    const blob = new THREE.MeshBasicMaterial({ color: '#3a2418', transparent: true, opacity: 0.22, depthWrite: false });
    this.blobs = this.chars.map(c => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.48, 18), blob); m.rotation.x = -Math.PI / 2; m.position.y = c.floor.y + 0.075; s.add(m); return m; });

    this.yaw = 0.44; this.drag = 0; this.time = 0; this.dirty = true; this.v = new THREE.Vector3();
    this.setLight(720); this.bindPointer();
  }

  repaint() { for (const [m, p] of this.labels) m.paint(p); }
  setViews(v) { this.views = v; this.repaint(); this.dirty = true; }

  setLight(min) {
    if (this.lightMin !== undefined && Math.abs(min - this.lightMin) < 0.5) return;
    this.lightMin = min;
    const L = lightAt(min), h = min / 60, u = this.sky.uniforms, w = this.sea.uniforms;
    u.top.value.copy(L.top); u.hor.value.copy(L.horizon); u.sun.value.copy(L.sun); u.night.value = Math.max(0, L.lamp * 1.6 - 0.6);
    const day = h > 5.8 && h < 18.6, k = day ? (h - 5.8) / 12.8 : ((h + 24 - 18.6) % 24) / 11.2;   // sun by day, moon by night, left to right
    u.dir.value.set(-0.74 + k * 0.56, 0.035 + Math.sin(k * Math.PI) * 0.075, -1).normalize();
    w.deep.value.copy(L.deep); w.near.value.copy(L.near); w.hor.value.copy(L.horizon); w.lamp.value = L.lamp;
    this.sun.color.copy(L.sun); this.sun.intensity = L.sunI; this.sun.position.set(-17 + k * 20, 27, 22);
    this.hemi.color.copy(L.horizon).lerp(new THREE.Color('#ffffff'), 0.6); this.hemi.intensity = L.fill;
    this.lamps.forEach(l => { l.intensity = L.lamp * 26; });
    this.people.emissive.set('#ffb070').multiplyScalar(L.lamp * 0.1);
    this.glow.color.setScalar(0.72 + L.lamp * 0.5);
    this.city.color.copy(L.horizon).lerp(new THREE.Color('#ffffff'), 0.35 * (1 - L.lamp)).multiplyScalar(1.05 - L.lamp * 0.2);
    this.cityGlow.opacity = L.lamp;
    this.glassMat.opacity = 0.17 - L.lamp * 0.07;
    this.r.shadowMap.needsUpdate = true; this.dirty = true;
    this.seaHex = '#' + L.deep.getHexString();
  }

  /** status: Map id -> { state }. nextText goes on the publish board. */
  setStatus(status, nextText, snap) {
    for (const c of this.chars) c.setState(status.get(c.id).state, snap || this.still);
    const air = status.get('voice').state === 'work', live = status.get('publisher').state === 'live';
    if (air !== this.air || live !== this.liveOn || nextText !== this.nextText) { this.air = air; this.liveOn = live; this.nextText = nextText; this.repaint(); }
    this.dirty = true;
  }

  /** Fit the tower inside `safe` = the part of the canvas (CSS px) that is free of text. */
  resize(w, h, safe) {
    this.size = { w, h }; this.safe = safe;
    const dpr = Math.min(window.devicePixelRatio || 1, w < 700 ? 1.75 : 2);
    this.r.setPixelRatio(dpr); this.r.setSize(w, h, false);
    this.fit(); this.dirty = true;
  }
  fit() {
    const { w, h } = this.size, s = this.safe, cam = this.cam, top = floorAt(4);
    const elev = 0.27, look = new THREE.Vector3(0, 8.4, -3.5), dir = new THREE.Vector3(Math.sin(this.yaw + this.drag) * Math.cos(elev), Math.sin(elev), Math.cos(this.yaw + this.drag) * Math.cos(elev));
    const dist = 44; cam.position.copy(look).addScaledVector(dir, dist); cam.lookAt(look); cam.updateMatrixWorld();
    const pts = [];   // outline of the tower in tangent space
    for (const x of [-W / 2 - 0.5, W / 2 + 0.5]) pts.push([x, 0.4, 4.6], [x, top.y + 1.9, top.z + 1.7], [x, BASE + H, 3.6]);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of pts) { const v = new THREE.Vector3(...p).applyMatrix4(cam.matrixWorldInverse), x = v.x / -v.z, y = v.y / -v.z; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const f = Math.min((s.right - s.left) / (x1 - x0), (s.bottom - s.top) / (y1 - y0));   // px per unit of tangent
    const cx = (s.left + s.right) / 2 - (x0 + x1) / 2 * f, cy = s.bottom + y0 * f;   // where the camera axis lands on screen
    cam.fov = 2 * Math.atan(h / 2 / f) * 180 / Math.PI; cam.aspect = w / h;
    cam.setViewOffset(w, h, w / 2 - cx, h / 2 - cy, w, h);
    cam.updateProjectionMatrix();
  }

  bindPointer() {
    const el = this.canvas, ray = new THREE.Raycaster(); let start = null;
    el.addEventListener('pointerdown', e => { start = { x: e.clientX, y: e.clientY, d: this.drag }; });
    addEventListener('pointermove', e => { if (start && this.size) { this.drag = Math.max(-0.42, Math.min(0.3, start.d - (e.clientX - start.x) * 0.003)); this.fit(); this.dirty = true; } });
    addEventListener('pointercancel', () => { start = null; });
    addEventListener('pointerup', e => {
      const s = start; start = null;
      if (!s || e.target !== el || Math.hypot(e.clientX - s.x, e.clientY - s.y) > 8) return;
      const b = el.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2((e.clientX - b.left) / b.width * 2 - 1, 1 - (e.clientY - b.top) / b.height * 2), this.cam);
      const hit = ray.intersectObjects(this.chars.map(c => c.root), true)[0];
      if (hit) this.onPick(hit.object.userData.id);
    });
  }

  /** Advance and draw. Returns bubble anchors in CSS px: [{ id, x, y }] */
  frame(dt) {
    const t = this.time += this.still ? 0 : dt;
    this.sky.uniforms.t.value = this.sea.uniforms.t.value = t;
    this.chars.forEach((c, i) => { c.update(t, dt, this.still); this.blobs[i].position.x = c.root.position.x; this.blobs[i].position.z = c.root.position.z; });
    for (const b of this.boats) { b.position.x += b.userData.v * (this.still ? 0 : dt); if (Math.abs(b.position.x) > 60) b.position.x *= -0.98; b.position.y = -0.1 + Math.sin(t * 1.1 + b.position.z) * 0.08; b.rotation.z = Math.sin(t * 0.9 + b.position.z) * 0.05; }
    this.r.render(this.scene, this.cam); this.dirty = false;
    const { w, h } = this.size;
    return this.chars.map(c => { c.anchor(this.v).project(this.cam); return { id: c.id, x: (this.v.x + 1) / 2 * w, y: (1 - this.v.y) / 2 * h }; });
  }
}
