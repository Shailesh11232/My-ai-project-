// Choreography for mazak_seeng_1219 (9:16): the family room at home in the evening (the kitchen set, K).
// Golu mocks Dadaji's old phone -> goat horns; Papa laughs -> horns too; Golu says sorry -> his horns vanish.
window.makeShots = (T) => {
  const { THREE, env, place, idle, cam, wordT, sparkle, poof, ease, clamp, lerp, K, talkOn, fx, at, box, mat, glowMat, character, scene, lights, tag } = T;
  const { kid, mom, grandpa } = T.chars;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // Papa: a new family member for this story
  const papa = character({ skin: 0xd9a476, shirt: 0x3c6e9e, pants: 0x3b3b3b, hair: 0x1d1d1d, scale: 1.2 });
  papa.headG.add(at(box(0.62, 0.11, 0.05, mat(0x1d1d1d), 0.025), 0, 0.55, 0.655));   // moustache
  // goat horns and ears (hidden until the rule strikes)
  const goatHorns = (c) => {
    const g = new THREE.Group(), hm = mat(0xd9c7a3, { roughness: 0.55 }), em = mat(0xb08d6a);
    const curl = new THREE.CatmullRomCurve3([V(0, 0, 0.12), V(0, 0.5, 0), V(0, 0.72, -0.38), V(0, 0.55, -0.78), V(0, 0.2, -0.9)]);
    for (const sx of [-1, 1]) {
      const horn = new THREE.Mesh(new THREE.TubeGeometry(curl, 24, 0.13, 10), hm); horn.position.set(sx * 0.42, 1.28, 0.05); horn.rotation.z = -sx * 0.28; horn.castShadow = true; g.add(horn);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), hm); tip.position.set(sx * 0.42 + sx * 0.06, 1.48, -0.85); g.add(tip);
      const ear = at(box(0.62, 0.16, 0.34, em, 0.08), sx * 1.0, 0.82, 0.05); ear.rotation.z = sx * 0.6; g.add(ear);
    }
    g.visible = false; c.headG.add(g); return g;
  };
  const GH = goatHorns(kid), PH = goatHorns(papa);
  // Dadaji's old brick phone
  const phone = new THREE.Group();
  phone.add(at(box(0.42, 0.9, 0.2, mat(0x2b2f36, { roughness: 0.5 }), 0.06), 0, 0, 0));
  phone.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.26), glowMat(0x9fd18b, 0.8)), 0, 0.2, 0.105));
  phone.add(at(box(0.07, 0.42, 0.07, mat(0x1b1b1b), 0.02), 0.14, 0.62, 0));
  for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) phone.add(at(box(0.07, 0.05, 0.02, mat(0xbfc5cc), 0.01), -0.09 + q * 0.09, -0.06 - r * 0.1, 0.105));
  phone.visible = false; scene.add(phone);

  // ---------- places ----------
  const DADA = [K.x - 5.5, K.z + 4], GOLU = [K.x - 1.5, K.z + 6.2], PAPA = [K.x + 2.8, K.z + 5.6], MUMMY = [K.x + 6.2, K.z + 4.2];

  // ---------- helpers ----------
  const P = (c, x, z, fx_, fz, y = 0) => place(c, x, y, z, fx_, fz);
  const speaking = (S, lt) => { const t = S.start + lt; return t >= S.lineStart - 0.05 && t <= S.lineEnd; };
  const talk = (c, S, lt, expr = "happy") => c.face(expr, speaking(S, lt) && talkOn(lt));
  const wt = (S, re, frac = 0.5) => { const x = wordT(S, re); return x > 1e8 ? S.lineStart - S.start + frac * (S.lineEnd - S.lineStart) : x; };
  const point = (c, up_ = 0) => { c.armR.rotation.x = -1.55 - up_; };
  const hipsHands = (c) => { c.armL.rotation.z = -0.7; c.armR.rotation.z = 0.7; c.armL.rotation.x = c.armR.rotation.x = 0.5; };
  const handsOnHead = (c, lt) => { const b = Math.sin(lt * 10) * 0.1; c.armL.rotation.x = c.armR.rotation.x = -2.9 + b; c.armL.rotation.z = 0.35; c.armR.rotation.z = -0.35; };
  const laughShake = (c, lt) => { c.body.rotation.z = Math.sin(lt * 14) * 0.05; c.body.position.y = Math.abs(Math.sin(lt * 9)) * 0.12; };
  const handPos = (c, side = "R", ext = 2.0) => { c.root.updateMatrixWorld(true); return (side === "R" ? c.armR : c.armL).localToWorld(V(0, -ext, 0)); };
  // horns grow in: k = 0..1 (pop with a little overshoot)
  const horns = (g, k) => { if (k <= 0) return; g.visible = true; const e = k < 1 ? ease(k) * (1 + 0.25 * Math.sin(k * Math.PI)) : 1; g.scale.setScalar(Math.max(0.01, e)); };
  const room = (focus) => { env("night", focus); lights.fill.intensity = 0.55; };
  const family = (lt, { dada = "happy", golu = "laugh", papa_ = "happy", mummy = "neutral", show = [1, 1, 1, 1] } = {}) => {
    if (show[0]) { P(grandpa, ...DADA, ...GOLU); grandpa.face(dada); idle(grandpa, lt); }
    if (show[1]) { P(kid, ...GOLU, ...DADA); kid.face(golu); idle(kid, lt, 1); }
    if (show[2]) { P(papa, ...PAPA, ...GOLU); papa.face(papa_); idle(papa, lt, 2); }
    if (show[3]) { P(mom, ...MUMMY, K.x + 0.6, K.z + 6); mom.face(mummy); idle(mom, lt, 3); }
  };
  const dadaPhone = (up = 1.2) => { grandpa.armR.rotation.x = -up; phone.visible = true; const h = handPos(grandpa); phone.position.copy(h).add(V(0, 0.35, 0)); phone.rotation.set(0, grandpa.root.rotation.y, 0); };
  const phoneAtFace = (c) => { c.root.updateMatrixWorld(true); phone.visible = true; phone.position.copy(c.headG.localToWorld(V(0.35, 0.2, 1.3))); phone.rotation.set(0, c.root.rotation.y + Math.PI, 0); c.armR.rotation.x = -1.3; c.armR.rotation.z = 0.35; };

  const SH = {
    _before() { GH.visible = false; PH.visible = false; GH.scale.setScalar(1); PH.scale.setScalar(1); phone.visible = false; },

    hook(lt, d, S) {   // Golu laughs at Dadaji's phone; the horns pop on the word "सींग"
      room(V(K.x - 2, 3, K.z + 5));
      family(lt, { dada: "sad", golu: "laugh", show: [1, 1, 0, 0] }); dadaPhone(); point(kid, 0.1); laughShake(kid, lt);
      const ts = wt(S, /^सींग/, 0.75); horns(GH, (lt - ts + 0.1) / 0.35); if (lt > ts - 0.1 && lt < ts + 0.5) poof(V(GOLU[0], 5.6, GOLU[1]), lt - ts + 0.1, 0.8);
      if (lt > ts) kid.face("shock");
      cam(lt, d, [K.x - 8.8, 5, K.z + 5.1], [K.x - 8.4, 5, K.z + 5.2], [K.x - 1.5, 4.8, K.z + 6.2], [K.x - 1.5, 4.9, K.z + 6.2]);
    },
    golu_joke(lt, d, S) {
      room(V(K.x - 2, 3, K.z + 5));
      family(lt, { dada: "sad", show: [1, 1, 0, 0] }); dadaPhone(); horns(GH, 1);
      talk(kid, S, lt, "laugh"); point(kid, 0.15); laughShake(kid, lt);
      cam(lt, d, [K.x - 7.8, 4.9, K.z + 5.4], [K.x - 7.5, 4.9, K.z + 5.5], [K.x - 1.5, 4.8, K.z + 6.2], [K.x - 1.5, 4.8, K.z + 6.2]);
    },
    golu_goat(lt, d, S) {
      room(V(K.x - 1.5, 3, K.z + 6));
      family(lt, { dada: "happy", show: [1, 1, 0, 0] }); horns(GH, 1);
      talk(kid, S, lt, "shock"); handsOnHead(kid, lt); kid.body.position.y = Math.abs(Math.sin(lt * 8)) * 0.15; fx.shake = 0.25;
      cam(lt, d, [K.x - 6.2, 5.2, K.z + 6], [K.x - 5.8, 5.2, K.z + 6.05], [K.x - 1.5, 5.1, K.z + 6.2], [K.x - 1.5, 5.1, K.z + 6.2]);
    },
    papa_laugh(lt, d, S) {
      room(V(K.x + 1, 3, K.z + 5));
      family(lt, { show: [0, 0, 1, 0] });
      talk(papa, S, lt, "laugh"); papa.armL.rotation.z = -0.5; papa.armR.rotation.z = 0.5; laughShake(papa, lt);
      cam(lt, d, [K.x + 0.1, 5.9, K.z + 10.6], [K.x + 0.3, 5.9, K.z + 10.2], [K.x + 2.8, 5.6, K.z + 5.6], [K.x + 2.8, 5.6, K.z + 5.6]);
    },
    papa_horns(lt, d, S) {
      room(V(K.x + 2.8, 3, K.z + 5.6));
      family(lt, { show: [0, 0, 1, 0] }); const ts = wt(S, /^सींग/, 0.7);
      papa.face(lt > ts ? "shock" : "laugh"); if (lt < ts) laughShake(papa, lt);
      horns(PH, (lt - ts + 0.1) / 0.35); if (lt > ts - 0.1 && lt < ts + 0.5) poof(V(PAPA[0], 7.2, PAPA[1]), lt - ts + 0.1, 0.9);
      cam(lt, d, [K.x - 0.3, 6.3, K.z + 9.8], [K.x - 0.1, 6.3, K.z + 9.5], [K.x + 2.8, 6.1, K.z + 5.6], [K.x + 2.8, 6.15, K.z + 5.6]);
    },
    papa_goat(lt, d, S) {
      room(V(K.x + 0.6, 3, K.z + 6));
      family(lt, { golu: "shock", show: [0, 1, 1, 0] }); horns(GH, 1); horns(PH, 1);
      P(kid, ...GOLU, ...PAPA); P(papa, ...PAPA, ...GOLU); kid.face("shock"); talk(papa, S, lt, "shock"); handsOnHead(papa, lt);
      cam(lt, d, [K.x - 5.6, 6.7, K.z + 9], [K.x - 5.3, 6.7, K.z + 8.8], [K.x + 2.8, 6, K.z + 5.6], [K.x + 2.8, 6, K.z + 5.6]);
    },
    mummy(lt, d, S) {
      room(V(K.x + 6, 3, K.z + 4));
      family(lt, { show: [0, 0, 0, 1] }); talk(mom, S, lt, "determined"); hipsHands(mom);
      if (lt > d * 0.55) { mom.armR.rotation.x = -1.4; mom.armR.rotation.z = 0; }
      cam(lt, d, [K.x + 1.3, 5.5, K.z + 10.2], [K.x + 1.5, 5.5, K.z + 9.8], [K.x + 6.2, 4.8, K.z + 4.2], [K.x + 6.2, 4.8, K.z + 4.2]);
    },
    golu_sorry(lt, d, S) {
      room(V(K.x - 2, 3, K.z + 5));
      family(lt, { dada: "neutral", show: [1, 1, 0, 0] }); dadaPhone(0.6); horns(GH, 1);
      talk(kid, S, lt, "sad"); kid.headG.rotation.x = 0.15; kid.armL.rotation.x = kid.armR.rotation.x = -0.4;
      cam(lt, d, [K.x - 7.8, 4.8, K.z + 5.4], [K.x - 7.5, 4.8, K.z + 5.5], [K.x - 1.5, 4.7, K.z + 6.2], [K.x - 1.5, 4.7, K.z + 6.2]);
    },
    horns_gone(lt, d, S) {
      room(V(K.x - 1.5, 3, K.z + 6));
      family(lt, { show: [0, 1, 0, 0] }); const tg = wt(S, /^ग़ायब/, 0.7);
      horns(GH, 1 - clamp((lt - tg + 0.2) / 0.3)); if (lt > tg - 0.2) { sparkle(V(GOLU[0], 5.2, GOLU[1]), lt - tg + 0.2, 26); kid.face("laugh"); kid.body.position.y = Math.abs(Math.sin(lt * 7)) * 0.3; } else kid.face("shock");
      cam(lt, d, [K.x - 6, 5.2, K.z + 6.2], [K.x - 5.7, 5.2, K.z + 6.2], [K.x - 1.5, 5.1, K.z + 6.2], [K.x - 1.5, 5.1, K.z + 6.2]);
    },
    dadaji_twist(lt, d, S) {
      room(V(K.x - 5.5, 3, K.z + 4));
      family(lt, { show: [1, 0, 0, 0] }); talk(grandpa, S, lt, "happy"); grandpa.headG.rotation.x = 0.1; phoneAtFace(grandpa);
      cam(lt, d, [K.x - 0.6, 5, K.z + 5.6], [K.x - 0.9, 5, K.z + 5.5], [K.x - 4.9, 4.7, K.z + 4.3], [K.x - 4.9, 4.7, K.z + 4.3]);
    },
    ending(lt, d, S) {   // Golu asks the viewer; Papa still has his horns (he never said sorry)
      room(V(K.x, 3, K.z + 5));
      family(lt, { dada: "laugh", papa_: "sad", mummy: "laugh" }); P(kid, GOLU[0], GOLU[1] + 0.6, GOLU[0], K.z + 20); talk(kid, S, lt, "happy");
      P(grandpa, K.x - 4.6, K.z + 3, K.x - 1, K.z + 20); P(papa, K.x + 2.4, K.z + 3, K.x, K.z + 20); P(mom, K.x + 5.2, K.z + 2.6, K.x, K.z + 20);
      horns(PH, 1); kid.armR.rotation.x = -2.7 + Math.sin(lt * 9) * 0.3;
      cam(lt, d, [K.x - 1.4, 4.9, K.z + 15.6], [K.x - 1.4, 4.8, K.z + 14.8], [K.x - 1.4, 5.5, K.z + 6.4], [K.x - 1.4, 5.5, K.z + 6.4]);
    },
  };
  return SH;
};
