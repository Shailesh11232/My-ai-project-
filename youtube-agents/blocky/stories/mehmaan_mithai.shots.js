// Shots for story "mehmaan_mithai" (Hindi family comedy, no magic). Loaded by scene.html via work/shots.js.
// Cast: mom (host), leo = little brother Golu (syrup on face), grandpa (barfi on moustache), tf1 + tf2 = guests, kid = narrator.
// Sets: night kitchen (K) and the night street door of house doors[3].
window.makeShots = (T) => {
  const { THREE, env, place, walk, idle, cam, wordT, sparkle, poof, up, ease, clamp, lerp, camera, K, doors, plate, talkOn, nightLamp, fx, at, box, mat } = T;
  const { kid, mom, leo, tf1, tf2, grandpa } = T.chars;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const scene = window.__scene;
  const KX = K.x, KZ = K.z, GOLU_S = 0.72;
  const D = doors[2]; // the family's front gate (street side, no street lamp in front)
  const W = (S, re, d, frac, n = 0) => { const t = wordT(S, re, n); return t > 1e8 ? d * frac : t; };

  // ---------- props ----------
  // empty plate: hide the sweets that scene.html puts on it, add a few crumbs
  const crumbs = new THREE.Group();
  [[0.3, 0.17, 0.2], [-0.35, 0.17, -0.1], [0.05, 0.17, -0.4]].forEach(([x, y, z]) => crumbs.add(at(box(0.14, 0.08, 0.12, mat(0xf3e2b8), 0.03), x, y, z)));
  plate.add(crumbs);
  const syrupM = mat(0xe8960f, { roughness: 0.12, emissive: 0x7a3a00, emissiveIntensity: 0.35 });
  const syrup = new THREE.Group(); // on Golu's face (child of leo.headG)
  syrup.add(at(box(0.5, 0.16, 0.06, syrupM, 0.05), 0.12, 0.36, 0.68));
  syrup.add(at(box(0.12, 0.34, 0.06, syrupM, 0.05), 0.3, 0.18, 0.68));
  syrup.add(at(box(0.22, 0.14, 0.06, syrupM, 0.05), -0.32, 0.46, 0.66));
  leo.headG.add(syrup);
  const barfiM = mat(0xf6e7c3, { roughness: 0.45 });
  const crumb = new THREE.Group(); // barfi piece on grandpa's moustache (child of grandpa.headG)
  crumb.add(at(box(0.36, 0.24, 0.26, barfiM, 0.05), 0.26, 0.42, 0.78));
  crumb.add(at(box(0.36, 0.03, 0.26, mat(0xd9dde3, { metalness: 0.8, roughness: 0.25 }), 0), 0.26, 0.55, 0.78));
  grandpa.headG.add(crumb);
  const barfi = new THREE.Group(); // one barfi in grandpa's hand
  barfi.add(at(box(0.6, 0.3, 0.45, barfiM, 0.06), 0, 0, 0));
  barfi.add(at(box(0.6, 0.03, 0.45, mat(0xd9dde3, { metalness: 0.8, roughness: 0.25 }), 0), 0, 0.17, 0));
  scene.add(barfi);
  const sweat = new THREE.Group(); // mom's sweat drops (child of mom.headG)
  const sweatM = mat(0x8fd3ff, { roughness: 0.1, emissive: 0x2a7bd6, emissiveIntensity: 0.5 });
  [[0.85, 0.95, 0.3], [-0.86, 0.75, 0.3], [0.5, 1.2, 0.62], [-0.45, 1.05, 0.66]].forEach(([x, y, z]) => sweat.add(at(box(0.24, 0.38, 0.2, sweatM, 0.09), x, y, z)));
  mom.headG.add(sweat);
  const post = new THREE.Group(); // gate pillar with the doorbell
  post.add(at(box(0.9, 4.8, 0.9, mat(0xb5523b, { roughness: 0.8 }), 0.06), 0, 2.4, 0));
  post.add(at(box(1.1, 0.25, 1.1, mat(0xe9e4dc), 0.05), 0, 4.9, 0));
  post.add(at(box(0.5, 0.7, 0.12, mat(0xf2f2f2), 0.05), 0, 4.2, 0.5));
  post.add(at(box(0.24, 0.24, 0.14, mat(0xffcc33, { emissive: 0xffaa00, emissiveIntensity: 0.8 }), 0.1), 0, 4.2, 0.56));
  scene.add(post);

  // sweets box (mithai dabba) with hinged lid and mom's handwritten label
  const labelTex = (() => {
    const c = document.createElement("canvas"); c.width = 512; c.height = 200; const g = c.getContext("2d");
    g.fillStyle = "#fff6c9"; g.fillRect(0, 0, 512, 200); g.strokeStyle = "#e0c060"; g.lineWidth = 8; g.strokeRect(4, 4, 504, 192);
    g.fillStyle = "#1b3fa8"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = 'bold 78px "Nirmala UI", "Mangal", FreeSans, sans-serif'; g.fillText("दादाजी से", 256, 66);
    g.fillText("छुपाना!", 256, 148);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
  })();
  const dabba = new THREE.Group();
  const redM = mat(0xc8203c, { roughness: 0.4 }), goldM = mat(0xf2c14e, { metalness: 0.6, roughness: 0.3 });
  dabba.add(at(box(2.2, 0.8, 1.5, redM, 0.06), 0, 0.4, 0));
  dabba.add(at(box(2.24, 0.14, 1.54, goldM, 0.03), 0, 0.12, 0));
  const label = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 0.6), new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.8, emissive: 0xffffff, emissiveMap: labelTex, emissiveIntensity: 0.35 }));
  at(label, 0, 0.42, 0.765); dabba.add(label);
  const inside = new THREE.Group(); // barfi rows inside (visible when the lid is open)
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) inside.add(at(box(0.55, 0.12, 0.5, barfiM, 0.04), -0.65 + i * 0.65, 0.78, -0.33 + j * 0.62));
  dabba.add(inside);
  const lid = new THREE.Group(); at(lid, 0, 0.82, -0.77); dabba.add(lid); // hinge at the back top edge
  lid.add(at(box(2.3, 0.18, 1.6, goldM, 0.05), 0, 0.09, 0.79));
  lid.add(at(box(0.3, 0.2, 1.62, redM, 0.02), 0, 0.1, 0.79));
  scene.add(dabba);

  const hold = (c, prop, off, rot = [0, 0, 0], arm = "armR") => { c[arm].add(prop); prop.position.set(...off); prop.rotation.set(...rot); prop.visible = true; };
  const drop = (prop, x, y, z, ry = 0) => { scene.add(prop); prop.position.set(x, y, z); prop.rotation.set(0, ry, 0); prop.visible = true; };
  const kitchen = () => env("night", K.clone());
  const lampK = scene.children.find((o) => o.isPointLight && o.color.getHex() === 0xffe0bd); // kitchen ceiling lamp
  const street = () => { env("night", V(D.doorX, 0, D.doorZ)); nightLamp.position.set(D.doorX + 3, 8, -3); nightLamp.intensity = 30; };
  const gatePost = () => { drop(post, D.doorX + 2.2, 0, -11.5); };
  const shockPose = (c) => { c.armL.rotation.x = c.armR.rotation.x = -0.9; c.armL.rotation.z = -0.5; c.armR.rotation.z = 0.5; };
  const cheeks = (c) => { c.armL.rotation.x = c.armR.rotation.x = -2.5; c.armL.rotation.z = 0.55; c.armR.rotation.z = -0.55; }; // hands to face
  const laugh = (c, lt, i = 0) => { c.face("laugh"); c.body.position.y = Math.abs(Math.sin(lt * 9 + i)) * 0.14; c.armL.rotation.x = -0.4 + 0.3 * Math.sin(lt * 9 + i); c.body.rotation.x = -0.08; };
  const pop = (lt, t0) => (lt < t0 ? 1 : 1 + 0.14 * Math.exp(-(lt - t0) * 5) * Math.sin((lt - t0) * 18));

  return {
    _before() {
      leo.root.scale.setScalar(GOLU_S);
      plate.scale.setScalar(1); plate.rotation.set(0, 0, 0);
      for (let i = 1; i <= 3; i++) plate.children[i].visible = false; // the plate is EMPTY in this story
      for (const p of [syrup, crumb, barfi, sweat, post, dabba]) p.visible = false;
      scene.add(barfi); scene.add(dabba);
      lid.rotation.set(0, 0, 0); inside.visible = false;
    },

    // 1. HOOK: mom holds up the empty plate, mom + kid in shock (medium two-shot, push-in)
    empty_plate(lt, d, S) {
      kitchen();
      const mx = KX - 0.6, mz = KZ - 3.4;
      place(mom, mx, 0, mz, mx + 0.5, KZ + 20); idle(mom, lt); mom.face("shock");
      mom.armL.rotation.x = mom.armR.rotation.x = -1.2; mom.armL.rotation.z = 0.15; mom.armR.rotation.z = -0.15;
      const shake = lt < 0.5 ? 0.06 * Math.sin(lt * 40) : 0.015 * Math.sin(lt * 9);
      plate.scale.setScalar(1.0); plate.position.set(mx + shake, 3.55, mz + 2.15); plate.rotation.set(1.15, 0, 0);
      place(kid, KX + 1.8, 0, KZ - 3.0, KX + 1, KZ + 20); idle(kid, lt, 1); kid.face("shock"); shockPose(kid); kid.armL.rotation.z = -0.3; kid.armR.rotation.z = 0.08;
      kid.body.position.y = lt < 0.35 ? 0.25 * Math.sin(lt * 9) : 0;
      cam(lt, d, [KX + 0.6, 6.6, KZ + 17.8], [KX + 0.6, 6.3, KZ + 16.2], [KX + 0.6, 4.1, KZ - 3], [KX + 0.6, 4.2, KZ - 3]);
    },

    // 2. mom glares at little Golu, syrup on his face
    golu_blame(lt, d, S) {
      kitchen();
      const ch = W(S, /^चाशनी/, d, 0.6);
      const gx = KX + 1.5, gz = KZ + 4.4, mx = KX - 1.4, mz = KZ + 3.0;
      place(leo, gx, 0, gz, gx - 2.5, gz + 20); idle(leo, lt); syrup.visible = true;
      leo.face(lt > ch ? "shock" : "neutral"); leo.headG.rotation.x = -0.1;
      place(mom, mx, 0, mz, gx + 2, gz + 8); idle(mom, lt, 1); mom.face("determined", true);
      mom.armR.rotation.x = -1.45; mom.armR.rotation.z = 0.35; mom.armL.rotation.x = -0.2; mom.armL.rotation.z = -0.5; mom.headG.rotation.x = 0.15;
      plate.position.set(KX - 2.4, 2.88, KZ);
      cam(lt, d, [KX + 0.1, 5.0, KZ + 19.5], [KX + 0.4, 4.4, KZ + 16.5], [KX + 0.1, 4.0, gz], [KX + 0.4, 3.7, gz]);
    },

    // 3. Golu cries holding the licked plate; then "who ate it?"
    golu_cry(lt, d, S) {
      kitchen();
      const q0 = W(S, /^खाई/, d, 0.75);
      const gx = KX + 0.3, gz = KZ + 4.8;
      place(leo, gx, 0, gz, gx, gz + 20); idle(leo, lt); syrup.visible = true;
      leo.face("cry", lt < q0 - 0.4 && talkOn(lt)); leo.body.position.y = Math.abs(Math.sin(lt * 10)) * 0.04;
      leo.armL.rotation.x = leo.armR.rotation.x = -1.2; leo.armL.rotation.z = 0.15; leo.armR.rotation.z = -0.15;
      plate.position.set(gx, 2.2, gz + 1.3); plate.rotation.set(1.2, 0, 0); plate.scale.setScalar(0.7);
      place(mom, KX - 3.2, 0, KZ + 3.0, gx, gz); idle(mom, lt, 1); mom.face(lt > q0 ? "shock" : "neutral");
      place(kid, KX + 3.5, 0, KZ + 3.2, gx, gz); idle(kid, lt, 2); kid.face(lt > q0 ? "shock" : "sad");
      if (lt > q0) { kid.armR.rotation.x = -2.3; kid.armR.rotation.z = -0.6; mom.armR.rotation.x = -2.2; mom.armR.rotation.z = -0.4; }
      cam(lt, d, [KX + 0.3, 3.9, KZ + 13], [KX + 0.3, 5.6, KZ + 22], [gx, 3.0, gz], [KX + 0.2, 3.9, gz - 1]);
    },

    // 4. grandpa walks in, barfi on his moustache (comic reveal + scale pop)
    dadaji_crumb(lt, d, S) {
      kitchen();
      const b = W(S, /^बर्फी/, d, 0.4), walkEnd = Math.max(0.8, b - 0.35), k = clamp(lt / walkEnd);
      const gx = lerp(KX + 8.5, KX + 1.6, ease(k)), gz = KZ + 4.2;
      place(grandpa, gx, 0, gz, k < 1 ? gx - 10 : gx - 0.3, k < 1 ? gz + 3 : gz + 20); crumb.visible = true;
      if (k < 1) walk(grandpa, lt, 6, 0.5); else idle(grandpa, lt);
      grandpa.face(lt < b ? "happy" : "neutral"); grandpa.root.scale.setScalar(1.1 * pop(lt, b));
      if (lt > b) { grandpa.armL.rotation.x = -0.3; grandpa.headG.rotation.z = 0.08 * Math.sin(lt * 3); }
      poof(up(grandpa, 7.2), lt - b, 0.3);
      place(mom, KX - 3.0, 0, KZ + 3.4, gx, gz); idle(mom, lt, 1); mom.face(lt > b ? "shock" : "neutral");
      if (lt > b) shockPose(mom);
      if (lt < b) cam(lt, b, [KX + 0.5, 5.4, KZ + 20], [KX + 1.0, 5.2, KZ + 18], [KX + 0.5, 4.2, gz], [KX + 1.2, 4.4, gz]);
      else cam(lt - b, Math.min(0.9, d - b), [KX + 1.4, 5.6, KZ + 13], [KX + 1.6, 5.8, KZ + 11.6], [KX + 1.4, 4.6, gz], [KX + 1.6, 5.0, gz]);
    },

    // 5. grandpa: "I am a guest too" -> doorbell rings (cut to the street gate)
    doorbell(lt, d, S) {
      const g = W(S, /^घंटी/, d, 0.8), cut = g - 0.25;
      if (lt < cut) {
        kitchen();
        place(grandpa, KX + 1.8, 0, KZ + 4.0, KX + 1.2, KZ + 20); idle(grandpa, lt); crumb.visible = true; grandpa.root.scale.setScalar(1.1);
        grandpa.face("happy", lt > 0.6 && lt < cut - 0.5 && talkOn(lt)); grandpa.armL.rotation.x = grandpa.armR.rotation.x = -0.45; grandpa.armL.rotation.z = 0.25; grandpa.armR.rotation.z = -0.25; grandpa.body.rotation.x = -0.06;
        place(mom, KX - 2.2, 0, KZ + 3.0, KX + 2, KZ + 10); idle(mom, lt, 1); mom.face("shock"); mom.armL.rotation.z = -0.4; mom.armR.rotation.z = 0.4; mom.armL.rotation.x = mom.armR.rotation.x = -0.3;
        place(leo, KX - 0.3, 0, KZ + 6.0, KX + 1.8, KZ + 9); idle(leo, lt, 2); syrup.visible = true; leo.face("neutral");
        cam(lt, cut, [KX - 0.2, 5.6, KZ + 23], [KX - 0.2, 5.4, KZ + 21], [KX - 0.2, 4.0, KZ + 4], [KX - 0.2, 4.1, KZ + 4]);
      } else {
        street(); const st = lt - cut;
        gatePost();
        place(tf2, D.doorX + 4.6, 0, -10.7, D.doorX + 4.0, 6); idle(tf2, lt); tf2.face("happy");
        tf2.armL.rotation.z = -1.45 - 0.08 * Math.max(0, Math.sin(st * 14)); tf2.armL.rotation.x = -0.15;
        place(tf1, D.doorX + 6.6, 0, -10.0, D.doorX + 4, 6); idle(tf1, lt, 1); tf1.face("happy");
        tf1.armL.rotation.x = tf1.armR.rotation.x = -0.75; hold(tf1, dabba, [-1.5, -2.0, 0.55], [0.75, Math.PI, 0]);
        poof(V(D.doorX + 2.2, 4.4, -10.8), st - 0.15, 0.3);
        cam(st, d - cut, [D.doorX + 4.5, 5.6, 9], [D.doorX + 4.5, 5.3, 7.5], [D.doorX + 4.3, 3.6, -10.6], [D.doorX + 4.3, 3.7, -10.6]);
      }
    },

    // 6. mom comes out to the gate sweating; guests present a sweets box
    guests_box(lt, d, S) {
      street(); gatePost();
      const bx = W(S, /^डिब्बा/, d, 0.7);
      place(mom, D.doorX + 0.4, 0, -11.4, D.doorX + 2, 4); idle(mom, lt); sweat.visible = true;
      mom.face(lt < bx ? "shock" : "happy"); sweat.position.y = -0.15 * ((lt * 1.5) % 1);
      if (lt < bx) { shockPose(mom); } else { mom.armL.rotation.x = mom.armR.rotation.x = -1.0; mom.armL.rotation.z = 0.3; mom.armR.rotation.z = -0.3; }
      place(tf1, D.doorX + 2.8, 0, -9.9, D.doorX + 1.8, 8); idle(tf1, lt, 1); tf1.face("happy");
      const lift = ease(clamp((lt - bx + 0.6) / 0.6));
      tf1.armL.rotation.x = tf1.armR.rotation.x = lerp(-0.7, -1.0, lift);
      hold(tf1, dabba, [-1.5, -2.0, 0.55], [lerp(0.7, 1.0, lift), Math.PI, 0]);
      place(tf2, D.doorX + 4.9, 0, -10.7, D.doorX + 1, 4); idle(tf2, lt, 2); tf2.face("happy", lt < bx && talkOn(lt));
      tf2.armR.rotation.x = -2.4 + 0.3 * Math.sin(lt * 8); tf2.armR.rotation.z = 0.4;
      sparkle(up(tf1, 3.2), lt - bx, 14);
      cam(lt, d, [D.doorX + 2.4, 5.8, 10.5], [D.doorX + 2.4, 5.5, 8.5], [D.doorX + 2.4, 3.8, -10.6], [D.doorX + 2.4, 4.0, -10.6]);
    },

    // 7. close on the box label: mom's own handwriting "दादाजी से छुपाना!"
    box_label(lt, d, S) {
      kitchen();
      const l = W(S, /^लिखावट/, d, 0.35);
      drop(dabba, KX + 0.3, 2.85, KZ + 1.6);
      place(mom, KX + 0.1, 0, KZ - 3.4, KX + 0.3, KZ + 20); idle(mom, lt); mom.face(lt > l ? "shock" : "neutral");
      if (lt > l) shockPose(mom);
      sparkle(V(KX + 0.3, 4.6, KZ + 0.6), lt - l, 10);
      cam(lt, d, [KX + 0.6, 5.6, KZ + 11.5], [KX + 0.3, 5.4, KZ + 9.6], [KX + 0.3, 3.6, KZ + 0.5], [KX + 0.3, 3.6, KZ + 0.5]);
    },

    // 8. sting: relief on mom + guests, then reveal grandpa who already opened the lid
    dadaji_sting(lt, d, S) {
      kitchen(); if (lampK) lampK.intensity = 110; // env() resets it to 260 every frame; dimmer so grandpa's face is not washed out
      const r = W(S, /^ढक्कन/, d, 0.6), rev = r - 0.6;
      drop(dabba, KX + 3.0, 2.85, KZ - 1.6, 0);
      lid.rotation.x = -2.9; inside.visible = true;
      place(grandpa, KX + 3.2, 0, KZ - 4.6, KX + 2.8, KZ + 20); crumb.visible = true; grandpa.root.scale.setScalar(1.1 * pop(lt, rev + 0.4));
      laugh(grandpa, lt); grandpa.armR.rotation.x = -1.6 - 0.15 * Math.abs(Math.sin(lt * 4)); grandpa.armR.rotation.z = -0.2;
      hold(grandpa, barfi, [0.2, -2.15, 0.3], [0, 0, 0]);
      place(mom, KX - 2.0, 0, KZ + 3.0, KX - 2, KZ + 14); idle(mom, lt, 1);
      place(tf1, KX - 6.6, 0, KZ + 2.2, KX - 4, KZ + 14); idle(tf1, lt, 2);
      place(tf2, KX - 4.3, 0, KZ + 2.6, KX - 4, KZ + 14); idle(tf2, lt, 3);
      place(kid, KX + 5.4, 0, KZ + 1.6, KX + 2, KZ - 1); idle(kid, lt, 3);
      if (lt < rev) { mom.face("happy", talkOn(lt)); tf1.face("happy"); tf2.face("happy"); kid.face("neutral"); mom.armL.rotation.x = mom.armR.rotation.x = -0.6; }
      else {
        mom.face("shock"); shockPose(mom); tf1.face("shock"); tf2.face("shock"); kid.face("laugh"); kid.body.position.y = Math.abs(Math.sin(lt * 9)) * 0.14;
      }
      sparkle(V(KX + 3.0, 4.6, KZ - 1.6), lt - rev, 12);
      if (lt < rev) cam(lt, rev, [KX - 4.3, 5.6, KZ + 24], [KX - 4.2, 5.4, KZ + 22.5], [KX - 4.3, 4.2, KZ + 2.4], [KX - 4.2, 4.2, KZ + 2.4]);
      else cam(lt - rev, d - rev, [KX + 3.1, 6.6, KZ + 9.6], [KX + 3.1, 6.5, KZ + 8.0], [KX + 3.1, 4.3, KZ - 3], [KX + 3.1, 4.2, KZ - 3]);
    },
  };
};
