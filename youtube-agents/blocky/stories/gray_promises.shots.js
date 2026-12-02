// Shots for story "gray_promises". Loaded by scene.html via work/shots.js.
window.makeShots = (T) => {
  const { THREE, env, place, walk, idle, cam, wordT, poof, sparkle, up, ease, clamp, lerp, camera, K, SCHOOL, STAGE, doors, plate, SW, BULLIES, talkOn } = T;
  const { kid, mom, leo, mayor, tf1, tf2, tf3, b1, b2, b3 } = T.chars;
  const GATE_WALK = () => { const g = CUES.shots.find((s) => s.id === "gate"); return g.end - g.start - 1.2; };
  return {
  _before() { mom.setGray(0.92); mayor.setGray(1); },
  town(lt, d, S) {
    env("day", new THREE.Vector3(0, 0, -4));
    place(tf1, -10 + 1.5 * lt, SW, -7.2, 100, -7.2); walk(tf1, lt, 7);
    place(tf2, 8 - 1.4 * lt, SW, -6.4, -100, -6.4); walk(tf2, lt + 1, 7);
    const gT = wordT(S, /^gray/i);
    place(tf3, 2 + 1.2 * lt, SW, -7.6, 100, -7.6); walk(tf3, lt + 0.5, 7);
    tf3.setGray(lt > gT ? 0.45 * ease((lt - gT) / 0.3) : 0); tf3.face(lt > gT ? "shock" : "happy");
    poof(up(tf3, 4.5), lt - gT);
    place(kid, -3 + 1.3 * lt, SW, 7.6, 100, 7.6); walk(kid, lt, 7); kid.face("neutral");
    cam(lt, d, [-2, 26, 40], [3, 6, 20], [0, 4, -10], [3, 3.5, -7]);
  },
  leo(lt, d, S) {
    env("day", new THREE.Vector3(20, 0, -7));
    const gT = wordT(S, /^gray/i), runIn = clamp(lt / 1.8);
    place(leo, lerp(10, 18.5, ease(runIn)), SW, -7, runIn < 1 ? 100 : 22, runIn < 1 ? -7 : 3);
    if (runIn < 1) walk(leo, lt, 12, 1.0); else idle(leo, lt);
    leo.setGray(lt > gT ? 0.4 * ease((lt - gT) / 0.3) : 0);
    leo.face(lt > gT ? "shock" : "happy", lt > 2 && lt < gT - 0.3 && talkOn(lt));
    poof(up(leo, 4.5), lt - gT);
    place(kid, 23, SW, -7.3, 18.5, -5); idle(kid, lt, 1); kid.face(lt > gT ? "neutral" : "determined");
    kid.armR.rotation.x = -1.2 + 0.08 * Math.sin(lt * 8); kid.armL.rotation.x = -1.0; kid.armL.rotation.z = 0.6;
    cam(lt, d, [20, 4.2, 9], [20.6, 4.6, 5.5], [20.5, 3.4, -7], [20.6, 3.8, -7]);
  },
  mayor(lt, d, S) {
    env("day", new THREE.Vector3(STAGE.x, 0, STAGE.z));
    place(mayor, STAGE.x, 1.6, STAGE.z - 0.5, STAGE.x, 50); idle(mayor, lt); mayor.setGray(1);
    mayor.armR.rotation.x = -1.4 - 0.4 * Math.max(0, Math.sin(lt * 3)); mayor.armR.rotation.z = 0.3; mayor.face("happy", talkOn(lt) && lt < d - 0.8);
    [[tf1, -5.2, 5], [tf2, -3, 7.5], [b3, 4.6, 6]].forEach(([c, dx, dz], i) => { place(c, STAGE.x + dx, 0, STAGE.z + dz, STAGE.x, STAGE.z); idle(c, lt, i); c.face("neutral"); });
    cam(lt, d, [STAGE.x + 1, 3, STAGE.z + 24], [STAGE.x + 0.5, 4.5, STAGE.z + 17], [STAGE.x, 6.2, STAGE.z], [STAGE.x, 6.6, STAGE.z]);
  },
  mom(lt, d, S) {
    const D = doors[2]; env("day", new THREE.Vector3(D.doorX, 0, D.doorZ));
    place(mom, D.doorX, 0.3, D.doorZ + 2.2, D.doorX + 1, D.doorZ + 20); idle(mom, lt); mom.face("happy");
    mom.armR.rotation.x = lt > 1 ? -2.6 + 0.3 * Math.sin(lt * 9) : 0; mom.armR.rotation.z = 0.4;
    place(kid, D.doorX - 3.4, 0, D.doorZ + 5.5, D.doorX, D.doorZ + 2); idle(kid, lt); kid.face("neutral");
    cam(lt, d, [D.doorX + 3, 3.8, D.doorZ + 21], [D.doorX + 2, 5.8, D.doorZ + 12], [D.doorX - 0.5, 4.2, D.doorZ + 2], [D.doorX, 5.4, D.doorZ + 2.2]);
  },
  school(lt, d, S) {
    env("day", new THREE.Vector3(SCHOOL.gateX, 0, -8));
    const kx = SCHOOL.gateX - 2.6;
    place(kid, kx, SW, -7.2, kx + 6, -4); idle(kid, lt); kid.face(lt > 2.5 ? "sad" : "neutral");
    kid.headG.rotation.x = lt > 2.5 ? 0.25 : 0;
    [[b1, 2.2, -5.6], [b2, 3.8, -7.3], [b3, 2.4, -8.7]].forEach(([c, dx, z], i) => {
      place(c, SCHOOL.gateX + dx, SW, z, kx, -7.2); c.face("laugh");
      c.body.position.y = Math.abs(Math.sin(lt * 9 + i)) * 0.15; c.body.rotation.x = -0.08 * Math.abs(Math.sin(lt * 9 + i));
      c.armR.rotation.x = -1.55; c.armL.rotation.x = -0.4 + 0.3 * Math.sin(lt * 9 + i); c.armL.rotation.z = -0.3;
    });
    cam(lt, d, [SCHOOL.gateX - 1, 4.4, 12], [SCHOOL.gateX - 0.6, 4.6, 8.5], [SCHOOL.gateX, 4, -7.4], [SCHOOL.gateX - 0.6, 4.3, -7.4]);
  },
  ahead(lt, d, S) {
    const kx = 30 + 1.7 * lt; env("day", new THREE.Vector3(kx - 5, 0, -7));
    place(kid, kx, SW, -7.6, 200, -7.6); walk(kid, lt, 8); kid.face("sad");
    place(mom, kx - 10, SW, -6.2, 200, -6.2); walk(mom, lt + 0.6, 6.5, 0.55); mom.face(lt > 3 ? "sad" : "neutral");
    cam(lt, d, [kx + 13, 4.8, -4.2], [kx + 11, 4.4, -4], [kx - 4, 3.6, -7], [kx - 4, 3.4, -7]);
  },
  plate(lt, d, S) {
    env("night", K.clone());
    const talking = lt > wordT(S, /^I'll/i) && lt < wordT(S, /^later/i) + 0.3 && talkOn(lt);
    place(mom, K.x - 5.2, 0, K.z, K.x, K.z); idle(mom, lt); mom.face(lt > 3.5 ? "happy" : "neutral", talking);
    place(kid, K.x + 5.2, 0, K.z, K.x, K.z); idle(kid, lt, 2); kid.face(lt > 3 ? "shock" : "neutral");
    const pushT = clamp((lt - wordT(S, /^pushed/i) + 0.2) / 1.4);
    plate.position.set(K.x + lerp(-2.4, 2.4, ease(pushT)), 2.88, K.z);
    const reach = pushT > 0 && pushT < 1 ? -1.0 - 0.3 * ease(pushT) : -0.2; mom.armR.rotation.x = reach; mom.armL.rotation.x = reach;
    cam(lt, d, [K.x + 11, 7, K.z + 4.5], [K.x + 9.5, 6.4, K.z + 3.6], [K.x - 3, 4.2, K.z], [K.x - 3, 4.4, K.z]);
  },
  never(lt, d, S) {
    env("night", K.clone());
    plate.position.set(K.x + 2.4, 2.88, K.z);
    place(mom, K.x - 5.2, 0, K.z, K.x + 10, K.z + 8); idle(mom, lt); mom.face("happy");
    poof(new THREE.Vector3(K.x - 5.2, 5.5, K.z), lt - wordT(S, /^gray/i), 1.1);
    place(kid, K.x + 5.2, 0, K.z, K.x, K.z); idle(kid, lt, 2); kid.face("neutral");
    cam(lt, d, [K.x - 1, 5.6, K.z + 8.5], [K.x - 2, 5.5, K.z + 7], [K.x - 5, 5.0, K.z], [K.x - 5.2, 5.2, K.z]);
  },
  listen(lt, d, S) {
    env("night", K.clone());
    plate.position.set(K.x + 2.4, 2.88, K.z);
    place(kid, K.x + 5.2, 0, K.z, K.x - 3, K.z + 8); idle(kid, lt, 2); kid.face("sad"); kid.headG.rotation.y = 0.1 * Math.sin(lt);
    place(mom, K.x - 5.2, 0, K.z, K.x, K.z); idle(mom, lt);
    cam(lt, d, [K.x + 2.3, 5.2, K.z + 5.6], [K.x + 3.2, 5.0, K.z + 4.4], [K.x + 5, 4.9, K.z], [K.x + 5.1, 4.9, K.z]);
  },
  promises(lt, d, S) {
    env("night", K.clone());
    const g1 = wordT(S, /^gray/i, 0), g2 = wordT(S, /^gray/i, 1), g3 = wordT(S, /^gray/i, 2);
    const seg = lt < g1 + 0.45 ? 0 : lt < g2 + 0.45 ? 1 : 2;
    const segStart = [0, g1 + 0.45, g2 + 0.45][seg], segEnd = [g1 + 0.45, g2 + 0.45, d][seg], st = lt - segStart, sd = segEnd - segStart;
    plate.position.set(K.x + 2.4, 2.88, K.z);
    if (seg === 0) {
      place(mom, K.x + 4, 0, K.z - 7.2, K.x + 4, K.z - 20); idle(mom, lt); mom.armL.rotation.x = -1.1 + 0.15 * Math.sin(lt * 6); mom.armR.rotation.x = -1.1 - 0.15 * Math.sin(lt * 6); mom.headG.rotation.x = 0.2;
      mom.face("neutral"); poof(new THREE.Vector3(K.x + 4, 6, K.z - 7.2), lt - g1, 1.1);
      cam(st, sd, [K.x - 4, 6.5, K.z + 2], [K.x - 2.5, 6.8, K.z], [K.x + 4, 5, K.z - 8], [K.x + 4, 5.2, K.z - 8]);
    } else if (seg === 1) {
      place(mom, K.x - 7, 0, K.z - 8.5, K.x - 7, K.z - 20); idle(mom, lt); mom.face("sad"); mom.headG.rotation.x = -0.1;
      poof(new THREE.Vector3(K.x - 7, 6, K.z - 8.5), lt - g2, 1.1);
      cam(st, sd, [K.x - 0.5, 6.4, K.z + 4.5], [K.x - 1.5, 6.2, K.z + 3], [K.x - 7, 5, K.z - 9], [K.x - 7, 5.4, K.z - 9]);
    } else {
      place(mom, K.x - 5.2, 0, K.z, K.x + 4, K.z + 8); idle(mom, lt); mom.face("happy", lt < g3 - 0.3 && talkOn(lt));
      poof(new THREE.Vector3(K.x - 5.2, 6.4, K.z), lt - g3, 1.2);
      cam(st, sd, [K.x - 1, 5.6, K.z + 8.5], [K.x - 2, 5.5, K.z + 7], [K.x - 5.2, 5.0, K.z], [K.x - 5.2, 5.2, K.z]);
    }
  },
  hug(lt, d, S) {
    env("night", K.clone());
    plate.position.set(K.x + 2.4, 2.88, K.z);
    const mx = K.x - 3, hz = K.z + 6, run = ease(clamp(lt / 1.1)), kx = mx + 2.0, kz = hz + 0.5;
    place(mom, mx, 0, hz, mx, hz + 20); idle(mom, lt); mom.face(lt > 1.3 ? "happy" : "shock");
    if (run < 1) { place(kid, lerp(K.x + 7, kx, run), 0, lerp(hz + 2, kz, run), kx - 5, kz); walk(kid, lt, 11, 0.9); }
    else {
      place(kid, kx, 0, kz, kx - 0.6, kz + 20); idle(kid, lt);
      kid.armL.rotation.x = -0.5; kid.armL.rotation.z = -0.9; kid.armR.rotation.x = -1.1; kid.armR.rotation.z = -0.7; kid.headG.rotation.z = 0.18;
      mom.armR.rotation.z = 1.05; mom.armR.rotation.x = -0.2; mom.headG.rotation.z = -0.15;
    }
    kid.face("cry");
    cam(lt, d, [mx + 1.5, 5.8, hz + 15], [mx + 1, 5.3, hz + 11], [mx + 1, 4.4, hz], [mx + 1, 4.6, hz]);
  },
  gate(lt, d, S) {
    const z = -6.3, walkT = Math.min(lt, d - 1.2), x = SCHOOL.gateX - 8 + 1.3 * walkT; env("day", new THREE.Vector3(x, 0, z));
    place(kid, x, SW, z, x + 100, z); place(mom, x - 2.9, SW, z + 0.1, x + 100, z + 0.1);
    if (lt < d - 1.2) { walk(kid, lt, 7); walk(mom, lt + 0.3, 6, 0.5); }
    kid.armL.rotation.x = 0; kid.armL.rotation.z = -0.35; mom.armR.rotation.x = 0; mom.armR.rotation.z = 0.3;
    kid.face("determined"); mom.face("happy");
    const laughT = wordT(S, /^laughed/i) - 0.8;
    BULLIES.forEach(([c, bx, bz], i) => {
      place(c, bx, SW, bz, x, z); c.face(lt > laughT ? "laugh" : "neutral");
      if (lt > laughT) { c.body.position.y = Math.abs(Math.sin(lt * 9 + i)) * 0.15; c.armR.rotation.x = -1.55; }
    });
    cam(lt, d, [x + 2, 4.6, 13], [x + 1.5, 4.8, 11.5], [x - 1.4, 3.9, -7], [x - 1, 4.1, -7.2]);
  },
  honest(lt, d, S) {
    const z = -6.3, x = SCHOOL.gateX - 8 + 1.3 * GATE_WALK(); env("day", new THREE.Vector3(x, 0, z));
    const sT = wordT(S, /^single/i), endL = S.lineEnd - S.start;
    place(kid, x, SW, z, x + 5, z + 4); idle(kid, lt); kid.face(lt < sT ? "determined" : "happy", lt < sT - 0.2 && talkOn(lt));
    place(mom, x - 2.9, SW, z + 0.1, x + 4, z + 6); idle(mom, lt, 1); mom.face(lt > sT ? "happy" : "neutral");
    kid.armL.rotation.z = -0.35; mom.armR.rotation.z = 0.3;
    mom.setGray(lerp(0.92, 0.2, ease((lt - sT) / 2.2)));
    sparkle(new THREE.Vector3(x - 2.9, 3.5, z + 0.1), lt - sT);
    BULLIES.forEach(([c, bx, bz], i) => { place(c, bx, SW, bz, x, z); idle(c, lt, i); c.face(lt > sT ? "shock" : "neutral"); });
    if (lt < endL) cam(lt, endL, [x + 1.5, 4.6, 10.5], [x + 0.5, 4.8, 9], [x - 1.2, 4.4, z], [x - 1.4, 4.8, z]);
    else cam(lt - endL, d - endL, [x + 0.5, 4.8, 9], [x + 1, 13, 22], [x - 1.4, 4.8, z], [x - 1, 5, z]);
  },
  };
};
