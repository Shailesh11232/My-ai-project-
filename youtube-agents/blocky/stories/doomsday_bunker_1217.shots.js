// Choreography for doomsday_bunker_1217 (5-min 16:9) and doomsday_bunker_short_1217 (9:16 Short, same shots).
// Every shot is a pure function of lt (seconds into the shot). PORT = camera overrides for the vertical Short.
window.makeShots = (T) => {
  const { THREE, env, place, walk, idle, cam, wordT, sparkle, poof, up, ease, clamp, lerp, camera, K, STAGE, doors, SW, talkOn,
          props, nightLamp, fx, at, box, mat, B, meteorAt, embers, tag, textTex, LAND } = T;
  const { kid, mom, leo, mayor, tf1, tf2, tf3, b1, b2, b3, grandpa } = T.chars;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const scene = window.__scene;

  // ---------- set pieces ----------
  const HX = -8, DOOR = doors[2];                 // Golu's house (north row, x=-8)
  const Y = { x: -8, z: -45 };                    // Dadaji's hatch, in the open field behind the house
  const G = { x: -70, z: -30 };                   // the mayor's golden bunker, behind the stage
  const CROWD = [tf1, tf2, b1, b2, b3, leo];
  // banner over the stage's old one
  const banner = new THREE.Mesh(new THREE.PlaneGeometry(12, 2.6), new THREE.MeshStandardMaterial({ map: textTex("सोने का बंकर  •  टिकट ₹1,00,000", 1024, 222, "#f1c84b", "#3a1a00", "900 74px sans-serif"), roughness: 0.6 }));
  at(banner, STAGE.x, 8.4, STAGE.z - 2.9); scene.add(banner);
  // a small green glowing meteor piece for the last-scene mystery
  const piece = new THREE.Group();
  piece.add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 0), new THREE.MeshStandardMaterial({ color: 0x2bff88, emissive: 0x16ff66, emissiveIntensity: 1.6, flatShading: true })));
  const pieceLight = new THREE.PointLight(0x44ff88, 0, 12, 1.6); piece.add(pieceLight); piece.visible = false; scene.add(piece);
  // Dadaji's hand-painted sign on the bunker wall
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.2), new THREE.MeshStandardMaterial({ map: textTex("सबका घर", 512, 125, "#f4e3c1", "#7a2e12", "900 84px sans-serif"), roughness: 0.8 }));
  at(sign, B.x + 8, 9.5, B.z - 11.55); scene.add(sign);
  // biscuit packets for the mayor to share
  const biscuit = new THREE.Group(); biscuit.add(at(box(0.9, 0.25, 0.55, mat(0xf2a93b), 0.06), 0, 0, 0)); biscuit.visible = false; scene.add(biscuit);

  // ---------- helpers ----------
  const P = (c, x, z, fx_, fz, y = 0) => place(c, x, y, z, fx_, fz);
  const speaking = (S, lt) => { const t = S.start + lt; return t >= S.lineStart - 0.05 && t <= S.lineEnd; };
  const talk = (c, S, lt, expr = "happy") => c.face(expr, speaking(S, lt) && talkOn(lt));
  const wt = (S, re, frac = 0.5) => { const x = wordT(S, re); return x > 1e8 ? S.lineStart - S.start + frac * (S.lineEnd - S.lineStart) : x; };
  const lookUp = (c, k = 0.45) => { c.headG.rotation.x = -k; };
  const armsUp = (c, lt, ph = 0) => { const b = Math.sin(lt * 9 + ph) * 0.25; c.armL.rotation.x = -2.8 + b; c.armR.rotation.x = -2.8 - b; };
  const clap = (c, lt, ph = 0) => { const k = Math.abs(Math.sin(lt * 8 + ph)); c.armL.rotation.x = c.armR.rotation.x = -1.4; c.armL.rotation.z = -0.5 * k; c.armR.rotation.z = 0.5 * k; };
  const point = (c, up_ = 0) => { c.armR.rotation.x = -1.55 - up_; };
  const crossArms = (c) => { c.armL.rotation.x = -1.1; c.armL.rotation.z = 0.75; c.armR.rotation.x = -1.1; c.armR.rotation.z = -0.75; };
  const shrug = (c) => { c.armL.rotation.z = -0.55; c.armR.rotation.z = 0.55; c.armL.rotation.x = -0.4; c.armR.rotation.x = -0.4; };
  const run = (c, lt, ph = 0) => walk(c, lt + ph, 13, 1.0);
  const TAGS = new Map([[kid, ["गोलू", "#7cc2ff"]], [grandpa, ["दादाजी", "#ffc36b"]], [mayor, ["मेयर", "#e5e9f0"]], [leo, ["बंटी", "#ffb070"]],
    [mom, ["मम्मी", "#d2b3ff"]], [tf1, ["पड़ोसन", "#ff9fb4"]], [tf2, ["पड़ोसी", "#ffe873"]]]);
  const tags = (...cs) => cs.forEach((c) => TAGS.has(c) && tag(c, ...TAGS.get(c)));
  const alarm = (lt, a = 0.12) => { fx.tint = [255, 30, 20, a * (0.5 + 0.5 * Math.sin(lt * 6))]; };
  const flashback = (cs) => { cs.forEach((c) => c.setGray(0.55)); fx.tint = [70, 50, 25, 0.28]; };
  // camera: landscape uses p0,p1,l0,l1; the vertical Short can override per shot in PORT
  let SID = "";
  const C = (lt, d, p0, p1, l0, l1) => { const o = !LAND && PORT[SID]; cam(lt, d, o ? o[0] : p0, o ? o[1] : p1, o ? o[2] : l0, o ? o[3] : l1); };
  const sky = (lt, pos, size, light = 0) => meteorAt(pos, V(0, 0, 0), size, lt, light);
  const yardHatch = (open = 0, dirt = false) => {
    props.hatch.visible = true; props.hatch.position.set(Y.x, 0, Y.z); props.hatch.rotation.y = 0; props.hatch.userData.lid.rotation.x = -open * 1.9;
    if (dirt) { props.dirt.visible = true; props.dirt.position.set(Y.x + 0.5, 0, Y.z - 0.2); props.dirt.scale.set(1.7, 1.1, 1.9); }
  };
  const goldHatch = (open = 0) => { props.goldHatch.visible = true; props.goldHatch.position.set(G.x, 0, G.z); props.goldHatch.userData.lid.rotation.x = -open * 1.9; };
  const mound = () => { if (props.dirt.visible) return; props.dirt.visible = true; props.dirt.position.set(Y.x - 5.5, 0, Y.z - 2.5); props.dirt.scale.set(1.3, 1.3, 1.3); };
  const shovelAt = (c, lt, dig = true) => {   // shovel held in front of the character, digging rhythm
    const s = props.shovel; s.visible = true; const r = c.root.rotation.y, k = dig ? Math.max(0, Math.sin(lt * 5.2)) : 0;
    s.position.set(c.root.position.x + Math.sin(r) * 1.7, 0.9 + k * 0.6, c.root.position.z + Math.cos(r) * 1.7);
    s.rotation.set(0.45 - k * 0.4, r, 0); c.armL.rotation.x = c.armR.rotation.x = -0.9 + k * 0.4;
  };
  const sackAt = (x, z, y = 0) => { props.sack.visible = true; props.sack.position.set(x, y, z); props.sack.rotation.set(0, 0, 0); };
  const sinkInto = (c, k) => { c.root.position.y = -6.2 * ease(k); };   // climbing down a hatch

  // in-world time left (seconds) per shot: a number ticks in real time, [a, b] runs from a to b over the shot
  const HUD = {
    sky_meteor: 21600, radio_news: 21580, street_panic: 21550, mom_packing: 21530, golu_where: 21520, hud_intro: 21510,
    mayor_stage: 18000, crowd_cheer: 17980, mayor_ticket: 17960, crowd_shock: 17940, tf1_plead: 17930, mayor_cold: 17910,
    rich_enter: [16800, 15600], mom_sad: 15000, golu_angry: 14980,
    dadaji_yard: 12600, dadaji_digging: 12580, dadaji_calls: 12540, golu_confused: 12530, hatch_reveal: 12510, hatch_open: 12490,
    bunker_inside: 12470, bunker_golu_wow: 12450, dadaji_story1: 12430, dadaji_story2: 12410, dadaji_story3: 12390, golu_tears: 12370,
    golu_tears2: 12355, golu_sorry: 12340, dadaji_hug: 12320,
    golu_runs: [9000, 7200], golu_shout: 7170, tf2_doubt: 7150, golu_defend: 7140, bunty_joins: 7125, crowd_follows: [5400, 3600],
    meteor_bigger: 2700, everyone_enters: [1800, 720], ten_min: 600, mayor_stuck: 590, mayor_explain: 580, tf2_leave_him: 560,
    golu_choice: 545, golu_quote: 535, golu_runs_mayor: [480, 300], golu_hand: 240, mayor_surprised: 230, run_back: [120, 20],
    hatch_close: [8, 4], countdown: "count", boom: 0, silence: 0,
  };
  const hhmmss = (s) => { s = Math.max(0, Math.round(s)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return [h, m, x].map((v) => String(v).padStart(2, "0")).join(":"); };
  const hud = (id, lt, d, S) => {
    const h = HUD[id]; if (h === undefined) return;
    let left = Array.isArray(h) ? lerp(h[0], h[1], clamp(lt / d)) : typeof h === "number" ? h - lt : 3;
    if (h === "count") { left = 3; for (const [re, v] of [[/^तीन/, 2], [/^दो/, 1], [/^एक/, 0]]) if (lt >= wordT(S, re) + 0.35) left = v; }
    fx.hud = { label: "क़यामत की घड़ी", time: hhmmss(left), alarm: left <= 900 ? 1 : 0 };
  };

  // ---------- reusable scenes ----------
  const stageCrowd = (lt, faces = "shock", anim = null) => {   // the town in front of the mayor's stage
    const spots = [[tf1, -73, -2], [tf2, -70, -0.5], [b1, -66.5, -1.5], [b2, -64, -0.2], [b3, -61.5, -1.8], [leo, -75.5, 0.5], [kid, -63, 1.5], [mom, -60, 0.8]];
    spots.forEach(([c, x, z], i) => { P(c, x, z, STAGE.x, STAGE.z); c.face(faces); idle(c, lt, i); if (anim) anim(c, lt, i); });
  };
  const mayorOnStage = (lt, S, expr = "happy", talking = true) => {
    P(mayor, STAGE.x, STAGE.z - 0.2, STAGE.x, 20, 1.6); if (talking) talk(mayor, S, lt, expr); else mayor.face(expr); idle(mayor, lt);
  };
  const bunkerFolk = (lt, face = "happy") => {   // the town inside Dadaji's bunker
    const spots = [[grandpa, -3, 594, 0], [mom, 4.5, 596.5, 0], [tf1, 8.5, 595.5, 0], [tf2, -7.5, 597, 0], [b1, -1.5, 597.5, 0], [b2, 1.8, 598, 0], [b3, 6.5, 598.5, 0], [leo, -5, 599.5, 0], [kid, 1, 601, 0], [mayor, 10.5, 599.5, 0]];
    spots.forEach(([c, x, z], i) => { P(c, x, z, x * 0.6, 640); c.face(face); idle(c, lt, i); });
  };

  const SH = {
    _before(t) { piece.visible = false; pieceLight.intensity = 0; biscuit.visible = false; },

    // ===== the threat =====
    sky_meteor(lt, d, S) {
      env("doom", V(0, 3, 0));
      sky(lt, V(20 - lt, 32 - lt * 0.6, -60), 7.5, 2);
      [[kid, -1, 4], [mom, 2.2, 3.4], [tf1, -5, 1.5], [tf2, 5.5, 1], [b2, -8, 0]].forEach(([c, x, z], i) => { P(c, x, z, 40, -170); c.face("shock"); lookUp(c, 0.5); idle(c, lt, i); });
      alarm(lt, 0.14);
      C(lt, d, [0, 6, 16], [-1, 4.4, 15], [28, 44, -110], [10, 16, -40]);
    },
    radio_news(lt, d, S) {
      env("doom", V(K.x, 3, K.z));
      props.radio.visible = true; props.radio.position.set(K.x + 2.2, 2.88, K.z + 0.6); props.radio.rotation.y = 0;
      P(mom, K.x - 1.5, K.z - 4, K.x - 1, K.z + 10); mom.face("shock"); idle(mom, lt);
      P(kid, K.x - 4.6, K.z + 3.2, K.x + 2, K.z); kid.face("shock"); idle(kid, lt, 1);
      alarm(lt, 0.08);
      C(lt, d, [K.x + 3.4, 4.4, K.z + 6.5], [K.x + 1.5, 5.4, K.z + 12], [K.x + 2.2, 3.4, K.z + 0.6], [K.x - 0.5, 4, K.z - 0.5]);
    },
    street_panic(lt, d, S) {
      env("doom", V(0, 3, 0));
      sky(lt, V(50, 80, -190), 7);
      [[tf1, -14, 2, 1], [tf2, 12, -2, -1], [b1, -4, 0.5, 1], [b2, 8, 1.5, -1], [b3, -20, -3, 1], [leo, 2, -1, -1], [tf3, 18, 0, -1]].forEach(([c, x0, z, dir], i) => {
        const x = x0 + dir * lt * 6; P(c, x, z, x + dir * 10, z); run(c, lt, i); c.face(i % 2 ? "shock" : "cry");
      });
      fx.shake = 0.35; alarm(lt, 0.1);
      C(lt, d, [4, 6, 14], [-2, 5.2, 13], [0, 3, -1], [0, 3.4, -2]);
    },
    mom_packing(lt, d, S) {
      env("doom", V(K.x, 3, K.z));
      props.box.visible = true; props.box.position.set(K.x - 1.2, 2.88, K.z + 0.3); props.box.rotation.y = 0.2;
      P(mom, K.x - 1.6, K.z - 3.6, K.x + 1, K.z + 10); talk(mom, S, lt, "determined"); mom.armL.rotation.x = mom.armR.rotation.x = -1.1 + Math.sin(lt * 6) * 0.15;
      P(kid, K.x + 5.2, K.z + 0.5, K.x - 1, K.z + 2); kid.face("sad"); idle(kid, lt, 1);
      tags(mom, kid);
      C(lt, d, [K.x + 1.5, 5, K.z + 14], [K.x + 1, 4.8, K.z + 12], [K.x + 1.5, 3.8, K.z - 1], [K.x + 1.5, 3.9, K.z - 1]);
    },
    golu_where(lt, d, S) {
      env("doom", V(K.x, 3, K.z));
      props.box.visible = true; props.box.position.set(K.x - 1.2, 2.88, K.z + 0.3); props.box.rotation.y = 0.2;
      P(mom, K.x - 1.6, K.z - 3.6, K.x + 5.2, K.z + 0.5); mom.face("sad"); idle(mom, lt);
      P(kid, K.x + 5.2, K.z + 0.5, K.x - 1, K.z + 4); talk(kid, S, lt, "sad"); kid.armL.rotation.z = -0.45; kid.armR.rotation.z = 0.45;
      C(lt, d, [K.x + 1.8, 4.3, K.z + 7.5], [K.x + 2.3, 4.3, K.z + 6.8], [K.x + 5.2, 4.2, K.z + 0.5], [K.x + 5.2, 4.25, K.z + 0.5]);
    },
    hud_intro(lt, d, S) {
      env("doom", V(-11, 3, -7));
      sky(lt, V(30, 62, -150), 8);
      P(kid, -10, -6.6, 20, -150, SW); kid.face("shock"); lookUp(kid, 0.55); idle(kid, lt);
      P(mom, -13, -7.4, 20, -150, SW); mom.face("shock"); lookUp(mom, 0.5); idle(mom, lt, 1);
      tags(kid, mom); alarm(lt, 0.1);
      C(lt, d, [-14, 2.2, 6], [-13.5, 2.4, 7.5], [-2, 14, -60], [6, 24, -80]);
    },

    // ===== the golden bunker =====
    mayor_stage(lt, d, S) {
      env("doom", V(STAGE.x, 3, STAGE.z));
      mayorOnStage(lt, S, "happy"); armsUp(mayor, lt * 0.3);
      stageCrowd(lt, "neutral");
      tags(mayor, kid, mom, leo);
      C(lt, d, [-68, 9.5, 11], [-68, 9.2, 7], [-68, 6, -12], [-68, 6.8, -14]);
    },
    crowd_cheer(lt, d, S) {
      env("doom", V(STAGE.x, 3, -2));
      stageCrowd(lt, "laugh", (c, t, i) => armsUp(c, t, i));
      const late = lt > wt(S, /^मेयर/, 0.7) - 0.1;
      if (late) { kid.face("neutral"); mom.face("neutral"); }
      C(lt, d, [-67.5, 7.4, -10.6], [-67.5, 7.6, -10.8], [-68, 3.6, 1], [-68, 3.8, 1]);
    },
    mayor_ticket(lt, d, S) {
      env("doom", V(STAGE.x, 5, STAGE.z));
      mayorOnStage(lt, S, "laugh");
      const k = ease((lt - wt(S, /^टिकट/, 0.4) + 0.4) / 0.6);
      mayor.armR.rotation.x = lerp(0, -3.05, k);
      if (k > 0.5) { props.ticket.visible = true; props.ticket.position.set(STAGE.x + 1.8, 1.6 + 7.75, STAGE.z - 0.1); props.ticket.rotation.set(0, Math.sin(lt * 2) * 0.3, 0); sparkle(V(STAGE.x + 1.8, 7.5, STAGE.z), lt - wt(S, /^टिकट/), 14); }
      C(lt, d, [-66.5, 7.2, -4], [-67, 7.6, -6.5], [-68, 7.2, -15], [-67.6, 7.8, -15]);
    },
    crowd_shock(lt, d, S) {
      env("doom", V(STAGE.x, 3, 0));
      stageCrowd(lt, "shock");
      tags(kid, mom, tf1);
      C(lt, d, [-64, 6.2, -10.8], [-63.5, 6, -10.5], [-65.5, 4, 0.5], [-64.5, 4.2, 0.5]);
    },
    tf1_plead(lt, d, S) {
      env("doom", V(-73, 3, -2));
      stageCrowd(lt, "sad");
      talk(tf1, S, lt, "cry"); tf1.armL.rotation.x = tf1.armR.rotation.x = -1.2; tf1.armL.rotation.z = 0.35; tf1.armR.rotation.z = -0.35;
      tags(tf1);
      C(lt, d, [-71, 5.4, -9], [-71.5, 5.4, -8], [-73, 5, -2], [-73, 5.1, -2]);
    },
    mayor_cold(lt, d, S) {
      env("doom", V(STAGE.x, 5, STAGE.z));
      mayorOnStage(lt, S, "neutral"); crossArms(mayor);
      C(lt, d, [-66.6, 4.2, -5.5], [-67.2, 4.4, -6.5], [-68, 7.4, -15], [-68, 7.6, -15]);
    },
    rich_enter(lt, d, S) {
      env("doom", V(G.x, 2, G.z));
      goldHatch(clamp(lt / 0.8));
      const k = clamp(lt / (d * 0.6)), x = lerp(G.x - 6, G.x, k), z = lerp(G.z + 8, G.z, k);
      P(tf3, x, z, G.x, G.z); if (k < 1) walk(tf3, lt); tf3.face("laugh");
      sinkInto(tf3, clamp((lt - d * 0.6) / (d * 0.35)));
      sackAt(tf3.root.position.x + 1.6, tf3.root.position.z, tf3.root.position.y + 1.2);
      P(mayor, G.x + 3.4, G.z + 1.5, G.x - 6, G.z + 8); mayor.face("happy"); point(mayor, -0.2); idle(mayor, lt);
      tags(mayor);
      C(lt, d, [G.x - 9.5, 5.6, G.z + 12.5], [G.x - 8, 5.2, G.z + 11.5], [G.x, 2.4, G.z + 1], [G.x, 2.2, G.z]);
    },
    mom_sad(lt, d, S) {
      env("doom", V(-60, 3, 1));
      P(mom, -58.4, 1, -60.5, 6); talk(mom, S, lt, "sad"); idle(mom, lt);
      P(kid, -61, 1.6, -58.6, 6); kid.face("sad"); idle(kid, lt, 1);
      tags(mom, kid);
      C(lt, d, [-59.7, 4.9, 11], [-59.7, 4.7, 10], [-59.7, 4.3, 1.2], [-59.7, 4.3, 1.2]);
    },
    golu_angry(lt, d, S) {
      env("doom", V(-62, 3, 1));
      P(kid, -62, 1, -70, -14); kid.face(lt > wt(S, /^गुस्सा/, 0.7) - 0.2 ? "determined" : "sad");
      kid.armL.rotation.x = kid.armR.rotation.x = -0.25; idle(kid, lt);
      alarm(lt, 0.12);
      C(lt, d, [-65, 4.8, -6], [-64.3, 4.6, -4], [-62, 4.4, 1], [-62, 4.5, 1]);
    },

    // ===== "mad" Dadaji (yard behind the house; the camera always stays south of the action, z <= Y.z + 17) =====
    dadaji_yard(lt, d, S) {
      env("doom", V(Y.x, 2, Y.z));
      mound(); yardHatch(0, true);
      P(grandpa, Y.x - 2.2, Y.z, Y.x + 4, Y.z + 8); shovelAt(grandpa, lt); grandpa.face("determined");
      const k = clamp(lt / d); P(kid, lerp(2, Y.x + 5, k), lerp(-26, Y.z + 6, k), Y.x, Y.z); walk(kid, lt, 6, 0.5); kid.face("neutral");
      tags(grandpa);
      C(lt, d, [Y.x - 10, 4.8, Y.z + 15], [Y.x - 9, 4.6, Y.z + 14], [Y.x + 2, 3, Y.z + 3], [Y.x + 1, 3, Y.z + 2]);
    },
    dadaji_digging(lt, d, S) {
      env("doom", V(Y.x, 2, Y.z));
      mound(); yardHatch(0, true);
      P(grandpa, Y.x - 2.2, Y.z, Y.x + 2, Y.z + 8); shovelAt(grandpa, lt); grandpa.face("determined");
      tags(grandpa);
      C(lt, d, [Y.x + 1.5, 4.6, Y.z + 9.5], [Y.x + 0.8, 4.8, Y.z + 8], [Y.x - 2.2, 3.8, Y.z], [Y.x - 2.2, 4.2, Y.z]);
    },
    flashback_mock(lt, d, S) {
      env("day", V(Y.x, 2, Y.z));
      mound(); yardHatch(0, true); P(grandpa, Y.x - 2.2, Y.z, Y.x + 4, Y.z + 8); shovelAt(grandpa, lt); grandpa.face("neutral");
      P(tf1, Y.x - 7.5, Y.z + 5, Y.x + 1, Y.z + 9); tf1.face("laugh"); point(tf1, 0.2); idle(tf1, lt);
      P(tf2, Y.x - 9.8, Y.z + 6.8, Y.x + 1, Y.z + 12); tf2.face("laugh"); tf2.armL.rotation.x = tf2.armR.rotation.x = -0.5; tf2.body.rotation.x = Math.sin(lt * 10) * 0.06;
      P(b3, Y.x - 5.3, Y.z + 3.2, Y.x + 1, Y.z + 9); b3.face("laugh"); idle(b3, lt, 2);
      flashback([grandpa, tf1, tf2, b3]);
      fx.title = { text: "30 साल से…", a: clamp(lt / 0.3) * clamp((d - lt) / 0.3) * 0.9 };
      C(lt, d, [Y.x + 4, 5, Y.z + 15.5], [Y.x + 3.4, 5, Y.z + 14.5], [Y.x - 5, 3.4, Y.z + 2.5], [Y.x - 5, 3.4, Y.z + 2.5]);
    },
    flashback_bunty(lt, d, S) {
      env("day", V(Y.x + 5, 2, Y.z + 6));
      mound(); yardHatch(0, true); P(grandpa, Y.x - 2.2, Y.z, Y.x + 4, Y.z + 8); shovelAt(grandpa, lt); grandpa.face("neutral");
      P(leo, Y.x + 7.4, Y.z + 6.5, Y.x + 3, Y.z + 12); talk(leo, S, lt, "laugh"); leo.armL.rotation.x = leo.armR.rotation.x = -0.55; leo.body.rotation.x = Math.sin(lt * 11) * 0.07; leo.root.rotation.y -= 0.5;
      P(kid, Y.x + 4.4, Y.z + 7.3, Y.x + 6, Y.z + 14); kid.face("sad"); idle(kid, lt);
      flashback([grandpa, leo, kid]); tags(leo, kid);
      C(lt, d, [Y.x + 6, 4.4, Y.z + 16.5], [Y.x + 5.8, 4.4, Y.z + 15.5], [Y.x + 5.5, 3.9, Y.z + 6.5], [Y.x + 5.5, 3.9, Y.z + 6.5]);
    },
    flashback_golu_shame(lt, d, S) {
      env("day", V(Y.x + 4, 2, Y.z + 6));
      mound(); yardHatch(0, true); P(grandpa, Y.x - 2.2, Y.z, Y.x + 6, Y.z + 10); grandpa.face("happy"); grandpa.armR.rotation.z = 2.4 + Math.sin(lt * 7) * 0.4;
      const k = clamp(lt / d); P(kid, lerp(Y.x + 1.5, Y.x + 6, k), lerp(Y.z + 2, Y.z + 10, k), Y.x + 8, Y.z + 20); walk(kid, lt, 6.5, 0.6); kid.face("sad");
      flashback([grandpa, kid]);
      C(lt, d, [Y.x + 8, 4.2, Y.z + 17], [Y.x + 8.5, 4.2, Y.z + 17], [Y.x + 3, 3.5, Y.z + 3], [Y.x + 5, 3.6, Y.z + 8]);
    },
    dadaji_calls(lt, d, S) {
      env("doom", V(Y.x, 2, Y.z));
      mound(); yardHatch(0, true); props.shovel.visible = true; props.shovel.position.set(Y.x - 3.8, 1.3, Y.z + 0.4); props.shovel.rotation.set(0.1, 0, 0.15);
      P(grandpa, Y.x - 2.2, Y.z, Y.x + 4, Y.z + 7); talk(grandpa, S, lt, "determined"); grandpa.armR.rotation.x = -1.3 + Math.sin(lt * 6) * 0.35;
      P(kid, Y.x + 5, Y.z + 6, Y.x - 2.2, Y.z); kid.face("neutral"); idle(kid, lt, 1);
      tags(grandpa, kid);
      C(lt, d, [Y.x + 1.5, 5.2, Y.z + 11], [Y.x + 1, 5.2, Y.z + 10], [Y.x - 1, 4.6, Y.z + 1.5], [Y.x - 1, 4.6, Y.z + 1.5]);
    },
    golu_confused(lt, d, S) {
      env("doom", V(Y.x + 5, 2, Y.z + 6));
      mound(); yardHatch(0, true); P(grandpa, Y.x - 2.2, Y.z, Y.x + 5, Y.z + 6); grandpa.face("neutral");
      P(kid, Y.x + 5, Y.z + 6, Y.x - 1, Y.z + 10); talk(kid, S, lt, "shock"); kid.armL.rotation.z = -0.6; kid.armR.rotation.z = 0.6;
      tags(kid);
      C(lt, d, [Y.x + 2.4, 4.4, Y.z + 13], [Y.x + 2.8, 4.3, Y.z + 12], [Y.x + 5, 4, Y.z + 6], [Y.x + 5, 4.1, Y.z + 6]);
    },

    // ===== the secret =====
    hatch_reveal(lt, d, S) {
      env("doom", V(Y.x, 1, Y.z));
      const tm = wt(S, /^मिट्टी/, 0.25), tdoor = wt(S, /^दरवाज़ा/, 0.85);
      yardHatch(0, lt < tm + 0.3); mound();
      P(grandpa, Y.x - 2.8, Y.z + 0.3, Y.x + 2, Y.z + 6); grandpa.face("determined"); grandpa.armL.rotation.x = grandpa.armR.rotation.x = lt < tm + 0.3 ? -0.9 + Math.sin(lt * 9) * 0.3 : -0.3;
      P(kid, Y.x + 1.5, Y.z - 2.6, Y.x, Y.z + 2); kid.face(lt > tdoor - 0.2 ? "shock" : "neutral");
      poof(V(Y.x, 0.8, Y.z), lt - tm, 1.1);
      sparkle(V(Y.x, 1.5, Y.z), lt - tdoor, 24);
      tags(grandpa, kid);
      C(lt, d, [Y.x + 1.5, 10, Y.z + 10], [Y.x + 1, 8.8, Y.z + 8.5], [Y.x, 1, Y.z - 0.5], [Y.x, 1, Y.z - 0.5]);
    },
    hatch_open(lt, d, S) {
      env("doom", V(Y.x, 1, Y.z));
      const k = clamp(lt / 1.4); yardHatch(ease(k)); mound();
      nightLamp.intensity = 14 * k; nightLamp.position.set(Y.x, 1.8, Y.z + 0.6);
      P(grandpa, Y.x - 3.6, Y.z + 0.3, Y.x + 2, Y.z + 6); grandpa.face("happy");
      P(kid, Y.x + 1.5, Y.z - 2.6, Y.x, Y.z + 3); talk(kid, S, lt, "shock");
      C(lt, d, [Y.x + 2.4, 2.8, Y.z + 7], [Y.x + 2.4, 3.3, Y.z + 6.3], [Y.x + 1.2, 2.4, Y.z - 1], [Y.x + 1.4, 3.6, Y.z - 2]);
    },
    bunker_inside(lt, d, S) {
      env("doom", V(B.x, 3, B.z));
      P(grandpa, -2.2, 591.5, 3, 640); grandpa.face("happy"); idle(grandpa, lt);
      P(kid, 1.5, 592, 0, 640); kid.face(lt > d * 0.4 ? "laugh" : "shock"); kid.headG.rotation.y = Math.sin(lt * 1.2) * 0.5; idle(kid, lt, 1);
      tags(grandpa, kid);
      C(lt, d, [0, 12, 628], [1, 6.5, 618], [0, 3, 596], [0, 4, 593]);
    },
    bunker_golu_wow(lt, d, S) {
      env("doom", V(B.x, 3, B.z));
      P(grandpa, -2.2, 593, 2, 600); grandpa.face("happy"); idle(grandpa, lt);
      P(kid, 1.5, 594, -2.2, 597); talk(kid, S, lt, "laugh"); kid.armL.rotation.z = -0.9; kid.armR.rotation.z = 0.9;
      C(lt, d, [0, 4.8, 604], [-0.2, 4.8, 603], [-0.3, 4.3, 593.5], [-0.3, 4.3, 593.5]);
    },
    dadaji_story1(lt, d, S) {
      env("doom", V(B.x, 3, B.z));
      P(grandpa, -2.2, 593, 3, 601); talk(grandpa, S, lt, "sad"); idle(grandpa, lt);
      P(kid, 1.5, 594, -2.2, 593); kid.face("sad");
      fx.tint = [40, 60, 110, 0.18];
      C(lt, d, [1, 5.6, 600], [0.4, 5.5, 599], [-2.2, 5.3, 593], [-2.2, 5.4, 593]);
    },
    dadaji_story2(lt, d, S) {
      env("doom", V(B.x, 3, B.z));
      P(grandpa, -2.2, 593, 3, 601); talk(grandpa, S, lt, "sad"); idle(grandpa, lt);
      fx.tint = [40, 60, 110, 0.22];
      C(lt, d, [2.6, 5.4, 599.6], [1.9, 5.4, 598.6], [-2.2, 5.5, 593], [-2.2, 5.5, 593]);
    },
    dadaji_story3(lt, d, S) {
      env("doom", V(B.x, 3, B.z));
      P(grandpa, -2.2, 593, 3, 601); talk(grandpa, S, lt, "determined"); idle(grandpa, lt);
      const tk = wt(S, /^बाहर/, 0.75); grandpa.setGlow(0.35 * clamp((lt - tk) / 0.5));
      sparkle(up(grandpa, 4), lt - tk, 18);
      C(lt, d, [2.2, 4.4, 600.5], [1.4, 4.8, 599], [-2.2, 5.6, 593], [-2.2, 5.6, 593]);
    },
    golu_tears(lt, d, S) {
      env("doom", V(B.x, 3, B.z));
      P(kid, 1.5, 594, -2, 600); kid.face("cry"); idle(kid, lt);
      P(grandpa, -2.2, 593, 1.5, 594); grandpa.face("sad");
      C(lt, d, [0.4, 4.6, 600], [0.6, 4.6, 599], [1.5, 4.6, 594], [1.5, 4.6, 594]);
    },
    golu_tears2(lt, d, S) {
      env("doom", V(B.x, 3, B.z));
      P(kid, 1.5, 594, -2, 600); kid.face("cry"); idle(kid, lt);
      P(grandpa, -2.2, 593, 1.5, 594); grandpa.face("happy");
      C(lt, d, [1, 6, 603], [2, 10, 626], [0, 4, 594], [0, 4.5, 596]);
    },
    golu_sorry(lt, d, S) {
      env("doom", V(B.x, 3, B.z));
      P(kid, 0.6, 593.4, -2.2, 593.4); talk(kid, S, lt, "cry"); kid.armL.rotation.x = kid.armR.rotation.x = -1.3 * clamp(lt / 1.5);
      P(grandpa, -2.6, 593.4, 0.6, 593.4); grandpa.face("sad");
      C(lt, d, [-1, 4.6, 603], [-1, 4.6, 602], [-1, 4.3, 593.4], [-1, 4.3, 593.4]);
    },
    dadaji_hug(lt, d, S) {
      env("doom", V(B.x, 3, B.z));
      P(kid, 0.6, 593.4, -2.2, 593.4); kid.face("happy"); kid.armL.rotation.x = kid.armR.rotation.x = -1.3;
      P(grandpa, -2.6, 593.4, 0.6, 593.4); talk(grandpa, S, lt, "happy");
      const tj = wt(S, /^जा/, 0.6); grandpa.armR.rotation.x = lt < tj ? -1.9 : -2.9; grandpa.armL.rotation.x = -1.0;
      C(lt, d, [-1.6, 5, 602], [-1.6, 5, 601], [-1.2, 4.6, 593.4], [-1.2, 4.6, 593.4]);
    },

    // ===== calling the town =====
    golu_runs(lt, d, S) {
      env("doom", V(0, 2, -7));
      const x = lerp(-11, 22, clamp(lt / d)); P(kid, x, -7, x + 10, -7, SW); run(kid, lt); kid.face("determined");
      [[tf1, -26 + 5], [tf2, 10], [b2, 28 - 5]].forEach(([c, dx], i) => { const open = x > dx - 4; P(c, dx, -12.8, kid.root.position.x, -7, SW); c.root.visible = open; c.face("shock"); });
      sky(lt, V(80, 80, -190), 8);
      tags(kid); alarm(lt, 0.08);
      C(lt, d, [x - 6, 4.2, 6], [x - 5, 4.2, 6], [x + 1.5, 3.4, -7], [x + 2, 3.4, -7]);
    },
    golu_shout(lt, d, S) {
      env("doom", V(0, 2, 0));
      P(kid, 0, 0, 0, 20); talk(kid, S, lt, "determined"); kid.armR.rotation.x = -2.9; kid.armR.rotation.z = 0.3 * Math.sin(lt * 8);
      [[tf1, -6, -7.2], [tf2, 5, -7.5], [b1, -3, -8.5], [b2, 2.2, -8.8], [b3, 8, -7], [leo, -8.5, -6.4], [mom, -11, -7.5]].forEach(([c, x, z], i) => { P(c, x, z, 0, 0, SW); c.face("neutral"); idle(c, lt, i); });
      tags(kid, leo, mom, tf1, tf2);
      C(lt, d, [0, 3, 13], [0, 3.4, 11.5], [0, 4.4, -3], [0, 4.6, -3]);
    },
    tf2_doubt(lt, d, S) {
      env("doom", V(5, 2, -7.5));
      P(tf2, 5, -7.5, 1, 4, SW); talk(tf2, S, lt, "laugh"); tf2.armL.rotation.z = -0.35; tf2.armR.rotation.z = 0.35;
      P(b2, 2.2, -8.8, 0, 0, SW); b2.face("neutral");
      tags(tf2);
      C(lt, d, [3, 5.6, 1.5], [3.4, 5.6, 0.8], [4.6, 5.2, -7.5], [4.6, 5.3, -7.5]);
    },
    golu_defend(lt, d, S) {
      env("doom", V(0, 2, 0));
      P(kid, 0, 0, 3, 10); talk(kid, S, lt, "determined"); kid.armR.rotation.x = -2.6 + Math.abs(Math.sin(lt * 7)) * 0.4;
      alarm(lt, 0.06);
      C(lt, d, [1.6, 2.6, 7], [1.4, 2.8, 6], [0, 4.4, 0], [0, 4.5, 0]);
    },
    bunty_joins(lt, d, S) {
      env("doom", V(-1, 2, 0));
      const k = clamp(lt / 1.2); P(leo, lerp(-8.5, -2.4, k), lerp(-6.4, -0.4, k), 0, 20, lerp(SW, 0, k)); if (k < 1) walk(leo, lt); else leo.armR.rotation.x = -2.9;
      talk(leo, S, lt, "determined");
      P(kid, 0, 0, 0, 20); kid.face("happy");
      tags(leo, kid);
      C(lt, d, [-1.5, 4.4, 11.5], [-1.2, 4.4, 10.5], [-1.2, 4, -0.2], [-1.2, 4, -0.2]);
    },
    crowd_follows(lt, d, S) {
      env("doom", V(-5, 2, 0));
      const off = lt * 3.2, X0 = 8;
      [[kid, 0, 0], [leo, -1.2, 1.5], [mom, 2.4, -1.6], [tf1, 3, 1.2], [tf2, 1.2, -3.2], [b1, 4.6, -0.4], [b2, 5.8, -2.6], [b3, 6.6, 0.9]].forEach(([c, dx, dz], i) => {
        const x = X0 + dx - off; P(c, x, -1.5 + dz, x - 10, -1.5 + dz); walk(c, lt + i * 0.3); c.face(i < 2 ? "determined" : "neutral");
      });
      sky(lt, V(-60, 85, -180), 9);
      tags(kid, leo, mom);
      C(lt, d, [X0 - 14 - off, 4.6, 11], [X0 - 16 - off, 5, 12], [X0 + 2 - off, 3.2, -1.5], [X0 + 1 - off, 3.4, -1.5]);
    },
    meteor_bigger(lt, d, S) {
      env("doomnight", V(Y.x, 3, Y.z));
      sky(lt, V(-14 + lt, 54, -150), 17, 6);
      [[kid, Y.x + 1, Y.z + 1], [leo, Y.x + 3.4, Y.z + 0.2], [mom, Y.x - 1.8, Y.z + 0.6], [tf1, Y.x + 6, Y.z - 1], [tf2, Y.x - 4.5, Y.z - 1.5], [b1, Y.x + 0.5, Y.z - 2], [b2, Y.x - 3, Y.z - 3]].forEach(([c, x, z], i) => { P(c, x, z, -10, -150); c.face("shock"); lookUp(c, 0.6); idle(c, lt, i); });
      nightLamp.intensity = 10; nightLamp.position.set(Y.x, 7, Y.z + 8);
      fx.shake = 0.6; alarm(lt, 0.14);
      C(lt, d, [Y.x + 1, 1.8, Y.z + 13], [Y.x + 1, 2, Y.z + 15], [Y.x - 1, 30, Y.z - 70], [Y.x - 1, 36, Y.z - 70]);
    },
    everyone_enters(lt, d, S) {
      env("doomnight", V(Y.x, 2, Y.z));
      yardHatch(1); nightLamp.intensity = 16; nightLamp.position.set(Y.x, 2.5, Y.z + 1.5);
      P(grandpa, Y.x - 2.8, Y.z + 0.3, Y.x + 4, Y.z + 8); grandpa.face("happy"); grandpa.armR.rotation.x = -1.4 + Math.sin(lt * 4) * 0.3;
      const line = [mom, tf1, b1, b2, tf2, b3], step = d / (line.length + 1.5);
      line.forEach((c, i) => {
        const t0 = i * step, k = clamp((lt - t0) / (step * 0.9));
        const x = lerp(Y.x + 4 + i * 2.4, Y.x, Math.min(1, k * 1.25)), z = lerp(Y.z + 1.5 + (i % 2) * 1.2, Y.z, Math.min(1, k * 1.25));
        P(c, x, z, Y.x, Y.z); if (k < 0.8) walk(c, lt + i); c.face("neutral"); sinkInto(c, clamp((k - 0.8) / 0.2));
        if (k >= 1) c.root.visible = false;
      });
      P(kid, Y.x - 1, Y.z - 3, Y.x + 2, Y.z + 8); kid.face("happy"); idle(kid, lt); P(leo, Y.x + 1.6, Y.z - 3.6, Y.x + 2, Y.z + 8); leo.face("happy");
      sky(lt, V(-40, 80, -170), 14, 4);
      tags(grandpa, kid, leo);
      C(lt, d, [Y.x + 8, 6.5, Y.z + 16], [Y.x + 6.5, 6.2, Y.z + 15], [Y.x + 3, 2.5, Y.z], [Y.x + 3, 2.5, Y.z]);
    },

    // ===== the last ten minutes =====
    ten_min(lt, d, S) {
      env("doomnight", V(-30, 2, Y.z));
      yardHatch(1); nightLamp.intensity = 14; nightLamp.position.set(Y.x + 2, 4, Y.z + 4);
      const tk = wt(S, /^चीख/, 0.8);
      P(kid, Y.x + 1.5, Y.z + 3, lt > tk ? G.x : Y.x + 4, lt > tk ? G.z : Y.z + 14); kid.face(lt > tk ? "shock" : "neutral");
      P(leo, Y.x + 3.8, Y.z + 2.2, lt > tk + 0.2 ? G.x : Y.x + 4, lt > tk + 0.2 ? G.z : Y.z + 14); leo.face(lt > tk + 0.2 ? "shock" : "neutral");
      goldHatch(0); P(mayor, G.x + 2.5, G.z + 1, Y.x, Y.z); mayor.face("cry"); armsUp(mayor, lt);
      sky(lt, V(-70, 75, -160), 17, 4);
      alarm(lt, 0.16);
      const k = ease(clamp((lt - tk + 0.2) / 1.2)), c0 = V(Y.x + 9, 4.6, Y.z + 7), c1 = V(G.x + 13, 4.6, G.z - 2);
      camera.position.lerpVectors(c0, c1, k); camera.lookAt(V(Y.x - 6, 4, Y.z + 3).lerp(V(G.x + 2, 4.5, G.z + 1), k));
      if (!LAND && PORT.ten_min) C(lt, d, ...PORT.ten_min);
    },
    mayor_stuck(lt, d, S) {
      env("doomnight", V(G.x, 2, G.z));
      goldHatch(0); nightLamp.intensity = 14; nightLamp.position.set(G.x + 2, 5, G.z - 4);
      P(mayor, G.x + 1.2, G.z + 2.5, G.x, G.z); talk(mayor, S, lt, "cry");
      const bang = Math.abs(Math.sin(lt * 7)); mayor.armL.rotation.x = mayor.armR.rotation.x = -0.7 - bang * 0.6;
      sackAt(G.x + 4.3, G.z + 2); poof(V(G.x, 0.8, G.z + 0.5), lt - wt(S, /^खोलो/, 0.2), 0.8);
      sky(lt, V(-120, 70, -170), 18, 4);
      fx.shake = 0.2; tags(mayor);
      C(lt, d, [G.x + 2.5, 6.4, G.z - 9.5], [G.x + 2, 6, G.z - 8.5], [G.x + 1.2, 4.2, G.z + 2], [G.x + 1.2, 4.2, G.z + 2]);
    },
    mayor_explain(lt, d, S) {
      env("doomnight", V(G.x, 2, G.z));
      goldHatch(0.04 * Math.abs(Math.sin(lt * 9))); nightLamp.intensity = 14; nightLamp.position.set(G.x + 2, 5, G.z - 4);
      P(mayor, G.x + 1.2, G.z + 2.5, G.x, G.z); mayor.face("cry"); mayor.armL.rotation.x = mayor.armR.rotation.x = -0.6 - Math.abs(Math.sin(lt * 5)) * 0.5;
      sackAt(G.x + 4.3, G.z + 2);
      C(lt, d, [G.x - 7, 5, G.z - 6], [G.x - 5.5, 4.8, G.z - 7], [G.x + 1.2, 3.6, G.z + 2.5], [G.x + 1.2, 3.8, G.z + 2.5]);
    },
    tf2_leave_him(lt, d, S) {
      env("doomnight", V(Y.x, 2, Y.z));
      yardHatch(1); nightLamp.intensity = 14; nightLamp.position.set(Y.x + 0.5, 8, Y.z + 10);
      P(tf2, Y.x - 3, Y.z + 3.5, G.x, G.z); talk(tf2, S, lt, "determined"); point(tf2);
      P(kid, Y.x + 2.5, Y.z + 4.5, Y.x - 3, Y.z + 3.5); kid.face("sad");
      P(leo, Y.x + 4.6, Y.z + 3.2, Y.x - 3, Y.z + 3.5); leo.face("neutral");
      P(grandpa, Y.x - 1, Y.z - 1.5, Y.x + 1, Y.z + 6); grandpa.face("neutral");
      tags(tf2, kid);
      C(lt, d, [Y.x + 0.5, 6, Y.z + 17], [Y.x + 0.5, 6, Y.z + 16], [Y.x + 0.5, 4, Y.z + 2.5], [Y.x + 0.5, 4, Y.z + 2.5]);
    },
    golu_choice(lt, d, S) {
      env("doomnight", V(Y.x + 2.5, 3, Y.z + 4.5));
      nightLamp.intensity = 12; nightLamp.position.set(Y.x + 4, 6, Y.z + 9);
      P(kid, Y.x + 2.5, Y.z + 4.5, Y.x + 2.5, Y.z + 20); kid.face(lt > wt(S, /^दादाजी/, 0.6) ? "determined" : "sad"); idle(kid, lt);
      fx.tint = [20, 10, 40, 0.2];
      C(lt, d, [Y.x + 2.8, 4.6, Y.z + 11], [Y.x + 2.6, 4.6, Y.z + 9.5], [Y.x + 2.5, 4.5, Y.z + 4.5], [Y.x + 2.5, 4.55, Y.z + 4.5]);
    },
    golu_quote(lt, d, S) {
      env("doomnight", V(Y.x + 2.5, 3, Y.z + 4.5));
      yardHatch(1); nightLamp.intensity = 14; nightLamp.position.set(Y.x + 4, 6, Y.z + 9);
      P(kid, Y.x + 2.5, Y.z + 4.5, Y.x + 2.5, Y.z + 20); talk(kid, S, lt, "determined"); kid.armR.rotation.x = -2.7;
      P(grandpa, Y.x - 1.5, Y.z + 1, Y.x + 2.5, Y.z + 4.5); grandpa.face("happy");
      tags(kid, grandpa);
      C(lt, d, [Y.x + 4, 3.2, Y.z + 13], [Y.x + 3.6, 3.4, Y.z + 12], [Y.x + 1.2, 4.4, Y.z + 2.8], [Y.x + 1.2, 4.4, Y.z + 2.8]);
    },
    golu_runs_mayor(lt, d, S) {
      env("doomnight", V(-35, 2, -40));
      const x = lerp(Y.x - 2, -52, clamp(lt / d));
      P(kid, x, -40, x - 10, -40); run(kid, lt); kid.face("determined");
      P(leo, x + 2.5, -41.5, x - 10, -41.5); run(leo, lt, 0.4); leo.face("determined");
      nightLamp.intensity = 12; nightLamp.position.set(x - 3, 6, -33);
      sky(lt, V(-130, 70, -150), 20, 4);
      fx.shake = 0.25; alarm(lt, 0.12); tags(kid, leo);
      C(lt, d, [x - 10, 4, -30], [x - 9, 4, -30], [x + 1, 3.6, -40.5], [x, 3.6, -40.5]);
    },
    golu_hand(lt, d, S) {
      env("doomnight", V(G.x, 2, G.z));
      goldHatch(0); nightLamp.intensity = 14; nightLamp.position.set(G.x + 4, 5, G.z - 4);
      P(mayor, G.x + 1.4, G.z + 2.6, G.x + 5.4, G.z + 2.6); mayor.face("cry");
      P(kid, G.x + 5.4, G.z + 2.6, G.x + 1.4, G.z + 2.6); talk(kid, S, lt, "determined"); kid.armR.rotation.x = -1.5;
      P(leo, G.x + 7.5, G.z + 4.5, G.x + 1.4, G.z + 2.6); leo.face("determined");
      sackAt(G.x + 0.5, G.z + 5);
      tags(kid, mayor, leo);
      C(lt, d, [G.x + 3.8, 4.4, G.z - 13.5], [G.x + 3.7, 4.3, G.z - 12.5], [G.x + 3.8, 4.6, G.z + 2.8], [G.x + 3.8, 4.6, G.z + 2.8]);
    },
    mayor_surprised(lt, d, S) {
      env("doomnight", V(G.x, 2, G.z));
      goldHatch(0); nightLamp.intensity = 14; nightLamp.position.set(G.x + 6, 6, G.z - 2);
      P(mayor, G.x + 1.4, G.z + 2.6, G.x + 5.4, G.z + 1); talk(mayor, S, lt, "shock");
      C(lt, d, [G.x + 8.4, 6.2, G.z + 0.6], [G.x + 7.6, 6.1, G.z + 0.9], [G.x + 1.4, 5.7, G.z + 2.6], [G.x + 1.4, 5.7, G.z + 2.6]);
    },
    run_back(lt, d, S) {
      env("doomnight", V(-35, 2, -40));
      const x = lerp(-60, -16, clamp(lt / d));
      P(kid, x, -40, x + 10, -40); run(kid, lt); kid.face("shock");
      P(leo, x - 1.8, -38, x + 10, -38); run(leo, lt, 0.4); leo.face("shock");
      P(mayor, x - 3.6, -41.6, x + 10, -41.6); run(mayor, lt, 0.8); mayor.face("cry");
      nightLamp.intensity = 14; nightLamp.position.set(x + 3, 6, -34);
      sky(lt, V(x - 70, 52 - lt * 1.5, -117), 26, 8);
      fx.shake = 0.5 + lt / d; alarm(lt, 0.2); tags(kid, leo, mayor);
      C(lt, d, [x + 11, 3.5, -33], [x + 12, 3.2, -34], [x - 2, 5.5, -40], [x - 4, 8, -43]);
    },
    hatch_close(lt, d, S) {
      env("doomnight", V(Y.x, 1, Y.z));
      const tj = wt(S, /^कूदे/, 0.35), tc = wt(S, /^बंद/, 0.8);
      yardHatch(1 - ease(clamp((lt - tc + 0.6) / 0.6))); nightLamp.intensity = 9; nightLamp.position.set(Y.x + 3, 8, Y.z + 8);
      [[kid, 0], [leo, 0.25], [mayor, 0.5]].forEach(([c, dl], i) => { const k = clamp((lt - tj - dl + 0.9) / 0.6); P(c, lerp(Y.x - 5 - i * 1.6, Y.x, k), lerp(Y.z + 2, Y.z, k), Y.x, Y.z); if (k < 0.7) run(c, lt, i); sinkInto(c, clamp((k - 0.7) / 0.3)); c.face("shock"); if (k >= 1) c.root.visible = false; });
      P(grandpa, Y.x, Y.z - 0.6, Y.x, Y.z + 5); grandpa.root.position.y = -3.6; grandpa.face("determined"); grandpa.root.visible = lt > tj + 0.4;
      sky(lt, V(-60, 70, -130), 26, 0.8);
      fx.shake = 1.2; alarm(lt, 0.22);
      C(lt, d, [Y.x + 5, 4.5, Y.z + 10], [Y.x + 4, 4, Y.z + 8.5], [Y.x - 1.5, 1.6, Y.z], [Y.x, 0.8, Y.z]);
    },

    // ===== midnight =====
    countdown(lt, d, S) {
      env("doom", V(B.x, 3, B.z));
      bunkerFolk(lt, "shock");
      [kid, leo, b1, b2].forEach((c) => { c.armL.rotation.z = -0.5; c.armR.rotation.z = 0.5; });
      fx.tint = [0, 0, 0, 0.15];
      C(lt, d, [1.5, 5, 614], [1, 4.6, 608.5], [1, 4, 599], [1, 4.4, 601]);
    },
    boom(lt, d, S) {
      env("doom", V(B.x, 3, B.z));
      bunkerFolk(lt, "shock");
      const a = Math.max(0, 1 - lt / 0.9); fx.flash = a; fx.shake = 3 * Math.max(0, 1 - lt / 2.5);
      poof(V(-4, 14, 597), lt - 0.1, 1.2); poof(V(6, 14, 600), lt - 0.25, 1.1);
      C(lt, d, [0, 7, 618], [0, 7, 617], [0, 5, 598], [0, 5, 598]);
    },
    silence(lt, d, S) {
      env("doom", V(B.x, 3, B.z));
      bunkerFolk(lt, "shock"); [kid, leo, mom, grandpa, mayor].forEach((c) => lookUp(c, 0.5));
      fx.tint = [0, 0, 10, 0.35];
      C(lt, d, [-1, 5.6, 609], [-0.5, 5.4, 607], [1, 5.6, 601], [1, 5.8, 601]);
    },
    bunker_wait(lt, d, S) {
      env("doom", V(B.x, 3, B.z));
      bunkerFolk(lt, "happy"); mayor.face("sad");
      tags(kid, grandpa, mayor, mom, leo);
      C(lt, d, [-8, 8, 618], [8, 7, 618], [0, 4, 598], [2, 4, 598]);
    },
    mayor_shares(lt, d, S) {
      env("doom", V(B.x, 3, B.z));
      bunkerFolk(lt, "happy");
      P(mayor, 6.5, 600.5, 4, 608); mayor.face("happy"); const k = Math.abs(Math.sin(lt * 1.6)); mayor.armR.rotation.x = -1.4 - k * 0.2;
      P(b2, 3.4, 602.6, 6.5, 600.5); b2.face("laugh"); b2.armR.rotation.x = -1.2;
      sackAt(9, 598.4);
      biscuit.visible = true; biscuit.position.set(lerp(6, 4.2, k), 4.4, lerp(602.2, 602.4, k));
      tags(mayor);
      C(lt, d, [10, 5.4, 611.5], [9.4, 5.2, 610.5], [5, 4.4, 601.5], [5, 4.4, 601.5]);
    },

    // ===== the morning =====
    morning_hatch(lt, d, S) {
      env("day", V(Y.x, 1, Y.z));
      const k = clamp(lt / (d * 0.6)); yardHatch(ease(k));
      P(grandpa, Y.x, Y.z + 0.4, Y.x + 3, Y.z + 9); grandpa.root.position.y = lerp(-5, -1.8, ease(clamp((lt - d * 0.3) / (d * 0.6)))); grandpa.face("neutral");
      C(lt, d, [Y.x + 3, 2, Y.z + 8], [Y.x + 2.5, 2.4, Y.z + 7.2], [Y.x, 1.5, Y.z], [Y.x, 2.2, Y.z]);
    },
    morning_reveal(lt, d, S) {
      env("day", V(Y.x, 2, Y.z));
      yardHatch(1);
      [[grandpa, 0, 2], [kid, 2.6, 3], [mom, -2.6, 2.5], [leo, 4.8, 1.5], [mayor, -5, 1], [tf1, 7, 0], [b1, 1.2, -0.5], [b2, -3.6, -0.8]].forEach(([c, dx, dz], i) => { P(c, Y.x + dx, Y.z + dz + 2, Y.x + dx * 0.5, Y.z + 30); c.face(i % 2 ? "laugh" : "shock"); lookUp(c, 0.55); idle(c, lt, i); });
      const ts = wt(S, /^चमकती/, 0.7);
      for (let k = 0; k < 4; k++) embers(V(-40 + k * 22, 50 - k * 4, -130), (lt - 0.4 * k + 4.4) % 2.2, 18, 1.4);
      sparkle(V(Y.x, 14, Y.z - 10), lt - ts, 30);
      C(lt, d, [Y.x + 1, 1.8, Y.z + 15], [Y.x + 1, 2, Y.z + 14], [Y.x + 1, 9, Y.z - 30], [Y.x + 1, 14, Y.z - 50]);
    },
    town_safe(lt, d, S) {
      env("day", V(0, 2, 0));
      [[kid, -2, 1], [mom, -0.2, 1.6], [leo, 2, 0.2], [tf1, -5, -1], [tf2, 4.5, -1.5], [b1, -7, 1.5], [b2, 6.5, 1.8], [b3, 0, -2.5], [grandpa, -3.5, -2.8], [mayor, 3, -3.4]].forEach(([c, x, z], i) => { P(c, x, z, x * 0.4, 20); c.face("laugh"); armsUp(c, lt, i); });
      C(lt, d, [0, 4, 13], [0, 12, 15], [0, 3.5, -1], [0, 5, -6]);
    },
    mayor_apology(lt, d, S) {
      env("day", V(Y.x, 2, Y.z + 4));
      yardHatch(1);
      P(mayor, Y.x + 3.4, Y.z + 4.5, Y.x - 1, Y.z + 6); talk(mayor, S, lt, "sad"); mayor.armL.rotation.x = mayor.armR.rotation.x = -1.2;
      P(grandpa, Y.x - 1, Y.z + 4.5, Y.x + 3.4, Y.z + 6); grandpa.face("happy");
      sackAt(Y.x + 1.4, Y.z + 5, 2.6);
      P(kid, Y.x + 6.5, Y.z + 2.5, Y.x + 1, Y.z + 4.5); kid.face("happy");
      tags(mayor, grandpa, kid);
      C(lt, d, [Y.x + 1.6, 5.6, Y.z + 16], [Y.x + 1.6, 5.4, Y.z + 14.5], [Y.x + 1.6, 4.6, Y.z + 4.5], [Y.x + 1.6, 4.6, Y.z + 4.5]);
    },
    crowd_cheer_dadaji(lt, d, S) {
      env("day", V(Y.x, 2, Y.z + 5));
      P(grandpa, Y.x, Y.z + 4, Y.x, Y.z + 20); grandpa.face("laugh"); idle(grandpa, lt);
      const ta = wt(S, /^तालियाँ/, 0.7); grandpa.setGlow(0.45 * clamp((lt - ta) / 0.5));
      sparkle(up(grandpa, 4), lt - ta, 26);
      CROWD.concat([kid, mom, mayor]).forEach((c, i) => { const a = Math.PI + 0.35 + i * (Math.PI - 0.7) / 8, r = 5.5 + (i % 2) * 1.6; P(c, Y.x + Math.cos(a) * r, Y.z + 4 + Math.sin(a) * r * 0.8, Y.x, Y.z + 6); c.face("laugh"); clap(c, lt, i); });
      tags(grandpa, kid);
      const a = -0.35 + lt * 0.07;
      C(lt, d, [Y.x + 13 * Math.sin(a), 6.5, Y.z + 4 + 13 * Math.cos(a)], [Y.x + 13 * Math.sin(a), 6.5, Y.z + 4 + 13 * Math.cos(a)], [Y.x, 3.6, Y.z + 3], [Y.x, 3.6, Y.z + 3]);
    },
    golu_end(lt, d, S) {
      env("day", V(Y.x, 2, Y.z + 4));
      P(kid, Y.x + 2.4, Y.z + 5.2, Y.x - 1, Y.z + 8); talk(kid, S, lt, "happy");
      P(grandpa, Y.x - 0.4, Y.z + 4, Y.x + 3, Y.z + 9); grandpa.face("happy");
      C(lt, d, [Y.x + 1.5, 4.4, Y.z + 13], [Y.x + 1.6, 4.4, Y.z + 12], [Y.x + 1.1, 4.3, Y.z + 4.6], [Y.x + 1.1, 4.3, Y.z + 4.6]);
    },
    dadaji_end(lt, d, S) {
      env("day", V(Y.x, 2, Y.z + 4));
      P(grandpa, Y.x, Y.z + 4, Y.x + 3, Y.z + 12); talk(grandpa, S, lt, "happy"); grandpa.armR.rotation.x = -0.6 - Math.sin(lt * 2) * 0.2;
      grandpa.setGlow(0.15);
      C(lt, d, [Y.x + 3, 5.8, Y.z + 11.5], [Y.x + 2.2, 5.7, Y.z + 10], [Y.x, 5.4, Y.z + 4], [Y.x, 5.5, Y.z + 4]);
    },
    glow_piece(lt, d, S) {
      env("day", V(Y.x + 4, 1, Y.z + 6));
      piece.visible = true; piece.position.set(Y.x + 4, 0.45, Y.z + 8); piece.rotation.set(lt * 0.6, lt * 0.9, 0); pieceLight.intensity = 6 + 4 * Math.sin(lt * 5);
      const th = wt(S, /^हरा/, 0.75); sparkle(V(Y.x + 4, 1.5, Y.z + 8), lt - th, 12);
      P(kid, Y.x + 2, Y.z + 3, Y.x + 4, Y.z + 8); kid.face(lt > th ? "shock" : "neutral");
      fx.tint = [0, 40, 20, 0.12];
      C(lt, d, [Y.x + 6.4, 4, Y.z + 17.5], [Y.x + 6, 3.6, Y.z + 16], [Y.x + 3.2, 2.4, Y.z + 5.5], [Y.x + 3.4, 1.4, Y.z + 6]);
    },
    final_question(lt, d, S) {
      env("day", V(Y.x, 2, Y.z + 6));
      P(kid, Y.x + 1, Y.z + 6, Y.x + 1, Y.z + 30); talk(kid, S, lt, "happy"); idle(kid, lt);
      if (lt > d * 0.45) { kid.armL.rotation.z = -0.5; kid.armR.rotation.z = 0.5; }
      P(grandpa, Y.x - 3, Y.z + 3, Y.x + 1, Y.z + 30); grandpa.face("happy");
      tags(kid, grandpa);
      C(lt, d, [Y.x + 0.2, 3.6, Y.z + 16], [Y.x + 0.4, 3.4, Y.z + 15], [Y.x, 4.6, Y.z + 4.5], [Y.x, 4.5, Y.z + 4.5]);
    },
  };

  // camera overrides for the vertical Short (filled in after looking at its stills)
  const PORT = {
    flashback_mock: [[Y.x + 6, 5, Y.z + 16], [Y.x + 5.6, 5, Y.z + 15.4], [Y.x - 7.3, 5.3, Y.z + 5], [Y.x - 7.3, 5.3, Y.z + 5]],
    hatch_reveal: [[Y.x, 9.5, Y.z + 12], [Y.x - 0.2, 9, Y.z + 11], [Y.x - 0.5, 2, Y.z - 0.8], [Y.x - 0.5, 2, Y.z - 0.8]],
    tf2_leave_him: [[Y.x - 9, 7.4, Y.z + 13], [Y.x - 8.5, 7.2, Y.z + 12.5], [Y.x - 2.5, 3.8, Y.z + 2.5], [Y.x - 2.5, 3.8, Y.z + 2.5]],
    golu_hand: [[G.x + 19, 7, G.z - 5], [G.x + 18.2, 6.8, G.z - 4.6], [G.x + 3.4, 4.6, G.z + 2.6], [G.x + 3.2, 4.6, G.z + 2.6]],
    final_question: [[Y.x + 0.6, 3.6, Y.z + 17], [Y.x + 0.8, 3.4, Y.z + 16], [Y.x + 0.7, 2.4, Y.z + 5], [Y.x + 0.7, 2.4, Y.z + 5]],
    morning_reveal: [[Y.x + 1.3, 2.4, Y.z + 17], [Y.x + 1.3, 2.5, Y.z + 16.5], [Y.x + 1.3, 7, Y.z - 10], [Y.x + 1.3, 12, Y.z - 20]],
  };

  const out = {};
  for (const [id, f] of Object.entries(SH)) out[id] = id.startsWith("_") ? f : (lt, d, S) => { SID = id; f(lt, d, S); hud(id, lt, d, S); };
  return out;
};
