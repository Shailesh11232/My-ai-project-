// Small helpers that merge hundreds of simple shapes into a few meshes, so phones only draw a handful of things.
import * as THREE from 'three';
import { RoundedBoxGeometry } from '../vendor/RoundedBoxGeometry.js';
import MODELS from '../vendor/models.js';

const cache = new Map();
const flat = (key, make) => {
  if (!cache.has(key)) { const g = make(); cache.set(key, g.index ? g.toNonIndexed() : g); }
  return cache.get(key);
};

const bytes = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
/** A ready-made prop from vendor/models.js as coloured, flat-shaded triangles. */
const model = name => flat('m' + name, () => {
  const { s, p, c } = MODELS[name], q = new Int16Array(bytes(p).buffer), rgb = bytes(c), g = new THREE.BufferGeometry(), t = new THREE.Color(), col = new Float32Array(rgb.length);
  for (let i = 0; i < rgb.length; i += 3) t.setRGB(rgb[i] / 255, rgb[i + 1] / 255, rgb[i + 2] / 255, THREE.SRGBColorSpace).toArray(col, i);
  g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(q, v => v * s), 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.computeVertexNormals();
  return g;
});

export class Batch {
  constructor() { this.parts = []; this.m = new THREE.Matrix4(); }

  /** Everything added inside fn is placed relative to x,y,z and turned by ry. */
  group(x, y, z, ry, fn) {
    const keep = this.m.clone();
    this.m.multiply(new THREE.Matrix4().makeRotationY(ry).setPosition(x, y, z));
    fn(this);
    this.m = keep;
    return this;
  }
  add(geo, color, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) {
    const local = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));
    this.parts.push([geo, new THREE.Color(color), this.m.clone().multiply(local)]);
    return this;
  }
  /** Box: sizes w,h,d; x,y,z = middle of the BOTTOM face. r = corner radius. */
  box(w, h, d, x, y, z, color, { rx = 0, ry = 0, rz = 0, r = 0 } = {}) {
    const g = r ? flat(`r${w},${h},${d},${r}`, () => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2, h / 2, d / 2)))
      : flat('box', () => new THREE.BoxGeometry(1, 1, 1));
    return r ? this.add(g, color, x, y + h / 2, z, rx, ry, rz) : this.add(g, color, x, y + h / 2, z, rx, ry, rz, w, h, d);
  }
  cyl(r1, r2, h, x, y, z, color, { rx = 0, rz = 0, seg = 14 } = {}) {
    return this.add(flat(`c${r1},${r2},${h},${seg}`, () => new THREE.CylinderGeometry(r1, r2, h, seg)), color, x, y + h / 2, z, rx, 0, rz);
  }
  ball(r, x, y, z, color, sx = 1, sy = 1, sz = 1, seg = 12) {
    return this.add(flat(`s${seg}`, () => new THREE.SphereGeometry(1, seg, Math.ceil(seg * 0.7))), color, x, y, z, 0, 0, 0, r * sx, r * sy, r * sz);
  }
  /** A prop from vendor/models.js. The people here are a bit bigger than life, so props are too. */
  prop(name, x, y, z, ry = 0, s = 1.22) { return this.add(model(name), '#ffffff', x, y, z, 0, ry, 0, s, s, s); }
  leaf(len, x, y, z, rx, ry, color, w = 0.3) {
    return this.add(flat('leaf', () => { const g = new THREE.SphereGeometry(1, 8, 5); g.translate(0, 1, 0); return g; }),
      color, x, y, z, rx, ry, 0, len * w, len / 2, 0.035);
  }
  geometry() {
    let n = 0;
    for (const [g] of this.parts) n += g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), col = new Float32Array(n * 3);
    const v = new THREE.Vector3(), nm = new THREE.Matrix3();
    let o = 0;
    for (const [g, c, m] of this.parts) {
      const p = g.attributes.position, q = g.attributes.normal, own = g.attributes.color;
      nm.getNormalMatrix(m);
      for (let i = 0; i < p.count; i++, o += 3) {
        v.fromBufferAttribute(p, i).applyMatrix4(m).toArray(pos, o);
        v.fromBufferAttribute(q, i).applyMatrix3(nm).normalize().toArray(nor, o);
        if (own) col.set([own.getX(i), own.getY(i), own.getZ(i)], o); else c.toArray(col, o);
      }
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    out.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return out;
  }
  mesh(material, shadow = true) {
    const m = new THREE.Mesh(this.geometry(), material);
    m.castShadow = m.receiveShadow = shadow;
    return m;
  }
}

/** A flat sign or screen painted on a 2D canvas. Call .paint(fn) again to redraw it. */
export function panel(w, h, px, paint, { transparent = false } = {}) {
  const c = document.createElement('canvas');
  c.width = Math.round(w * px); c.height = Math.round(h * px);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: t, transparent }));
  m.paint = fn => { const g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); fn(g, c.width, c.height); t.needsUpdate = true; };
  m.paint(paint);
  return m;
}
