// Shots for story "kachhua_race" (Hindi). Loaded by scene.html via work/shots.js.
// Race course: the road (z -5..5, top y 0.1) from START_X to FINISH_X. Crowd on both sidewalks (z = ±7).
window.makeShots = (T) => {
  const { THREE, env, place, walk, idle, cam, wordT, sparkle, poof, up, ease, clamp, lerp, STAGE, doors, SW, talkOn, nightLamp, fx, at, box, mat } = T;
  const { kid, mom, leo, mayor, tf1, tf2, tf3, b1, b2, b3, grandpa } = T.chars;
  const ravi = b1;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const scene = window.__scene;
  const RY = 0.1, START_X = 22, FINISH_X = 62;
  const LANE = { kid: 1.2, ravi: -1.2, b2: 3.3, b3: -3.3 };

  // ---- props built once ----
  const gold = mat(0xffc531, { metalness: 0.8, roughness: 0.25, emissive: 0x6b4a00, emissiveIntensity: 0.4 });
  const trophy = new THREE.Group();
  trophy.add(at(box(0.7, 0.25, 0.7, mat(0x3b2a1e), 0.04), 0, 0.12, 0));
  trophy.add(at(box(0.25, 0.5, 0.25, gold, 0.05), 0, 0.5, 0));
  trophy.add(at(box(0.9, 0.8, 0.9, gold, 0.2), 0, 1.15, 0));
  for (const s of [-1, 1]) trophy.add(at(box(0.18, 0.5, 0.18, gold, 0.06), s * 0.6, 1.2, 0));
  scene.add(trophy);
  const finish = new THREE.Group();
  for (const s of [-1, 1]) finish.add(at(box(0.35, 4.2, 0.35, mat(0xffffff), 0.05), 0, 2.1, s * 5.4));
  finish.add(at(box(0.3, 1.2, 11.2, mat(0xe63946), 0.05), 0, 4.6, 0));
  finish.add(at(box(0.6, 0.02, 10, mat(0xffffff), 0), 0, 0.12, 0));
  finish.position.set(FINISH_X, 0, 0); scene.add(finish);
  const ribbon = at(box(0.08, 0.15, 10.6, mat(0xffd23f), 0.02), FINISH_X, 3.0, 0); scene.add(ribbon);
  const startLine = at(box(0.5, 0.02, 10, mat(0xffffff), 0), START_X, 0.12, 0); scene.add(startLine);

  const hold = (c, prop, arm = "armR", off = [0, -2.3, 0.2], rot = [0, 0, 0]) => { c[arm].add(prop); prop.position.set(...off); prop.rotation.set(...rot); prop.visible = true; };
  const night = (focus, lampAt) => { env("night", focus); if (lampAt) { nightLamp.position.copy(lampAt); nightLamp.intensity = 18; } };
  const run = (c, lt, speed = 14, amp = 1.0) => { walk(c, lt, speed, amp); c.body.rotation.x = 0.18; };
  const lie = (c, k) => { c.body.rotation.x = 1.45 * k; c.body.position.y = 0.4 * k; c.armL.rotation.x = c.armR.rotation.x = -2.6 * k; };
  const crouch = (c) => { c.body.rotation.x = 0.55; c.legL.rotation.x = -0.9; c.legR.rotation.x = 0.4; c.armL.rotation.x = 0.5; c.armR.rotation.x = -0.4; };
  const cheer = (c, lt, i) => { c.face("laugh"); c.armL.rotation.x = c.armR.rotation.x = -2.8 + 0.25 * Math.sin(lt * 9 + i); c.armL.rotation.z = -0.3; c.armR.rotation.z = 0.3; c.body.position.y = Math.abs(Math.sin(lt * 7 + i)) * 0.25; };
  const CROWD = [tf1, tf2, tf3, mom, leo, mayor, grandpa];
  // crowd along both sidewalks around x0; mood: "cheer" | "shock" | "watch"
  const crowd = (x0, lt, mood = "cheer", skip = []) => {
    CROWD.filter((c) => !skip.includes(c)).forEach((c, i) => {
      const side = i % 2 ? -1 : 1, x = x0 + (i - 3) * 3.2, z = side * 7.4;
      place(c, x, SW, z, x, 0); idle(c, lt, i);
      if (mood === "cheer") cheer(c, lt, i); else if (mood === "shock") { c.face("shock"); c.armR.rotation.x = -1.4; } else c.face("happy");
    });
  };

  return {
    _before() {
      trophy.visible = false; scene.add(trophy);
      finish.visible = ribbon.visible = startLine.visible = false;
    },
    // 1. practice race: everyone passes the slow kid
    slow(lt, d, S) {
      env("day", V(40, 0, 0));
      const kx = 30 + 3 * lt;
      place(kid, kx, RY, LANE.kid, kx + 10, LANE.kid); run(kid, lt, 9, 0.7); kid.face(lt > 1.5 ? "sad" : "determined");
      [[ravi, LANE.ravi, 2.5], [b2, LANE.b2, 1.0], [b3, LANE.b3, -0.5]].forEach(([c, z, off], i) => {
        const x = 26 + off + 7.5 * lt; place(c, x, RY, z, x + 10, z); run(c, lt + i, 15, 1.0); c.face(x > kx + 1 ? "laugh" : "happy");
        if (x > kx + 1 && i === 1) c.headG.rotation.y = 1.0;
      });
      cam(lt, d, [kx + 15, 5, 13], [kx + 15, 5, 12], [kx + 3, 2.5, 0.5], [kx + 4, 2.5, 0.5]);
    },
    // 2. Ravi wins the trophy every year
    ravi(lt, d, S) {
      env("day", V(STAGE.x, 0, STAGE.z));
      const w = wordT(S, /^जीतता/);
      place(ravi, STAGE.x - 1, 1.6, STAGE.z, STAGE.x - 1, 50); idle(ravi, lt); ravi.face("laugh");
      ravi.armR.rotation.x = -2.9; hold(ravi, trophy, "armR", [0, -2.3, 0], [Math.PI, 0, 0]);
      sparkle(up(ravi, 4.5), lt - w, 18);
      place(mayor, STAGE.x + 2.2, 1.6, STAGE.z - 0.5, STAGE.x - 1, STAGE.z + 4); idle(mayor, lt); mayor.face("happy");
      mayor.armL.rotation.x = mayor.armR.rotation.x = -1.3 + 0.25 * Math.sin(lt * 14); mayor.armL.rotation.z = 0.5; mayor.armR.rotation.z = -0.5;
      [[b2, -4.5, 6], [b3, -1.5, 7.5], [tf1, 2.5, 6.5], [tf2, 5, 5.5]].forEach(([c, dx, dz], i) => { place(c, STAGE.x + dx, 0, STAGE.z + dz, STAGE.x, STAGE.z); cheer(c, lt, i); });
      place(kid, STAGE.x + 5.5, 0, STAGE.z + 8, STAGE.x - 1, STAGE.z); idle(kid, lt); kid.face("sad");
      fx.flash = [0.3, 1.1, 2.0, 2.8].reduce((m, t0) => Math.max(m, lt > t0 ? 0.6 * Math.exp(-(lt - t0) * 14) : 0), 0);
      cam(lt, d, [STAGE.x + 1.5, 11, STAGE.z + 18], [STAGE.x + 1, 10.5, STAGE.z + 15], [STAGE.x - 0.5, 5, STAGE.z], [STAGE.x - 1, 5.4, STAGE.z]);
    },
    // 3. the decision
    decide(lt, d, S) {
      const D = doors[2]; env("day", V(D.doorX, 0, D.doorZ));
      const th = wordT(S, /^ठान/);
      place(kid, D.doorX, 0.3, D.doorZ + 2.2, D.doorX, D.doorZ + 20); idle(kid, lt);
      kid.face(lt > th ? "determined" : "sad"); kid.headG.rotation.x = lt > th ? 0 : 0.25;
      if (lt > th + 0.3) { kid.armR.rotation.x = -2.9 * ease((lt - th - 0.3) / 0.3); kid.armR.rotation.z = 0.2; }
      cam(lt, d, [D.doorX + 1, 4.4, D.doorZ + 14], [D.doorX + 0.5, 4.6, D.doorZ + 9], [D.doorX, 3.8, D.doorZ + 2.2], [D.doorX, 4.3, D.doorZ + 2.2]);
    },
    // 4. morning training with grandpa
    day(lt, d, S) {
      env("day", V(10, 0, 7));
      const kx = 4 + 4 * lt;
      place(kid, kx, SW, 7, kx + 10, 7); run(kid, lt, 12, 0.9); kid.face("determined");
      const gx = kx - 3; place(grandpa, gx, SW, 7.6, gx + 10, 7.6); walk(grandpa, lt, 9, 0.6); grandpa.face("happy");
      grandpa.armR.rotation.x = -1.6 + 0.3 * Math.sin(lt * 9);
      cam(lt, d, [kx + 16, 4, 13.5], [kx + 14, 4, 13.5], [kx - 1, 2.8, 7], [kx - 1, 2.8, 7]);
    },
    // 5. night training under the street lamp
    night(lt, d, S) {
      night(V(24, 0, -7), V(24, 8, -8.5));
      const kx = 17 + 3.6 * lt;
      place(kid, kx, SW, -7, kx + 10, -7); run(kid, lt, 12, 0.9); kid.face("determined");
      cam(lt, d, [24, 3.6, 8], [24.5, 3.8, 6], [23, 3.4, -7.5], [25, 3.4, -7.5]);
    },
    // 6. falls, gets up, runs again
    fall(lt, d, S) {
      night(V(30, 0, -7), V(31, 8, -8.5));
      const g = wordT(S, /^गिरा/), u = wordT(S, /^उठा/), r = wordT(S, /^दौड़ा/);
      const xFall = 28;
      let kx = lt < g ? xFall - 3.6 * (g - lt) : lt < r ? xFall + 0.6 : xFall + 0.6 + 3.6 * (lt - r);
      place(kid, kx, SW, -7, kx + 10, -7);
      if (lt < g) { run(kid, lt, 12, 0.9); kid.face("determined"); }
      else if (lt < r) { const k = lt < u ? ease((lt - g) / 0.25) : 1 - ease((lt - u) / 0.5); lie(kid, k); kid.face(lt < u + 0.3 ? "cry" : "determined"); }
      else { run(kid, lt, 12, 0.9); kid.face("determined"); }
      poof(V(xFall + 1.5, 0.8, -7), lt - g, 0.6);
      cam(lt, d, [xFall + 14, 3.4, 2], [xFall + 13, 3.4, 1.5], [xFall + 1, 1.5, -7], [xFall + 1.5, 1.8, -7]);
    },
    // 7. race day: the start line
    start(lt, d, S) {
      env("day", V(START_X, 0, 0)); startLine.visible = finish.visible = ribbon.visible = true;
      const go = Math.max(1.0, d - 0.9);
      [[kid, LANE.kid], [ravi, LANE.ravi], [b2, LANE.b2], [b3, LANE.b3]].forEach(([c, z], i) => {
        const x = START_X - 0.6 + (lt > go ? 6 * (lt - go) : 0);
        place(c, x, RY, z, x + 10, z);
        if (lt > go) run(c, lt + i, 15, 1.0); else crouch(c);
        c.face(c === kid ? "determined" : "neutral");
      });
      crowd(START_X + 4, lt, "cheer");
      fx.flash = lt > go ? 0.5 * Math.exp(-(lt - go) * 10) : 0;
      cam(lt, d, [START_X + 15, 3.2, 4], [START_X + 13, 3, 3], [START_X, 2, 0], [START_X, 2.2, 0]);
    },
    // 8. first time ever in the lead
    ahead(lt, d, S) {
      env("day", V(42, 0, 0)); finish.visible = ribbon.visible = true;
      const kx = 36 + 5.5 * lt;
      place(kid, kx, RY, LANE.kid, kx + 10, LANE.kid); run(kid, lt, 15, 1.0); kid.face("determined");
      [[ravi, LANE.ravi, -2.2], [b2, LANE.b2, -4.5], [b3, LANE.b3, -5.5]].forEach(([c, z, off], i) => {
        const x = kx + off; place(c, x, RY, z, x + 10, z); run(c, lt + i, 15, 1.0); c.face("shock");
      });
      crowd(kx + 2, lt, "shock");
      cam(lt, d, [kx + 16, 3.2, 5], [kx + 15, 3.2, 4.5], [kx - 1, 2.6, 0], [kx - 1.5, 2.6, 0]);
    },
    // 9. Ravi trips behind him
    trip(lt, d, S) {
      env("day", V(54, 0, 0)); finish.visible = ribbon.visible = true;
      const f = wordT(S, /^गिर/), v = wordT(S, /^आवाज़/);
      const kx = 54 + 4.5 * Math.min(lt, f) + 1.5 * Math.max(0, lt - f);
      place(kid, kx, RY, LANE.kid, kx + 10, LANE.kid);
      if (lt < v) { run(kid, lt, 15, 1.0); kid.face("determined"); } else { walk(kid, lt, 8, 0.4); kid.headG.rotation.y = 1.6 * ease((lt - v) / 0.4); kid.face("shock"); }
      const rFall = 51.5 + 4.5 * Math.min(lt, f - 0.6);
      place(ravi, rFall, RY, LANE.ravi, rFall + 10, LANE.ravi);
      if (lt < f - 0.6) { run(ravi, lt, 15, 1.0); ravi.face("neutral"); } else { lie(ravi, ease((lt - f + 0.6) / 0.25)); ravi.face("cry"); }
      poof(V(rFall + 1.5, 0.8, LANE.ravi), lt - f + 0.6, 0.6);
      crowd(56, lt, "shock");
      cam(lt, d, [rFall - 12, 4.2, 2], [rFall - 11, 4.2, 2], [rFall + 3, 2, 0], [rFall + 4, 2, 0]);
    },
    // 10. ten steps from the finish... stops and turns back
    choice(lt, d, S) {
      env("day", V(FINISH_X, 0, 0)); finish.visible = ribbon.visible = true;
      const st = wordT(S, /^रुका/), tu = wordT(S, /^मुड़ा/);
      const kx = FINISH_X - 7 - 2.2 * clamp(st - lt, 0, 3) + 0.0;
      place(kid, kx, RY, LANE.kid, kx + 10, LANE.kid);
      if (lt < st) { run(kid, lt, 12, 0.8); kid.face("determined"); }
      else { idle(kid, lt); kid.face(lt > tu ? "determined" : "sad"); kid.root.rotation.y += Math.PI * ease((lt - tu) / 0.6); }
      place(ravi, 53.5, RY, LANE.ravi, 60, LANE.ravi); lie(ravi, 1); ravi.face("cry");
      crowd(FINISH_X - 2, lt, "shock");
      cam(lt, d, [FINISH_X + 16, 3, 3], [FINISH_X + 14, 2.8, 2.5], [kx - 1, 2.4, 0], [kx - 2, 2.2, 0]);
    },
    // 11. lifts Ravi up; they run together while the others pass
    together(lt, d, S) {
      env("day", V(55, 0, 0)); finish.visible = ribbon.visible = true;
      const u = wordT(S, /^उठाया/), dr = wordT(S, /^दौड़े/);
      const rx0 = 53.5;
      const goT = u + 0.9, move = Math.max(0, lt - goT) * 2.2;
      const rx = rx0 + move;
      place(ravi, rx, RY, LANE.ravi + 1, rx + 10, LANE.ravi + 1);
      if (lt < u) { lie(ravi, 1); ravi.face("cry"); }
      else if (lt < goT) { lie(ravi, 1 - ease((lt - u) / 0.8)); ravi.face("shock"); }
      else { walk(ravi, lt, 8, 0.5); ravi.face("happy"); ravi.armR.rotation.x = -0.2; ravi.armR.rotation.z = 1.2; }
      const kx = lt < goT ? rx0 + 1 : rx;
      place(kid, kx, RY, LANE.ravi + 2.6, lt < goT ? rx0 : kx + 10, lt < goT ? LANE.ravi + 1 : LANE.ravi + 2.6);
      if (lt < goT) { kid.body.rotation.x = 0.5; kid.armL.rotation.x = kid.armR.rotation.x = -1.2 - 0.6 * clamp((lt - u) / 0.8); kid.face("determined"); }
      else { walk(kid, lt, 8, 0.5); kid.face("happy"); kid.armL.rotation.x = -0.2; kid.armL.rotation.z = -1.2; }
      [[b2, LANE.b2, 40], [b3, LANE.b3, 38]].forEach(([c, z, x0], i) => { const x = x0 + 6 * lt; place(c, x, RY, z, x + 10, z); run(c, lt + i, 15, 1.0); c.face("shock"); });
      crowd(56, lt, "watch");
      cam(lt, d, [rx + 14, 3.2, 5], [rx + 13, 3.4, 4], [rx + 1, 2.2, 0], [rx + 1.5, 2.2, 0]);
    },
    // 12. last place... but the whole town is cheering
    cheer(lt, d, S) {
      env("day", V(FINISH_X, 0, 0)); finish.visible = true;
      const cross = 1.6, x = FINISH_X - 3.5 + 2.2 * lt;
      ribbon.visible = lt < cross;
      place(ravi, x, RY, LANE.ravi + 1, x + 10, LANE.ravi + 1); walk(ravi, lt, 8, 0.5); ravi.face("laugh");
      place(kid, x, RY, LANE.ravi + 2.6, x + 10, LANE.ravi + 2.6); walk(kid, lt, 8, 0.5); kid.face("laugh");
      if (lt > cross) { kid.armR.rotation.x = ravi.armL.rotation.x = -2.9; kid.armL.rotation.z = -1.2; ravi.armR.rotation.z = 1.2; }
      else { kid.armL.rotation.z = -1.2; ravi.armR.rotation.z = 1.2; }
      sparkle(V(x, 4, LANE.ravi + 1.8), lt - cross, 30);
      fx.flash = lt > cross ? 0.45 * Math.exp(-(lt - cross) * 8) : 0;
      [[b2, LANE.b2, 1], [b3, LANE.b3, 2]].forEach(([c, z, i]) => { place(c, FINISH_X + 4, RY, z > 0 ? 4.6 : -4.6, FINISH_X, 0); cheer(c, lt, i); });
      crowd(FINISH_X + 1, lt, "cheer");
      cam(lt, d, [FINISH_X + 16, 3.4, 3], [FINISH_X + 17, 5.5, 5], [FINISH_X, 2.8, 0.5], [FINISH_X + 1, 3, 0.5]);
    },
    // 13. now Ravi runs with him every day
    ending(lt, d, S) {
      env("day", V(20, 0, 7));
      const endL = S.lineEnd - S.start, kx = 6 + 4 * lt;
      place(kid, kx, SW, 6.6, kx + 10, 6.6); run(kid, lt, 12, 0.9); kid.face("happy");
      place(ravi, kx - 0.4, SW, 8.2, kx + 10, 8.2); run(ravi, lt + 0.5, 12, 0.9); ravi.face("laugh");
      const gx = 14; place(grandpa, gx, RY, 4.2, kx, 7); idle(grandpa, lt); grandpa.face("happy");
      grandpa.armR.rotation.x = -2.5 + 0.3 * Math.sin(lt * 8); grandpa.armR.rotation.z = 0.3;
      if (lt < endL + 0.4) cam(lt, endL + 0.4, [kx + 17, 4, 13.5], [kx + 15, 4, 13.5], [kx, 2.8, 7.4], [kx, 2.8, 7.4]);
      else { const ex = 6 + 4 * (endL + 0.4); cam(lt - endL - 0.4, d - endL - 0.4, [ex + 15, 4, 13.5], [ex + 10, 16, 14], [ex, 2.8, 7.4], [ex + 6, 2, 7.4]); }
    },
  };
};
