// Developer tool, not needed to run the site. Packs .glb props into vendor/models.js:
//   node scripts/pack-models.mjs <folder-with-glb-files>
// Every model becomes flat triangles: positions as 16-bit, colours as 8-bit, so nine props fit in one small file.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = process.argv[2]; if (!dir) throw new Error('Give the folder with the .glb files');
const mul = (a, b) => { const o = Array(16).fill(0); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) for (let k = 0; k < 4; k++) o[c * 4 + r] += a[k * 4 + r] * b[c * 4 + k]; return o; };
const local = n => {
  if (n.matrix) return n.matrix;
  const [x, y, z, w] = n.rotation || [0, 0, 0, 1], [a, b, c] = n.scale || [1, 1, 1], t = n.translation || [0, 0, 0];
  return [(1 - 2 * (y * y + z * z)) * a, 2 * (x * y + z * w) * a, 2 * (x * z - y * w) * a, 0, 2 * (x * y - z * w) * b, (1 - 2 * (x * x + z * z)) * b, 2 * (y * z + x * w) * b, 0,
    2 * (x * z + y * w) * c, 2 * (y * z - x * w) * c, (1 - 2 * (x * x + y * y)) * c, 0, ...t, 1];
};
const srgb = v => Math.round(255 * Math.min(1, Math.max(0, v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)));

const out = {};
for (const f of readdirSync(dir).filter(f => f.endsWith('.glb')).sort()) {
  const b = readFileSync(join(dir, f)), jl = b.readUInt32LE(12), g = JSON.parse(b.toString('utf8', 20, 20 + jl)), bin = 28 + jl, pos = [], col = [];
  const read = i => { const a = g.accessors[i], v = g.bufferViews[a.bufferView], n = a.type === 'VEC3' ? 3 : 1, at = bin + (v.byteOffset || 0) + (a.byteOffset || 0);
    const [size, get] = { 5126: [4, 'readFloatLE'], 5125: [4, 'readUInt32LE'], 5123: [2, 'readUInt16LE'], 5121: [1, 'readUInt8'] }[a.componentType], step = v.byteStride || size * n;
    return Array.from({ length: a.count }, (_, k) => Array.from({ length: n }, (_, c) => b[get](at + k * step + c * size))); };
  const walk = (i, m) => {
    const n = g.nodes[i], w = mul(m, local(n));
    if (n.mesh !== undefined) for (const p of g.meshes[n.mesh].primitives) {
      const P = read(p.attributes.POSITION), C = read(p.attributes.COLOR_0), idx = p.indices === undefined ? P.map((_, k) => k) : read(p.indices).flat();
      for (const k of idx) { const [x, y, z] = P[k]; pos.push(...[0, 1, 2].map(r => w[r] * x + w[4 + r] * y + w[8 + r] * z + w[12 + r])); col.push(...C[k].map(srgb)); }
    }
    (n.children || []).forEach(c => walk(c, w));
  };
  g.scenes[g.scene || 0].nodes.forEach(i => walk(i, [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]));
  const s = Math.max(...pos.map(Math.abs)) / 32767, q = Int16Array.from(pos, v => Math.round(v / s));
  out[f.replace('.glb', '')] = { s, p: Buffer.from(q.buffer).toString('base64'), c: Buffer.from(col).toString('base64') };
  console.log(f, pos.length / 9, 'triangles');
}
writeFileSync(new URL('../vendor/models.js', import.meta.url), '// Low-poly props by Polyfork, CC BY 4.0. See vendor/MODELS.md. Made by scripts/pack-models.mjs.\nexport default ' + JSON.stringify(out) + ';\n');
