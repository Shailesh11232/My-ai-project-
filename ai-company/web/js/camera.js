// The camera: drag to look around, pinch or buttons to zoom, tap to fly in, gentle drift when left alone.
import { Vector3 } from 'three';

const HOME = { yaw: 0.44, elev: 0.27, dist: 44, x: 0, y: 8.2, z: -3.5 };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export class Rig {
  /** hooks: onTap(clientX, clientY), onUser() = the visitor took over */
  constructor(cam, el, hooks) {
    this.cam = cam; this.el = el; this.hooks = hooks;
    this.cur = null; this.follow = null; this.t = 0; this.free = false;
    this.reset(); this.bind();
  }
  reset() { this.u = { yaw: 0, elev: 0, zoom: 1, px: 0, py: 0 }; this.vYaw = 0; this.vElev = 0; }

  /** outline: points of the tower. home = free area for the whole tower, near = free area for close-ups (CSS px). */
  resize(w, h, home, near, outline) {
    this.w = w; this.h = h; this.near = near;
    const save = this.cur; this.place({ ...HOME, f: 1000, cx: w / 2, cy: h / 2 });
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const p of outline) { const v = new Vector3(...p).applyMatrix4(this.cam.matrixWorldInverse), x = v.x / -v.z, y = v.y / -v.z; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const f = Math.min((home.right - home.left) / (x1 - x0), (home.bottom - home.top) / (y1 - y0));
    this.home = { ...HOME, f, cx: (home.left + home.right) / 2 - (x0 + x1) / 2 * f, cy: home.bottom + y0 * f };
    this.cur = save || { ...this.home, yaw: HOME.yaw - 1, elev: 0.55, dist: 70, f: f * 0.8 };   // first time: fly in
  }
  /** Fly to something that may move. where() -> {x,y,z}; tall, wide = metres that should fit on screen. */
  goto(where, tall, wide, yaw = 0.3) { this.follow = { where, tall, wide, yaw }; this.reset(); }
  overview() { this.follow = null; this.reset(); }
  get close() { return !!this.follow || this.u.zoom > 1.05; }

  goal() {
    const u = this.u, f = this.follow;
    let g = this.home;
    if (f) {
      const p = f.where(), n = this.near, dist = 16, tall = Math.max(f.tall, f.wide * (n.bottom - n.top) / (n.right - n.left));
      g = { yaw: f.yaw, elev: 0.17, dist, x: p.x, y: p.y, z: p.z, f: (n.bottom - n.top) * dist / tall, cx: (n.left + n.right) / 2, cy: (n.top + n.bottom) / 2 };
    }
    const drift = this.still || this.held ? 0 : 1;
    return { ...g, yaw: clamp(g.yaw + u.yaw, -0.75, 1.35) + drift * Math.sin(this.t * 0.28) * (f ? 0.1 : 0.15), elev: clamp(g.elev + u.elev, 0.05, 0.95) + drift * Math.sin(this.t * 0.19) * 0.025,
      f: g.f * u.zoom, cx: this.w / 2 + (g.cx - this.w / 2) * u.zoom + u.px, cy: this.h / 2 + (g.cy - this.h / 2) * u.zoom + u.py };
  }
  update(dt) {
    this.t += dt;
    if (!this.held) { this.u.yaw = clamp(this.u.yaw + this.vYaw * dt, -1.2, 0.95); this.u.elev += this.vElev * dt; const k = Math.exp(-dt * 3.5); this.vYaw *= k; this.vElev *= k; }
    this.u.elev = clamp(this.u.elev, -0.24, 0.65);
    const g = this.goal(), c = this.cur, k = this.still ? 1 : 1 - Math.exp(-dt * (this.held ? 16 : 3.2));
    for (const n in g) c[n] = n === 'f' || n === 'dist' ? c[n] * (g[n] / c[n]) ** k : c[n] + (g[n] - c[n]) * k;
    this.place(c);
  }
  place(c) {
    const { cam, w, h } = this, ce = Math.cos(c.elev);
    cam.position.set(c.x + Math.sin(c.yaw) * ce * c.dist, c.y + Math.sin(c.elev) * c.dist, c.z + Math.cos(c.yaw) * ce * c.dist);
    cam.lookAt(c.x, c.y, c.z);
    cam.fov = 2 * Math.atan(h / 2 / c.f) * 180 / Math.PI; cam.aspect = w / h;
    cam.setViewOffset(w, h, w / 2 - c.cx, h / 2 - c.cy, w, h);
    cam.updateMatrixWorld();
  }
  /** Zoom by k and keep the picture under (x, y) where it is. */
  zoomBy(k, x = this.w / 2, y = this.h / 2) {
    const u = this.u, z = clamp(u.zoom * k, 1, 5), r = z / u.zoom;
    const mx = x - this.w / 2, my = y - this.h / 2;
    u.px = mx - (mx - u.px) * r; u.py = my - (my - u.py) * r; u.zoom = z;
    if (z === 1) u.px = u.py = 0;
    const lim = (z - 1) * 0.75; u.px = clamp(u.px, -this.w * lim, this.w * lim); u.py = clamp(u.py, -this.h * lim, this.h * lim);
  }
  bind() {
    const el = this.el, P = new Map(); let moved = 0, last = 0, pinch = 0;
    const user = () => this.hooks.onUser?.();
    el.addEventListener('pointerdown', e => {
      P.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (P.size === 1) moved = 0; else moved = 99;
      this.vYaw = this.vElev = 0; last = performance.now(); pinch = 0;
    });
    addEventListener('pointermove', e => {
      const p = P.get(e.pointerId); if (!p) return;
      const dx = e.clientX - p.x, dy = e.clientY - p.y; moved += Math.abs(dx) + Math.abs(dy); p.x = e.clientX; p.y = e.clientY;
      if (P.size === 2) {
        const [a, b] = [...P.values()], d = Math.hypot(a.x - b.x, a.y - b.y), r = el.getBoundingClientRect();
        if (pinch) this.zoomBy(d / pinch, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
        pinch = d; this.u.px += this.u.zoom > 1 ? dx / 2 : 0; this.u.py += this.u.zoom > 1 ? dy / 2 : 0; user(); return;
      }
      if (moved < 7) return;
      this.held = true; el.classList.add('held'); user();
      const now = performance.now(), dt = Math.max(0.008, (now - last) / 1000); last = now;
      this.u.yaw = clamp(this.u.yaw - dx * 0.0055, -1.2, 0.95); this.u.elev += dy * 0.004;
      this.vYaw = this.vYaw * 0.6 - dx * 0.0055 / dt * 0.4; this.vElev = this.vElev * 0.6 + dy * 0.004 / dt * 0.4;
    });
    const end = e => {
      if (!P.delete(e.pointerId)) return;
      if (P.size) return;
      this.held = false; el.classList.remove('held');
      if (performance.now() - last > 90) this.vYaw = this.vElev = 0;
      if (e.type === 'pointerup' && moved < 7) this.hooks.onTap?.(e.clientX, e.clientY);
    };
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
    el.addEventListener('wheel', e => {
      if (!this.free && !e.ctrlKey) return;   // on the normal page the wheel scrolls the page
      e.preventDefault(); const r = el.getBoundingClientRect(); this.zoomBy(Math.exp(-e.deltaY * 0.0016), e.clientX - r.left, e.clientY - r.top); user();
    }, { passive: false });
  }
}
