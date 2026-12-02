// Shots for story "grudge_boxes" (Hindi). Loaded by scene.html via work/shots.js.
// Magic rule: staying angry at someone = carrying a heavy box. Forgive, and poof, it's gone.
window.makeShots = (T) => {
  const { THREE, camera, env, place, walk, idle, cam, wordT, sparkle, poof, up, ease, clamp, lerp, K, SCHOOL, STAGE, doors, plate, SW, talkOn, nightLamp, fx, at, box, mat } = T;
  const { kid, mom, leo, mayor, tf1, tf2, tf3, b1, b2, b3, grandpa } = T.chars;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const scene = window.__scene;
  const G = SCHOOL.gateX;

  // ---------- props ----------
  const cardM = [0xc49a6c, 0xb3824f, 0xd2a877, 0xa8784a].map((c) => mat(c, { roughness: 0.9 }));
  const tapeM = mat(0xeadbb5, { roughness: 0.7 });
  const mkBox = (w, h, d, i) => {
    const g = new THREE.Group();
    g.add(box(w, h, d, cardM[i % 4], 0.06));
    g.add(at(box(w + 0.03, 0.09, 0.36, tapeM, 0), 0, h / 2, 0));
    g.add(at(box(0.36, h + 0.03, 0.09, tapeM, 0), 0, 0, d / 2));
    return g;
  };
  const kidBox = mkBox(2.0, 1.3, 1.3, 0);
  const stack = Array.from({ length: 6 }, (_, i) => mkBox(1.8, 1.1, 1.3, i + 1));
  const crowd = Array.from({ length: 7 }, (_, i) => mkBox(1.7, 1.1, 1.2, i + 2));
  // broken birthday gift (red box, yellow ribbon, lid knocked askew)
  const gift = new THREE.Group();
  gift.add(at(box(1.0, 0.7, 0.9, mat(0xd63a4a), 0.05), 0, 0, 0));
  gift.add(at(box(1.02, 0.72, 0.18, mat(0xffd23f), 0), 0, 0, 0));
  const lid = new THREE.Group(); lid.add(at(box(1.1, 0.22, 1.0, mat(0xd63a4a), 0.05), 0, 0, 0)); lid.add(at(box(1.12, 0.24, 0.18, mat(0xffd23f), 0), 0, 0, 0));
  lid.add(at(box(0.3, 0.25, 0.3, mat(0xffd23f), 0.08), 0.1, 0.2, 0)); at(lid, 0.45, 0.55, -0.1); lid.rotation.set(0.2, 0.3, -0.75); gift.add(lid);
  gift.add(at(box(0.35, 0.12, 0.3, mat(0xd63a4a), 0.03), -0.7, -0.25, 0.3));
  // birthday balloons by the kid's gate
  const balloons = new THREE.Group();
  [[0xff5c8a, -0.6, 3.8], [0x3fa7ff, 0.3, 4.3], [0xffd23f, 1.0, 3.6]].forEach(([c, x, y]) => {
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 14), mat(c, { roughness: 0.35 })); b.scale.y = 1.2; balloons.add(at(b, x, y, 0));
    const s = box(0.03, y - 1.1, 0.03, mat(0xffffff), 0); balloons.add(at(s, x * 0.6, (y + 1.1) / 2 - 0.5, 0));
  });
  // New Year banner over the stage's old one
  const bc = document.createElement("canvas"); bc.width = 1024; bc.height = 222;
  { const g = bc.getContext("2d"); g.fillStyle = "#ffd23f"; g.fillRect(0, 0, 1024, 222); g.fillStyle = "#c0392b"; g.font = "900 104px 'Nirmala UI', Mangal, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("नया साल मुबारक!", 512, 116); }
  const btex = new THREE.CanvasTexture(bc); btex.colorSpace = THREE.SRGBColorSpace;
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(12, 2.6), new THREE.MeshStandardMaterial({ map: btex, roughness: 0.8 }));
  at(banner, STAGE.x, 8.4, STAGE.z - 2.88);
  const ALL = [kidBox, ...stack, ...crowd, gift, balloons, banner];

  // ---------- helpers ----------
  const night = (focus, lampAt) => { env("night", focus); if (lampAt) { nightLamp.position.copy(lampAt); nightLamp.intensity = 14; } };
  const show = (o, parent, x, y, z, ry = 0) => { parent.add(o); o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.visible = true; };
  // carry a box in front of the chest (box parented to the character root)
  const carry = (c, b, sad = true) => {
    show(b, c.root, 0, 3.0, 1.25);
    c.armL.rotation.x = c.armR.rotation.x = -1.15; c.armL.rotation.z = 0.08; c.armR.rotation.z = -0.08;
    if (sad) c.body.rotation.x = 0.06;
  };
  // Leo's tall stack balanced on his head, arms up holding it
  const headStack = (c, lt, n = 6) => {
    for (let i = 0; i < n; i++) {
      show(stack[i], c.root, 0.12 * Math.sin(i * 1.7) + 0.06 * Math.sin(lt * 2.2) * (i / n), 5.75 + 0.55 + i * 1.1, 0.06 * Math.cos(i * 2.3), 0.18 * Math.sin(i * 2.1));
      stack[i].rotation.z = 0.03 * Math.sin(lt * 2.2 + 0.5) * (i / n);
    }
    c.armL.rotation.x = c.armR.rotation.x = -2.95; c.armL.rotation.z = 0.32; c.armR.rotation.z = -0.32;
  };
  const SX = 25.4, SZ = -6.9; // Leo's stack on the ground at night
  const groundStack = (n = 6, lt = 0, wob = 0) => { for (let i = 0; i < n; i++) { show(stack[i], scene, SX + 0.1 * Math.sin(i * 1.7) + wob * Math.sin(lt * 18 + i) * 0.04, SW + 0.55 + i * 1.1, SZ, 0.2 * Math.sin(i * 2.1)); } };
  const stackPos = (i) => V(SX, SW + 0.55 + i * 1.1, SZ);
  // sitting on the curb: hips at sidewalk level, legs over the road
  const sit = (c, x, z, fx, fz) => { place(c, x, SW + 0.45 - 2, z, fx, fz); c.legL.rotation.x = c.legR.rotation.x = -1.35; };
  const LX = 23, LZ = -5.5; // where Leo sits under the lamp
  const cheer = (c, lt, i) => { c.face("laugh"); c.armL.rotation.x = c.armR.rotation.x = -2.8 + 0.25 * Math.sin(lt * 9 + i); c.armL.rotation.z = -0.3; c.armR.rotation.z = 0.3; c.body.position.y = Math.abs(Math.sin(lt * 7 + i)) * 0.25; };
  const PU = /^पु/; // पुफ़्फ़

  return {
    _before() {
      for (const o of ALL) { scene.add(o); o.visible = false; o.rotation.set(0, 0, 0); }
      lid.rotation.set(0.2, 0.3, -0.75);
      mayor.root.scale.setScalar(1.2); tf1.root.scale.setScalar(1.1);
    },

    town(lt, d, S) {
      env("day", V(0, 0, -6));
      const tD = wordT(S, /^डिब्बा/), f = clamp((lt - (tD - 0.45)) / 0.45);
      place(tf1, 0, SW, -7, 0.5, 20); idle(tf1, lt);
      if (f > 0) {
        if (f < 1) { show(crowd[0], scene, 0, SW + 13 - 9.6 * f * f, -5.65); tf1.face("neutral"); }
        else { carry(tf1, crowd[0]); const k = clamp((lt - tD) / 0.35); tf1.body.position.y = -0.35 * Math.sin(k * Math.PI); tf1.face("shock"); }
      } else tf1.face("neutral");
      sparkle(up(tf1, 3), lt - tD, 14);
      // townsfolk already carrying their boxes
      const gx = -13 + 0.9 * lt; place(grandpa, gx, SW, -8.2, gx + 10, -8.2); walk(grandpa, lt, 5, 0.4); carry(grandpa, crowd[1]); grandpa.face("sad");
      const tx = 12.5 - 0.8 * lt; place(tf3, tx, SW, -8.4, tx - 10, -8.4); walk(tf3, lt + 1, 5, 0.4); carry(tf3, crowd[2]); tf3.face("sad");
      cam(lt, d, [0.4, 5.2, 17], [0.2, 4.8, 11.5], [0, 4.2, -7], [0, 4.3, -7]);
    },

    makeup(lt, d, S) {
      env("day", V(40, 0, -7));
      const tM = wordT(S, /^माफ़/), tP = wordT(S, PU), tG = wordT(S, /^गायब/);
      place(tf2, 38.4, SW, -7, 41, -2); idle(tf2, lt);
      place(tf3, 41.8, SW, -7.2, 38.5, -2); idle(tf3, lt, 1);
      if (lt < tP) {
        carry(tf2, crowd[1]); tf2.face(lt > tM ? "neutral" : "sad");
        tf3.face(lt > tM ? "happy" : "sad"); if (lt > tM) { tf3.armL.rotation.x = -1.3; tf3.armL.rotation.z = 0.2; }
      } else {
        cheer(tf2, lt, 0); tf3.face("happy"); tf3.armL.rotation.x = -2.6; tf3.armL.rotation.z = -0.3;
      }
      poof(V(38.4 + 0.6, SW + 3.0, -6.0), lt - tP, 1.1);
      sparkle(up(tf2, 4), lt - tG, 20);
      cam(lt, d, [40.1, 5, 13], [40.1, 4.8, 9.5], [40.1, 3.8, -7], [40.1, 4, -7]);
    },

    mybox(lt, d, S) {
      const D = doors[2]; env("day", V(D.doorX, 0, -7));
      const tB = wordT(S, /^बर्थ/), tL = wordT(S, /^लियो/);
      show(balloons, scene, D.doorX + 3.4, 0, -11.2);
      balloons.rotation.z = 0.05 * Math.sin(lt * 1.5);
      place(kid, D.doorX + 0.6, SW, -7, D.doorX + 2, 20); idle(kid, lt);
      carry(kid, kidBox);
      kid.face(lt > tB ? "sad" : "determined", talkOn(lt) && lt > 0.3 && lt < S.lineEnd - S.start);
      if (lt > tL && lt < tB) kid.headG.rotation.y = -0.35 * ease((lt - tL) / 0.4);
      cam(lt, d, [D.doorX + 1.6, 5.2, 5.5], [D.doorX + 1.2, 4.9, 2.5], [D.doorX + 1.4, 4, -7.5], [D.doorX + 1.0, 4.2, -7.5]);
    },

    leo(lt, d, S) {
      const x = 42 + 0.7 * lt; env("day", V(x, 0, -7));
      const tU = wordT(S, /^ऊँच/);
      place(leo, x, SW, -7, x + 6, 20); walk(leo, lt, 5, 0.35); headStack(leo, lt); leo.face("sad"); leo.headG.rotation.x = 0.12;
      [[tf1, 46.5, -8.6, 0], [tf3, 48.5, -6.6, 1]].forEach(([c, cx, cz, i]) => {
        place(c, cx + 0.5 * clamp(lt / 2), SW, cz, x, -7); idle(c, lt, i); c.face("shock"); c.body.rotation.x = -0.12;
      });
      const k = ease(clamp((lt - 0.5) / Math.max(1, tU - 0.3)));
      camRig(x + 1.6, k);
      function camRig(cx, k) {
        camera.position.set(lerp(cx, cx + 0.5, k), lerp(4.2, 6.4, k), lerp(9, 21, k));
        camera.lookAt(lerp(cx, cx + 0.3, k), lerp(4.2, 7.4, k), -7);
      }
    },

    school(lt, d, S) {
      env("day", V(G, 0, -8));
      const tC = wordT(S, /^छोड़/), tM = wordT(S, /^मैंने/);
      place(leo, G - 1.6, SW, -7.6, G - 1, 20); idle(leo, lt); headStack(leo, lt); leo.face("sad"); leo.headG.rotation.x = 0.18;
      [[b1, 2.2, -6.0], [b2, 3.6, -7.6], [b3, 2.0, -8.8]].forEach(([c, dx, z], i) => {
        const back = 0.8 * ease(clamp(lt / 1.2));
        place(c, G + dx + back, SW, z, G - 1.6, -7.6); idle(c, lt, i); c.face("shock");
        c.body.rotation.x = -0.15; c.armR.rotation.x = -1.55; c.armL.rotation.x = -0.5;
      });
      const turn = ease(clamp((lt - (tM - 0.2)) / 0.6));
      place(kid, G - 5.6, SW, -6.2, G - 1.6, -7.6); idle(kid, lt, 2); carry(kid, kidBox);
      kid.root.rotation.y += Math.PI * 0.75 * turn; kid.face(turn > 0.5 ? "determined" : "neutral");
      cam(lt, d, [G - 1.2, 5.6, 19], [G - 1.4, 5.8, 16.5], [G - 1.2, 6.2, -7.4], [G - 1.4, 6.4, -7.4]);
    },

    kitchen(lt, d, S) {
      env("night", K.clone());
      const tB = wordT(S, /^बोलीं/);
      place(mom, K.x - 2.3, 0, K.z - 3.6, K.x + 2, K.z + 6); idle(mom, lt);
      mom.face(lt > tB ? "neutral" : "happy", lt > tB && lt < S.lineEnd - S.start && talkOn(lt));
      if (lt > tB + 0.4) { mom.armR.rotation.x = -1.7 + 0.15 * Math.sin(lt * 8); mom.armR.rotation.z = 0.55; }
      place(kid, K.x + 2.3, 0, K.z - 3.4, K.x - 1, K.z + 6); idle(kid, lt, 2); kid.face("sad");
      plate.position.set(K.x - 2.3, 2.88, K.z - 0.6);
      show(kidBox, scene, K.x + 2.4, 2.85 + 0.65, K.z - 0.6, -0.15);
      cam(lt, d, [K.x + 0.3, 6.6, K.z + 19], [K.x - 0.2, 6.3, K.z + 16.5], [K.x, 4.3, K.z - 3], [K.x - 0.2, 4.5, K.z - 3]);
    },

    night(lt, d, S) {
      night(V(22, 0, -6), V(21, 6.5, 0));
      sit(leo, LX, LZ, LX + 0.5, 20); leo.face("sad"); leo.headG.rotation.x = 0.35; leo.body.rotation.x = 0.12;
      leo.armL.rotation.x = leo.armR.rotation.x = -0.9; leo.armL.rotation.z = 0.35; leo.armR.rotation.z = -0.35;
      groundStack();
      const a = clamp(lt / 2.2), kx = lerp(13.5, 17.6, ease(a));
      place(kid, kx, SW, -6.6, a < 1 ? kx + 10 : LX, a < 1 ? -6.6 : LZ); carry(kid, kidBox);
      if (a < 1) { walk(kid, lt, 7, 0.5); carry(kid, kidBox); } else idle(kid, lt);
      kid.face(a < 1 ? "neutral" : "shock");
      cam(lt, d, [21, 5.4, 18], [21.2, 5.2, 15], [21, 3.6, -6.2], [21.2, 3.6, -6.2]);
    },

    twist(lt, d, S) {
      night(V(LX, 0, -6), V(LX + 0.5, 7, -1.5));
      const tB = wordT(S, /^बोला/), tS = wordT(S, /^सारे/), tMe = wordT(S, /^मुझ/);
      sit(leo, LX, LZ, LX + 0.5, 20); leo.face("cry", lt > tB && lt < S.lineEnd - S.start && talkOn(lt));
      groundStack();
      leo.armL.rotation.x = leo.armR.rotation.x = -0.9; leo.armL.rotation.z = 0.35; leo.armR.rotation.z = -0.35;
      if (lt > tS && lt < tMe) { leo.armR.rotation.x = -1.4; leo.armR.rotation.z = 0.9; leo.headG.rotation.y = 0.5; }
      else if (lt >= tMe) { leo.armL.rotation.x = leo.armR.rotation.x = -1.35; leo.armL.rotation.z = 0.75; leo.armR.rotation.z = -0.75; }
      cam(lt, d, [LX + 1.3, 4.0, 5.5], [LX + 1.2, 3.8, 3.4], [LX + 1.0, 3.3, -5.8], [LX + 1.0, 3.4, -5.8]);
    },

    gift(lt, d, S) {
      night(V(LX, 0, -6), V(LX - 1, 7.5, -1.5));
      sit(leo, LX, LZ, LX - 1.5, 20); leo.face(lt > (S.lineEnd - S.start) * 0.6 ? "cry" : "sad", lt < S.lineEnd - S.start && talkOn(lt));
      leo.headG.rotation.x = 0.25;
      leo.armL.rotation.x = leo.armR.rotation.x = -1.05; leo.armL.rotation.z = 0.12; leo.armR.rotation.z = -0.12;
      show(gift, leo.root, 0, 2.55, 1.75, 0);
      groundStack();
      place(kid, LX - 4.6, 0, LZ + 1.2, LX, LZ); idle(kid, lt); carry(kid, kidBox); kid.face("shock");
      cam(lt, d, [LX + 0.2, 4.4, 7.6], [LX + 0.2, 4.2, 5.6], [LX + 0.3, 2.9, -5.2], [LX + 0.3, 2.9, -5.2]);
    },

    forgive(lt, d, S) {
      night(V(LX - 2, 0, -5), V(LX - 3, 7.5, -0.5));
      const tP = wordT(S, PU), tG = wordT(S, /^गायब/);
      const kx = LX - 3.2, kz = LZ + 1.6;
      place(kid, kx, 0, kz, LX + 2, 14); idle(kid, lt);
      if (lt < tP) { carry(kid, kidBox, false); kid.face("determined", lt > 0.2 && talkOn(lt)); }
      else { kid.face("laugh", lt < S.lineEnd - S.start && talkOn(lt)); kid.armL.rotation.z = -2.3; kid.armR.rotation.z = 0.05; kid.body.position.y = Math.abs(Math.sin(lt * 7)) * 0.2; }
      poof(V(kx + 0.5, 3.1, kz + 1.1), lt - tP, 1.0);
      sparkle(up(kid, 3.6), lt - tG, 18);
      sit(leo, LX, LZ, kx, kz); leo.face(lt > tP ? "shock" : "sad"); groundStack();
      leo.armL.rotation.x = leo.armR.rotation.x = -0.9; leo.armL.rotation.z = 0.35; leo.armR.rotation.z = -0.35;
      cam(lt, d, [LX - 1.0, 4.6, 8.6], [LX - 1.2, 4.4, 6.6], [LX - 1.6, 3.4, -4.6], [LX - 1.6, 3.6, -4.6]);
    },

    self(lt, d, S) {
      night(V(LX, 0, -5), V(LX - 1, 7.5, -0.5));
      const tAb = wordT(S, /^अब/);
      place(kid, LX - 2.7, SW, LZ + 0.3, LX, LZ + 3); idle(kid, lt); kid.face("happy", lt < S.lineEnd - S.start && talkOn(lt));
      if (lt > tAb - 0.2) { const k = ease((lt - tAb + 0.2) / 0.5); kid.body.rotation.x = 0.14 * k; kid.headG.rotation.y = 0.3 * k; kid.headG.rotation.x = 0.15 * k; }
      sit(leo, LX, LZ, LX - 1, 20); leo.face(lt > tAb + 0.6 ? "neutral" : "sad"); groundStack(6, lt, lt > tAb + 0.6 ? 1 : 0);
      leo.armL.rotation.x = leo.armR.rotation.x = -0.9; leo.armL.rotation.z = 0.35; leo.armR.rotation.z = -0.35;
      if (lt > tAb + 0.3) leo.headG.rotation.y = -0.4 * ease((lt - tAb - 0.3) / 0.4);
      cam(lt, d, [LX - 1.1, 5.0, 10.5], [LX - 1.1, 4.8, 9], [LX - 1.1, 3.4, -5.2], [LX - 1.1, 3.5, -5.2]);
    },

    pop(lt, d, S) {
      night(V(LX + 1, 0, -6), V(LX + 1, 8, -1.5));
      const p = [0, 1, 2].map((n) => wordT(S, PU, n)), tH = wordT(S, /^हँस/);
      let n = 6; p.forEach((t) => { if (lt >= t) n -= 2; });
      groundStack(n, lt, lt > p[0] - 1.2 && n > 0 ? 1 : 0);
      p.forEach((t, k) => poof(stackPos(4 - 2 * k + 0.5), lt - t, 1.0));
      sparkle(stackPos(3), lt - p[0], 12);
      const st = ease(clamp((lt - (tH - 0.3)) / 0.5));
      if (st <= 0) { sit(leo, LX, LZ, LX + 0.5, 20); leo.armL.rotation.x = leo.armR.rotation.x = -0.9; leo.armL.rotation.z = 0.35; leo.armR.rotation.z = -0.35; leo.headG.rotation.y = 0.5; }
      else {
        place(leo, LX + 0.2 * st, SW - 1.55 * (1 - st), LZ - 0.4 * st, LX + 0.5, 20);
        leo.legL.rotation.x = leo.legR.rotation.x = -1.35 * (1 - st);
        if (st > 0.6) cheer(leo, lt, 0);
      }
      leo.face(lt > tH - 0.3 ? "laugh" : lt > p[1] ? "happy" : lt > p[0] ? "shock" : "cry");
      sparkle(up(leo, 4), lt - tH, 20);
      cam(lt, d, [LX + 1.2, 5, 11.5], [LX + 1.2, 4.8, 10], [LX + 1.2, 3.8, -6.2], [LX + 1.2, 3.9, -6.2]);
    },

    ending(lt, d, S) {
      env("day", V(STAGE.x, 0, STAGE.z + 6));
      const tD = wordT(S, /^गिरा/), endL = S.lineEnd - S.start;
      banner.visible = true;
      mayor.root.scale.setScalar(1); place(mayor, STAGE.x + 4.2, 1.6, STAGE.z + 2.4, STAGE.x + 2, 50); idle(mayor, lt); mayor.face("happy");
      mayor.armR.rotation.x = -2.5 + 0.3 * Math.sin(lt * 7); mayor.armR.rotation.z = 0.3;
      const crowdP = [[grandpa, -5.2, -9.8], [tf1, -3.0, -10.6], [b1, -1.0, -9.6], [tf2, 1.2, -10.8], [b2, 3.0, -9.6], [tf3, 5.0, -10.4], [b3, 6.6, -9.4]];
      crowdP.forEach(([c, dx, z], i) => {
        const x = STAGE.x + dx; place(c, x, 0, z, x - dx * 0.15, 30); idle(c, lt, i);
        const fall = clamp((lt - tD - i * 0.05) / 0.35);
        if (fall <= 0) { carry(c, crowd[i]); c.face("neutral"); }
        else {
          show(crowd[i], scene, x + 0.6 * Math.sin(i * 2.3), lerp(3.1 * c.root.scale.x, 0.55, fall * fall), z + 1.25 + 0.3 * fall, 0.4 * Math.sin(i * 1.7) * fall);
          if (fall < 1) c.face("shock"); else cheer(c, lt, i);
        }
      });
      poof(V(STAGE.x - 5.2, 1.5, -8.3), lt - tD - 0.3, 1.0);
      sparkle(V(STAGE.x + 0.6, 4, -6.6), lt - tD, 24);
      place(kid, STAGE.x - 0.9, SW, -6.6, STAGE.x - 0.5, 30); idle(kid, lt); kid.face("laugh");
      place(leo, STAGE.x + 1.9, SW, -6.6, STAGE.x + 1.5, 30); idle(leo, lt, 1); leo.face("laugh");
      kid.armR.rotation.x = -2.6; kid.armR.rotation.z = 0.35; leo.armL.rotation.x = -2.6; leo.armL.rotation.z = -0.35;
      if (lt > tD) { kid.armL.rotation.x = -2.6; kid.armL.rotation.z = -0.35; leo.armR.rotation.x = -2.6; leo.armR.rotation.z = 0.35; }
      if (lt < endL + 0.4) cam(lt, endL + 0.4, [STAGE.x + 0.6, 4.4, 16], [STAGE.x + 0.6, 5.0, 19], [STAGE.x + 0.6, 5.6, -8], [STAGE.x + 0.6, 6.0, -8]);
      else cam(lt - endL - 0.4, d - endL - 0.4, [STAGE.x + 0.6, 5.0, 19], [STAGE.x + 0.6, 9, 22], [STAGE.x + 0.6, 6.0, -8], [STAGE.x + 0.6, 2.2, -8]);
    },
  };
};
