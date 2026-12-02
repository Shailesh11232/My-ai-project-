// Shots for story "leo_letters" (Hindi). Loaded by scene.html via work/shots.js.
// Magic rule: kind spoken words make you taller. Leo (who cannot speak) is tiny until the kid reads his letters aloud.
window.makeShots = (T) => {
  const { THREE, env, place, walk, idle, cam, wordT, sparkle, up, ease, clamp, lerp, SCHOOL, STAGE, doors, SW, talkOn, nightLamp, fx, at, box, mat } = T;
  const { kid, leo, mayor, tf1, tf2, tf3, b1, b2, b3 } = T.chars;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const scene = window.__scene;
  const LEO_S = 0.62, LEO_BIG = 1.5;

  // a small white letter with a red heart
  const note = new THREE.Group();
  note.add(at(box(0.95, 0.7, 0.06, mat(0xfffaf0), 0.03), 0, 0, 0));
  note.add(at(box(0.26, 0.22, 0.08, mat(0xe63946), 0.06), 0, 0.04, 0.01));
  scene.add(note);

  const hold = (c, prop, arm = "armR", off = [0, -2.2, 0.35], rot = [0, 0, 0]) => { c[arm].add(prop); prop.position.set(...off); prop.rotation.set(...rot); prop.visible = true; };
  const drop = (prop, x, y, z, ry = 0) => { scene.add(prop); prop.position.set(x, y, z); prop.rotation.set(0, ry, 0); prop.visible = true; };
  const night = (focus, lampAt) => { env("night", focus); if (lampAt) { nightLamp.position.copy(lampAt); nightLamp.intensity = 14; } };
  const glowIn = (lt, t0, dur = 0.6, max = 1) => (lt < t0 ? 0 : max * ease((lt - t0) / dur));
  const cheer = (c, lt, i) => { c.face("laugh"); c.armL.rotation.x = c.armR.rotation.x = -2.8 + 0.25 * Math.sin(lt * 9 + i); c.armL.rotation.z = -0.3; c.armR.rotation.z = 0.3; c.body.position.y = Math.abs(Math.sin(lt * 7 + i)) * 0.25; };
  const G = SCHOOL.gateX;

  return {
    _before() {
      leo.root.scale.setScalar(LEO_S); tf1.root.scale.setScalar(1.1); mayor.root.scale.setScalar(1.2);
      scene.add(note); note.visible = false;
    },
    town(lt, d, S) {
      env("day", V(0, 0, -6));
      const g = wordT(S, /^लंबे/), k = glowIn(lt, g - 0.3, 0.9);
      place(tf1, -1.5, SW, -7, 2.2, -7); idle(tf1, lt);
      tf1.root.scale.setScalar(1.1 + 0.4 * k); tf1.face("happy", lt > 1.2 && lt < g - 0.4 && talkOn(lt));
      if (lt > 1.2 && lt < g) { tf1.armR.rotation.x = -1.0; tf1.armR.rotation.z = 0.2; }
      sparkle(up(tf1, 4), lt - g, 20);
      place(tf2, 2.2, SW, -7, -1.5, -7); idle(tf2, lt, 1); tf2.face("happy");
      place(kid, 6, SW, -5.6, 1, -7); idle(kid, lt, 2); kid.face(lt > g ? "shock" : "neutral");
      cam(lt, d, [2, 5.6, 15], [1.6, 6, 12], [1.2, 4.2, -6.8], [1.2, 4.8, -6.8]);
    },
    mayor(lt, d, S) {
      env("day", V(STAGE.x, 0, STAGE.z));
      const g = wordT(S, /^लंबे/);
      mayor.root.scale.setScalar(1.9);
      place(mayor, STAGE.x - 1.2, 1.6, STAGE.z - 0.5, STAGE.x + 2, 50); idle(mayor, lt);
      mayor.face("happy", lt < g - 1.2 && talkOn(lt));
      mayor.armR.rotation.x = -2.5 + 0.3 * Math.sin(lt * 7); mayor.armR.rotation.z = 0.3;
      sparkle(up(mayor, 7), lt - g, 22);
      [[b1, -4.5, 6], [b2, -1.5, 7.5], [tf1, 2.5, 6.5], [tf2, 5, 5.5]].forEach(([c, dx, dz], i) => { place(c, STAGE.x + dx, 0, STAGE.z + dz, STAGE.x, STAGE.z); idle(c, lt, i); c.face("happy"); c.armR.rotation.x = -2.0; });
      fx.flash = [0.4, 1.3, 2.2, 3.1, 4.0].reduce((m, t0) => Math.max(m, lt > t0 ? 0.6 * Math.exp(-(lt - t0) * 14) : 0), 0);
      cam(lt, d, [STAGE.x + 1, 2.6, STAGE.z + 26], [STAGE.x + 0.5, 3.2, STAGE.z + 19], [STAGE.x, 7.5, STAGE.z], [STAGE.x, 8.5, STAGE.z]);
    },
    leo(lt, d, S) {
      env("day", V(20, 0, -7));
      const sm = wordT(S, /^छोटा/);
      place(kid, 18.8, SW, -7, 21.6, -2); idle(kid, lt); kid.face("happy");
      place(leo, 21.6, SW, -6.8, 19, -2); idle(leo, lt, 1); leo.face("happy");
      leo.armR.rotation.x = -2.6 + 0.35 * Math.sin(lt * 9); leo.armR.rotation.z = 0.3;
      if (lt > sm - 0.3) { kid.headG.rotation.y = 0.5; kid.headG.rotation.x = 0.35; }
      cam(lt, d, [20.4, 3.6, 10], [20.4, 3.4, 6.5], [20.4, 2.8, -7], [20.6, 2.6, -7]);
    },
    school(lt, d, S) {
      env("day", V(G, 0, -8));
      const ml = wordT(S, /^मान/);
      place(leo, G - 3.4, SW, -7, G + 2, -7); idle(leo, lt); leo.face("sad"); leo.headG.rotation.x = 0.3;
      place(kid, G + 0.3, SW, -5.4, G - 3.4, -7); idle(kid, lt, 2);
      kid.face(lt > ml ? "neutral" : "shock"); if (lt > ml) kid.root.rotation.y += Math.PI * 0.6 * ease((lt - ml) / 0.5);
      [[b1, 1.8, -7.6], [b2, 3.4, -6.4], [b3, 3.6, -8.6]].forEach(([c, dx, z], i) => {
        place(c, G + dx, SW, z, G - 3.4, -7); c.face("laugh");
        c.body.position.y = Math.abs(Math.sin(lt * 9 + i)) * 0.15; c.armR.rotation.x = -1.55; c.armL.rotation.x = -0.4 + 0.3 * Math.sin(lt * 9 + i); c.armL.rotation.z = -0.3;
      });
      cam(lt, d, [G - 0.6, 4.4, 13], [G - 0.4, 4.6, 9.5], [G, 3.4, -7.2], [G - 0.4, 3.6, -7.2]);
    },
    ahead(lt, d, S) {
      env("day", V(40, 0, -7));
      place(leo, 38.5, SW, -7.2, 50, -7.2); idle(leo, lt); leo.face("sad"); leo.headG.rotation.x = lt > 1 ? 0.3 : 0;
      leo.armR.rotation.x = lt < 0.9 ? -1.0 : -1.0 * clamp(1 - (lt - 0.9) / 0.5);
      const kx = 40 + 1.6 * lt; place(kid, kx, SW, -7, kx + 10, -7); walk(kid, lt, 7); kid.face("neutral");
      cam(lt, d, [39.6, 4.2, 9.5], [40.4, 4.2, 8.5], [40.2, 2.6, -7], [41.2, 2.6, -7]);
    },
    sneak(lt, d, S) {
      const H = doors[5]; night(V(H.doorX, 0, -10), V(H.doorX + 4, 7, -8));
      const p = clamp(lt / 2.6), gx = p < 1 ? H.doorX : H.doorX - 1.2 * (lt - 2.6), gz = p < 1 ? lerp(H.doorZ + 2.2, -7.2, p) : -7.2;
      place(leo, gx, p < 0.75 ? 0.3 : SW, gz, p < 1 ? gx : gx - 10, p < 1 ? 50 : gz); walk(leo, lt, 8, 0.6); leo.face("neutral");
      hold(leo, note, "armL", [0, -2.2, 0.5], [1.0, 0, 0]); leo.armL.rotation.x = -1.0;
      place(kid, H.doorX + 5.2, SW, -4.2, H.doorX, -10); idle(kid, lt); kid.face("shock");
      cam(lt, d, [H.doorX + 3, 4.4, 5], [H.doorX + 2.5, 4.2, 3.5], [H.doorX + 0.5, 2.4, -10], [H.doorX - 0.5, 2.4, -9]);
    },
    notes(lt, d, S) {
      const D = doors[6]; night(V(D.doorX, 0, D.doorZ), V(D.doorX + 3, 7, D.doorZ + 4));
      const a = clamp(lt / 1.5), reach = clamp((lt - 1.5) / 0.8), away = clamp((lt - 2.6) / (d - 2.6));
      let gx = lerp(D.doorX + 4, D.doorX + 0.2, ease(a)), gz = lerp(D.doorZ + 6, D.doorZ + 1.3, ease(a));
      if (away > 0) { gx = lerp(D.doorX + 0.2, D.doorX + 8, away); gz = lerp(D.doorZ + 1.3, D.doorZ + 7, away); }
      place(leo, gx, 0.3, gz, away > 0 ? gx + 10 : D.doorX, away > 0 ? gz + 5 : D.doorZ - 5);
      leo.face(away > 0 ? "happy" : "neutral");
      if (a < 1 || away > 0) walk(leo, lt, 8, 0.6);
      if (away === 0 && reach < 0.6) { hold(leo, note, "armR", [0, -2.2, 0.5], [1.0 + 1.4 * reach, 0, 0]); leo.armR.rotation.x = -1.0 - 1.4 * reach; }
      else drop(note, D.doorX, 2.5, D.doorZ + 0.25);
      if (away === 0) leo.armR.rotation.x = -1.0 - 1.4 * Math.min(reach, 1) * (reach < 1 ? 1 : clamp(1 - (lt - 2.3) / 0.3));
      cam(lt, d, [D.doorX + 6, 3.8, D.doorZ + 11], [D.doorX + 5, 3.4, D.doorZ + 9], [D.doorX + 1, 2.2, D.doorZ + 1], [D.doorX + 2, 2.2, D.doorZ + 2]);
    },
    mine(lt, d, S) {
      const D = doors[2]; env("day", V(D.doorX, 0, D.doorZ));
      const rd = wordT(S, /^लिखा/), fr = wordT(S, /^दोस्त/);
      const turn = clamp((lt - (rd - 0.7)) / 0.5);
      place(kid, D.doorX, 0.3, D.doorZ + 2.0, D.doorX, D.doorZ - 10); idle(kid, lt);
      kid.root.rotation.y = Math.PI * (1 - ease(turn));
      if (turn < 0.5) { drop(note, D.doorX, 2.5, D.doorZ + 0.25); kid.face("shock"); kid.armR.rotation.x = lt > 0.8 ? -2.0 : 0; }
      else { hold(kid, note, "armR", [0.4, -2.2, 0.55], [1.25, 0, 0]); kid.armR.rotation.x = -1.25; kid.armR.rotation.z = 0.35; kid.headG.rotation.x = 0.25; kid.face(lt > fr ? "cry" : "shock"); }
      cam(lt, d, [D.doorX + 1.5, 4.8, D.doorZ + 13], [D.doorX + 0.6, 4.6, D.doorZ + 9], [D.doorX, 3.6, D.doorZ + 1.5], [D.doorX, 4.2, D.doorZ + 2]);
    },
    why(lt, d, S) {
      env("day", V(20, 0, -7));
      const nb = wordT(S, /^लियो/);
      place(leo, 20, SW, -7.2, 21.8, -3); idle(leo, lt); leo.face("sad", lt > nb && lt < nb + 1.2 && talkOn(lt * 0.5));
      if (lt > nb) { leo.armR.rotation.x = -1.9; leo.armR.rotation.z = -0.5; leo.headG.rotation.x = lt > nb + 1.5 ? 0.3 : 0; }
      place(kid, 23.2, SW, -5.6, 20, -7.2); idle(kid, lt, 1); kid.face("cry");
      cam(lt, d, [21.5, 4.2, 1.5], [21.5, 4, 0], [20.4, 2.6, -7.2], [20.6, 2.4, -7.2]);
    },
    read(lt, d, S) {
      env("day", V(G, 0, -8));
      place(kid, G, SW, -8.6, G, 20); idle(kid, lt); kid.face("determined", talkOn(lt));
      hold(kid, note, "armR", [0.4, -2.2, 0.55], [1.25, 0, 0]); kid.armR.rotation.x = -1.25; kid.armR.rotation.z = 0.35;
      place(leo, G - 2.4, SW, -8.6, G, -6); idle(leo, lt, 1); leo.face(lt > d * 0.6 ? "happy" : "shock");
      [[b1, -5, -4.5], [b2, 3.6, -4.2], [b3, 5.4, -6.2], [tf1, -6.2, -6.4], [tf3, 2.2, -3.2]].forEach(([c, dx, z], i) => {
        place(c, G + dx, SW, z, G - 1, -8.6); idle(c, lt, i); c.face(lt > d * 0.5 ? "sad" : "shock");
      });
      cam(lt, d, [G - 0.4, 4.4, 7], [G - 0.6, 4.2, 4], [G - 1, 3.2, -8.6], [G - 1.1, 3.4, -8.6]);
    },
    grow(lt, d, S) {
      env("day", V(G, 0, -8));
      const g = wordT(S, /^बढ़ने/), k = glowIn(lt, g - 0.2, Math.max(1.5, d - g - 0.8));
      leo.root.scale.setScalar(lerp(LEO_S, LEO_BIG, k));
      place(leo, G - 2.4, SW, -8.6, G, 20); idle(leo, lt, 1); leo.setGlow(lt > g - 0.2 ? 0.9 + 0.15 * Math.sin(lt * 6) : 0);
      leo.face(k > 0.4 ? "happy" : k > 0 ? "shock" : "neutral"); leo.armL.rotation.x = leo.armR.rotation.x = k > 0.05 ? -0.6 : 0;
      sparkle(up(leo, 2 + 4 * k), lt - g, 30);
      place(kid, G + 0.6, SW, -7.6, G - 2.4, -8.6); idle(kid, lt); kid.face(k > 0.3 ? "happy" : "shock"); kid.headG.rotation.x = -0.35 * k;
      [[b1, -5, -4.5], [b2, 3.6, -4.2], [b3, 5.4, -6.2], [tf1, -6.2, -6.4], [tf3, 2.2, -3.2]].forEach(([c, dx, z], i) => {
        place(c, G + dx, SW, z, G - 2.4, -8.6); idle(c, lt, i); c.face("shock"); c.headG.rotation.x = -0.3 * k;
      });
      cam(lt, d, [G - 0.5, 4.2, 8], [G - 0.5, 7.5, 15], [G - 2, 3.4, -8.6], [G - 2, 5.6, -8.6]);
    },
    ending(lt, d, S) {
      env("day", V(G, 0, -8));
      const endL = S.lineEnd - S.start;
      leo.root.scale.setScalar(LEO_BIG);
      place(leo, G - 2.4, SW, -8.6, G, 20); idle(leo, lt, 1); leo.face("happy"); leo.setGlow(0.6 + 0.1 * Math.sin(lt * 5));
      leo.armR.rotation.x = -2.6; leo.armR.rotation.z = 0.5;
      place(kid, G + 0.4, SW, -8.0, G - 1, 20); idle(kid, lt); kid.face("happy");
      kid.armL.rotation.x = -2.7; kid.armL.rotation.z = -0.4;
      sparkle(up(leo, 6), lt, 18);
      [[b1, -5, -4.5], [b2, 3.6, -4.2], [b3, 5.4, -6.2], [tf1, -6.2, -6.4], [tf3, 2.2, -3.2]].forEach(([c, dx, z], i) => { place(c, G + dx, SW, z, G - 1, -8.6); cheer(c, lt, i); });
      if (lt < endL + 0.4) cam(lt, endL + 0.4, [G - 0.8, 6, 15], [G - 0.8, 5.6, 12], [G - 1, 5, -8.6], [G - 1, 5, -8.6]);
      else cam(lt - endL - 0.4, d - endL - 0.4, [G - 0.8, 5.6, 12], [G, 16, 26], [G - 1, 5, -8.6], [G - 1, 2, -8.6]);
    },
  };
};
