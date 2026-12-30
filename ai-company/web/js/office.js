// The office tower, the sea around it, and the sky that follows India time.
import * as THREE from 'three';
import { Batch, panel } from './build.js';
import { Character } from './characters.js';
import { W, D, H, BACK, BASE, AISLE, LIFT_X, floorAt } from './layout.js';
import { Rig } from './camera.js';
import { Lift, Gulls, Dolphin, Confetti } from './life.js';

/* ---------- light through the day: hour, sky top, horizon, deep water, near water, light colour, light, fill, lamps ---------- */
const HOURS = [
  [0, '#0b1a40', '#2b3d74', '#0a2c42', '#1f5570', '#9fb6ff', 0.55, 0.75, 1],
  [5.3, '#122250', '#4a4f86', '#0c3247', '#2b6078', '#a9b8ff', 0.6, 0.8, 1],
  [6.6, '#5b86c4', '#ffc79a', '#19607a', '#e8a98a', '#ffc08a', 1.9, 1.3, 0.55],
  [8.2, '#2f97e6', '#cdeefc', '#0d7288', '#3cc3cf', '#ffedc4', 3.5, 1.35, 0],
  [15.5, '#2f93e8', '#d3eff8', '#0d7288', '#3cc3cf', '#ffebc0', 3.5, 1.35, 0],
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
  { floor: '#efd9b0', wall: '#ff9f7a', rug: '#e2483a' }, { floor: '#dfb283', wall: '#5fc9c0', rug: '#1f8f98' },
  { floor: '#ecc78f', wall: '#ffc84a', rug: '#3f9d63' }, { floor: '#b8713f', wall: '#f08fa6', rug: '#2b4c94' },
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

function buildTower(b, glow, glass, TEAM) {
  /* ground: island, plaza, pier */
  b.cyl(11.5, 12.6, 1.6, 0.4, -0.7, 0, '#e9cf9c', { seg: 40 }).cyl(10.9, 11.4, 0.5, 0.4, 0.75, -0.3, '#7fbf6a', { seg: 40 });
  b.box(W + 2.4, 0.4, D + 2.6, 0, BASE - 0.42, 0.7, '#e8dfd0', { r: 0.12 });
  b.box(2.2, 0.16, 8, -3.2, 0.75, 12.2, WOOD);
  for (let i = 0; i < 9; i++) b.box(2.24, 0.03, 0.1, -3.2, 0.91, 8.7 + i * 0.88, DARKWOOD);
  for (const x of [-4.2, -2.2]) for (const z of [10.5, 13, 15.8]) b.cyl(0.13, 0.13, 2.2, x, -1, z, DARKWOOD, { seg: 8 });
  palm(b, -8.6, 2.6, 4.6, -0.7); palm(b, 9.7, 3.9, 3.9, 0.8); palm(b, 10.2, -2.8, 5.2, 0.6); palm(b, -9, -3.5, 5.4, -0.5);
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
      g.box(W, 0.07, 0.07, 0, 0.62, D / 2 - 0.06, WHITE).box(0.07, 0.07, 4.5, W / 2 - 0.05, 0.62, -1.25, WHITE).box(0.07, 0.07, 1, W / 2 - 0.05, 0.62, 3, WHITE);
      for (const z of [1, 2.5]) g.box(0.07, 0.64, 0.07, W / 2 - 0.05, 0, z, WHITE);
      for (let x = -W / 2 + 0.05; x <= W / 2; x += (W - 0.1) / 6) g.box(0.06, 0.64, 0.06, x, 0, D / 2 - 0.06, WHITE);
      if (f < 3) for (const x of [-W / 2 + 0.3, W / 2 - 0.3]) g.cyl(0.16, 0.16, top, x, 0, 0.55, WHITE, { seg: 12 });
      plant(g, W / 2 - 0.65, 0, 2.85, 0.95); plant(g, -W / 2 + 0.7, 0, 2.8, 0.85);
    });
    glass.group(o.x, o.y, o.z, 0, g => {
      g.box(W, 0.6, 0.03, 0, 0.03, D / 2 - 0.06, '#bfeaf0').box(0.03, 0.6, 4.5, W / 2 - 0.05, 0.03, -1.25, '#bfeaf0').box(0.03, 0.6, 1, W / 2 - 0.05, 0.03, 3, '#bfeaf0');
      g.box(0.03, H - 0.4, 4.3, -W / 2 + 0.08, 0, -1.3, '#bfeaf0').box(W, H - 1.5, 0.03, 0, 0.75, -D / 2 + 0.1, '#bfeaf0');
    });
    for (const x of [-3.2, 0, 3.2]) if (f < 3) {   // ceiling lamps
      b.cyl(0.02, 0.02, 0.5, x, o.y + H - 0.86, o.z + 0.2, METAL, { seg: 6 }).cyl(0.12, 0.34, 0.24, x, o.y + H - 1.06, o.z + 0.2, '#e8644f');
      glow.cyl(0.29, 0.29, 0.03, x, o.y + H - 1.08, o.z + 0.2, '#fff0bd');
    }
    for (const t of TEAM) if (t.floor === f) b.group(o.x, o.y, o.z, 0, g => desk(g, t.desk, t.id === 'shailesh'));
  }

  const on = (f, fn) => { const o = floorAt(f); b.group(o.x, o.y, o.z, 0, g => glow.group(o.x, o.y, o.z, 0, gl => fn(g, gl))); };
  on(3, (g, gl) => {   // owner's cabin + finance/admin
    g.prop('sofa', 5.1, 0, -1.2, -Math.PI / 2, 1.2);
    g.box(0.12, 2.3, 3.4, 0.2, 0, -1.7, '#e9b48f').box(0.2, 0.1, 3.5, 0.2, 2.3, -1.7, WHITE);
    g.box(1.5, 1.9, 0.34, -4.9, 0, -3.1, DARKWOOD);
    for (let i = 0; i < 12; i++) g.box(0.13, 0.36, 0.2, -5.42 + (i % 6) * 0.2, 0.55 + Math.floor(i / 6) * 0.62, -2.95, ['#e8644f', '#f0b429', '#2c8f91', '#fbf4ea'][i % 4]);
    g.cyl(0.05, 0.22, 1.7, -5.3, 0, 0.7, METAL, { seg: 8 }).cyl(0.2, 0.36, 0.36, -5.3, 1.6, 0.7, '#ffe2a6'); gl.cyl(0.32, 0.32, 0.03, -5.3, 1.6, 0.7, '#fff0bd');
    for (const x of [0.75, 1.35]) { g.box(0.55, 1.35, 0.6, x, 0, -2.95, '#7f8c98', { r: 0.03 }); for (const y of [0.25, 0.68, 1.1]) g.box(0.22, 0.04, 0.03, x, y, -2.63, WHITE); }   // file cabinets
    g.box(0.75, 0.75, 0.6, 4.1, 0, -2.95, '#2f3b46', { r: 0.05 }).cyl(0.14, 0.14, 0.05, 4.1, 0.35, -2.63, '#ffd45e', { rx: Math.PI / 2 });   // safe
  });
  on(2, (g, gl) => {   // sales: meeting corner + chai counter
    g.box(1.9, 1.15, 0.08, -3.9, 1.05, -3.2, '#c99663');
    ['#ffd45e', '#ff9d8a', '#9fdcc0', '#fff6dd', '#ffd45e', '#a7d3ff'].forEach((c, i) => g.box(0.4, 0.34, 0.03, -4.5 + (i % 3) * 0.58, 1.2 + Math.floor(i / 3) * 0.5, -3.14, c, { rz: (i % 2 ? 1 : -1) * 0.07 }));
    g.prop('flipchart', 0.2, 0, -2.3, 0.2, 1.3).cyl(0.75, 0.75, 0.08, 2.2, 0.78, -0.9, WOOD, { seg: 24 }).cyl(0.09, 0.36, 0.78, 2.2, 0, -0.9, METAL);
    g.prop('chair', 1.2, 0, -1.2, 1.3, 1.2).prop('chair', 3.2, 0, -1.2, -1.3, 1.2).prop('laptop', 2.2, 0.86, -0.9, Math.PI, 1.6);
    g.box(1.5, 0.95, 0.7, 5, 0, -2.6, DARKWOOD, { r: 0.04 }).box(1.6, 0.07, 0.8, 5, 0.95, -2.6, WHITE).prop('coffee', 4.7, 1.02, -2.65, 0, 1.5);
    for (const x of [5.2, 5.4, 5.6]) g.cyl(0.07, 0.055, 0.13, x, 1.02, -2.5, '#e8644f', { seg: 8 });
  });
  on(1, (g, gl) => {   // dev: server racks and the manager's side
    g.box(0.1, 2.5, 2.6, -0.1, 0, -2.1, '#93cfc6');
    for (const x of [4.35, 5.25]) {
      g.box(0.78, 2.3, 0.8, x, 0, -2.7, '#2c3540', { r: 0.04 });
      for (let i = 0; i < 8; i++) gl.box(0.52, 0.06, 0.02, x, 0.28 + i * 0.24, -2.29, i % 3 ? '#66d9ff' : '#ff8a65');
    }
    g.prop('flipchart', -4.9, 0, -2.2, 0.35, 1.3).prop('rack', 0.7, 0, -2.8, 0, 1.5);
    for (let i = 0; i < 4; i++) gl.box(0.5, 0.05, 0.02, 0.7, 0.4 + i * 0.36, -2.3, ['#7ef0c1', '#ffd45e', '#7cc7ff'][i % 3]);
  });
  on(0, (g, gl) => {   // content studio
    g.prop('camera', 5.2, 0, 0.75, -2.6, 0.95).prop('light', -5.2, 0, 1.05, 0.9, 1);
    const v = TEAM.find(t => t.id === 'voice')?.desk, p = TEAM.find(t => t.id === 'publisher')?.desk;
    if (v) g.cyl(0.03, 0.03, 0.62, v.x - 0.3, 0.95, v.z + 0.25, METAL, { rx: 0.25, seg: 6 }).ball(0.13, v.x - 0.3, 1.62, v.z + 0.4, '#30363d', 1, 1.35, 1);
    if (p) g.cyl(0.28, 0.3, 0.1, p.x + 0.65, 1.02, p.z + 0.12, '#ffd45e', { seg: 20 });   // base of the big publish button (this.button)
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
  for (let i = 0; i < 78; i++) {   // far city on an arc across the water
    const a = -2.1 + i * 0.054 + rnd() * 0.02, R = 118 + rnd() * 16, h = 4 + rnd() * 13 * (0.5 + 0.5 * Math.sin(i * 0.5 + 1)), w = 3.4 + rnd() * 3;
    b.group(Math.sin(a) * R, 0, -Math.cos(a) * R, -a, g => glow.group(Math.sin(a) * R, 0, -Math.cos(a) * R, -a, gl => {
      g.box(w, h, 4, 0, 0, 0, ['#8fb0c4', '#a5bfcd', '#7fa3ba'][i % 3]);
      for (let k = 0; k < h / 1.6 - 1; k++) if (rnd() > 0.35) gl.box(w * 0.55 * rnd() + 0.4, 0.34, 0.1, (rnd() - 0.5) * w * 0.3, 1 + k * 1.6, 2.1, '#ffd98a');
    }));
  }
  for (const [x, z, s] of [[-72, -96, 15], [-52, -104, 10], [66, -100, 13], [92, -92, 17], [-108, -30, 14], [-112, 6, 10], [112, -20, 13]]) b.ball(s, x, -1, z, '#6f9f8c', 1.9, 0.62, 0.45, 20);
}

const boat = (mat, sail, hull) => {
  const b = new Batch();
  b.box(2.6, 0.5, 1, 0, 0, 0, hull, { r: 0.2 }).box(2.2, 0.08, 0.8, 0, 0.48, 0, '#f4dfbd').cyl(0.04, 0.05, 3, 0.1, 0.5, 0, DARKWOOD, { seg: 6 });
  const tri = new THREE.BufferGeometry();
  tri.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 1.5, 0, 0, 0, 2.5, 0, 1.5, 0, 0, 0, 0, 0, 0, 2.5, 0], 3)); tri.computeVertexNormals();
  b.add(tri, sail, 0.2, 0.8, 0).add(tri, '#fff6e6', -0.05, 0.8, 0, 0, Math.PI, 0, 0.7, 0.8, 1);
  return b.mesh(mat, false);
};

