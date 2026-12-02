// Shots for story "glow_grandpa". Loaded by scene.html via work/shots.js.
window.makeShots = (T) => {
  const { THREE, env, place, walk, idle, cam, wordT, sparkle, up, ease, clamp, lerp, SCHOOL, STAGE, doors, SW, BULLIES, talkOn, props, nightLamp, fx, camera } = T;
  const { kid, leo, mayor, tf1, tf2, tf3, b1, b2, b3, grandpa } = T.chars;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const H = doors[7]; // grandpa's house
  const hold = (c, prop, arm = "armR", off = [0, -2.15, 0.35], rot = [0, 0, 0]) => { c[arm].add(prop); prop.position.set(...off); prop.rotation.set(...rot); prop.visible = true; };
  const drop = (prop, x, y, z, ry = 0) => { prop.position.set(x, y, z); prop.rotation.set(0, ry, 0); prop.visible = true; window.__scene.add(prop); };
  const night = (focus, lampAt) => { env("night", focus); if (lampAt) { nightLamp.position.copy(lampAt); nightLamp.intensity = 14; } };
  const glowIn = (lt, t0, dur = 0.6, max = 1) => (lt < t0 ? 0 : max * ease((lt - t0) / dur));

  return {
    _before() {},
    town(lt, d, S) {
      env("day", V(0, 0, -6));
      const g = wordT(S, /^glow/i), pass = clamp((lt - (g - 1.2)) / 0.8);
      place(tf1, -1.5, SW, -7, 2, -7); idle(tf1, lt); tf1.face(pass > 0.5 ? "happy" : "neutral");
      place(tf2, 2.2, SW, -7, -2, -7); idle(tf2, lt, 1); tf2.face("happy");
      tf2.armL.rotation.x = tf2.armR.rotation.x = -1.2; tf1.armL.rotation.x = tf1.armR.rotation.x = pass > 0.5 ? -1.2 : -0.2;
      drop(props.box, lerp(1.0, -0.2, ease(pass)), SW + 2.1, -7, Math.PI / 2);
      tf2.setGlow(glowIn(lt, g, 0.5)); sparkle(up(tf2, 3.5), lt - g, 18);
      place(kid, 6, SW, -5.6, 2, -7); idle(kid, lt, 2); kid.face(lt > g ? "shock" : "neutral");
      cam(lt, d, [2, 5.2, 13], [1.5, 5, 10], [1, 3.8, -6.8], [1, 3.9, -6.8]);
    },
    seen(lt, d, S) {
      env("day", V(12, 0, -7));
      const s = wordT(S, /^sees/i);
      place(tf3, 10, SW, -7, 14, -6); idle(tf3, lt); tf3.face("happy");
      place(leo, 12.4, SW, -6.6, 10, -7); idle(leo, lt, 1); leo.face("happy");
      leo.armR.rotation.x = -1.3; tf3.armL.rotation.x = -1.3;
      drop(props.box, 11.2, SW + 2.3, -6.8);
      leo.setGlow(glowIn(lt, s - 0.2, 0.5)); sparkle(up(leo, 3.5), lt - s, 18);
      [[b1, 15.5, -5.6], [b2, 16.8, -7.4]].forEach(([c, x, z], i) => { place(c, x, SW, z, 12, -7); idle(c, lt, i); c.face("shock"); c.armR.rotation.x = -1.5; });
      cam(lt, d, [12.5, 5, 12], [13.4, 5, 9.5], [12.6, 3.8, -6.8], [13.4, 3.9, -6.8]);
    },
    mayor(lt, d, S) {
      env("day", V(STAGE.x, 0, STAGE.z));
      place(mayor, STAGE.x - 1.2, 1.6, STAGE.z - 0.5, STAGE.x + 2, 50); idle(mayor, lt); mayor.face("happy");
      mayor.armR.rotation.x = -2.5 + 0.3 * Math.sin(lt * 7); mayor.armR.rotation.z = 0.3;
      mayor.setGlow(1.6 + 0.2 * Math.sin(lt * 9)); sparkle(up(mayor, 4), lt, 20);
      place(tf3, STAGE.x + 1.8, 1.6, STAGE.z, STAGE.x - 1, STAGE.z + 4); idle(tf3, lt); tf3.face("neutral");
      [[b1, -4.5, 6], [b2, -1.5, 7.5], [tf1, 2.5, 6.5], [tf2, 5, 5.5]].forEach(([c, dx, dz], i) => { place(c, STAGE.x + dx, 0, STAGE.z + dz, STAGE.x, STAGE.z); idle(c, lt, i); c.face("happy"); c.armR.rotation.x = -2.0; });
      const ph = [0.4, 1.3, 1.9, 2.8, 3.4, 4.6, 5.3].reduce((m, t0) => Math.max(m, lt > t0 ? 0.75 * Math.exp(-(lt - t0) * 14) : 0), 0);
      fx.flash = ph;
      cam(lt, d, [STAGE.x + 1, 6, STAGE.z + 25], [STAGE.x + 0.5, 6.4, STAGE.z + 18], [STAGE.x, 6.2, STAGE.z], [STAGE.x, 6.4, STAGE.z]);
    },
    grandpa(lt, d, S) {
      env("day", V(H.doorX, 0, H.doorZ));
      place(grandpa, H.doorX, 0.3, H.doorZ + 2.2, H.doorX + 2, H.doorZ + 20); idle(grandpa, lt); grandpa.face("happy");
      grandpa.armR.rotation.x = lt > 1.2 ? -2.5 + 0.3 * Math.sin(lt * 8) : 0; grandpa.armR.rotation.z = 0.4;
      place(kid, H.doorX + 3.6, 0, H.doorZ + 6.8, H.doorX, H.doorZ + 2); idle(kid, lt); kid.face("neutral");
      cam(lt, d, [H.doorX - 2, 3.8, H.doorZ + 21], [H.doorX - 0.8, 5.8, H.doorZ + 12], [H.doorX + 1, 4.2, H.doorZ + 2], [H.doorX + 0.4, 5.6, H.doorZ + 2.2]);
    },
    school(lt, d, S) {
      env("day", V(SCHOOL.gateX, 0, -8));
      const kx = SCHOOL.gateX - 2.6;
      place(kid, kx, SW, -7.2, kx + 6, -4); idle(kid, lt); kid.face(lt > 2.5 ? "sad" : "neutral"); kid.headG.rotation.x = lt > 2.5 ? 0.25 : 0;
      [[b1, 2.2, -5.6], [b2, 3.8, -7.3], [b3, 2.4, -8.7]].forEach(([c, dx, z], i) => {
        place(c, SCHOOL.gateX + dx, SW, z, kx, -7.2); c.face("laugh");
        c.body.position.y = Math.abs(Math.sin(lt * 9 + i)) * 0.15; c.armR.rotation.x = -1.55; c.armL.rotation.x = -0.4 + 0.3 * Math.sin(lt * 9 + i); c.armL.rotation.z = -0.3;
      });
      cam(lt, d, [SCHOOL.gateX - 1, 4.4, 12], [SCHOOL.gateX - 0.6, 4.6, 8.5], [SCHOOL.gateX, 4, -7.4], [SCHOOL.gateX - 0.6, 4.3, -7.4]);
    },
    sneak(lt, d, S) {
      night(V(H.doorX, 0, -10), V(H.doorX + 4, 7, -8));
      const p = clamp(lt / 2.2), gx = p < 1 ? H.doorX : H.doorX - 1.4 * (lt - 2.2), gz = p < 1 ? lerp(H.doorZ + 2.2, -7.2, p) : -7.2;
      place(grandpa, gx, p < 0.75 ? 0 : SW, gz, p < 1 ? gx : gx - 10, p < 1 ? 50 : gz); walk(grandpa, lt, 6, 0.5); grandpa.face("neutral");
      hold(grandpa, props.toolbox, "armR", [0, -2.4, 0], [0, Math.PI / 2, 0]); grandpa.armR.rotation.x = 0.05;
      place(kid, H.doorX + 1.6, 0.3, H.doorZ + 1.0, H.doorX, H.doorZ + 20); idle(kid, lt); kid.face("shock"); kid.headG.rotation.y = -0.3;
      cam(lt, d, [H.doorX + 5, 5, 6], [H.doorX + 3, 4.6, 4], [H.doorX, 3.6, -10], [H.doorX - 1, 3.6, -9]);
    },
    fence(lt, d, S) {
      const fx0 = 50; night(V(fx0, 0, -11), V(fx0 + 4, 7, -8));
      place(grandpa, fx0, 0, -9.6, fx0, -30); grandpa.face("happy");
      grandpa.body.rotation.x = 0.25; grandpa.armR.rotation.x = -1.7 + 0.7 * Math.abs(Math.sin(lt * 5)); grandpa.armL.rotation.x = -1.0;
      hold(grandpa, props.hammer, "armR", [0, -2.1, 0.2], [Math.PI / 2, 0, 0]);
      drop(props.plank, fx0 + 0.3, 0, -11.1); props.plank.rotation.z = lerp(1.3, 0, ease((lt - 0.2) / 1.0));
      drop(props.toolbox, fx0 - 2.2, 0, -9.2, 0.4);
      cam(lt, d, [fx0 + 9, 4.6, -4.5], [fx0 + 7.5, 4.2, -5.5], [fx0 - 0.3, 2.6, -10.4], [fx0 - 0.3, 2.6, -10.4]);
    },
    food(lt, d, S) {
      const D = doors[3]; night(V(D.doorX, 0, D.doorZ), V(D.doorX + 3, 7, D.doorZ + 4));
      const a = clamp(lt / 1.4), down = clamp((lt - 1.4) / 0.9), away = clamp((lt - 2.6) / (d - 2.6));
      let gx = lerp(D.doorX + 4, D.doorX + 0.8, ease(a)), gz = lerp(D.doorZ + 7, D.doorZ + 3.2, ease(a));
      if (away > 0) { gx = lerp(D.doorX + 0.8, D.doorX + 9, away); gz = lerp(D.doorZ + 3.2, D.doorZ + 8, away); }
      place(grandpa, gx, 0, gz, away > 0 ? gx + 10 : D.doorX, away > 0 ? gz + 5 : D.doorZ); grandpa.face(away > 0 ? "happy" : "neutral");
      if (a < 1 || away > 0) walk(grandpa, lt, 6, 0.5);
      if (away === 0) {
        grandpa.armL.rotation.x = grandpa.armR.rotation.x = -1.2 + 0.5 * down; grandpa.body.rotation.x = 0.45 * Math.sin(down * Math.PI);
        const bx = lerp(gx - 0.6, D.doorX + 0.2, down), by = lerp(3.0, 0.3, ease(down)), bz = lerp(gz - 1.2, D.doorZ + 1.8, down);
        drop(props.box, bx, by, bz);
      } else drop(props.box, D.doorX + 0.2, 0.3, D.doorZ + 1.8);
      cam(lt, d, [D.doorX + 12, 5.4, D.doorZ + 21], [D.doorX + 10, 5, D.doorZ + 18], [D.doorX + 1, 2.4, D.doorZ + 2], [D.doorX + 2.5, 2.8, D.doorZ + 3]);
    },
    hide(lt, d, S) {
      night(V(19, 0, -12), V(23, 7, -8));
      const me = wordT(S, /^except/i);
      place(kid, 20.2, 0, -12.6, 10, -6); idle(kid, lt); kid.face(lt > me ? "cry" : "shock"); kid.armL.rotation.x = -0.8;
      place(grandpa, 9 + 0.8 * lt, SW, -7.2, 30, -7.2); walk(grandpa, lt, 6, 0.5);
      if (lt < me) cam(lt, me, [13, 5, 3], [14, 4.8, 1], [17, 3.6, -10], [18, 3.8, -11]);
      else cam(lt - me, d - me, [17.4, 4.9, -7.8], [17.8, 4.9, -8.6], [20.2, 4.9, -12.6], [20.2, 4.9, -12.6]);
    },
    glowed(lt, d, S) {
      night(V(13, 0, -7), V(17, 7, -5));
      const g = wordT(S, /^glowed/i);
      place(grandpa, 13, SW, -7.2, 13, 20); idle(grandpa, lt);
      const k = glowIn(lt, g - 1.2, 1.4, 1.4); grandpa.setGlow(k); sparkle(up(grandpa, 3.6), lt - (g - 1.0), 26);
      grandpa.face(k > 0.7 ? "happy" : k > 0.05 ? "shock" : "neutral");
      grandpa.armL.rotation.x = grandpa.armR.rotation.x = k > 0.05 ? -0.9 : 0; grandpa.headG.rotation.x = k > 0.05 && k < 1.2 ? 0.3 : 0;
      cam(lt, d, [13.5, 4.6, 7], [13.2, 5.2, 2], [13, 4.6, -7.2], [13, 5, -7.2]);
    },
    why(lt, d, S) {
      night(V(13.5, 0, -7), V(17, 7, -5));
      const sm = wordT(S, /^smiled/i);
      place(grandpa, 12.2, SW, -7.2, 15, -7); idle(grandpa, lt); grandpa.setGlow(1.1 + 0.1 * Math.sin(lt * 3));
      grandpa.face("happy", lt > sm + 0.4 && talkOn(lt));
      place(kid, 15.2, SW, -7, 12.2, -7.2); idle(kid, lt, 2); kid.face(lt < sm - 0.5 ? "sad" : "happy", lt < sm - 1.0 && talkOn(lt));
      if (lt > sm) { grandpa.armR.rotation.x = -1.3; grandpa.armR.rotation.z = -0.3; }
      cam(lt, d, [13.8, 5.2, 13], [13.7, 5.2, 10.5], [13.7, 4.2, -7.1], [13.7, 4.4, -7.1]);
    },
    ending(lt, d, S) {
      const fx0 = 66; env("day", V(fx0, 0, -2));
      const th = wordT(S, /^thought/i), endL = S.lineEnd - S.start;
      place(kid, fx0, 0, -9.6, fx0, -30); kid.face(lt > th ? "shock" : "determined");
      if (lt < th) { kid.body.rotation.x = 0.2; kid.armR.rotation.x = -1.7 + 0.7 * Math.abs(Math.sin(lt * 5)); kid.armL.rotation.x = -1.0; hold(kid, props.hammer, "armR", [0, -2.1, 0.2], [Math.PI / 2, 0, 0]); }
      else { idle(kid, lt); kid.headG.rotation.y = Math.PI * 0.85 * ease((lt - th) / 0.6); kid.face("happy"); }
      drop(props.plank, fx0 + 0.3, 0, -11.1);
      kid.setGlow(glowIn(lt, th - 0.3, 0.6, 1.2)); sparkle(up(kid, 3.4), lt - th, 22);
      place(grandpa, fx0 - 2, SW, 7.4, fx0, -9); idle(grandpa, lt, 1); grandpa.face("happy"); grandpa.setGlow(lt > th ? 0.6 : 0);
      if (lt > th + 0.6) { grandpa.armR.rotation.x = -2.5 + 0.3 * Math.sin(lt * 8); grandpa.armR.rotation.z = 0.3; }
      if (lt < th + 0.5) cam(lt, th + 0.5, [fx0 + 12, 5.2, -3], [fx0 + 10, 5, -4], [fx0 - 0.3, 2.8, -10.4], [fx0 - 0.3, 3.4, -10.4]);
      else if (lt < endL + 0.4) cam(lt - th - 0.5, endL - th - 0.1, [fx0 - 1.5, 5.2, -0.5], [fx0 - 1.8, 5.1, 1], [fx0 - 2, 4.9, 7.4], [fx0 - 2, 5.1, 7.4]);
      else cam(lt - endL - 0.4, d - endL - 0.4, [fx0 + 4, 10, 20], [fx0 + 5, 17, 25], [fx0 - 1, 2, -1], [fx0 - 1, 2, -1]);
    },
  };
};
