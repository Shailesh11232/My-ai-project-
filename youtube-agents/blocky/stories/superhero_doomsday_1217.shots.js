// Choreography for superhero_doomsday_1217 (5-min 16:9) and superhero_doomsday_short_1217 (9:16 Short, same shots).
// Every shot is a pure function of lt (seconds into the shot). PORT = camera overrides for the vertical Short.
// The fight happens on the main street: the villain's disc floats over its west end (x = -34), the heroes stand at
// x ≈ -18, the town at x ≈ -7.6 (front row) and -3.6 (back row), everybody facing west.
window.makeShots = (T) => {
  const { THREE, env, place, walk, idle, cam, wordT, sparkle, poof, ease, clamp, lerp, K, talkOn, props, nightLamp, fx, at, box, mat,
          tag, LAND, character, suit, emblemTex, beam, bolt, iceBox, iceOn, ring, swirl, bubble, discAt, redEyes, scene } = T;
  const { kid, mom, leo, mayor, tf1, tf2, tf3, b1, b2, b3, grandpa } = T.chars;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);

  // ---------- cast ----------
  const KP = suit(kid, { cape: 0xd62828 });   // Golu's home-made cape (a red towel)
  const KE = suit(kid, { emblem: "ग", emblemBg: "#ffd23f", emblemFg: "#c62828" }).emblem;   // his own emblem, at the end
  const bijli = character({ skin: 0xf0c49a, shirt: 0xffd23f, pants: 0x1d2b53, hair: 0x2a1a10, hairStyle: "long", scale: 1.12 });
  const BJ = suit(bijli, { cape: 0x1d2b53, mask: "#1d2b53", emblem: "ब", emblemBg: "#1d2b53", emblemFg: "#ffd23f", sleeves: 0xffd23f, gloves: 0x1d2b53, boots: 0x1d2b53, belt: 0x1d2b53 });
  const bheema = character({ skin: 0x8d5a3b, shirt: 0x2f5bd3, pants: 0x2f5bd3, hair: 0x111111, scale: 1.35 });
  suit(bheema, { emblem: "भ", emblemBg: "#e8edf2", emblemFg: "#2f5bd3", sleeves: 0x2f5bd3, gloves: 0xc0c6cc, boots: 0xc0c6cc, belt: 0xc0c6cc });
  const pari = character({ skin: 0xf6d2ad, shirt: 0xff7ac0, pants: 0xffffff, hair: 0x7a3e12, hairStyle: "bun", scale: 1.05 });
  const PR = suit(pari, { cape: 0x8fd8ff, mask: "#ff4fa3", emblem: "प", emblemBg: "#ffffff", emblemFg: "#ff4fa3", sleeves: 0xff7ac0, gloves: 0xffffff, boots: 0xffffff, belt: 0xffffff });
  const toofan = character({ skin: 0xe9bf98, shirt: 0x1f9e9a, pants: 0x1f9e9a, hair: 0xeeeeee, hairStyle: "grandpa", scale: 1.1, shoes: 0x3b2a1e });
  const TF = suit(toofan, { cape: 0xffffff, mask: "#14605d", emblem: "त", emblemBg: "#ffffff", emblemFg: "#1f9e9a", sleeves: 0x1f9e9a, gloves: 0xffffff, boots: 0xffffff, belt: 0xffffff });
  const villain = character({ skin: 0x2a2d35, shirt: 0x1c1e24, pants: 0x1c1e24, hair: 0x111111, hairStyle: "none", scale: 2.2, shoes: 0x111111 });
  const VP = suit(villain, { cape: 0x7a0f14, helmet: 0x2a2d35, visor: 0xff2222, pauldrons: 0x3a3e48, crystal: 0xff2a2a, belt: 0x3a3e48, gloves: 0x3a3e48, boots: 0x3a3e48 });
  const t4 = character({ skin: 0xd9a476, shirt: 0x6a4c93, pants: 0x2b2d42, hair: 0x2b1b0e, scale: 1.1 });
  const t5 = character({ skin: 0xf2c9a0, shirt: 0x43aa8b, pants: 0x3d405b, hair: 0x111111, hairStyle: "long", scale: 1.08 });
  const t6 = character({ skin: 0x9c6644, shirt: 0xf77f00, pants: 0x283618, hair: 0x111111, hairStyle: "cap", scale: 1.12 });
  const t7 = character({ skin: 0xe8b88c, shirt: 0x90be6d, pants: 0x264653, hair: 0x6b4423, hairStyle: "bun", scale: 0.95 });

  // ---------- props made here ----------
  const truck = new THREE.Group();   // the truck Bheema lifts with one hand
  { const tb = mat(0x3a86ff, { roughness: 0.4, metalness: 0.2 }); truck.add(at(box(5.5, 1.6, 2.6, tb, 0.3), 0, 1.2, 0)); truck.add(at(box(2, 1.5, 2.4, mat(0x9fc8e6, { roughness: 0.1 }), 0.25), 1.6, 2.5, 0)); truck.add(at(box(3.2, 1.6, 2.5, mat(0xe0e0e0), 0.2), -1.1, 2.6, 0));
    for (const [wx, wz] of [[-1.8, 1.3], [1.8, 1.3], [-1.8, -1.3], [1.8, -1.3]]) { const wh = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.6, 0.45, 20), mat(0x222222)); wh.rotation.x = Math.PI / 2; at(wh, wx, 0.6, wz); truck.add(wh); }
    truck.traverse((m) => { if (m.isMesh) m.castShadow = true; }); truck.visible = false; scene.add(truck); }
  const folded = new THREE.Group();   // Dadaji's old suit, folded in the trunk
  { folded.add(at(box(2.4, 0.35, 1.4, mat(0x1f9e9a, { emissive: 0x1f9e9a, emissiveIntensity: 0.3 }), 0.12), 0, 0.17, 0));
    const em = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1), new THREE.MeshStandardMaterial({ map: emblemTex("त", "#ffffff", "#1f9e9a"), transparent: true, emissive: 0x335555, roughness: 0.4 }));
    em.rotation.x = -Math.PI / 2; em.position.y = 0.37; folded.add(em); folded.visible = false; scene.add(folded); }

  // ---------- places ----------
  const VD = V(-34, 9, 2), DS = 1.6;          // the villain's disc over the street
  const HB = [-19, -3], HH = [-18, 1.5], HP = [-19, 6];   // hero spots (bijli, bheema, pari)
  const GOLU = [-7.8, 1.6];
  const FRONT = [[tf2, -7.6, -8.2], [leo, -7.6, -4.9], [grandpa, -7.6, -1.6], [kid, -7.8, 1.6], [mom, -7.6, 4.9], [b1, -7.6, 8.2], [mayor, -7.6, 11.5]];
  const BACK = [[t4, -3.6, -6.6], [b2, -3.6, -3.3], [tf3, -3.6, 0], [t5, -3.6, 3.3], [tf1, -3.6, 6.6], [b3, -3.6, 9.9], [t6, -3.6, 12.6], [t7, 0.4, 2]];
  const TOWN = [...FRONT, ...BACK];
  const CAR = V(14, 0, 3);                    // the red car parked on the street

  // ---------- helpers ----------
  const P = (c, x, z, fx_, fz, y = 0) => place(c, x, y, z, fx_, fz);
  const speaking = (S, lt) => { const t = S.start + lt; return t >= S.lineStart - 0.05 && t <= S.lineEnd; };
  const talk = (c, S, lt, expr = "happy") => c.face(expr, speaking(S, lt) && talkOn(lt));
  const wt = (S, re, frac = 0.5) => { const x = wordT(S, re); return x > 1e8 ? S.lineStart - S.start + frac * (S.lineEnd - S.lineStart) : x; };
  const lookUp = (c, k = 0.45) => { c.headG.rotation.x = -k; };
  const armsUp = (c, lt, ph = 0) => { const b = Math.sin(lt * 9 + ph) * 0.25; c.armL.rotation.x = -2.8 + b; c.armR.rotation.x = -2.8 - b; };
  const point = (c, up_ = 0) => { c.armR.rotation.x = -1.55 - up_; };
  const blast = (c, up_ = 0) => { c.armL.rotation.x = c.armR.rotation.x = -1.55 - up_; c.armL.rotation.z = 0.12; c.armR.rotation.z = -0.12; };
  const hips = (c) => { c.armL.rotation.z = -0.55; c.armR.rotation.z = 0.55; c.armL.rotation.x = c.armR.rotation.x = 0.25; };
  const stance = (c) => { c.legL.rotation.z = -0.14; c.legR.rotation.z = 0.14; c.armL.rotation.x = c.armR.rotation.x = -0.35; c.armL.rotation.z = -0.25; c.armR.rotation.z = 0.25; };
  const holdHands = (c) => { c.armL.rotation.z = -0.95; c.armR.rotation.z = 0.95; };
  const kneel = (c, k = 1) => { if (k <= 0) return; c.body.position.y = -1.45 * k; c.legL.rotation.x = c.legR.rotation.x = 1.1 * k; c.body.rotation.x = 0.22 * k; c.headG.rotation.x = 0.4 * k; c.armL.rotation.x = c.armR.rotation.x = -0.35 * k; };
  const fly = (c, k = 1) => { c.body.rotation.x = 1.3 * k; c.armR.rotation.x = -3.0 * k; c.armL.rotation.x = -0.2 * k; c.legL.rotation.x = 0.1 * k; };
  const run = (c, lt, ph = 0) => walk(c, lt + ph, 13, 1.0);
  const flutter = (cape, lt, base = 0.15, amp = 0.08, sp = 5) => { if (cape) cape.rotation.x = base + Math.sin(lt * sp) * amp; };
  const handPos = (c, side = "R", ext = 2.05, up_ = 0) => { c.root.updateMatrixWorld(true); return (side === "R" ? c.armR : c.armL).localToWorld(V(0, -ext, up_)); };
  const TAGS = new Map([[kid, ["गोलू", "#7cc2ff"]], [grandpa, ["दादाजी", "#ffc36b"]], [toofan, ["तूफ़ान", "#7fe0d8"]], [mayor, ["मेयर", "#e5e9f0"]], [leo, ["बंटी", "#ffb070"]],
    [mom, ["मम्मी", "#d2b3ff"]], [bijli, ["बिजली", "#ffe14d"]], [bheema, ["भीमा", "#a9c0ff"]], [pari, ["परी", "#ff9fd8"]], [villain, ["विनाशक", "#ff6a6a"]]]);
  const tags = (...cs) => cs.forEach((c) => TAGS.has(c) && tag(c, ...TAGS.get(c)));
  const alarm = (lt, a = 0.12) => { fx.tint = [255, 30, 20, a * (0.5 + 0.5 * Math.sin(lt * 6))]; };
  const flashback = (cs) => { cs.forEach((c) => c.setGray(0.6)); fx.tint = [70, 50, 25, 0.3]; };
  const titleAt = (lt, d, t0, text, sub) => { if (lt < t0) return; fx.title = { text, sub, a: clamp((lt - t0) / 0.25) * clamp((d - lt) / 0.3) }; };
  let SID = "";
  const C = (lt, d, p0, p1, l0, l1) => { const o = !LAND && PORT[SID]; cam(lt, d, o ? o[0] : p0, o ? o[1] : p1, o ? o[2] : l0, o ? o[3] : l1); };

  // the villain on his disc; s = his size (fear makes him grow), dpos/ds = the disc
  const villainAt = (lt, S, { s = 2.2, dpos = VD, ds = DS, fx_ = 0, fz = 2, talking = true, light = 1 } = {}) => {
    discAt(dpos, ds, lt, light); villain.root.scale.setScalar(s);
    P(villain, dpos.x, dpos.z, fx_, fz, dpos.y + 0.45 * ds); idle(villain, lt);
    VP.visor.material.emissiveIntensity = 3 + (talking && speaking(S, lt) && talkOn(lt) ? 3 : 0);
    VP.crystal.material.emissiveIntensity = 2.5; VP.crystalLight.intensity = 0; flutter(VP.cape, lt, 0.22, 0.08, 3);
  };
  const vTop = (dpos = VD, ds = DS) => dpos.y + 0.45 * ds;
  const crystalPos = () => { villain.root.updateMatrixWorld(true); return VP.crystal.getWorldPosition(V(0, 0, 0)); };
  const heroes = (lt, { bj = true, bh = true, pr = true, pose = stance } = {}) => {
    if (bj) { P(bijli, ...HB, -34, HB[1]); bijli.face("determined"); pose(bijli); idle(bijli, lt, 1); flutter(BJ.cape, lt, 0.2, 0.08); }
    if (bh) { P(bheema, ...HH, -34, HH[1]); bheema.face("determined"); pose(bheema); idle(bheema, lt, 2); }
    if (pr) { P(pari, ...HP, -34, HP[1]); pari.face("determined"); pose(pari); idle(pari, lt, 3); flutter(PR.cape, lt, 0.2, 0.08); }
  };
  const frozenHeroes = (k = 1) => {
    P(bijli, ...HB, -34, HB[1]); bijli.face("shock"); bijli.armL.rotation.x = bijli.armR.rotation.x = -0.25; bijli.armL.rotation.z = -0.3; bijli.armR.rotation.z = 0.3; iceOn(bijli, k);
    P(bheema, -18.5, -0.5, -9, 1.6); bheema.face("sad"); bheema.armR.rotation.x = -1.2; bheema.legL.rotation.x = 0.5; bheema.legR.rotation.x = -0.5; iceOn(bheema, k);
    P(pari, -11, 1.6, -34, 1.6); pari.face("determined"); blast(pari, 0.2); iceOn(pari, k);
  };
  // the town: faces, an animation (c, lt, i) and which characters to leave out
  const town = (lt, face = "shock", anim = null, skip = []) => {
    TOWN.forEach(([c, x, z], i) => { if (skip.includes(c)) return; P(c, x, z, -34, z); c.face(face); idle(c, lt, i); if (anim) anim(c, lt, i); });
  };
  const goluCape = (lt, base = 0.14, amp = 0.06) => flutter(KP.cape, lt, base, amp, 6);

  // in-world time left (seconds) until sunset: a number ticks in real time, [a, b] runs from a to b over the shot
  const HUD = {
    villain_intro: 21600, freeze_car: 21585, crowd_panic: 21570, golu_smile: 21560,
    heroes_arrive: 19800, crowd_cheer: 19790, bijli_intro: 19780, bheema_intro: 19770, pari_intro: 19760, golu_fan: 19750, bheema_golu: 19740,
    bijli_warn: 19730, villain_laugh: 19720, bijli_attack: 18000, villain_absorbs: 17990, villain_returns: 17980, bheema_punch: 17970,
    villain_grows: [16200, 14400], villain_fear: 14390, freeze_bijli: 12600, freeze_bheema: 12590, pari_saves: 12580, pari_frozen: 12570,
    heroes_frozen: 12560, golu_tears: 12550, bheema_eyes: 12540, mayor_bows: 7200, crowd_bows: [5400, 3600], villain_wins: [1800, 1500],
    golu_stands: 1490, mom_pulls: 1480, golu_no: 1470, dadaji_hand: 1460, dadaji_proud: 1450,
    trunk_open: 1200, suit_reveal: 1190, golu_shock: 1180, dadaji_story: 1170, dadaji_secret: 1160,
    golu_shout: 600, bunty_stands: 590, mom_stands: 585, town_stands: [570, 420], mayor_joins: 410, villain_shrinks: [400, 300], villain_panic: 290,
    ice_melts: [280, 200], heroes_free: 190, toofan_returns: 120, team_line: 100, final_attack: [60, 10], villain_tiny: 8, tiny_beg: 7, golu_kind: 6,
    villain_flees: [5, 1], sunset_win: 0,
  };
  const hhmmss = (s) => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return [h, m, x].map((v) => String(v).padStart(2, "0")).join(":"); };
  const hud = (id, lt, d) => {
    const h = HUD[id]; if (h === undefined) return;
    const left = Array.isArray(h) ? lerp(h[0], h[1], clamp(lt / d)) : h - lt;
    fx.hud = { label: "क़यामत की घड़ी", time: hhmmss(left), alarm: left <= 900 && id !== "sunset_win" ? 1 : 0 };
  };

  const SH = {
    _before() {
      villain.root.scale.setScalar(2.2); KE.visible = false; KP.cape.rotation.x = 0.12; truck.visible = false; folded.visible = false;
      for (const p of [BJ, PR, TF]) p.cape.rotation.x = 0.15;
      VP.crystal.scale.set(1, 1.35, 0.6); VP.crystal.material.emissiveIntensity = 2.5; VP.crystalLight.intensity = 0; VP.visor.material.emissiveIntensity = 3;
    },

    // ===== the villain arrives =====
    red_sky(lt, d, S) {
      env("doom", V(-6, 3, 2));
      town(lt, "shock", (c, t, i) => lookUp(c, 0.6));
      discAt(V(-46 + lt * 2, 36 - lt * 1.2, -24), DS * 1.3, lt, 0.8);
      const tr = wt(S, /^लाल/, 0.8); fx.flash = 0.35 * clamp(1 - Math.abs(lt - tr) / 0.4); fx.shake = 0.15;
      C(lt, d, [12, 5.5, 7], [10.5, 5.2, 7.5], [-40, 26, -18], [-42, 28, -20]);
    },
    disc_arrives(lt, d, S) {
      env("doom", V(-20, 3, 2));
      const k = ease(clamp(lt / (d * 0.8))), dp = V(lerp(-62, VD.x, k), lerp(52, VD.y, k), lerp(-36, VD.z, k));
      villainAt(lt, S, { dpos: dp, talking: false }); villain.face("happy");
      town(lt, "shock", (c) => lookUp(c, 0.4)); fx.shake = 0.3 * (1 - k);
      titleAt(lt, d, wt(S, /^विनाशक/, 0.85), "विनाशक");
      C(lt, d, [-13, 2.6, 9], [-14.5, 3.2, 8], [-50, 36, -24], [-34, 15, 2]);
    },
    villain_intro(lt, d, S) {
      env("doom", V(-34, 10, 2));
      villainAt(lt, S);
      const tp = wt(S, /^वरना/, 0.55);
      if (lt < tp) { villain.armL.rotation.z = -1.0; villain.armR.rotation.z = 1.0; } else { point(villain, -0.5); }
      C(lt, d, [-22, 6, 7], [-23.5, 6.8, 6], [-34, 17, 2], [-34, 18.5, 2]);
    },
    freeze_car(lt, d, S) {
      env("doom", V(6, 2, 3));
      villainAt(lt, S, { talking: false }); villain.armR.rotation.x = -1.3;
      const tf_ = wt(S, /^उँगली/, 0.3) + 0.2, hit = lt - tf_;
      if (hit > 0 && hit < 1.0) beam(handPos(villain), V(CAR.x, 2, CAR.z), 0x7fe3ff, 0.7, clamp(1 - (hit - 0.7) / 0.3));
      iceBox(CAR, 7.2, 4.4, 3.8, ease(clamp((hit - 0.1) / 0.6)));
      if (hit > 0.1) sparkle(V(CAR.x, 3, CAR.z), hit - 0.1, 20);
      C(lt, d, [22, 6, 11], [24, 4.5, 11], [-34, 17, 2], [CAR.x, 2.2, CAR.z]);
    },
    crowd_panic(lt, d, S) {
      env("doom", V(2, 2, 2));
      iceBox(CAR, 7.2, 4.4, 3.8, 1);
      const runners = [[tf1, -6, 9, 1], [tf2, 4, -6, -1], [b1, -2, 7, 1], [b2, 8, -2, -1], [t4, 0, 11, 1], [t5, 10, -7, -1], [b3, 2, 4, 1], [t6, 6, 1, -1]];
      runners.forEach(([c, x0, z, dir], i) => { const x = x0 + dir * lt * 4.5; P(c, x, z, x + dir * 10, z + (i % 2 ? 2 : -2)); run(c, lt, i * 0.3); c.face("shock"); });
      fx.shake = 0.25; alarm(lt, 0.1);
      C(lt, d, [-9, 9, 13], [-7, 8.5, 13], [8, 2, 1], [10, 2, 1]);
    },
    golu_smile(lt, d, S) {
      env("doom", V(-8, 2, 2));
      P(kid, ...GOLU, -12, 12); kid.face("happy"); idle(kid, lt); goluCape(lt, 0.25, 0.1);
      [[tf1, -2, 8, 1], [b2, -14, -4, -1], [t5, -6, 9.5, -1], [b1, -12, -6, 1]].forEach(([c, x0, z, dir], i) => { const x = x0 + dir * lt * 5; P(c, x, z, x + dir * 10, z); run(c, lt, i * 0.4); c.face("shock"); });
      C(lt, d, [-11, 3.9, 8.5], [-10.3, 3.8, 7.6], [-7.8, 3.7, 1.6], [-7.8, 3.75, 1.6]);
    },

    // ===== the hero team =====
    heroes_arrive(lt, d, S) {
      env("doom", V(-18, 2, 2));
      const tr = wt(S, /^रोशनियाँ/, 0.3);
      [[bijli, HB, 0xffe14d, 0, BJ], [bheema, HH, 0x6fa0ff, 0.35, null], [pari, HP, 0xff8fd0, 0.7, PR]].forEach(([c, h, col, dl, parts], i) => {
        const k = clamp((lt - tr - dl) / 0.7), y = 40 * (1 - ease(k));
        if (k <= 0) return;
        P(c, ...h, -34, h[1], y); c.face("determined"); if (k < 1) { fly(c, 0.4); beam(V(h[0], y + 4, h[1]), V(h[0] + 6, y + 40, h[1] - 6), col, 1.0, 0.8 * (1 - k)); } else { stance(c); idle(c, lt, i); }
        if (parts) flutter(parts.cape, lt, k < 1 ? 0.9 : 0.2, 0.1, 8);
        const age = lt - tr - dl - 0.7; ring(V(h[0], 0.3, h[1]), age, col, 7, 0.8); if (age > 0 && age < 0.6) poof(V(h[0], 0.6, h[1]), age, 1.0);
      });
      town(lt, "shock", (c) => lookUp(c, 0.2), [mayor, t6]);
      titleAt(lt, d, wt(S, /^रक्षक/, 0.85), "रक्षक दल", "बिजली • भीमा • परी");
      C(lt, d, [-29, 4.5, 9], [-28, 4, 8.5], [-18.5, 9, 1.5], [-18.5, 4.6, 1.5]);
    },
    crowd_cheer(lt, d, S) {
      env("doom", V(-6, 3, 2));
      town(lt, "laugh", (c, t, i) => { armsUp(c, t, i); c.body.position.y = Math.abs(Math.sin(t * 7 + i)) * 0.35; });
      KP.cape.rotation.x = 0.3 + Math.sin(lt * 7) * 0.15;
      C(lt, d, [-17, 4.2, 5], [-16, 4.4, 3], [-5, 4, 2], [-5, 4.4, 1]);
    },
    bijli_intro(lt, d, S) {
      env("doom", V(-19, 3, -3));
      P(bijli, ...HB, -12, 4); bijli.face("determined"); idle(bijli, lt); flutter(BJ.cape, lt, 0.25, 0.1);
      bijli.armL.rotation.x = bijli.armR.rotation.x = -1.2; bijli.armL.rotation.z = 0.45; bijli.armR.rotation.z = -0.45;
      const a = handPos(bijli, "L"), b = handPos(bijli, "R"); bolt(a, b, 0xffe14d, Math.floor(lt * 24), 0.12, 5, 0.35);
      tags(bijli);
      C(lt, d, [-13.5, 4.8, 1.5], [-14.2, 4.7, 0.8], [-19, 4.4, -3], [-19, 4.6, -3]);
    },
    bheema_intro(lt, d, S) {
      env("doom", V(-18, 3, 2));
      P(bheema, ...HH, -10, 9); bheema.face("happy"); idle(bheema, lt);
      const k = ease(clamp(lt / (d * 0.55))); bheema.armR.rotation.x = lerp(-0.4, -3.1, k);
      truck.visible = true; const h = handPos(bheema); truck.position.set(h.x, lerp(0, h.y, k), h.z); truck.rotation.set(0, Math.PI / 2 + 0.3, Math.sin(lt * 2) * 0.05);
      tags(bheema);
      C(lt, d, [-6, 4, 13], [-6.5, 4.2, 12.6], [-18, 7.5, 2], [-18, 9, 2]);
    },
    pari_intro(lt, d, S) {
      env("doom", V(-19, 6, 6));
      const a = lt * 1.4, x = -22 + Math.cos(a) * 4, z = 3 + Math.sin(a) * 3, y = 7.5 + Math.sin(lt * 2) * 0.8;
      P(pari, x, z, x - Math.sin(a) * 5, z + Math.cos(a) * 5, y); pari.face("happy"); fly(pari, 0.85); flutter(PR.cape, lt, 0.9, 0.15, 9);
      const tb_ = wt(S, /^ढाल/, 0.8); bubble(V(x, y + 3, z), 3.6, clamp((lt - tb_) / 0.3));
      tags(pari);
      C(lt, d, [-12, 7.5, 9.5], [-12.4, 7.8, 9.2], [-22, 8.5, 3], [-22, 9, 3]);
    },
    golu_fan(lt, d, S) {
      env("doom", V(-16, 3, 2));
      P(bheema, ...HH, -14.5, 2.5); bheema.face("happy"); idle(bheema, lt);
      P(kid, -14.6, 2.6, ...HH); talk(kid, S, lt, "laugh"); kid.body.position.y = Math.abs(Math.sin(lt * 7)) * 0.4; kid.armL.rotation.x = -3.0 + Math.sin(lt * 9) * 0.15; kid.armL.rotation.z = -0.25; kid.armR.rotation.x = 0.2; goluCape(lt, 0.35, 0.15);
      tags(kid, bheema);
      C(lt, d, [-19.2, 4.6, 6.4], [-18.9, 4.6, 6.1], [-14.6, 4.3, 2.6], [-14.6, 4.3, 2.6]);
    },
    bheema_golu(lt, d, S) {
      env("doom", V(-16, 3, 2));
      P(bheema, ...HH, -14.5, 2.5); talk(bheema, S, lt, "happy"); bheema.armR.rotation.x = -0.9; bheema.armL.rotation.z = -0.5;
      P(kid, -14.6, 2.6, ...HH); kid.face("happy"); lookUp(kid, 0.4); goluCape(lt);
      C(lt, d, [-12, 4.8, 8.5], [-12.4, 4.8, 8.1], [-16.8, 5.4, 1.9], [-16.8, 5.4, 1.9]);
    },
    bijli_warn(lt, d, S) {
      env("doom", V(-26, 6, 0));
      villainAt(lt, S, { talking: false }); villain.armL.rotation.x = villain.armR.rotation.x = -0.5; villain.armL.rotation.z = 0.4; villain.armR.rotation.z = -0.4;
      heroes(lt, { bj: false }); P(bijli, -21, -3, -34, 0); talk(bijli, S, lt, "determined"); point(bijli, 0.4); flutter(BJ.cape, lt, 0.25, 0.1);
      tags(bijli);
      C(lt, d, [-41, 16, -9], [-41.5, 15.5, -9.5], [-20, 4.5, -2], [-20, 4.5, -2]);
    },
    villain_laugh(lt, d, S) {
      env("doom", V(-34, 10, 2));
      villainAt(lt, S); villain.headG.rotation.x = -0.3 + Math.sin(lt * 14) * 0.05; villain.body.rotation.z = Math.sin(lt * 12) * 0.04;
      villain.armL.rotation.z = -1.2; villain.armR.rotation.z = 1.2;
      C(lt, d, [-14, 6, 10], [-14.5, 6.2, 9.6], [-34, 15.5, 2], [-34, 16, 2]);
    },

    // ===== the first battle =====
    bijli_attack(lt, d, S) {
      env("doom", V(-26, 6, 0));
      villainAt(lt, S, { talking: false }); heroes(lt, { bj: false });
      P(bijli, ...HB, -34, 2); bijli.face("determined"); blast(bijli, 0.55); flutter(BJ.cape, lt, 0.5, 0.15, 9);
      const tv = wt(S, /^वार/, 0.4) - 0.3;
      if (lt > tv) { const cp = crystalPos(); for (let i = 0; i < 2; i++) bolt(handPos(bijli, i ? "L" : "R"), cp, 0xffe14d, Math.floor(lt * 20) + i * 9, 0.28, 9, 1.4); fx.flash = 0.25 * Math.max(0, Math.sin(lt * 30)); fx.shake = 0.5; }
      C(lt, d, [-7, 6, 11], [-8, 6.5, 10.5], [-30, 12, 1], [-30, 12.5, 1]);
    },
    villain_absorbs(lt, d, S) {
      env("doom", V(-34, 14, 2));
      villainAt(lt, S, { talking: false }); villain.armL.rotation.z = -0.7; villain.armR.rotation.z = 0.7;
      const ts = wt(S, /^सोख/, 0.7), k = clamp(lt / ts);
      const cp = crystalPos(); VP.crystal.material.emissiveIntensity = 2.5 + 6 * k; VP.crystalLight.intensity = 80 * k; VP.crystal.scale.set(1 + k * 0.5, 1.35 + k * 0.6, 0.6);
      if (lt < ts) for (let i = 0; i < 3; i++) bolt(V(cp.x + 8, cp.y - 5 + i * 2.5, cp.z + (i - 1) * 3), cp, 0xffe14d, Math.floor(lt * 20) + i * 5, 0.22, 7, 1.0);
      C(lt, d, [-23, 14, 6], [-24.5, 15.2, 5], [-33, 16.5, 2], [-33, 16.8, 2]);
    },
    villain_returns(lt, d, S) {
      env("doom", V(-24, 6, 2));
      villainAt(lt, S); heroes(lt);
      const cp = crystalPos(); VP.crystal.material.emissiveIntensity = 8; VP.crystalLight.intensity = 80; VP.crystal.scale.set(1.5, 1.95, 0.6);
      const tm = wt(S, /^मेरी/, 0.75), age = lt - tm;
      if (age > 0 && age < 0.8) for (const h of [HB, HH, HP]) bolt(cp, V(h[0] + 1.5, 0.5, h[1]), 0xff5533, 0.3, 9, 1.6);
      for (const h of [HB, HH, HP]) ring(V(h[0] + 1.5, 0.3, h[1]), age - 0.3, 0xff7a40, 6, 0.8);
      if (age > 0.3) { for (const c of [bijli, bheema, pari]) { c.body.rotation.x = -0.35 * clamp(1 - (age - 0.3) / 1.5); c.face("shock"); } fx.shake = 1.2 * clamp(1 - (age - 0.3)); }
      C(lt, d, [-10, 4.2, 9], [-10.5, 4.6, 8.5], [-28, 11, 1], [-28, 11.5, 1]);
      VP.crystal.scale.set(1.5, 1.95, 0.6);
    },
    bheema_punch(lt, d, S) {
      env("doom", V(-18, 2, 2));
      heroes(lt, { bh: false });
      const tp = wt(S, /^मुक्का/, 0.45), k = clamp((lt - (tp - 0.6)) / 0.6), age = lt - tp;
      P(bheema, ...HH, -34, HH[1], Math.sin(Math.PI * k) * 3); bheema.face("determined");
      bheema.armR.rotation.x = age < 0 ? lerp(-0.3, -3.0, k) : -0.3; bheema.body.rotation.x = age < 0 ? 0 : 0.4 * clamp(1 - age / 1.5); bheema.body.position.y = age < 0 ? 0 : -0.6 * clamp(1 - age / 1.5);
      ring(V(HH[0] - 1.5, 0.3, HH[1]), age, 0xffffff, 16, 1.1); ring(V(HH[0] - 1.5, 0.3, HH[1]), age - 0.15, 0x9db4ff, 11, 1.0);
      if (age > 0 && age < 0.8) poof(V(HH[0] - 1.5, 0.5, HH[1]), age, 1.6);
      if (age > 0) fx.shake = 1.8 * clamp(1 - age / 1.2);
      C(lt, d, [-29, 3.2, 5], [-28.5, 3.4, 4.6], [-18, 3.2, 1.5], [-18, 3.2, 1.5]);
    },
    villain_grows(lt, d, S) {
      env("doom", V(-20, 4, 2));
      const k = ease(clamp(lt / d)); villainAt(lt, S, { s: lerp(2.2, 3.0, k), talking: false }); villain.armL.rotation.z = -0.6 - k * 0.5; villain.armR.rotation.z = 0.6 + k * 0.5;
      heroes(lt); town(lt, "shock", (c, t, i) => { lookUp(c, 0.5); c.body.position.x = Math.sin(t * 30 + i) * 0.03; });
      fx.shake = 0.4 * k;
      C(lt, d, [6, 5, 8], [5, 5, 7.5], [-30, 13, 1], [-30, 16, 1]);
    },
    villain_fear(lt, d, S) {
      env("doom", V(-34, 12, 2));
      villainAt(lt, S, { s: 3.0 }); villain.armL.rotation.z = -1.25; villain.armR.rotation.z = 1.25; villain.headG.rotation.x = -0.15;
      C(lt, d, [-12, 6, 11], [-12.5, 6.2, 10.6], [-34, 19, 2], [-34, 19.5, 2]);
    },
    freeze_bijli(lt, d, S) {
      env("doom", V(-22, 4, -1));
      villainAt(lt, S, { s: 3.0, talking: false }); point(villain, 0.25);
      P(bijli, ...HB, -34, HB[1]); bijli.armL.rotation.x = bijli.armR.rotation.x = -0.25; bijli.armL.rotation.z = -0.3; bijli.armR.rotation.z = 0.3;
      const tk = wt(S, /^किरण/, 0.4) + 0.15, age = lt - tk;
      if (age > 0 && age < 1.1) beam(handPos(villain), V(HB[0], 3.5, HB[1]), 0x7fe3ff, 0.9, clamp(1 - (age - 0.8) / 0.3));
      bijli.face(age > 0 ? "shock" : "determined"); iceOn(bijli, ease(clamp(age / 0.7)));
      if (age > 0) sparkle(V(HB[0], 4, HB[1]), age, 16);
      C(lt, d, [-25.5, 5, 2.5], [-25, 4.8, 2.2], [-19.5, 4.6, -2.6], [-19.5, 4.4, -2.6]);
    },
    freeze_bheema(lt, d, S) {
      env("doom", V(-20, 4, 0));
      villainAt(lt, S, { s: 3.0, talking: false }); point(villain, 0.2);
      P(bijli, ...HB, -34, HB[1]); bijli.face("shock"); bijli.armL.rotation.x = bijli.armR.rotation.x = -0.25; bijli.armL.rotation.z = -0.3; bijli.armR.rotation.z = 0.3; iceOn(bijli, 1);
      heroes(lt, { bj: false, bh: false });
      const tr = wt(S, /^बर्फ़/, 0.6) - 0.5, k = clamp(lt / tr), age = lt - tr;
      const bx = lerp(HH[0], -18.5, k), bz = lerp(HH[1], -0.5, k); P(bheema, bx, bz, HB[0], HB[1]);
      if (age < 0) { run(bheema, lt); bheema.face("determined"); } else { bheema.face("shock"); bheema.armR.rotation.x = -1.2; bheema.legL.rotation.x = 0.5; bheema.legR.rotation.x = -0.5; }
      if (age > -0.4 && age < 0.8) beam(handPos(villain), V(bx, 4, bz), 0x7fe3ff, 0.9, clamp(1 - (age - 0.5) / 0.3));
      iceOn(bheema, ease(clamp(age / 0.6)));
      C(lt, d, [-26, 5, 5], [-25.6, 4.9, 4.7], [-18.5, 4.6, -0.8], [-18.5, 4.5, -0.8]);
    },
    pari_saves(lt, d, S) {
      env("doom", V(-10, 3, 2));
      villainAt(lt, S, { s: 3.0, talking: false }); point(villain, 0.1);
      town(lt, "shock", null, [kid]);
      P(kid, ...GOLU, -34, GOLU[1]); kid.face("shock"); kneel(kid, ease(clamp((lt - d * 0.45) / 0.3)) * 0.7);
      const k = ease(clamp(lt / (d * 0.5))), px = lerp(-16, -11, k), py = lerp(5, 0, k);
      P(pari, px, 1.6, -34, 1.6, py); talk(pari, S, lt, "determined"); if (k < 1) fly(pari, 0.5 * (1 - k)); else blast(pari, 0.2); flutter(PR.cape, lt, 0.5, 0.15, 9);
      bubble(V(px - 0.5, py + 3, 1.6), 3.4, clamp((lt - d * 0.5) / 0.25));
      tags(pari, kid);
      C(lt, d, [-19, 4.2, 7], [-18.5, 4.2, 6.6], [-10, 3.6, 1.6], [-10.2, 3.6, 1.6]);
    },
    pari_frozen(lt, d, S) {
      env("doom", V(-11, 3, 2));
      villainAt(lt, S, { s: 3.0, talking: false }); point(villain, 0.1);
      P(kid, ...GOLU, -34, GOLU[1]); kid.face("shock"); kneel(kid, 0.7);
      P(pari, -11, 1.6, -34, 1.6); blast(pari, 0.2); flutter(PR.cape, lt, 0.4, 0.05, 9);
      const th = wt(S, /^ख़ुद/, 0.6) - 0.6, age = lt - th;
      if (lt < th + 0.3) beam(handPos(villain), V(-12.5, 4, 1.6), 0x7fe3ff, 1.0, 1);
      bubble(V(-11.5, 3, 1.6), 3.4, clamp(1 - age / 0.25)); if (age > 0 && age < 0.6) sparkle(V(-11.5, 3, 1.6), age, 30);
      pari.face(age > 0 ? "shock" : "determined"); iceOn(pari, ease(clamp(age / 0.6)));
      C(lt, d, [-17.5, 4.2, 6.5], [-17, 4.2, 6.2], [-10, 3.6, 1.6], [-10, 3.6, 1.6]);
    },
    heroes_frozen(lt, d, S) {
      env("doom", V(-14, 3, 0));
      villainAt(lt, S, { s: 3.0, talking: false }); villain.armL.rotation.x = villain.armR.rotation.x = -1.0; villain.armL.rotation.z = 0.6; villain.armR.rotation.z = -0.6;
      frozenHeroes(1); town(lt, "sad", null, [kid]); P(kid, ...GOLU, -34, GOLU[1]); kid.face("cry"); kneel(kid, 0.7);
      fx.tint = [20, 40, 90, 0.25];
      C(lt, d, [-2, 13, 12.5], [-3, 12, 12], [-17, 3, 0], [-16, 3, 0]);
    },

    // ===== the town bows =====
    golu_tears(lt, d, S) {
      env("doom", V(-9, 3, 2));
      frozenHeroes(1); P(kid, -7.4, 3.6, -12, 6); talk(kid, S, lt, "cry"); kneel(kid, 0.7);
      fx.tint = [20, 40, 90, 0.2];
      C(lt, d, [-10.4, 3.2, 7], [-10.2, 3.1, 6.7], [-7.6, 2.9, 3.4], [-7.6, 2.9, 3.4]);
    },
    bheema_eyes(lt, d, S) {
      env("doom", V(-18, 6, 0));
      frozenHeroes(1);
      fx.tint = [20, 40, 90, 0.2];
      C(lt, d, [-13.5, 7, 2.5], [-14.6, 6.9, 1.9], [-18.5, 6.6, -0.5], [-18.5, 6.6, -0.5]);
    },
    mayor_bows(lt, d, S) {
      env("doom", V(-6, 3, 10));
      frozenHeroes(1); town(lt, "shock", null, [mayor]);
      P(mayor, -7.6, 11.5, -34, 11.5); talk(mayor, S, lt, "cry"); kneel(mayor, ease(clamp(lt / 0.8)));
      mayor.armL.rotation.x = mayor.armR.rotation.x = -2.6 + Math.sin(lt * 8) * 0.25;
      tags(mayor);
      C(lt, d, [-14, 4.2, 12.8], [-14.2, 4.1, 12.6], [-7.6, 3.6, 11.2], [-7.6, 3.6, 11.2]);
    },
    crowd_bows(lt, d, S) {
      env("doom", V(-6, 3, 2));
      villainAt(lt, S, { s: 3.0, talking: false }); villain.armL.rotation.x = villain.armR.rotation.x = -1.0; villain.armL.rotation.z = 0.6; villain.armR.rotation.z = -0.6;
      frozenHeroes(1);
      town(lt, "sad", (c, t, i) => { if (c !== kid) kneel(c, ease(clamp((t - 0.2 - (i % 7) * 0.25) / 0.5))); });
      goluCape(lt);
      C(lt, d, [-30, 16, -8], [-30, 15, -9], [-6, 2.5, 2], [-6, 2.5, 2]);
    },
    villain_wins(lt, d, S) {
      env("doom", V(-34, 12, 2));
      villainAt(lt, S, { s: 3.0 }); villain.armL.rotation.x = -1.1; villain.armL.rotation.z = 0.75; villain.armR.rotation.x = -1.1; villain.armR.rotation.z = -0.75;
      town(lt, "sad", (c) => { if (c !== kid) kneel(c, 1); }); goluCape(lt);
      alarm(lt, 0.12);
      C(lt, d, [-5, 4.5, 8], [-6, 4.6, 7.5], [-34, 20, 2], [-34, 21, 2]);
    },
    golu_stands(lt, d, S) {
      env("doom", V(-8, 2, 2));
      town(lt, "sad", (c) => { if (c !== kid) kneel(c, 1); }); kid.face("determined"); goluCape(lt, 0.3, 0.12);
      C(lt, d, [-13.5, 4.6, 7.5], [-13, 4.6, 7.1], [-7.8, 4.2, 1.6], [-7.8, 4.4, 1.6]);
    },
    mom_pulls(lt, d, S) {
      env("doom", V(-7, 3, 3));
      town(lt, "sad", (c) => { if (c !== kid && c !== mom) kneel(c, 1); }, [mom]);
      P(mom, -7.4, 4.3, ...GOLU); talk(mom, S, lt, "cry"); kneel(mom, 1); mom.armR.rotation.x = -1.5; mom.armR.rotation.z = -0.3;
      kid.face("determined"); goluCape(lt);
      tags(mom, kid);
      C(lt, d, [-14.5, 4.2, 3.4], [-14.2, 4.2, 3.3], [-7.6, 3.8, 3], [-7.6, 3.8, 3]);
    },
    golu_no(lt, d, S) {
      env("doom", V(-8, 3, 2));
      villainAt(lt, S, { s: 3.0, talking: false }); villain.armL.rotation.x = -1.1; villain.armL.rotation.z = 0.75; villain.armR.rotation.x = -1.1; villain.armR.rotation.z = -0.75;
      town(lt, "sad", (c) => { if (c !== kid) kneel(c, 1); }); talk(kid, S, lt, "determined"); goluCape(lt, 0.35, 0.12);
      C(lt, d, [-12.5, 2.2, 4.5], [-12, 2.2, 4.2], [-7.8, 5, 1.6], [-7.8, 5.2, 1.6]);
    },

    // ===== Dadaji's secret =====
    dadaji_hand(lt, d, S) {
      env("doom", V(-8, 3, 0));
      town(lt, "sad", (c) => { if (c !== kid && c !== grandpa) kneel(c, 1); }, [grandpa]);
      const k = ease(clamp(lt / (d * 0.6)));
      P(grandpa, -7.2, -1.2, ...GOLU); grandpa.face("happy"); kneel(grandpa, 1 - k); grandpa.armL.rotation.x = -1.7 * k;
      kid.face(lt > d * 0.6 ? "happy" : "determined"); goluCape(lt);
      tags(grandpa, kid);
      C(lt, d, [-12.5, 4.4, 6.5], [-12.2, 4.4, 6.2], [-7, 4, 1], [-7, 4, 1]);
    },
    dadaji_proud(lt, d, S) {
      env("doom", V(-7, 4, 1));
      town(lt, "sad", (c) => { if (c !== kid && c !== grandpa) kneel(c, 1); }, [grandpa]);
      P(grandpa, -7.2, -1.2, -9, 4); talk(grandpa, S, lt, "happy"); grandpa.armL.rotation.x = -1.7;
      kid.face("happy"); lookUp(kid, 0.35); goluCape(lt);
      C(lt, d, [-12.6, 5.2, 4.8], [-12.4, 5.2, 4.5], [-7.4, 4.9, 0], [-7.4, 4.9, 0]);
    },
    trunk_open(lt, d, S) {
      env("doom", V(K.x - 9, 3, K.z - 4));
      const tr = props.trunk; tr.visible = true; tr.position.set(K.x - 9, 0, K.z - 4); tr.rotation.y = 0;
      const k = ease(clamp((lt - d * 0.35) / (d * 0.5))); tr.userData.lid.rotation.x = -1.9 * k; tr.userData.light.intensity = 60 * k;
      folded.visible = true; folded.position.set(K.x - 9, 1.5, K.z - 4);
      P(grandpa, K.x - 11.8, K.z - 3.2, K.x - 9, K.z - 4); grandpa.face("neutral"); grandpa.armR.rotation.x = -1.2 * (1 - k * 0.6);
      P(kid, K.x - 6.4, K.z - 2.6, K.x - 9, K.z - 4); kid.face(k > 0.5 ? "shock" : "neutral"); goluCape(lt);
      tags(grandpa, kid);
      C(lt, d, [K.x - 9, 7.4, K.z + 9], [K.x - 9.3, 6.8, K.z + 7.5], [K.x - 9, 2.4, K.z - 4], [K.x - 9, 2.4, K.z - 4]);
    },
    suit_reveal(lt, d, S) {
      env("doom", V(K.x - 9, 2, K.z - 4));
      const tr = props.trunk; tr.visible = true; tr.position.set(K.x - 9, 0, K.z - 4); tr.userData.lid.rotation.x = -1.9; tr.userData.light.intensity = 60 + 20 * Math.sin(lt * 4);
      folded.visible = true; folded.position.set(K.x - 9, 1.5, K.z - 4);
      const tt = wt(S, /^'त'|^त/, 0.85); sparkle(V(K.x - 9, 2.2, K.z - 4), lt - tt, 24);
      C(lt, d, [K.x - 8.6, 6.2, K.z - 0.6], [K.x - 8.8, 5.2, K.z - 1.6], [K.x - 9, 1.6, K.z - 4], [K.x - 9, 1.7, K.z - 4]);
    },
    golu_shock(lt, d, S) {
      env("doom", V(K.x - 7, 3, K.z - 3));
      const tr = props.trunk; tr.visible = true; tr.position.set(K.x - 9, 0, K.z - 4); tr.userData.lid.rotation.x = -1.9; tr.userData.light.intensity = 18;
      folded.visible = true; folded.position.set(K.x - 9, 1.5, K.z - 4);
      P(kid, K.x - 6.4, K.z - 2.6, K.x - 11.8, K.z - 3.2); talk(kid, S, lt, "shock"); goluCape(lt);
      P(grandpa, K.x - 11.8, K.z - 3.2, K.x - 6.4, K.z - 2.6); grandpa.face("happy");
      C(lt, d, [K.x - 11, 4, K.z + 0.5], [K.x - 10.8, 4, K.z + 0.3], [K.x - 6.4, 3.8, K.z - 2.6], [K.x - 6.4, 3.8, K.z - 2.6]);
    },
    dadaji_past(lt, d, S) {
      env("doom", V(-26, 6, 2));
      villainAt(lt, S, { talking: false }); point(villain, 0.25);
      const tl = wt(S, /^हार/, 0.8), k = ease(clamp((lt - tl + 0.5) / 0.6));
      P(toofan, -22, 2, -34, 2); toofan.face(k > 0.3 ? "sad" : "determined"); flutter(TF.cape, lt, 0.4, 0.12, 8);
      if (k < 0.3) { blast(toofan, 0.4); swirl(V(-27, 6, 2), lt, 28, 2.5, 8, 0.5); } else kneel(toofan, k);
      if (lt > tl - 0.8 && lt < tl) beam(handPos(villain), V(-22, 3.5, 2), 0xff5533, 0.7, 1);
      flashback([villain, toofan]); if (lt < 2.2) fx.title = { text: "30 साल पहले…", a: clamp(lt / 0.25) * clamp((2.2 - lt) / 0.3) };
      C(lt, d, [-16, 3.5, 7.5], [-16.5, 3.7, 7.2], [-25, 6.5, 2], [-25, 6.8, 2]);
    },
    dadaji_story(lt, d, S) {
      env("doom", V(K.x - 10, 3, K.z - 3));
      const tr = props.trunk; tr.visible = true; tr.position.set(K.x - 9, 0, K.z - 4); tr.userData.lid.rotation.x = -1.9; tr.userData.light.intensity = 50;
      folded.visible = true; folded.position.set(K.x - 9, 1.5, K.z - 4);
      P(grandpa, K.x - 11.8, K.z - 3.2, K.x - 7, K.z + 4); talk(grandpa, S, lt, "sad");
      P(kid, K.x - 6.4, K.z - 2.6, K.x - 11.8, K.z - 3.2); kid.face("sad"); goluCape(lt);
      C(lt, d, [K.x - 9, 5, K.z + 2.6], [K.x - 9.4, 5, K.z + 2.2], [K.x - 11.6, 4.6, K.z - 3.2], [K.x - 11.6, 4.6, K.z - 3.2]);
    },
    dadaji_secret(lt, d, S) {
      env("doom", V(K.x - 9, 3, K.z - 3));
      const tr = props.trunk; tr.visible = true; tr.position.set(K.x - 9, 0, K.z - 4); tr.userData.lid.rotation.x = -1.9; tr.userData.light.intensity = 50;
      folded.visible = true; folded.position.set(K.x - 9, 1.5, K.z - 4);
      P(grandpa, K.x - 11.8, K.z - 3.2, K.x - 6.4, K.z - 2.6); talk(grandpa, S, lt, "determined");
      const tb = wt(S, /^बड़ा/, 0.2), th = wt(S, /^छोटा।?/, 0.35);
      grandpa.armR.rotation.x = lt < tb ? -0.4 : lt < th ? -2.4 : -1.0; if (lt > wt(S, /^पूरा/, 0.7)) { grandpa.armL.rotation.z = -0.9; grandpa.armR.rotation.z = 0.9; grandpa.armR.rotation.x = -0.4; }
      P(kid, K.x - 6.4, K.z - 2.6, K.x - 11.8, K.z - 3.2); kid.face(lt > wt(S, /^पूरा/, 0.7) ? "determined" : "neutral"); goluCape(lt);
      tags(grandpa, kid);
      C(lt, d, [K.x - 5, 5, K.z - 0.4], [K.x - 5.3, 5, K.z - 0.6], [K.x - 11.8, 4.5, K.z - 3.2], [K.x - 11.8, 4.5, K.z - 3.2]);
    },

    // ===== the town stands up =====
    golu_shout(lt, d, S) {
      env("doom", V(-8, 3, 2));
      villainAt(lt, S, { s: 3.0, talking: false });
      props.box.visible = true; props.box.position.set(GOLU[0], 0, GOLU[1]); props.box.rotation.set(0, 0, 0);
      town(lt, "sad", (c) => { if (c !== kid) kneel(c, 1); }, [kid]);
      P(kid, GOLU[0], GOLU[1], 0, 8, 1.0); talk(kid, S, lt, "determined"); kid.armR.rotation.x = -2.9 + Math.sin(lt * 5) * 0.15; goluCape(lt, 0.4, 0.15);
      tags(kid);
      C(lt, d, [-1.5, 5.6, 9], [-2, 5.5, 8.6], [-7.8, 5.6, 1.6], [-7.8, 5.8, 1.6]);
    },
    bunty_stands(lt, d, S) {
      env("doom", V(-7.6, 3, -4.9));
      town(lt, "sad", (c) => { if (c !== kid && c !== leo) kneel(c, 1); }, [leo]);
      const k = ease(clamp(lt / 0.6)); P(leo, -7.6, -4.9, -2, 2); talk(leo, S, lt, "determined"); kneel(leo, 1 - k);
      props.lidShield.visible = true; const h = handPos(leo, "L"); props.lidShield.position.copy(h); leo.armL.rotation.x = -0.4; leo.armL.rotation.z = -0.6; leo.root.updateMatrixWorld(true); props.lidShield.position.copy(handPos(leo, "L")); props.lidShield.rotation.set(0, leo.root.rotation.y + Math.PI / 2, 0);
      tags(leo);
      C(lt, d, [-1.5, 4.4, 0], [-1.9, 4.4, -0.4], [-7.6, 4, -4.9], [-7.6, 4, -4.9]);
    },
    mom_stands(lt, d, S) {
      env("doom", V(-7.6, 3, 4.9));
      town(lt, "sad", (c) => { if (c !== kid && c !== mom && c !== leo) kneel(c, 1); }, [mom]);
      const k = ease(clamp(lt / 0.6)); P(mom, -7.6, 4.9, -2, 8); talk(mom, S, lt, "determined"); kneel(mom, 1 - k);
      mom.armR.rotation.x = -2.8 + Math.sin(lt * 6) * 0.2; props.pan.visible = true; const h = handPos(mom, "R", 2.3); props.pan.position.copy(h); props.pan.rotation.set(-1.3, mom.root.rotation.y, 0);
      tags(mom);
      C(lt, d, [-1.8, 6.2, 9.5], [-2.2, 6.2, 9.2], [-7.6, 5, 4.9], [-7.6, 5.3, 4.9]);
    },
    town_stands(lt, d, S) {
      env("doom", V(-6, 3, 2));
      villainAt(lt, S, { s: 3.0, talking: false });
      town(lt, "determined", (c, t, i) => { const k = [kid, leo, mom].includes(c) ? 1 : ease(clamp((t - (i % 7) * 0.3) / 0.6)); kneel(c, 1 - k); if (k >= 1 && t > d * 0.6) holdHands(c); });
      goluCape(lt, 0.3, 0.1);
      C(lt, d, [-19, 6.5, 4], [-18.5, 5.5, 3], [-5, 3.4, 2], [-5, 3.6, 2]);
    },
    mayor_joins(lt, d, S) {
      env("doom", V(-7.6, 3, 9));
      town(lt, "determined", (c) => holdHands(c), [mayor]);
      const k = ease(clamp(lt / 0.8)); P(mayor, -7.6, 11.5, -34, 11.5); talk(mayor, S, lt, "shock"); kneel(mayor, 1 - k);
      if (k >= 1) { mayor.armL.rotation.z = -0.95 - Math.sin(lt * 9) * 0.2; mayor.armR.rotation.z = 0.95 + Math.sin(lt * 9) * 0.2; } else mayor.body.position.x = Math.sin(lt * 20) * 0.1;
      tags(mayor);
      C(lt, d, [-16.5, 4.6, 13], [-16.8, 4.6, 12.8], [-8, 4.2, 9.6], [-8, 4.2, 9.6]);
    },
    villain_shrinks(lt, d, S) {
      env("doom", V(-20, 4, 2));
      const k = ease(clamp(lt / d)); villainAt(lt, S, { s: lerp(3.0, 1.7, k), talking: false }); VP.visor.material.emissiveIntensity = Math.sin(lt * 40) > 0 ? 4 : 1;
      villain.armL.rotation.x = villain.armR.rotation.x = -2.6;
      town(lt, "determined", (c) => holdHands(c)); goluCape(lt, 0.3, 0.1); frozenHeroes(1);
      C(lt, d, [5, 7.5, 7], [4, 7.2, 6.5], [-30, 11, 1], [-30, 9, 1]);
    },
    villain_panic(lt, d, S) {
      env("doom", V(-34, 12, 2));
      villainAt(lt, S, { s: 1.7, dpos: V(-34, 7, 2) }); villain.armL.rotation.x = villain.armR.rotation.x = -2.6; villain.armL.rotation.z = 0.5; villain.armR.rotation.z = -0.5;
      villain.body.position.x = Math.sin(lt * 25) * 0.06; VP.visor.material.emissiveIntensity = Math.sin(lt * 30) > 0 ? 5 : 1;
      C(lt, d, [-19, 12, 9], [-19.6, 12.3, 8.6], [-34, 13.8, 2], [-34, 14, 2]);
    },
    ice_melts(lt, d, S) {
      env("doom", V(-15, 3, 1));
      const tm = wt(S, /^पिघलने/, 0.6), k = 1 - ease(clamp((lt - tm + 0.3) / 1.2));
      frozenHeroes(k); if (k <= 0) { bijli.face("happy"); bheema.face("happy"); pari.face("happy"); }
      if (lt > tm - 0.3) for (const h of [HB, [-18.5, -0.5], [-11, 1.6]]) sparkle(V(h[0], 4, h[1]), lt - tm + 0.3, 12);
      C(lt, d, [-8, 6.5, 11], [-8.6, 6, 10.5], [-15, 4, 0.5], [-15, 4, 0.5]);
    },
    heroes_free(lt, d, S) {
      env("doom", V(-14, 4, 2));
      P(bijli, ...HB, -12, 3); bijli.face("happy"); hips(bijli); flutter(BJ.cape, lt);
      P(pari, -11, 1.6, -12, 6); pari.face("happy"); flutter(PR.cape, lt);
      P(bheema, -15.5, 1.5, -12, 6); talk(bheema, S, lt, "happy"); bheema.armR.rotation.x = -2.9;
      P(kid, -13, 0.8, -15.5, 1.5); kid.face("laugh"); goluCape(lt); kid.body.position.y = Math.abs(Math.sin(lt * 6)) * 0.3;
      tags(bheema, kid);
      C(lt, d, [-11.5, 5, 9.5], [-11.9, 5, 9.1], [-14.4, 4.8, 1.6], [-14.4, 4.8, 1.6]);
    },

    // ===== the final battle =====
    toofan_returns(lt, d, S) {
      env("doom", V(-14, 4, 2));
      const k = ease(clamp(lt / (d * 0.75))), y = lerp(26, 0, k);
      P(toofan, -14, -1, -34, -1, y); toofan.face("determined"); if (k < 1) fly(toofan, 0.25); else { stance(toofan); toofan.armR.rotation.x = -2.9; }
      flutter(TF.cape, lt, k < 1 ? 1.1 : 0.4, 0.15, 9); swirl(V(-14, y, -1), lt, 40, 3.2, 8, 0.6);
      if (k >= 1) ring(V(-14, 0.3, -1), lt - d * 0.75, 0x9fe8ff, 9, 0.9);
      titleAt(lt, d, wt(S, /^तूफ़ान/, 0.8), "तूफ़ान", "शहर का पहला सुपरहीरो");
      tags(toofan);
      C(lt, d, [-7, 2.6, 10], [-7.5, 2.8, 9.5], [-14, 14, -1], [-14, 5, -1]);
    },
    team_line(lt, d, S) {
      env("doom", V(-15, 4, 2));
      const line = [[bijli, -15, -4.6, BJ], [toofan, -15, -1.2, TF], [kid, -14.6, 2.2, KP], [bheema, -15, 5.6, null], [pari, -15, 9.2, PR]];
      line.forEach(([c, x, z, parts], i) => { P(c, x, z, -34, z); c.face("determined"); stance(c); idle(c, lt, i); if (parts) flutter(parts.cape, lt, 0.45, 0.12, 7); });
      talk(toofan, S, lt, "determined"); if (lt > wt(S, /^सब/, 0.6)) toofan.armR.rotation.x = -2.9;
      tags(toofan, kid);
      C(lt, d, [-28, 2.4, 2.4], [-27, 2.6, 2.4], [-15, 4.6, 2.2], [-15, 4.8, 2.2]);
    },
    final_attack(lt, d, S) {
      env("doom", V(-24, 4, 2));
      const k = ease(clamp(lt / d)), vs = lerp(1.6, 0.9, k);
      villain.root.scale.setScalar(vs); P(villain, -28, 2, -15, 2); villain.armL.rotation.x = villain.armR.rotation.x = -2.6; villain.body.position.x = Math.sin(lt * 25) * 0.05;
      VP.visor.material.emissiveIntensity = Math.sin(lt * 30) > 0 ? 4 : 1; flutter(VP.cape, lt, 0.5, 0.15, 9);
      const line = [[bijli, -15, -4.6, BJ], [toofan, -15, -1.2, TF], [bheema, -15, 5.6, null], [pari, -15, 9.2, PR]];
      line.forEach(([c, x, z, parts], i) => { P(c, x, z, -28, 2); c.face("determined"); idle(c, lt, i); if (parts) flutter(parts.cape, lt, 0.6, 0.15, 9); });
      P(kid, -13, 2.2, -28, 2); kid.face("determined"); goluCape(lt, 0.4, 0.15);
      const cp = crystalPos(), w1 = wt(S, /^चमक/, 0.15), w2 = wt(S, /^मुक्का/, 0.4), w3 = wt(S, /^ढाल/, 0.6), w4 = wt(S, /^तूफ़ान/, 0.85);
      if (lt > w1 - 0.2) { blast(bijli, 0.1); bolt(handPos(bijli), cp, 0xffe14d, Math.floor(lt * 20), 0.25, 9, 0.9); }
      if (lt > w2 - 0.4) { const a = lt - w2; bheema.armR.rotation.x = a < 0 ? -2.9 : -0.3; ring(V(-17, 0.3, 5.6), a, 0x9db4ff, 14, 1.0); if (a > 0) fx.shake = Math.max(fx.shake, 1.4 * clamp(1 - a)); }
      if (lt > w3 - 0.3) { blast(pari, 0.05); bubble(V(-28, 3.5 * vs, 2), 3.4 * vs + 1.5, clamp((lt - w3 + 0.3) / 0.3) * 0.8); }
      if (lt > w4 - 0.3) { blast(toofan, 0.1); swirl(V(-28, 0, 2), lt, 60, 4, 10, 0.8); fx.shake = Math.max(fx.shake, 0.6); }
      fx.flash = 0.2 * Math.max(0, Math.sin(lt * 26)) * (lt > w1 ? 1 : 0);
      C(lt, d, [-21.5, 6.5, 13], [-22, 6.8, 12.6], [-23, 4, 1], [-23.5, 3.8, 1]);
    },
    villain_tiny(lt, d, S) {
      env("doom", V(-16, 3, 2));
      P(kid, -16, 2.2, -24, 2.2); kid.face(lt > wt(S, /^हथेली/, 0.6) ? "laugh" : "shock"); kid.armR.rotation.x = -1.2; goluCape(lt);
      const ts = wt(S, /^छोटा/, 0.3), k = ease(clamp((lt - ts + 0.4) / 0.8));
      kid.root.updateMatrixWorld(true); const palm = kid.armR.localToWorld(V(0, -1.55, 0.5));
      villain.root.visible = true; villain.root.scale.setScalar(lerp(0.9, 0.13, k)); P(villain, palm.x - (1 - k) * 4, palm.z, -16, 2.2, k >= 1 ? palm.y : lerp(3, palm.y, k));
      VP.visor.material.emissiveIntensity = 3; VP.crystal.material.emissiveIntensity = 1.5; VP.crystal.scale.set(1, 1.35, 0.6); VP.crystalLight.intensity = 0;
      if (lt > ts - 0.4 && lt < ts + 0.8) poof(V(palm.x - 2, palm.y + 1, palm.z), lt - ts + 0.4, 1.2);
      C(lt, d, [-20.6, 6.5, 6.5], [-20.2, 6.4, 6.1], [-17, 4, 3], [-17.2, 4.2, 3.4]);
    },
    tiny_beg(lt, d, S) {
      env("doom", V(-16, 3, 2));
      P(kid, -16, 2.2, -24, 2.2); kid.face("happy"); kid.armR.rotation.x = -1.2; goluCape(lt);
      kid.root.updateMatrixWorld(true); const palm = kid.armR.localToWorld(V(0, -1.55, 0.5));
      villain.root.scale.setScalar(0.13); P(villain, palm.x, palm.z, -16, 2.2, palm.y); VP.visor.material.emissiveIntensity = speaking(S, lt) && talkOn(lt) ? 5 : 2.5;
      VP.crystal.material.emissiveIntensity = 1.5; VP.crystal.scale.set(1, 1.35, 0.6);
      villain.armL.rotation.x = villain.armR.rotation.x = -1.6; villain.armL.rotation.z = 0.35; villain.armR.rotation.z = -0.35; villain.body.position.y = Math.abs(Math.sin(lt * 10)) * 0.3;
      C(lt, d, [palm.x - 2.6, palm.y + 0.7, palm.z + 1.2], [palm.x - 2.3, palm.y + 0.6, palm.z + 1.0], [palm.x, palm.y + 0.4, palm.z], [palm.x, palm.y + 0.4, palm.z]);
    },
    golu_kind(lt, d, S) {
      env("doom", V(-16, 3, 2));
      P(kid, -16, 2.2, -24, 2.2); talk(kid, S, lt, "happy"); kid.armR.rotation.x = -1.2; goluCape(lt);
      kid.root.updateMatrixWorld(true); const palm = kid.armR.localToWorld(V(0, -1.55, 0.5));
      villain.root.scale.setScalar(0.13); P(villain, palm.x, palm.z, -16, 2.2, palm.y); VP.visor.material.emissiveIntensity = 3; VP.crystal.scale.set(1, 1.35, 0.6);
      C(lt, d, [-20.5, 5.2, 1.2], [-20.2, 5.2, 1.3], [-16.2, 4.6, 2.2], [-16.2, 4.6, 2.2]);
    },
    villain_flees(lt, d, S) {
      env("doom", V(-16, 4, 2));
      P(kid, -16, 2.2, -24, 2.2); kid.face("happy"); goluCape(lt);
      kid.root.updateMatrixWorld(true); const palm = kid.armR.localToWorld(V(0, -1.55, 0.5));
      const tg = wt(S, /^भाग/, 0.5), k = clamp((lt - tg + 0.8) / 2.2), e = k * k;
      const pos = V(lerp(palm.x, -50, e), lerp(palm.y + 0.3, 30, e), lerp(palm.z, -14, e));
      if (k <= 0) kid.armR.rotation.x = -1.2; else { kid.armR.rotation.x = -2.6 + Math.sin(lt * 10) * 0.3; kid.armR.rotation.z = 0.3; }
      discAt(pos, 0.12 + e * 0.3, lt, 0.3); villain.root.scale.setScalar(0.13 + e * 0.3); P(villain, pos.x, pos.z, -60, -20, pos.y + 0.05 * (1 + e * 3));
      const look = V(-16.5, 4.4, 2.2).lerp(pos, clamp(k * 1.2));
      C(lt, d, [-21.5, 4.2, 6.5], [-22, 4.6, 6.8], [look.x, look.y, look.z], [look.x, look.y, look.z]);
    },

    // ===== the ending =====
    sunset_win(lt, d, S) {
      env("sunset", V(-8, 3, 2));
      town(lt, "laugh", (c, t, i) => { armsUp(c, t, i); c.body.position.y = Math.abs(Math.sin(t * 7 + i)) * 0.35; });
      [[bijli, -14, -3, BJ], [toofan, -14, 0, TF], [bheema, -14.5, 4, null], [pari, -14, 7.5, PR]].forEach(([c, x, z, parts], i) => { P(c, x, z, -34, z); c.face("laugh"); armsUp(c, lt, i); if (parts) flutter(parts.cape, lt); });
      for (let i = 0; i < 3; i++) sparkle(V(-10 + i * 4, 10, 2 + (i - 1) * 4), (lt + i * 0.7) % 2.1, 18);
      C(lt, d, [-24, 9, 9], [-25, 7.5, 10], [-8, 3, 2], [-9, 3.5, 2]);
    },
    golu_badge(lt, d, S) {
      env("sunset", V(-12, 4, 2));
      P(bheema, -14.5, 1.5, -10, 7); talk(bheema, S, lt, "happy"); bheema.armR.rotation.x = -1.0;
      P(kid, -12.2, 2, -14.5, 4); kid.face("laugh"); lookUp(kid, 0.35); goluCape(lt);
      sparkle(V(-12, 4, 3), lt - wt(S, /^हीरो/, 0.7), 16);
      tags(bheema, kid);
      C(lt, d, [-11, 4.6, 9.5], [-11.4, 4.6, 9.1], [-13.4, 4.4, 1.8], [-13.4, 4.4, 1.8]);
    },
    golu_emblem(lt, d, S) {
      env("sunset", V(-12, 3, 3));
      P(kid, -12, 3, -6, 8); kid.face(lt > wt(S, /^निशान/, 0.7) ? "laugh" : "shock"); goluCape(lt);
      P(bijli, -14.2, 1.2, -12, 3); talk(bijli, S, lt, "happy"); bijli.armR.rotation.x = -1.3; flutter(BJ.cape, lt);
      const te = wt(S, /^निशान/, 0.7); KE.visible = lt > te - 0.2; sparkle(V(-11.7, 3.2, 3.4), lt - te + 0.2, 20);
      tags(bijli, kid);
      C(lt, d, [-7, 4.3, 9], [-7.4, 4.2, 8.6], [-12.2, 3.6, 2.6], [-12.2, 3.6, 2.6]);
    },
    dadaji_moral(lt, d, S) {
      env("sunset", V(-12, 4, 2));
      KE.visible = true;
      P(toofan, -14, 0.5, -13, 6); talk(toofan, S, lt, "happy"); flutter(TF.cape, lt); toofan.armL.rotation.x = -1.3;
      if (lt > wt(S, /^साथ/, 0.8)) { toofan.armL.rotation.x = -0.2; toofan.armL.rotation.z = -0.9; }
      P(kid, -12, 3, -14, 0.5); kid.face("happy"); lookUp(kid, 0.3); goluCape(lt);
      tags(toofan, kid);
      C(lt, d, [-17.5, 4.8, 6], [-17.2, 4.8, 5.6], [-13, 4.6, 1.6], [-13, 4.6, 1.6]);
    },
    night_eyes(lt, d, S) {
      env("night", V(-8, 3, 2)); KE.visible = true;
      P(kid, -8, 4, -40, -20); kid.face("shock"); lookUp(kid, 0.55); goluCape(lt);
      P(toofan, -6, 1.5, -40, -20); toofan.face("determined"); lookUp(toofan, 0.45); flutter(TF.cape, lt);
      redEyes(V(-38, 30, -26), 60, 52, lt - wt(S, /^सौ/, 0.5) + 0.6, 3.2);
      nightLamp.intensity = 70; nightLamp.position.set(-4, 7.5, 7);
      C(lt, d, [1, 3.4, 10], [0, 3.6, 9.5], [-36, 24, -22], [-38, 27, -24]);
    },
    villain_voice(lt, d, S) {
      env("night", V(-8, 3, 2));
      redEyes(V(-38, 30, -26), 60, 52, 10, 3.2 + Math.sin(lt * 6) * 0.25);
      fx.tint = [120, 0, 0, 0.18 + 0.1 * Math.sin(lt * 5)];
      C(lt, d, [-4, 3, 6], [-9, 6, 1], [-38, 30, -26], [-38, 30, -26]);
    },
    final_question(lt, d, S) {
      env("day", V(-9, 3, 2)); KE.visible = true;
      P(kid, -9, 2, -3, 12); talk(kid, S, lt, "happy"); goluCape(lt, 0.2, 0.08);
      if (lt > d * 0.45) { kid.armR.rotation.x = -2.8 + Math.sin(lt * 9) * 0.3; }
      [[bijli, -14, -3, BJ], [toofan, -14.5, 0.5, TF], [bheema, -14.5, 4.5, null], [pari, -13.5, 8, PR]].forEach(([c, x, z, parts], i) => { P(c, x, z, -3, 12); c.face("happy"); hips(c); idle(c, lt, i); if (parts) flutter(parts.cape, lt); });
      tags(kid);
      C(lt, d, [-3.5, 4.2, 10.5], [-4, 4.1, 10], [-10, 4, 2], [-10, 4, 2]);
    },
  };

  // camera overrides for the vertical Short (filled in after looking at its stills)
  const PORT = {
    villain_intro: [[-20, 7, 6], [-21, 7.4, 5.6], [-34, 17, 2], [-34, 17.6, 2]],
    heroes_arrive: [[-24, 4, 14], [-24.3, 4.2, 13.6], [-18.6, 7, 2.2], [-18.6, 4.8, 2.2]],
    dadaji_moral: [[-12.8, 4.8, 9.5], [-13, 4.8, 9.1], [-13.5, 4.3, 0.8], [-13.5, 4.3, 0.8]],
    final_question: [[-5.5, 5, 10], [-5.8, 5, 9.6], [-9.4, 5.2, 2], [-9.4, 5.2, 2]],
  };

  const out = {};
  for (const [id, f] of Object.entries(SH)) out[id] = id.startsWith("_") ? f : (lt, d, S) => { SID = id; f(lt, d, S); hud(id, lt, d); };
  return out;
};