/** A soft light edge, so the people stand out from the room behind them. */
const rim = (mat, u) => { mat.onBeforeCompile = s => { s.uniforms.rimC = u; s.fragmentShader = 'uniform vec3 rimC;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'outgoingLight+=rimC*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.6);\n#include <opaque_fragment>'); }; return mat; };
/** Rooms get darker towards the back wall and the corners, like real ones. */
const roomShade = mat => {
  mat.onBeforeCompile = s => {
    s.vertexShader = 'varying vec3 wp;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nwp=position;');
    s.fragmentShader = 'varying vec3 wp;\n' + s.fragmentShader.replace('#include <opaque_fragment>', `float fl=floor((wp.y-${BASE.toFixed(2)}+.02)/${H.toFixed(2)}),ly=wp.y-${BASE.toFixed(2)}-fl*${H.toFixed(2)},lz=wp.z+fl*${BACK.toFixed(2)};
float inn=step(0.,fl)*step(fl,3.)*step(abs(wp.x),6.1)*step(-3.6,lz);
float ao=smoothstep(2.6,-3.4,lz)*.2+(1.-smoothstep(0.,1.1,lz+3.3))*.16+smoothstep(2.1,3.4,ly)*.16+(1.-smoothstep(0.,.5,ly))*step(lz,3.)*.07;
outgoingLight*=mix(vec3(1.),vec3(1.-ao,1.-ao*1.12,1.-ao*1.05),inn);
#include <opaque_fragment>`);
  };
  return mat;
};

