window.SPEC = {"shots": {"s01": {"place": "stage", "time": "day", "camera": "close", "effect": "flash", "cast": [{"who": "kid", "action": "shock", "mood": "shock"}], "seed": 26}, "s02": {"place": "stage", "time": "day", "camera": "medium", "effect": "sparkle", "cast": [{"who": "b1", "action": "cheer", "mood": "happy"}, {"who": "b2", "action": "laugh", "mood": "happy"}], "seed": 33}, "s03": {"place": "stage", "time": "day", "camera": "wide", "effect": "none", "cast": [{"who": "b3", "action": "jump", "mood": "happy"}, {"who": "tf2", "action": "cheer", "mood": "happy"}], "seed": 40}, "s04": {"place": "stage", "time": "day", "camera": "low", "effect": "gray", "cast": [{"who": "kid", "action": "sad", "mood": "sad"}], "seed": 47}, "s05": {"place": "stage", "time": "day", "camera": "medium", "effect": "none", "cast": [{"who": "mayor", "action": "talk", "mood": "neutral"}, {"who": "kid", "action": "idle", "mood": "sad"}], "seed": 54}, "s06": {"place": "school", "time": "day", "camera": "medium", "effect": "none", "cast": [{"who": "b1", "action": "point", "mood": "laugh"}, {"who": "b2", "action": "laugh", "mood": "laugh"}], "seed": 61}, "s07": {"place": "school", "time": "day", "camera": "close", "effect": "none", "cast": [{"who": "kid", "action": "think", "mood": "determined"}], "seed": 68}, "s08": {"place": "home", "time": "day", "camera": "medium", "effect": "none", "cast": [{"who": "tf1", "action": "idle", "mood": "neutral"}, {"who": "mom", "action": "talk", "mood": "sad"}], "seed": 75}, "s09": {"place": "school", "time": "day", "camera": "follow", "effect": "none", "cast": [{"who": "mayor", "action": "point", "mood": "neutral"}, {"who": "kid", "action": "walk", "mood": "sad"}], "seed": 82}, "s10": {"place": "road", "time": "night", "camera": "wide", "effect": "none", "cast": [{"who": "kid", "action": "walk", "mood": "neutral"}], "seed": 89}, "s11": {"place": "park", "time": "night", "camera": "high", "effect": "none", "cast": [{"who": "kid", "action": "idle", "mood": "shock"}], "seed": 96}, "s12": {"place": "park", "time": "night", "camera": "medium", "effect": "none", "cast": [{"who": "kid", "action": "walk", "mood": "neutral"}], "seed": 103}, "s13": {"place": "park", "time": "night", "camera": "orbit", "effect": "none", "cast": [{"who": "kid", "action": "shock", "mood": "shock"}], "seed": 110}, "s14": {"place": "park", "time": "night", "camera": "close", "effect": "glow", "cast": [{"who": "kid", "action": "shock", "mood": "shock"}], "seed": 117}, "s15": {"place": "park", "time": "night", "camera": "low", "effect": "sparkle", "cast": [{"who": "kid", "action": "think", "mood": "shock"}], "seed": 124}, "s16": {"place": "park", "time": "night", "camera": "wide", "effect": "none", "cast": [{"who": "kid", "action": "fall", "mood": "cry"}], "seed": 131}, "s17": {"place": "park", "time": "night", "camera": "medium", "effect": "none", "cast": [{"who": "kid", "action": "jump", "mood": "shock"}], "seed": 138}, "s18": {"place": "park", "time": "night", "camera": "follow", "effect": "none", "cast": [{"who": "kid", "action": "walk", "mood": "determined"}], "seed": 145}, "s19": {"place": "park", "time": "night", "camera": "close", "effect": "flash", "cast": [{"who": "kid", "action": "shock", "mood": "shock"}], "seed": 152}, "s20": {"place": "park", "time": "night", "camera": "low", "effect": "glow", "cast": [{"who": "kid", "action": "idle", "mood": "determined"}], "seed": 159}}};
// Move library: turns simple shot descriptions (window.SPEC) into 3D choreography + camera.
// Used for stories written automatically by Gemini (agents/blocky.py). Hand-made stories keep their own shots.js.
//
// SPEC = { shots: { <shot id>: {
//   place:  "street" | "home" | "school" | "stage" | "road" | "park",
//   time:   "day" | "night",
//   camera: "wide" | "medium" | "close" | "low" | "high" | "orbit" | "follow",
//   effect: "none" | "sparkle" | "poof" | "flash" | "glow" | "gray",
//   cast:   [ { who: kid|mom|leo|mayor|grandpa|tf1|tf2|tf3|b1|b2|b3,
//               action: idle|walk|run|talk|cheer|wave|point|sad|cry|shock|laugh|fall|jump|hug|think|dance,
//               mood: happy|sad|shock|laugh|cry|determined|neutral } ],
//   seed:   number (varies the spot in town) } } }
window.makeShots = (T) => {
  const { THREE, env, place, walk, idle, cam, sparkle, poof, up, ease, clamp, lerp, SCHOOL, STAGE, doors, SW, talkOn, nightLamp, fx, camera } = T;
  const C = T.chars;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const SPEC = window.SPEC || { shots: {} };
  const MOOD = { idle: "happy", walk: "happy", run: "determined", talk: "happy", cheer: "laugh", wave: "happy", point: "determined",
    sad: "sad", cry: "cry", shock: "shock", laugh: "laugh", fall: "shock", jump: "laugh", hug: "happy", think: "neutral", dance: "laugh" };
  const MOVING = new Set(["walk", "run"]);

  // where the cast stands: x (centre), y (floor height), z (row), dir (+1 = camera on the +z side)
  function anchor(p, seed) {
    const s = Math.abs(seed | 0);
    if (p === "school") return { x: SCHOOL.gateX - 3 + (s % 3) * 2, y: SW, z: -7.2 };
    if (p === "stage") return { x: STAGE.x, y: 1.6, z: STAGE.z };
    if (p === "home") { const D = doors[s % doors.length]; return { x: D.doorX, y: 0, z: D.doorZ + 6 }; }
    if (p === "road") return { x: 20 + (s % 6) * 7, y: 0.1, z: 0.8 };
    if (p === "park") return { x: 90 + (s % 4) * 6, y: SW, z: -7 };
    return { x: -40 + ((s * 17) % 110), y: SW, z: -7 }; // street (sidewalk)
  }

  function act(c, a, lt, d, i, A, n, cx) {
    const ph = i * 1.3;
    switch (a) {
      case "walk": walk(c, lt, 7.5, 0.7); break;
      case "run": walk(c, lt, 14, 1.0); c.body.rotation.x = 0.18; break;
      case "talk": idle(c, lt, ph); c.armR.rotation.x = -0.4 - 0.25 * Math.abs(Math.sin(lt * 3 + ph)); break;
      case "cheer": c.armL.rotation.x = c.armR.rotation.x = -2.8 + 0.25 * Math.sin(lt * 9 + ph); c.armL.rotation.z = -0.3; c.armR.rotation.z = 0.3;
        c.body.position.y = Math.abs(Math.sin(lt * 7 + ph)) * 0.25; break;
      case "wave": idle(c, lt, ph); c.armR.rotation.x = -2.5 + 0.35 * Math.sin(lt * 8 + ph); c.armR.rotation.z = 0.4; break;
      case "point": idle(c, lt, ph); c.armR.rotation.x = -1.55; break;
      case "sad": idle(c, lt, ph); c.headG.rotation.x = 0.3; c.armL.rotation.x = c.armR.rotation.x = 0.1; break;
      case "cry": idle(c, lt, ph); c.headG.rotation.x = 0.35; c.armL.rotation.x = c.armR.rotation.x = -1.9; c.armL.rotation.z = 0.5; c.armR.rotation.z = -0.5;
        c.body.position.y = Math.abs(Math.sin(lt * 10)) * 0.04; break;
      case "shock": idle(c, lt, ph); c.armL.rotation.x = c.armR.rotation.x = -0.9; c.armL.rotation.z = -0.5; c.armR.rotation.z = 0.5; c.body.position.y = lt < 0.3 ? 0.2 * Math.sin(lt * 10) : 0; break;
      case "laugh": c.body.position.y = Math.abs(Math.sin(lt * 9 + ph)) * 0.15; c.armL.rotation.x = -0.4 + 0.3 * Math.sin(lt * 9 + ph); c.body.rotation.x = -0.1; break;
      case "fall": { const k = ease(clamp((lt - 0.4) / 0.5)); c.body.rotation.x = 1.45 * k; c.body.position.y = 0.4 * k; c.armL.rotation.x = c.armR.rotation.x = -2.6 * k; break; }
      case "jump": c.body.position.y = Math.abs(Math.sin(lt * 5 + ph)) * 0.9; c.armL.rotation.x = c.armR.rotation.x = -2.6; break;
      case "hug": { c.armL.rotation.x = c.armR.rotation.x = -1.5; c.armL.rotation.z = 0.5; c.armR.rotation.z = -0.5; break; }
      case "think": idle(c, lt, ph); c.armR.rotation.x = -2.3; c.armR.rotation.z = -0.6; c.headG.rotation.z = 0.12 * Math.sin(lt * 1.5); break;
      case "dance": c.body.position.y = Math.abs(Math.sin(lt * 8 + ph)) * 0.3; c.armL.rotation.x = -2.4 * Math.abs(Math.sin(lt * 4 + ph)); c.armR.rotation.x = -2.4 * Math.abs(Math.cos(lt * 4 + ph));
        c.root.rotation.y += 0.6 * Math.sin(lt * 4 + ph); break;
      default: idle(c, lt, ph);
    }
  }

  function shot(spec) {
    return (lt, d, S) => {
      const A = anchor(spec.place || "street", spec.seed || 0);
      const cast = (spec.cast || []).filter((m) => C[m.who]).slice(0, 5);
      if (!cast.length) cast.push({ who: "kid", action: "idle", mood: "happy" });
      const night = spec.time === "night";
      env(night ? "night" : "day", V(A.x, 0, A.z));
      if (night) { nightLamp.position.set(A.x + 4, 7, A.z + 3); nightLamp.intensity = 14; }
      const n = cast.length, gap = n > 3 ? 2.1 : 2.6;
      const moving = cast.some((m) => MOVING.has(m.action));
      const travel = moving ? (cast.some((m) => m.action === "run") ? 2.6 : 1.1) * lt : 0;
      let cx = A.x + travel;
      cast.forEach((m, i) => {
        const c = C[m.who];
        let x = A.x + (i - (n - 1) / 2) * gap, z = A.z + (i % 2 ? -0.5 : 0.4);
        const a = m.action || "idle";
        if (a === "hug") x = lerp(x, A.x + (i - (n - 1) / 2) * 0.9, ease(clamp(lt / 1.2)));
        if (MOVING.has(a)) x += travel;
        // face: walkers face the travel direction, talkers face each other, everyone else faces the camera
        let fX = x, fZ = z + 20;
        if (MOVING.has(a)) { fX = x + 10; fZ = z; }
        else if ((a === "talk" || a === "hug") && n > 1) { fX = i < n / 2 ? x + 5 : x - 5; fZ = z + 2; }
        place(c, x, A.y, z, fX, fZ);
        act(c, a, lt, d, i, A, n, cx);
        c.face(m.mood || MOOD[a] || "happy", a === "talk" && talkOn(lt + i));
        if (spec.effect === "glow" && i === 0) { c.setGlow(ease(clamp((lt - 0.6) / 0.8)) * 1.3); }
        if (spec.effect === "gray" && i === 0) { c.setGray(ease(clamp((lt - 0.6) / 1.0))); }
      });
      const lead = C[cast[0].who];
      if (spec.effect === "sparkle" || spec.effect === "glow") sparkle(up(lead, 3.6), lt - 0.6, 22);
      if (spec.effect === "poof") poof(up(lead, 2.2), lt - 0.5, 1.2);
      if (spec.effect === "flash") fx.flash = [0.4, 1.4, 2.4].reduce((mx, t0) => Math.max(mx, lt > t0 ? 0.7 * Math.exp(-(lt - t0) * 14) : 0), 0);

      // camera: the street is narrow, so groups get a wider lens instead of a farther camera
      const y = A.y, z = A.z, cx0 = A.x, cx1 = cx;
      const head = y + (n > 2 ? 3.5 : 3.8);
      const fov = spec.camera === "close" ? 38 : Math.min(62, 38 + Math.max(0, n - 2) * 8 + (spec.camera === "wide" ? 10 : 0));
      if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
      switch (spec.camera) {
        case "close": { const lx0 = n > 2 ? A.x + (0 - (n - 1) / 2) * gap : cx0, lx1 = lx0 + (cx1 - cx0); // close-up on the lead
          cam(lt, d, [lx0 + 0.8, y + 4.6, z + 9.5], [lx1 + 0.3, y + 4.5, z + 8.2], [lx0, y + 3.9, z], [lx1, y + 4, z]); break; }
        case "low": cam(lt, d, [cx0 + 1.5, y + 1.6, z + 12], [cx1 + 0.5, y + 1.8, z + 11], [cx0, y + 4.3, z], [cx1, y + 4.5, z]); break;
        case "high": cam(lt, d, [cx0 + 2, y + 13, z + 12], [cx1 + 1, y + 12, z + 11], [cx0, y + 1.5, z], [cx1, y + 1.5, z]); break;
        case "orbit": { const a0 = -0.5, a1 = 0.5, ang = lerp(a0, a1, ease(lt / d)), r = 12;
          cam(lt, d, [cx0 + r * Math.sin(a0), y + 5.2, z + r * Math.cos(a0)], [cx1 + r * Math.sin(ang), y + 5.2, z + r * Math.cos(ang)], [cx0, head - 0.4, z], [cx1, head - 0.4, z]); break; }
        case "wide": cam(lt, d, [cx0 + 1, y + 8, z + 13.5], [cx1 + 0.5, y + 7.5, z + 12.5], [cx0, y + 2.6, z], [cx1, y + 2.6, z]); break;
        case "follow": cam(lt, d, [cx0 - 5, y + 5, z + 13], [cx1 - 5, y + 5, z + 13], [cx0 + 1, head - 0.6, z], [cx1 + 1, head - 0.6, z]); break;
        default: cam(lt, d, [cx0 + 1, y + 5.4, z + 13.5], [cx1 + 0.5, y + 5.2, z + 12.5], [cx0, head - 0.4, z], [cx1, head - 0.3, z]); // medium
      }
    };
  }

  const out = { _before() { if (camera.fov !== 38) { camera.fov = 38; camera.updateProjectionMatrix(); } } };
  for (const [id, spec] of Object.entries(SPEC.shots)) out[id] = shot(spec);
  return out;
};
