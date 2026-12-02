// Shots for story "bittu_lattu_ep1" (Hindi comedy series "बिट्टू और लट्टू", episode 1). Loaded by scene.html via work/shots.js.
// Bittu = kid, Lattu = leo (scale 0.8), Mummy = mom, Dadaji = grandpa. Everything happens in the kitchen (K).
window.makeShots = (T) => {
  const { THREE, env, place, walk, idle, cam, wordT, sparkle, poof, up, ease, clamp, lerp, camera, K, plate, talkOn, nightLamp, fx, at, box, mat } = T;
  const { kid, mom, leo, grandpa } = T.chars;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const scene = window.__scene;
  const X = K.x, Z = K.z, LEO_S = 0.8;

  // poof particles: make them flour/steam white instead of smoke gray
  scene.traverse((o) => { if (o.isMesh && o.material && o.material.transparent && o.material.color && o.material.color.getHex() === 0x9a9da3) o.material.color.setHex(0xf4f1ea); });

  // ---------- props ----------
  const metal = mat(0xc4ccd4, { metalness: 0.15, roughness: 0.35 });
  const pot = new THREE.Group();
  pot.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.74, 1.0, 24), metal), 0, 0.5, 0));
  pot.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.12, 24), metal), 0, 0.06, 0));
  for (const sx of [-1, 1]) pot.add(at(box(0.45, 0.14, 0.24, mat(0x222222), 0.05), sx * 1.0, 0.75, 0));
  pot.add(at(box(0.3, 0.2, 0.3, mat(0x222222), 0.08), 0, 1.08, 0));

  const rotiM = mat(0xdcab62, { roughness: 0.9 }), spotM = mat(0x8b5a2b, { roughness: 0.9 });
  const rotiPiece = (w, d, x, z, spots) => { const g = new THREE.Group(); g.add(at(box(w, 0.1, d, rotiM, 0), x, 0, z)); spots.forEach(([sx, sz, s]) => g.add(at(box(s, 0.04, s, spotM, 0), x + sx, 0.06, z + sz))); return g; };
  const roti = new THREE.Group(); // flat in local xz, normal +y. upright: rotation.x = PI/2 (face toward +z, local -z = world up)
  const rA = rotiPiece(1.8, 0.9, 0, 0.45, [[-0.5, 0.1, 0.16], [0.2, -0.15, 0.12], [0.55, 0.2, 0.18]]);
  const rB = rotiPiece(0.9, 0.9, -0.45, -0.45, [[-0.1, -0.1, 0.14], [0.2, 0.2, 0.1]]);
  const rC = rotiPiece(0.9, 0.9, 0.45, -0.45, [[0.05, -0.15, 0.15], [-0.2, 0.2, 0.1]]);
  roti.add(rA, rB, rC);

  const cupM = mat(0xffffff, { roughness: 0.35 }), teaM = mat(0xb07a46, { roughness: 0.3 });
  const makeCup = () => { const g = new THREE.Group(); g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.6, 20), cupM), 0, 0.3, 0)); g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.02, 20), teaM), 0, 0.56, 0)); g.add(at(box(0.1, 0.32, 0.22, cupM, 0.04), 0.36, 0.32, 0)); return g; };
  const cup1 = makeCup(), cup2 = makeCup();
  const salt = new THREE.Group();
  salt.add(at(box(0.5, 0.75, 0.38, mat(0xf7f7f7), 0.06), 0, 0, 0)); salt.add(at(box(0.52, 0.2, 0.4, mat(0x2f6fd6), 0.05), 0, 0.36, 0)); salt.add(at(box(0.52, 0.16, 0.4, mat(0x2f6fd6), 0.03), 0, -0.05, 0));
  const grains = Array.from({ length: 6 }, () => box(0.08, 0.08, 0.08, mat(0xffffff), 0));
  const bag = new THREE.Group();
  bag.add(at(box(1.7, 2.0, 1.2, mat(0xf3eee2, { roughness: 0.95 }), 0.35), 0, 1.0, 0));
  bag.add(at(box(0.7, 0.45, 0.55, mat(0xf3eee2, { roughness: 0.95 }), 0.15), 0, 2.15, 0));
  bag.add(at(box(0.75, 0.12, 0.6, mat(0xc0392b), 0.04), 0, 2.0, 0));
  bag.add(at(box(1.0, 0.6, 0.05, mat(0xe0a03a), 0.02), 0, 1.05, 0.61));
  const thermo = new THREE.Group();
  thermo.add(at(box(0.08, 0.08, 0.7, mat(0xffffff), 0.03), 0, 0, 0.35)); thermo.add(at(box(0.1, 0.1, 0.16, mat(0xe03131), 0.04), 0, 0, 0.75));
  // morning sky over the kitchen's night window
  { const cv = document.createElement("canvas"); cv.width = 256; cv.height = 216; const g = cv.getContext("2d");
    const gr = g.createLinearGradient(0, 0, 0, 216); gr.addColorStop(0, "#7ec3f2"); gr.addColorStop(1, "#ffe2b0"); g.fillStyle = gr; g.fillRect(0, 0, 256, 216);
    g.fillStyle = "#fff4c2"; g.beginPath(); g.arc(70, 150, 30, 0, 7); g.fill(); g.fillStyle = "rgba(255,255,255,.9)"; g.fillRect(140, 40, 70, 18); g.fillRect(155, 28, 40, 14);
    g.fillStyle = "#e8e8e8"; g.fillRect(124, 0, 8, 216); g.fillRect(0, 104, 256, 8);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace;
    const sky = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 5.2), new THREE.MeshBasicMaterial({ map: tx })); sky.position.set(K.x - 7, 8, K.z - 11.34); scene.add(sky); }
  // taller walls so wide/low shots never see over the kitchen walls
  { const wm = mat(0xf0e2c4); const b = box(36, 16, 0.6, wm, 0); b.position.set(K.x, 22.9, K.z - 12.1); scene.add(b);
    for (const sx of [-1, 1]) { const w = box(0.6, 16, 28, wm, 0); w.position.set(K.x + sx * 17, 22.9, K.z + 2); scene.add(w); } }
  const ALL = [pot, roti, cup1, cup2, salt, bag, thermo, ...grains];

  const show = (p, x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => { scene.add(p); p.position.set(x, y, z); p.rotation.set(rx, ry, rz); p.scale.setScalar(s); p.visible = true; };
  const onHead = (c, p, y = 1.02, tilt = 0.12) => { c.headG.add(p); p.position.set(0, y, 0); p.rotation.set(0, 0, tilt); p.scale.setScalar(1.18); p.visible = true; };
  const WHITE = new THREE.Color(0xf6f3ec);
  const flour = (c, k) => { if (k <= 0) return; for (const { m, base } of c.mats) m.color.copy(base).lerp(WHITE, k); };
  const room = (lampAt = V(X, 8, Z + 9), I = 10) => { env("night", V(X, 0, Z)); nightLamp.position.copy(lampAt); nightLamp.intensity = I; };
  const shake = (lt, t0, amp = 0.25) => { if (lt < t0) return; const k = amp * Math.exp(-(lt - t0) * 5); camera.position.x += Math.sin(lt * 71) * k; camera.position.y += Math.cos(lt * 83) * k * 0.7; };
  const flashAt = (lt, t0, a = 0.7) => (lt > t0 ? a * Math.exp(-(lt - t0) * 9) : 0);
  const handOnHead = (c) => { c.armR.rotation.x = -2.7; c.armR.rotation.z = -0.6; };
  const cheer = (c, lt, i) => { c.face("laugh"); c.armL.rotation.x = c.armR.rotation.x = -2.7 + 0.25 * Math.sin(lt * 9 + i); c.armL.rotation.z = -0.3; c.armR.rotation.z = 0.3; c.body.position.y = Math.abs(Math.sin(lt * 7 + i)) * 0.25; };
  const lineL = (S) => [S.lineStart - S.start, S.lineEnd - S.start];
  const speaking = (S, lt) => { const [a, b] = lineL(S); return lt > a && lt < b - 0.1 && talkOn(lt); };
  const handPos = (c, arm = "armR", off = [0, -2.1, 0.15]) => { c.root.updateMatrixWorld(true); return c[arm].localToWorld(V(...off)); };
  const nod = (c, lt, on) => { if (on) c.headG.rotation.x = 0.06 * Math.sin(lt * 11); };
  const rotiOnTable = (x = X + 1.6, z = Z + 1.0) => show(roti, x, 2.93, z, 0, 0.3);

  return {
    _before() {
      leo.root.scale.setScalar(LEO_S);
      for (const p of ALL) { scene.add(p); p.visible = false; }
      rC.visible = true;
    },

    hook(lt, d, S) {
      room();
      const k = 0.85;
      place(grandpa, X - 2.6, 0, Z + 3.0, X - 1, Z + 15); flour(grandpa, k); grandpa.face("shock");
      grandpa.body.rotation.x = 0.22 * Math.abs(Math.sin(lt * 9)); grandpa.armR.rotation.x = -1.8; grandpa.armR.rotation.z = -0.7;
      place(kid, X - 0.2, 0, Z + 4.2, X, Z + 15); idle(kid, lt); flour(kid, k); kid.face("shock");
      kid.armL.rotation.x = kid.armR.rotation.x = -2.6; kid.armL.rotation.z = -0.4; kid.armR.rotation.z = 0.4;
      place(leo, X + 2.2, 0, Z + 3.6, X + 1, Z + 15); idle(leo, lt, 1); flour(leo, k); leo.face("laugh");
      onHead(leo, pot); leo.armR.rotation.x = -2.4 + 0.3 * Math.sin(lt * 10);
      show(bag, X + 1.2, 2.88, Z + 0.6, 0, 0.3); bag.scale.set(1.15, 0.35, 1.15);
      [0, 0.5, 1.1, 1.8, 2.6, 3.4, 4.3, 5.2].forEach((t0, i) => poof(V(X - 0.2 + [-2.6, 2.4, 0, -1.4, 1.6][i % 5], 6.2 + (i % 3) * 0.5, Z + 2.2), lt - t0, 0.9));
      poof(V(X + 1.2, 3.4, Z + 0.6), lt, 1.2);
      fx.flash = flashAt(lt, 0.05, 0.6);
      cam(lt, d, [X - 0.2, 6.8, Z + 27], [X - 0.2, 6.0, Z + 22], [X - 0.2, 4.1, Z + 3.5], [X - 0.2, 4.0, Z + 3.5]);
      shake(lt, 0.05, 0.3);
    },

    intro(lt, d, S) {
      room();
      const tL = Math.min(wordT(S, /^और/) - 0.15, d * 0.5);
      place(kid, X - 1.4, 0, Z + 4.0, X - 1.0, Z + 15); idle(kid, lt);
      place(leo, X + 1.6, 0, Z + 4.6, X + 1.2, Z + 15); idle(leo, lt, 1);
      if (lt < tL) {
        kid.face("happy"); kid.armR.rotation.x = -2.6 + 0.35 * Math.sin(lt * 9); kid.armR.rotation.z = 0.3;
        leo.face("happy");
        sparkle(up(kid, 3.5), lt - 0.3, 10);
        cam(lt, tL, [X - 1.4, 5.0, Z + 14.5], [X - 1.4, 4.9, Z + 13], [X - 1.4, 3.9, Z + 4], [X - 1.4, 4.0, Z + 4]);
      } else {
        const st = lt - tL; kid.face("happy");
        leo.face("laugh"); leo.armL.rotation.x = leo.armR.rotation.x = -2.6 + 0.3 * Math.sin(lt * 10); leo.armL.rotation.z = -0.3; leo.armR.rotation.z = 0.3;
        leo.body.position.y = Math.abs(Math.sin(st * 8)) * 0.45;
        sparkle(up(leo, 3), st - 0.1, 10);
        cam(st, d - tL, [X + 1.5, 4.3, Z + 13], [X + 1.5, 4.1, Z + 11.4], [X + 1.4, 3.2, Z + 4.6], [X + 1.4, 3.2, Z + 4.6]);
      }
    },

    fever(lt, d, S) {
      room(V(X - 5, 8, Z + 8), 10);
      place(mom, X - 7.5, 0, Z + 1.5, X - 4.5, Z + 12); idle(mom, lt); mom.face("sad");
      handOnHead(mom); mom.body.rotation.z = 0.04 * Math.sin(lt * 2.2); mom.headG.rotation.z = 0.1;
      mom.headG.add(thermo); thermo.position.set(0.2, 0.42, 0.62); thermo.rotation.set(0.2, 0.35, 0); thermo.scale.setScalar(1); thermo.visible = true;
      cam(lt, d, [X - 5.4, 6.0, Z + 13], [X - 6.0, 5.9, Z + 11.4], [X - 7.4, 4.8, Z + 1.5], [X - 7.5, 4.9, Z + 1.5]);
    },

    promise(lt, d, S) {
      room(V(X - 4, 8, Z + 9), 10);
      place(mom, X - 6.9, 0, Z + 1.2, X - 4, Z + 5); idle(mom, lt); handOnHead(mom); mom.face(lt > lineL(S)[1] - 0.4 ? "happy" : "sad");
      place(kid, X - 4.0, 0, Z + 3.6, X - 7.5, Z + 9); idle(kid, lt, 1);
      kid.face("determined", speaking(S, lt));
      const tH = wordT(S, /^नाश्ता/) - 0.2;
      if (lt > tH) { kid.armR.rotation.x = -2.5 + 0.15 * Math.sin(lt * 10); kid.armR.rotation.z = 0.2; } else { kid.armL.rotation.x = -1.2; kid.armL.rotation.z = 0.5; }
      place(leo, X - 2.4, 0, Z + 2.6, X - 6.5, Z + 8); idle(leo, lt, 2); leo.face("happy");
      if (lt > tH) { leo.armL.rotation.x = -2.5; leo.armL.rotation.z = -0.2; }
      cam(lt, d, [X - 2.4, 5.4, Z + 18], [X - 2.6, 5.2, Z + 16], [X - 4.9, 4.1, Z + 2.5], [X - 4.8, 4.2, Z + 2.5]);
    },

    pot_hat(lt, d, S) {
      room();
      const lx = X + 1, lz = Z + 4;
      place(leo, lx, 0, lz, lx, Z + 15); idle(leo, lt);
      const drop = ease(clamp((lt - 0.15) / 0.3));
      onHead(leo, pot, 1.02 + 1.3 * (1 - drop) + 0.15 * Math.abs(Math.sin(clamp((lt - 0.45) / 0.4) * Math.PI)) * (lt > 0.45 ? 1 : 0), 0.12 * drop);
      if (lt < 0.5) { leo.armL.rotation.x = leo.armR.rotation.x = -2.9; leo.armL.rotation.z = -0.15; leo.armR.rotation.z = 0.15; }
      else { leo.armR.rotation.x = -1.4; leo.armR.rotation.z = -0.5; leo.armL.rotation.x = -0.3; leo.armL.rotation.z = -0.5; leo.body.rotation.z = 0.05 * Math.sin(lt * 6); }
      leo.face(speaking(S, lt) ? "happy" : "laugh", speaking(S, lt));
      cam(lt, d, [lx, 4.4, lz + 9.6], [lx, 4.3, lz + 8.2], [lx, 3.7, lz], [lx, 3.8, lz]);
    },

    square_roti(lt, d, S) {
      room();
      const lx = X + 0.6, lz = Z + 4.0, tS = wordT(S, /^चौकोर/);
      place(leo, lx, 0, lz, lx + 0.5, Z + 15); idle(leo, lt); onHead(leo, pot);
      const lift = ease(clamp((lt - 0.3) / 0.5));
      leo.armL.rotation.x = leo.armR.rotation.x = lerp(-1.2, -2.4, lift); leo.armL.rotation.z = 0.1; leo.armR.rotation.z = -0.1;
      leo.face(lt > tS ? "laugh" : "happy"); leo.body.position.y = lt > tS ? Math.abs(Math.sin((lt - tS) * 8)) * 0.2 : 0;
      { const a = handPos(leo, "armL"), b = handPos(leo, "armR"); show(roti, (a.x + b.x) / 2, (a.y + b.y) / 2 + 0.75, (a.z + b.z) / 2 + 0.15, Math.PI / 2); }
      place(kid, X + 3.0, 0, Z + 3.0, lx, lz + 1); idle(kid, lt, 1); kid.face(lt > tS ? "shock" : "neutral");
      if (lt > tS) kid.headG.rotation.x = -0.1;
      sparkle(V(lx, 4.4, lz + 1.4), lt - tS, 12);
      fx.flash = flashAt(lt, tS, 0.35);
      const k = ease(clamp((lt - tS + 0.2) / 0.6));
      cam(lt, d, [X + 1.7, 5.0, Z + 22], [X + 1.7, 5.0, Z + 21], [X + 1.7, 4.2, Z + 4], [X + 1.7, 4.2, Z + 4]);
      camera.position.z -= 4.5 * k; camera.position.x -= 0.6 * k; camera.lookAt(V(X + 1.7 - 0.6 * k, 4.2 + 0.3 * k, Z + 4));
    },

    round(lt, d, S) {
      room();
      const kx = X + 2.8, kz = Z + 3.4, tR = wordT(S, /^रोटी/);
      place(kid, kx, 0, kz, X + 1.4, Z + 14); idle(kid, lt);
      const talk = speaking(S, lt);
      if (lt < tR) { kid.face("shock", talk); kid.armL.rotation.x = kid.armR.rotation.x = -2.7; kid.armL.rotation.z = -0.35; kid.armR.rotation.z = 0.35; }
      else { kid.face("determined", talk); kid.armR.rotation.x = -1.7 + 0.35 * Math.sin(lt * 8); kid.armR.rotation.z = 0.2 + 0.35 * Math.cos(lt * 8); kid.armL.rotation.x = -0.6; }
      place(leo, X + 0.4, 0, Z + 4.0, X + 1.5, Z + 15); idle(leo, lt, 1); onHead(leo, pot); leo.face("happy");
      leo.armL.rotation.x = leo.armR.rotation.x = -1.0;
      { const a = handPos(leo, "armL"), b = handPos(leo, "armR"); show(roti, (a.x + b.x) / 2, (a.y + b.y) / 2 + 0.2, (a.z + b.z) / 2 + 0.15, Math.PI / 2, 0.1); }
      cam(lt, d, [X + 2.3, 5.0, Z + 15], [X + 2.2, 4.9, Z + 13.4], [X + 1.8, 4.0, Z + 3.6], [X + 1.8, 4.1, Z + 3.6]);
    },

    all_square(lt, d, S) {
      room();
      const lx = X + 0.4, lz = Z + 4.2;
      place(leo, lx, 0, lz, lx, Z + 15); onHead(leo, pot);
      leo.face(speaking(S, lt) ? "happy" : "laugh", speaking(S, lt));
      const open = ease(clamp(lt / 0.5));
      leo.armL.rotation.z = -1.4 * open; leo.armR.rotation.z = 1.4 * open; leo.armL.rotation.x = leo.armR.rotation.x = -0.3 * open;
      leo.body.position.y = Math.abs(Math.sin(lt * 6)) * 0.18;
      rotiOnTable(X + 1.6, Z + 1.3);
      place(kid, X + 2.6, 0, Z + 2.9, X + 2, Z + 14); idle(kid, lt, 1); kid.face("neutral"); handOnHead(kid); kid.headG.rotation.x = 0.15;
      cam(lt, d, [lx + 0.1, 4.1, lz + 8.5], [X + 1.5, 5.8, Z + 20], [lx, 3.5, lz], [X + 1.5, 3.9, Z + 3]);
    },

    salt_tea(lt, d, S) {
      room(V(X + 1, 8, Z + 5), 10);
      const lx = X + 0.6, lz = Z - 3.6, tN = wordT(S, /^नमक/);
      place(leo, lx, 0, lz, lx, Z + 10); idle(leo, lt); onHead(leo, pot);
      leo.armR.rotation.x = -1.9; leo.armR.rotation.z = 0.05; leo.armL.rotation.x = -0.4;
      leo.face(lt > tN ? "laugh" : "happy");
      show(cup1, X + 1.5, 2.88, Z - 1.5); show(cup2, X - 0.6, 2.88, Z - 1.0);
      const tilt = 2.2 + 0.15 * Math.sin(lt * 9);
      show(salt, X + 1.75, 3.95, Z - 1.75, 0, 0, tilt);
      if (lt > 0.4) grains.forEach((g, i) => { const p = (lt * 2.2 + i / grains.length) % 1; show(g, X + 1.55 + 0.05 * Math.sin(i * 3), lerp(3.75, 3.45, p), Z - 1.55 + 0.04 * i); });
      fx.flash = flashAt(lt, tN, 0.3);
      const k = ease(clamp((lt - tN + 0.15) / 0.5));
      cam(lt, d, [X + 1.0, 5.8, Z + 6.6], [X + 1.1, 5.5, Z + 5.4], [X + 1.0, 3.4, Z - 2.2], [X + 1.1, 3.4, Z - 2.2]);
      camera.position.z -= 1.4 * k; camera.position.y -= 0.3 * k; camera.lookAt(V(X + 1.1, 3.4, Z - 2.2));
    },

    dada_sip(lt, d, S) {
      room(V(X - 1, 8, Z + 9), 10);
      const gx = X - 1.8, gz = Z + 3.6, tS = wordT(S, /^घूँट/) - 0.35, tD = wordT(S, /^धुआँ/) - 0.1;
      place(grandpa, gx, 0, gz, gx + 0.2, Z + 15); idle(grandpa, lt);
      const raise = ease(clamp((lt - tS) / 0.4)) * (lt > tD ? 1 - ease((lt - tD) / 0.3) : 1);
      grandpa.armR.rotation.x = lerp(-1.0, -1.8, raise); grandpa.armR.rotation.z = lerp(-0.1, -0.45, raise);
      { const h = handPos(grandpa); show(cup1, h.x - 0.1, h.y - 0.05, h.z, 0, 0, 0.7 * raise, 1.1); }
      grandpa.face(lt > tD ? "shock" : lt > tS + 0.5 ? "neutral" : "happy");
      if (lt > tD) {
        grandpa.body.position.y = 0.35 * Math.exp(-(lt - tD) * 4) * Math.abs(Math.sin((lt - tD) * 14));
        grandpa.armL.rotation.x = -0.9; grandpa.armL.rotation.z = -0.5;
        [0, 0.35, 0.7].forEach((t0) => { for (const sx of [-1, 1]) poof(V(gx + sx * 1.15, 5.15 + t0 * 0.3, gz + 0.1), lt - tD - t0, 0.42); });
      }
      fx.flash = flashAt(lt, tD, 0.25);
      cam(lt, d, [gx + 0.3, 5.6, gz + 11], [gx + 0.3, 5.5, gz + 9.4], [gx, 4.7, gz], [gx, 4.8, gz]);
      shake(lt, tD, 0.22);
    },

    flour(lt, d, S) {
      room(V(X, 8, Z + 10), 11);
      const tB = wordT(S, /^धड़ाम/) - 0.05, tW = wordT(S, /^सफ़ेद/);
      const k = lt > tB ? 0.88 * ease((lt - tB) / 0.25) : 0;
      place(grandpa, X - 3.0, 0, Z + 2.9, X - 1, Z + 15); idle(grandpa, lt); flour(grandpa, k);
      place(kid, X - 0.7, 0, Z + 3.9, X - 0.2, Z + 15); idle(kid, lt, 1); flour(kid, k);
      const bx = X + 1.5, bz = Z + 1.2;
      place(leo, X + 2.4, 0, Z + 3.4, lt < tB ? bx : X + 2, lt < tB ? bz : Z + 15); flour(leo, k); onHead(leo, pot);
      if (lt < tB) {
        leo.armL.rotation.x = leo.armR.rotation.x = -1.5 + 0.25 * Math.sin(lt * 14); leo.body.rotation.x = -0.12 + 0.08 * Math.sin(lt * 14); leo.face("determined");
        show(bag, bx + 0.05 * Math.sin(lt * 14), 2.88, bz, 0, 0.3 + 0.06 * Math.sin(lt * 14));
        grandpa.face("neutral"); kid.face("neutral");
      } else {
        [grandpa, kid, leo].forEach((c) => c.face("shock"));
        kid.armL.rotation.x = kid.armR.rotation.x = -2.5; kid.armL.rotation.z = -0.35; kid.armR.rotation.z = 0.35;
        grandpa.armL.rotation.x = -1.6; grandpa.armR.rotation.x = -1.6;
        leo.armL.rotation.z = -1.0; leo.armR.rotation.z = 1.0;
        if (lt > tB + 0.6) { show(bag, bx, 2.88, bz, 0, 0.3); bag.scale.set(1.15, 0.35, 1.15); }
        [[bx, 4.0, bz, 0, 1.4], [X - 3.4, 6.6, Z + 2.4, 0.12, 1.0], [X + 2.6, 6.4, Z + 2.6, 0.2, 1.0], [X - 0.6, 7.2, Z + 2.0, 0.35, 1.0], [X - 1, 6.8, Z + 1.5, 0.9, 1.1]].forEach(([x, y, z, t0, s]) => poof(V(x, y, z), lt - tB - t0, s));
      }
      fx.flash = flashAt(lt, tB, 0.85);
      const pk = ease(clamp((lt - tW + 0.1) / 0.5));
      cam(lt, d, [X - 0.6, 6.6, Z + 27], [X - 0.6, 6.2, Z + 24.5], [X - 0.6, 4.0, Z + 2.8], [X - 0.6, 4.0, Z + 2.8]);
      camera.position.z -= 3.5 * pk; camera.lookAt(V(X - 0.6, 4.1, Z + 2.8));
      shake(lt, tB, 0.4);
    },

    ghost(lt, d, S) {
      room(V(X - 1, 8, Z + 10), 11);
      const gx = X - 1.9, gz = Z + 4.4;
      place(grandpa, gx, 0, gz, gx + 1, Z + 15); flour(grandpa, 0.88);
      grandpa.face("determined", speaking(S, lt)); nod(grandpa, lt, speaking(S, lt));
      grandpa.armL.rotation.x = -1.4 + 0.45 * Math.sin(lt * 9); grandpa.armR.rotation.x = -1.4 - 0.45 * Math.sin(lt * 9); grandpa.armL.rotation.z = -0.3; grandpa.armR.rotation.z = 0.3;
      grandpa.body.position.y = Math.abs(Math.sin(lt * 4.5)) * 0.12;
      poof(V(gx, 0.6, gz), lt - 0.15, 0.6);
      place(kid, X + 0.3, 0, Z + 2.9, gx + 2, gz + 4); flour(kid, 0.88); kid.face("shock");
      kid.armL.rotation.x = kid.armR.rotation.x = -2.6 + 0.1 * Math.sin(lt * 20); kid.body.rotation.x = -0.12;
      place(leo, X + 1.6, 0, Z + 3.4, gx + 2, gz + 4); flour(leo, 0.88); leo.face("shock"); onHead(leo, pot);
      leo.armL.rotation.x = leo.armR.rotation.x = -2.0 + 0.1 * Math.sin(lt * 22);
      cam(lt, d, [X - 0.5, 5.6, Z + 19.5], [X - 0.6, 5.5, Z + 17.5], [X - 0.6, 4.3, Z + 3.6], [X - 0.6, 4.4, Z + 3.6]);
    },

    sorry(lt, d, S) {
      room(V(X - 2, 8, Z + 10), 11);
      place(mom, X - 6.1, 0, Z + 1.4, X - 1.4, Z + 5); idle(mom, lt); mom.face(lt > lineL(S)[1] - 0.3 ? "happy" : "neutral");
      mom.armL.rotation.x = -0.4; mom.armR.rotation.x = -0.4;
      place(kid, X - 2.4, 0, Z + 3.6, X - 6, Z + 8); idle(kid, lt); flour(kid, 0.45);
      kid.face("sad", speaking(S, lt)); kid.headG.rotation.x = 0.18;
      kid.armL.rotation.x = kid.armR.rotation.x = 0.25;
      place(leo, X - 0.7, 0, Z + 3.4, X - 6, Z + 8); idle(leo, lt, 1); flour(leo, 0.45); onHead(leo, pot, 1.2, 0.3);
      leo.face("sad"); leo.headG.rotation.x = 0.25; leo.armL.rotation.x = leo.armR.rotation.x = 0.3;
      rotiOnTable(X + 1.4, Z + 0.4); show(bag, X + 1.8, 2.88, Z - 0.8, 0, 0.3); bag.scale.set(1.15, 0.35, 1.15);
      cam(lt, d, [X - 1.2, 5.6, Z + 19.5], [X - 1.4, 5.4, Z + 17.8], [X - 2.9, 4.2, Z + 2.6], [X - 2.9, 4.3, Z + 2.6]);
    },

    mom_eats(lt, d, S) {
      room(V(X - 1, 8, Z + 10), 11);
      const mx = X - 1.0, mz = Z + 4.0, tE = wordT(S, /^खाई/) - 0.4, tS = wordT(S, /^मुस्कुराईं/);
      place(mom, mx, 0, mz, mx + 0.3, Z + 15); idle(mom, lt);
      const bite = ease(clamp((lt - tE) / 0.35)) * (1 - ease(clamp((lt - tE - 0.75) / 0.4)));
      mom.armR.rotation.x = lerp(-1.25, -1.75, bite); mom.armR.rotation.z = lerp(-0.25, -0.7, bite);
      rC.visible = lt < tE + 0.35;
      { const h = handPos(mom); show(roti, h.x - 0.25 * bite, h.y + 0.55 - 0.25 * bite, h.z + 0.1, Math.PI / 2, -0.15, 0, 0.82); }
      if (lt < tE) mom.face("neutral");
      else if (lt < tS - 0.1) mom.face("neutral", lt > tE + 0.4 && talkOn(lt * 0.45));
      else { mom.face("laugh"); mom.armL.rotation.x = -1.0; mom.armL.rotation.z = 0.55; }
      sparkle(up(mom, 4.2), lt - tS, 22);
      cam(lt, d, [mx + 0.2, 5.9, mz + 10.5], [mx + 0.2, 5.8, mz + 9.0], [mx + 0.2, 4.6, mz], [mx + 0.2, 4.7, mz]);
    },

    best_roti(lt, d, S) {
      room(V(X - 1, 8, Z + 11), 12);
      const mx = X - 1.0, mz = Z + 3.6, tP = wordT(S, /^प्यार/) - 0.3, h = ease(clamp((lt - tP) / 0.5));
      place(mom, mx, 0, mz, mx, Z + 15); idle(mom, lt);
      mom.face(speaking(S, lt) ? "happy" : "laugh", speaking(S, lt));
      rC.visible = false;
      if (h < 0.5) { mom.armR.rotation.x = -1.25; mom.armR.rotation.z = -0.25; const hp = handPos(mom); show(roti, hp.x, hp.y + 0.55, hp.z + 0.1, Math.PI / 2, -0.15, 0, 0.82); }
      else rotiOnTable(X + 1.6, Z + 0.6);
      mom.armL.rotation.x = lerp(mom.armL.rotation.x, -1.2, h); mom.armL.rotation.z = lerp(0, -0.75, h);
      if (h > 0) { mom.armR.rotation.x = lerp(mom.armR.rotation.x, -1.2, h); mom.armR.rotation.z = lerp(mom.armR.rotation.z, 0.75, h); }
      const kx = lerp(X - 3.6, X - 2.5, h), lx2 = lerp(X + 1.6, X + 0.5, h);
      place(kid, kx, 0, mz + 1.3, lerp(mx, X + 1, h), lerp(mz, Z + 12, h)); idle(kid, lt, 1); flour(kid, 0.25);
      place(leo, lx2, 0, mz + 1.5, lerp(mx, X - 3, h), lerp(mz, Z + 12, h)); idle(leo, lt, 2); flour(leo, 0.25); onHead(leo, pot);
      kid.face(h > 0.3 ? "laugh" : "happy"); leo.face(h > 0.3 ? "laugh" : "happy");
      kid.armR.rotation.x = -1.3 * h; kid.armR.rotation.z = 0.9 * h; leo.armL.rotation.x = -1.3 * h; leo.armL.rotation.z = -0.9 * h;
      sparkle(V(mx, 4.4, mz + 1), lt - tP, 26);
      cam(lt, d, [mx, 5.8, Z + 24], [mx, 5.4, Z + 20.5], [mx, 4.2, mz + 0.8], [mx, 4.3, mz + 0.8]);
    },

    tag(lt, d, S) {
      room(V(X, 8, Z + 12), 12);
      const [, lE] = lineL(S), laugh = lt > lE - 0.1, gx = X - 0.4, gz = Z + 4.4;
      place(grandpa, gx, 0, gz, gx, Z + 15); idle(grandpa, lt);
      if (!laugh) {
        grandpa.face("determined", speaking(S, lt)); nod(grandpa, lt, speaking(S, lt)); grandpa.armR.rotation.x = -2.3; grandpa.armR.rotation.z = 0.15;
        const h = handPos(grandpa); show(cup1, h.x, h.y + 0.1, h.z, 0, 0, 0, 1.1);
      } else cheer(grandpa, lt, 0);
      const others = [[mom, X - 3.0, Z + 2.6], [kid, X + 1.8, Z + 2.6], [leo, X + 3.1, Z + 3.4]];
      others.forEach(([c, x, z], i) => { place(c, x, 0, z, gx, gz + 6); idle(c, lt, i + 1); if (laugh) cheer(c, lt, i + 1); else c.face(i === 0 ? "happy" : "shock"); });
      onHead(leo, pot);
      rotiOnTable(X + 1.6, Z + 0.4); show(cup2, X - 1.6, 2.88, Z + 0.5);
      if (!laugh) cam(lt, lE, [gx + 0.3, 5.6, gz + 12], [gx + 0.3, 5.5, gz + 10.4], [gx + 0.3, 4.7, gz], [gx + 0.3, 4.8, gz]);
      else cam(lt - lE, Math.max(0.8, d - lE - 1.2), [gx + 0.3, 5.5, gz + 10.4], [X - 0.1, 4.6, Z + 27], [gx + 0.3, 4.8, gz], [X - 0.1, 7.8, Z + 3]);
    },
  };
};