const NOISE = `float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*4537.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}`;
const OUT = '\n#include <colorspace_fragment>\n}';

export class Office {
  /** opts: { still, onPick(id), onSay(id, text), onUser() } */
  constructor(canvas, opts = {}) {
    this.canvas = canvas; this.still = !!opts.still; this.opts = opts;
    const phone = matchMedia('(pointer: coarse)').matches || innerWidth < 700;
    const r = this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.shadowMap.autoUpdate = false;
    this.shadowEvery = phone ? 2 : 1; this.quality = 1; this.adapt = true; this.slow = 0; this.n = 0;
    const s = this.scene = new THREE.Scene(), cam = this.cam = new THREE.PerspectiveCamera(30, 1, 1, 400);
    this.solid = new THREE.MeshLambertMaterial({ vertexColors: true });
    this.rimC = { value: new THREE.Color() };
    this.people = rim(new THREE.MeshLambertMaterial({ vertexColors: true }), this.rimC);
    this.rooms = roomShade(new THREE.MeshLambertMaterial({ vertexColors: true }));
    this.glow = new THREE.MeshBasicMaterial({ vertexColors: true });
    this.cityGlow = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false });
    this.city = new THREE.MeshBasicMaterial({ vertexColors: true });
    this.glassMat = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.16, depthWrite: false });

    const b = new Batch(), glow = new Batch(), glass = new Batch(), far = new Batch(), farGlow = new Batch();
    buildTower(b, glow, glass, opts.team); buildBackdrop(far, farGlow);
    this.tower = b.mesh(this.rooms);
    s.add(this.tower, glow.mesh(this.glow, false), far.mesh(this.city, false), farGlow.mesh(this.cityGlow, false));
    const gm = glass.mesh(this.glassMat, false); gm.renderOrder = 3; s.add(gm);

    /* light */
    this.sun = new THREE.DirectionalLight('#fff', 2); this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(phone ? 1280 : 2048, phone ? 1280 : 2048); this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.04;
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
      uniforms: { deep: { value: new THREE.Color() }, near: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, t: { value: 0 }, lamp: { value: 0 }, sun: { value: new THREE.Color() } },
      vertexShader: 'varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}',
      fragmentShader: `uniform vec3 deep,near,hor,sun;uniform float t,lamp;varying vec3 w;${NOISE}
void main(){float dist=length(w.xz);float far=smoothstep(30.,135.,dist)*smoothstep(26.,-6.,w.z);
vec2 p=w.xz*vec2(.62,1.5);float a=n(p+vec2(t*.35,t*.12)),b=n(p*1.9-vec2(t*.28,-t*.2));
vec3 c=mix(deep,near,.22+.5*a*b+far*.35);float r=smoothstep(.72,.78,a*.55+b*.6)*(1.-far);c=mix(c,mix(near,vec3(1.),.45),r*.42);
float gl=smoothstep(.83,.93,n(w.xz*vec2(1.5,3.6)+vec2(t*.9,-t*.6))*.6+n(w.xz*vec2(2.3,5.1)-vec2(t*.7,t*.5))*.45);c+=sun*gl*(.4-far*.3)*(1.-lamp*.55);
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
      g.textBaseline = 'middle'; g.font = font(h * 0.62); g.fillText(opts.name, h * 0.98, h * 0.55, w - h * 1.2);
    };
    this.sign = sign(panel(8.6, 1.6, 90, logo, { transparent: true }), 0, top.y + 1.35, top.z + 1.72, logo);
    opts.floors.forEach((text, f) => {
      const o = floorAt(f), paint = (g, w, h) => { g.fillStyle = '#5b3b2a'; g.font = font(h * 0.86, 600); g.textBaseline = 'middle'; g.textAlign = 'center'; g.fillText(text, w / 2, h * 0.56, w); };
      sign(panel(7, 0.34, 110, paint, { transparent: true }), 0, o.y - 0.18, o.z + D / 2 + 0.17, paint);
    });
    const bars = (g, w, h) => {
      g.fillStyle = '#17323b'; g.fillRect(0, 0, w, h); g.fillStyle = '#5fd3c4';
      const v = this.views?.length ? this.views : [], mx = Math.max(1, ...v), bw = (w - 40) / Math.max(1, v.length);
      v.forEach((n, i) => g.fillRect(20 + i * bw, h - 16 - (h - 40) * n / mx, bw * 0.7, (h - 40) * n / mx));
    };
    const o0 = floorAt(0), o3 = floorAt(3);
    this.wall = sign(panel(2.4, 1.05, 90, bars), 3.9, o0.y + 2.35, o0.z - 3.2, bars);
    const onAir = (g, w, h) => { g.fillStyle = this.air ? '#e23b32' : '#4a3a36'; g.beginPath(); g.roundRect(0, 0, w, h, 14); g.fill(); g.fillStyle = this.air ? '#fff' : '#b9a59d'; g.font = font(h * 0.7); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ON AIR', w / 2, h * 0.56); };
    this.airSign = sign(panel(1.7, 0.55, 90, onAir, { transparent: true }), -4, o0.y + 2.6, o0.z - 3.05, onAir);
    const liveB = (g, w, h) => { g.fillStyle = this.liveOn ? '#e23b32' : '#3e6470'; g.beginPath(); g.roundRect(0, 0, w, h, 14); g.fill(); g.fillStyle = '#fff'; g.font = font(h * 0.62); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(this.liveOn ? 'LIVE!' : this.nextText || 'NEXT', w / 2, h * 0.56, w - 20); };
    this.liveSign = sign(panel(2.6, 0.8, 90, liveB, { transparent: true }), 0, o0.y + 2.5, o0.z - 3.15, liveB);
    const todo = (g, w, h) => { const n = this.approvals || 0; g.fillStyle = n ? '#ffd60a' : '#24606a'; g.beginPath(); g.roundRect(0, 0, w, h, 18); g.fill(); g.fillStyle = n ? '#3b2a00' : '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = font(h * 0.46); g.fillText(n ? `${n} approval baaki` : 'Sab clear', w / 2, h * 0.55, w - 30); };
    this.todo = sign(panel(3, 0.95, 90, todo, { transparent: true }), -2.1, o3.y + 2.5, o3.z - 3.15, todo);
    document.fonts?.load?.('700 40px "Baloo 2"', 'Video पब्लिश').then(() => { this.repaint(); this.dirty = true; }).catch(() => {});

    /* people, lift, birds */
    this.lift = new Lift(s, this.solid, this.glassMat);
    const spots = [
      [[-5, 2.8, 0.5, ['phone', 'stretch']], [-1.9, 2.85, 0.1, ['dance', 'sip']], [0.4, 2.8, 0.3, ['stretch', 'phone']], [2.4, 2.85, 0, ['sip', 'dance']], [4.4, 2.8, -0.2, ['phone', 'sip']]],
      [[-4.6, 2.75, 0.5, ['dance', 'sip']], [-2, 2.85, 0.1, ['phone', 'sip']], [0.8, 2.8, 0.2, ['dance', 'stretch']], [3, 2.8, 0, ['sip', 'phone']]],
      [[4.9, -1.75, 2.7, 'sip'], [-4.4, 2.75, 0.5, ['sip', 'phone']], [-1.9, 2.85, 0, ['stretch', 'sip']], [0.5, 2.8, 0.2, ['phone', 'dance']], [3, 2.85, 0, ['sip', 'dance']]],
      [[4.95, -0.75, -Math.PI / 2, 'sofa'], [-4.3, 2.75, 0.5, ['sip', 'phone']], [-1.6, 2.8, 0.1, ['stretch', 'phone']], [1.4, 2.8, 0.1, ['sip', 'dance']], [3.4, 2.8, 0, ['phone', 'sip']]],
    ].map(f => f.map(([x, z, ry, kind]) => ({ x, z, ry, kind, by: null })));
    const world = { spots, lift: this.lift, chars: [], say: (id, text) => opts.onSay?.(id, text) };
    this.chars = world.chars;
    for (const t of opts.team) { const c = new Character(t, this.people, world); s.add(c.root); this.chars.push(c); }
    const blob = new THREE.MeshBasicMaterial({ color: '#3a2418', transparent: true, opacity: 0.2, depthWrite: false });
    this.blobs = this.chars.map(() => { const m = new THREE.Mesh(new THREE.CircleGeometry(0.48, 18), blob); m.rotation.x = -Math.PI / 2; s.add(m); return m; });
    this.gulls = new Gulls(s, phone ? 5 : 8); this.dolphin = new Dolphin(s, this.solid); this.confetti = new Confetti(s);
    this.steam = Array.from({ length: 5 }, (_, i) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthWrite: false })); m.userData.p = i / 5; s.add(m); return m; });
    this.button = new Batch().cyl(0.21, 0.23, 0.1, 0, 0, 0, '#ff3b2d', { seg: 20 }).mesh(this.people); this.pub = opts.team.find(t => t.id === 'publisher')?.desk; this.button.visible = !!this.pub; if (this.pub) this.button.position.set(this.pub.x + 0.65, floorAt(0).y + 1.11, this.pub.z + 0.12); s.add(this.button);

    this.time = 0; this.dirty = true; this.v = new THREE.Vector3(); this.zone = null;
    this.rig = new Rig(cam, canvas, { onTap: (x, y) => this.tap(x, y), onUser: () => { this.dirty = true; opts.onUser?.(); } });
    this.setLight(720);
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
    w.deep.value.copy(L.deep); w.near.value.copy(L.near); w.hor.value.copy(L.horizon); w.lamp.value = L.lamp; w.sun.value.copy(L.sun);
    this.sun.color.copy(L.sun); this.sun.intensity = L.sunI; this.sun.position.set(-17 + k * 20, 27, 22);
    this.hemi.color.copy(L.horizon).lerp(new THREE.Color('#ffffff'), 0.6); this.hemi.intensity = L.fill;
    this.lamps.forEach(l => { l.intensity = L.lamp * 26; });
    this.people.emissive.set('#ffb070').multiplyScalar(L.lamp * 0.1); this.rimC.value.copy(L.sun).multiplyScalar(0.42 - L.lamp * 0.2);
    this.gulls.list.forEach(b => { b.g.visible = L.lamp < 0.75; }); this.gulls.mat.color.copy(L.sun).lerp(new THREE.Color('#ffffff'), 0.6);
    this.glow.color.setScalar(0.72 + L.lamp * 0.5);
    this.city.color.copy(L.horizon).lerp(new THREE.Color('#ffffff'), 0.45 * (1 - L.lamp)).multiplyScalar(1.22 - L.lamp * 0.37);
    this.cityGlow.opacity = L.lamp;
    this.glassMat.opacity = 0.17 - L.lamp * 0.07;
    this.r.shadowMap.needsUpdate = true; this.dirty = true;
    this.seaHex = '#' + L.deep.getHexString();
  }

  /** status: Map id -> { state }. nextText goes on the publish board. */
  setStatus(status, nextText, snap) {
    for (const c of this.chars) { const st = status.get(c.id).state; if (snap || (this.still && c.state !== st)) { c.setState(st, true); c.pose = true; } else c.setState(st); }
    const air = status.get('voice')?.state === 'work', live = status.get('publisher')?.state === 'live';
    if (live && !this.liveOn && !this.still) this.party();
    if (air !== this.air || live !== this.liveOn || nextText !== this.nextText) { this.air = air; this.liveOn = live; this.nextText = nextText; this.repaint(); }
    this.dirty = true;
  }

  /** home = free part of the canvas for the whole tower, near = free part for close-ups (CSS px). */
  resize(w, h, home, near) {
    this.size = { w, h }; this.setQuality(this.quality);
    const top = floorAt(4), pts = [];
    for (const x of [-W / 2 - 0.5, LIFT_X + 0.7]) pts.push([x, 0.4, 4.6], [x, BASE + H, 3.6]);
    for (const x of [-W / 2, W / 2]) pts.push([x, top.y + 1.9, top.z + 1.7]);
    this.rig.resize(w, h, home, near, pts); this.near = near; this.dirty = true;
  }
  setQuality(q) {
    const { w, h } = this.size, dpr = Math.min(window.devicePixelRatio || 1, w < 700 ? 1.75 : 2);
    this.quality = q; this.r.setPixelRatio(Math.max(1, dpr * q)); this.r.setSize(w, h, false);
  }
  /** Slow phone: first refresh shadows less often, then draw fewer pixels. */
  watchSpeed(dt) {
    if (!this.adapt || this.time < 3) return;
    this.slow = this.slow * 0.96 + (dt > 1 / 36 ? 0.04 : 0);
    if (this.slow < 0.6) return;
    this.slow = 0;
    if (this.shadowEvery < 4) this.shadowEvery *= 2; else if (this.quality > 0.6) this.setQuality(this.quality - 0.18);
  }

  /* ---------- where the camera looks: 'all', a floor 0-3, or a person's id ---------- */
  look(what) {
    this.zone = what; this.dirty = true; this.rig.still = this.still;
    if (what === 'all') return this.rig.overview();
    if (typeof what === 'number') {
      const o = floorAt(what), n = this.near, seen = Math.max(8.4, Math.min(13.6, 5 * (n.right - n.left) / (n.bottom - n.top))), start = this.time;
      // narrow screen: pan slowly along the room instead of showing it tiny
      return this.rig.goto(() => ({ x: 0.5 - Math.cos((this.time - start) * 0.32) * (13.6 - seen) / 2, y: o.y + (what ? 1.45 : 2.3), z: o.z }), 5, seen, 0.26);
    }
    const c = this.chars.find(x => x.id === what);
    this.rig.goto(() => ({ x: c.root.position.x, y: c.root.position.y + 1.25, z: c.root.position.z }), 4.2, 3.6, 0.3);
  }
  greet(id) { this.chars.find(c => c.id === id).hello(this.rig.cur.yaw); }
  party() {
    const o = floorAt(0), top = floorAt(4);
    this.confetti.burst(...(typeof this.zone !== 'number' ? [0, top.y + 1.5, top.z + 2.5, 1.5] : [0, o.y + 1.4, 1.2, 0.9]));
  }
  setApprovals(n) { if (n === this.approvals) return; this.approvals = n; this.repaint(); this.dirty = true; }
  /** Someone walks over to a colleague, whatever floor they are on, to hand something over. */
  visit(id, mateId) {
    const a = this.chars.find(c => c.id === id), b = this.chars.find(c => c.id === mateId);
    if (this.still || !a || !b || a === b || a.steps.length || a.riding || b.riding) return;
    const o = b.homeF, x = b.def.desk.x + (b.def.desk.x > 0 ? -1.4 : 1.4); a.free(); a.partner = null; a.errand = true;
    a.go({ f: o, x, z: 2.75, ry: b.def.desk.x > x ? 2.2 : -2.2, kind: 'stretch', t: 4 });
  }
  setStill(on) { this.still = this.rig.still = on; this.dirty = true; }

  toScreen(x, y, z) { this.v.set(x, y, z).project(this.cam); return { x: (this.v.x + 1) / 2 * this.size.w, y: (1 - this.v.y) / 2 * this.size.h, ok: this.v.z < 1 }; }
  tap(cx, cy) {
    const b = this.canvas.getBoundingClientRect(), x = cx - b.left, y = cy - b.top, ray = new THREE.Raycaster(), o0 = floorAt(0), say = (id, t) => this.opts.onSay?.(id, t);
    ray.setFromCamera(new THREE.Vector2(x / b.width * 2 - 1, 1 - y / b.height * 2), this.cam);
    const near = (px, py, pz, r) => { const p = this.toScreen(px, py, pz); return p.ok && Math.hypot(p.x - x, p.y - y) < r; };
    this.dirty = true;
    const px = this.rig.close ? 34 : 15;   // fingers need room, but the whole tower is small on a phone
    if (this.pub && near(this.pub.x + 0.65, o0.y + 1.15, this.pub.z + 0.12, px)) {
      this.press = 1; this.party(); say('publisher', `Party! Asli post ${(this.nextText || '').replace('NEXT ', '') || 'time'} par.`);
      for (const c of this.chars) if (!c.steps.length && !c.seated) c.act = { kind: 'cheer', t: 3.5 };
      return;
    }
    const hit = ray.intersectObjects(this.chars.map(c => c.root), true)[0]; let who = hit?.object.userData.id;
    if (!who) { let best = 26; for (const c of this.chars) { const p = this.toScreen(c.root.position.x, c.root.position.y + 1.2, c.root.position.z), d = Math.hypot(p.x - x, p.y - y); if (d < best) { best = d; who = c.id; } } }
    if (who) return this.opts.onPick?.(who);
    const o2 = floorAt(2); if (near(4.7, o2.y + 1.5, o2.z - 2.65, px)) { this.puff = 3; return say(this.chars.filter(c => c.state !== 'work')[0]?.id || 'kuku', 'Garam chai ready!'); }
    for (const m of this.boats) if (near(m.position.x, 1.5, m.position.z, 40)) { m.userData.boost = 3; return; }
    const top = floorAt(4); if (near(0, top.y + 1.3, top.z + 1.7, this.rig.close ? 80 : 50)) return this.party();
    const box = new THREE.Box3(), q = new THREE.Vector3(); let floor = null, far = 1e9;
    for (let f = 0; f < 4; f++) { const o = floorAt(f); box.min.set(-W / 2, o.y, o.z - D / 2); box.max.set(W / 2, o.y + H - 0.3, o.z + D / 2); if (ray.ray.intersectBox(box, q) && q.distanceTo(ray.ray.origin) < far) { far = q.distanceTo(ray.ray.origin); floor = f; } }
    if (floor !== null) { if (this.zone !== floor) this.opts.onFloor?.(floor); return; }
    this.dolphin.jump();
  }

  /** Advance and draw. Returns bubble anchors in CSS px: [{ id, x, y, off }] */
  frame(dt) {
    const still = this.still, step = still ? 0 : dt, t = this.time += step;
    this.sky.uniforms.t.value = this.sea.uniforms.t.value = t;
    if (!still) { this.watchSpeed(dt); this.lift.update(dt); this.gulls.update(t); this.dolphin.update(dt); this.confetti.update(dt); }
    this.chars.forEach((c, i) => {
      if (!still || c.pose) { c.update(t, step, c.pose); c.pose = false; }
      const m = this.blobs[i].position; m.set(c.root.position.x, floorAt(c.f).y + 0.075, c.root.position.z);
    });
    for (const b of this.boats) {
      const u = b.userData; u.boost = Math.max(0, (u.boost || 0) - step);
      b.position.x += u.v * step * (1 + u.boost * 5); if (Math.abs(b.position.x) > 60) b.position.x *= -0.98;
      b.position.y = -0.1 + Math.sin(t * 1.1 + b.position.z) * 0.08 + Math.abs(Math.sin(u.boost * 5)) * 0.35; b.rotation.z = Math.sin(t * 0.9 + b.position.z) * 0.05 + u.boost * 0.05;
    }
    this.press = Math.max(0, (this.press || 0) - step * 1.6); this.puff = Math.max(0, (this.puff || 0) - step);
    this.button.position.y = floorAt(0).y + 1.11 - Math.sin(this.press * Math.PI) * 0.07; this.button.scale.setScalar(1 + Math.sin(t * 3) * 0.05);
    const o0 = floorAt(2); for (const m of this.steam) { const k = (t * 0.35 + m.userData.p) % 1, big = this.puff ? 2 : 1; m.position.set(4.75 + Math.sin(k * 6 + m.userData.p * 9) * 0.12, o0.y + 1.75 + k * 1 * big, o0.z - 2.55); m.scale.setScalar((0.4 + k * 1.3) * big); m.material.opacity = 0.42 * Math.sin(k * Math.PI); }
    if (this.dirty || (!still && this.n++ % this.shadowEvery === 0)) this.r.shadowMap.needsUpdate = true;
    this.rig.update(dt);
    this.r.render(this.scene, this.cam); this.dirty = false;
    const { w, h } = this.size, close = this.rig.close;
    return this.chars.map(c => { c.anchor(this.v); const p = this.toScreen(this.v.x, this.v.y, this.v.z); return { id: c.id, x: p.x, y: p.y, off: close && (p.x < -10 || p.x > w + 10 || p.y < 20 || p.y > h) }; });
  }
}
