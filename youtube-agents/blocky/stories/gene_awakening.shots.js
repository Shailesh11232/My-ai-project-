// Choreography for the Gene Awakening series (gene_awakening_p1 ... p5, 9:16 Reels, one shared file).
// Places: the Awakening Test stage in front of the school (x = 130), the Rathod tea stall on the main street (x = -12),
// a classroom built here (z = 900), the family kitchen (K, z = 300) and the open field behind the houses for night
// training. Every shot is a pure function of lt (seconds into the shot); cameras are framed for portrait.
window.makeShots = (T) => {
  const { THREE, env, place, walk, idle, cam, wordT, sparkle, poof, ease, clamp, lerp, K, talkOn, nightLamp, fx, at, box, mat,
          character, glowMat, beam, bolt, ring, swirl, canvasTex, textTex, scene, camera, lights } = T;
  const { tf1, tf2, tf3, b1, b2, b3, leo } = T.chars;
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const PART = Math.max(1, (+((window.CUES.endCard || "").match(/\d+/) || [2])[0]) - 1);
  const FONT = `"Arial Black", Impact, "Noto Sans", "Noto Sans Devanagari", sans-serif`;
  const PURPLE = 0x9b4dff;

  // ---------- cast ----------
  const UNI = { shirt: 0xf2f2f2, pants: 0x1f2a44 };   // school uniform
  const arjun = character({ skin: 0xc89064, ...UNI, hair: 0x141414, scale: 1.15 });
  const vikram = character({ skin: 0xe9c09a, shirt: 0x1c1c1c, pants: 0x1f2a44, hair: 0x4a2a12, scale: 1.22 });
  const kavya = character({ skin: 0xf0c49a, ...UNI, hair: 0x1a1008, hairStyle: "long", scale: 1.1 });
  const anaya = character({ skin: 0xc89064, shirt: 0xff7ab8, pants: 0xff7ab8, hair: 0x141414, hairStyle: "bun", scale: 0.82 });
  const dev = character({ skin: 0xb07a50, shirt: 0x8a6a4a, pants: 0xe8e0d0, hair: 0xdedede, hairStyle: "grandpa", scale: 1.1, shoes: 0x3b2a1e });
  const maa = character({ skin: 0xc89064, shirt: 0x2f9e7a, pants: 0x2f9e7a, hair: 0x141414, hairStyle: "long", scale: 1.1 });
  const teacher = character({ skin: 0xe0b48a, shirt: 0x6a8caf, pants: 0x3a3a3a, hair: 0x555555, scale: 1.18 });
  const studs = [
    character({ skin: 0xf0c49a, ...UNI, hair: 0x2a1a10, scale: 1.1 }), character({ skin: 0x8d5a3b, ...UNI, hair: 0x111111, hairStyle: "long", scale: 1.08 }),
    character({ skin: 0xd9a476, ...UNI, hair: 0x111111, scale: 1.12 }), character({ skin: 0xf6d2ad, ...UNI, hair: 0x6b4423, hairStyle: "bun", scale: 1.05 }),
    character({ skin: 0xa86b45, ...UNI, hair: 0x111111, hairStyle: "cap", scale: 1.1 }), character({ skin: 0xe8b88c, ...UNI, hair: 0x3a2a1a, scale: 1.14 }),
  ];
  const CROWD = [...studs, tf1, tf2, tf3, b1, b2, b3, leo];
  // the rift monster: a hulking, horned shadow beast with red eyes and claws
  const monster = character({ skin: 0x2b1640, shirt: 0x341a4d, pants: 0x1d0f2e, hair: 0x111111, hairStyle: "none", scale: 2.1, shoes: 0x120818 });
  monster.faceMat.visible = false;
  { const eye = glowMat(0xff2244, 3), hm = mat(0x1a0d26, { roughness: 0.4, metalness: 0.3 });
    for (const sx of [-0.32, 0.32]) monster.headG.add(at(new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.16, 0.06), eye), sx, 0.72, 0.68));
    for (const sx of [-1, 1]) { const h = new THREE.Mesh(new THREE.ConeGeometry(0.22, 1.0, 6), hm); at(h, sx * 0.55, 1.45, 0); h.rotation.z = -sx * 0.45; monster.headG.add(h); }
    for (const a of [monster.armL, monster.armR]) for (const dx of [-0.3, 0, 0.3]) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.8, 5), hm); at(c, dx, -2.3, 0.3); c.rotation.x = Math.PI; a.add(c); }
    for (let k = 0; k < 4; k++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.9, 5), hm); at(sp, 0, 2.4 + k * 0.6, -0.65); sp.rotation.x = -0.9; monster.body.add(sp); }
    monster.body.add(at(box(1.4, 0.3, 0.2, glowMat(0xff2244, 1.5), 0.05), 0, 4.35, 0.62)); }
  // Kavya's golden eagle wings (hidden until her gene wakes)
  const wings = new THREE.Group(); { const wm = glowMat(0xffd36b, 1.6); for (const sx of [-1, 1]) { const w = new THREE.Group(); w.add(at(box(3.2, 1.3, 0.12, wm, 0.06), sx * 1.6, 0, 0)); w.add(at(box(2.2, 0.9, 0.1, wm, 0.05), sx * 2.6, -0.8, 0)); w.rotation.z = sx * 0.35; wings.add(w); } at(wings, 0, 3.7, -0.6); kavya.body.add(wings); }
  // Dev Baba's shawl and the hunter crest under it
  const shawl = at(box(2.4, 0.9, 1.3, mat(0x5a3a26), 0.2), 0, 3.75, 0); dev.body.add(shawl);
  const crest = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshStandardMaterial({ map: canvasTex(256, 256, (g) => {
    g.fillStyle = "#c9ced6"; g.beginPath(); g.moveTo(128, 10); g.lineTo(236, 50); g.lineTo(216, 170); g.lineTo(128, 246); g.lineTo(40, 170); g.lineTo(20, 50); g.closePath(); g.fill();
    g.lineWidth = 12; g.strokeStyle = "#5b6470"; g.stroke(); g.strokeStyle = "#7a1520"; g.lineWidth = 16; g.lineCap = "round";
    for (const dx of [-40, 0, 40]) { g.beginPath(); g.moveTo(108 + dx, 70); g.lineTo(148 + dx, 190); g.stroke(); } }), transparent: true, metalness: 0.6, roughness: 0.3 }));
  at(crest, 0, 3.15, 0.53); dev.body.add(crest);

  // ---------- sets ----------
  const STG = { x: 130, z: 2 };   // the Awakening Test stage in front of the school gate
  const screenTex = (lines, col = "#7fe8ff") => canvasTex(1024, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "#06122a"); gr.addColorStop(1, "#0b2344"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = col; g.lineWidth = 10; g.strokeRect(14, 14, w - 28, h - 28); g.globalAlpha = 0.12; g.fillStyle = col; for (let y = 0; y < h; y += 8) g.fillRect(0, y, w, 2); g.globalAlpha = 1;
    g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = col;
    lines.forEach(([txt, size, y]) => { g.font = `900 ${size}px ${FONT}`; g.fillText(txt, w / 2, y); });
  });
  const SCR = {
    idle: screenTex([["AWAKENING TEST", 92, 200], ["YEAR 2045", 60, 320]]),
    scan: screenTex([["SCANNING GENE...", 92, 220], ["▮▮▮▮▮▮▯▯▯", 70, 330]]),
    vikram: screenTex([["VIKRAM MALHOTRA", 70, 140], ["TIGER GENE", 80, 250], ["RANK  A", 110, 380]], "#ffb347"),
    kavya: screenTex([["KAVYA SHAH", 76, 140], ["EAGLE GENE", 80, 250], ["RANK  S", 110, 380]], "#ffe27a"),
    zero: screenTex([["ARJUN RATHOD", 70, 120], ["NO GENE FOUND", 60, 220], ["ZERO", 190, 370]], "#ff3b3b"),
  };
  const screenMat = new THREE.MeshBasicMaterial({ map: SCR.idle, toneMapped: false });
  { const g = new THREE.Group(), steel = mat(0x2a2f3a, { metalness: 0.6, roughness: 0.35 });
    g.add(at(box(16, 1.2, 7, mat(0x3b4252, { metalness: 0.3, roughness: 0.5 }), 0.1), 0, 0.6, -0.5));
    g.add(at(box(16.2, 0.12, 0.3, glowMat(0x4fd8ff, 1.8), 0), 0, 1.22, 3.0));
    g.add(at(box(14.6, 7.6, 0.4, steel, 0.1), 0, 7.6, -4.5)); const scr = new THREE.Mesh(new THREE.PlaneGeometry(14, 7), screenMat); at(scr, 0, 7.6, -4.25); g.add(scr);
    const ban = new THREE.Mesh(new THREE.PlaneGeometry(14, 1.6), new THREE.MeshBasicMaterial({ map: textTex("AWAKENING TEST  •  2045", 1024, 118, "#0b1a33", "#7fe8ff", `900 78px ${FONT}`), toneMapped: false }));
    at(ban, 0, 12.3, -4.25); g.add(ban); g.position.set(STG.x, 0, STG.z); scene.add(g); }
  // the gene pod: a glass tube on the stage with a scanning ring
  const POD = V(STG.x - 4, 1.2, STG.z + 1);
  const pod = new THREE.Group(); const podRing = new THREE.Mesh(new THREE.TorusGeometry(1.7, 0.08, 8, 40), glowMat(0x4fd8ff, 3)); podRing.rotation.x = Math.PI / 2;
  { const steel = mat(0x2a2f3a, { metalness: 0.7, roughness: 0.3 });
    pod.add(at(new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.1, 0.5, 32), steel), 0, 0.25, 0)); pod.add(at(new THREE.Mesh(new THREE.CylinderGeometry(1.9, 1.9, 0.5, 32), steel), 0, 7.2, 0));
    pod.add(at(new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.7, 6.5, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0x9fe8ff, transparent: true, opacity: 0.16, roughness: 0.05, side: THREE.DoubleSide, depthWrite: false })), 0, 3.75, 0));
    pod.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 6.4, 12), glowMat(0x39ff88, 1.6)), 2.05, 3.7, 0)); pod.add(podRing);
    pod.position.copy(POD); scene.add(pod); }
  // the Rathod tea stall, in front of the family's house on the main street
  const TS = { x: -12, z: 13.4 };
  { const g = new THREE.Group(), wood = mat(0x8a5a3b), stripe = mat(0xffffff, { map: canvasTex(64, 64, (c) => { for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? "#e63946" : "#f1faee"; c.fillRect(i * 16, 0, 16, 64); } }, [4, 1]) });
    g.add(at(box(5, 1.8, 1.6, wood, 0.08), 0, 0.9, 0)); g.add(at(box(5.2, 0.15, 1.8, mat(0xd7c4a0), 0.04), 0, 1.85, 0));
    for (const sx of [-2.4, 2.4]) for (const sz of [-0.9, 1.4]) g.add(at(box(0.15, 7.6, 0.15, wood, 0.03), sx, 3.8, sz));
    g.add(at(box(5.6, 0.15, 3, stripe, 0.04), 0, 7.65, 0.25));
    g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.45, 0.6, 16), mat(0x9aa3ad, { metalness: 0.7, roughness: 0.3 })), 1.4, 2.2, 0.2));
    for (let k = 0; k < 4; k++) g.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.3, 10), mat(0xfff4e0, { roughness: 0.2, transparent: true, opacity: 0.8 })), -1.6 + k * 0.4, 2.07, -0.3));
    const sign = new THREE.Mesh(new THREE.PlaneGeometry(4, 0.9), new THREE.MeshStandardMaterial({ map: textTex("RATHOD CHAI  •  ₹10", 512, 115, "#ffd23f", "#7a1a10", `900 62px ${FONT}`) }));
    at(sign, 0, 7.05, -1.22); sign.rotation.y = Math.PI; g.add(sign);
    g.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.25, 12, 8), glowMat(0xffd27a, 2.5)), 0, 7.2, 0.3));
    g.add(at(box(3.2, 0.9, 0.9, wood, 0.06), -0.6, 0.45, -3.0));   // the customers' bench, on the street side
    g.position.set(TS.x, 0, TS.z); scene.add(g); }
  const BENCH = V(TS.x - 0.6, 0.9, TS.z - 3.0);
  const BEHIND = V(TS.x, 0, TS.z + 1.4);   // behind the counter
  // the classroom (built away from the town, at z = 900)
  const CL = V(0, 0, 900);
  const boardMat = new THREE.MeshStandardMaterial({ roughness: 0.9 });
  const boardTex = (days) => canvasTex(1024, 384, (g, w, h) => {
    g.fillStyle = "#24463a"; g.fillRect(0, 0, w, h); g.strokeStyle = "#8a5a3b"; g.lineWidth = 22; g.strokeRect(0, 0, w, h);
    g.fillStyle = "rgba(240,240,230,.92)"; g.textAlign = "center"; g.textBaseline = "middle";
    const [n, rest] = days.split("|");
    g.font = `700 40px ${FONT}`; g.fillText("AWAKENING TEST", w / 2, 60); g.font = `900 190px ${FONT}`; g.fillText(n, w / 2, 190);
    g.font = `900 64px ${FONT}`; g.fillText(rest, w / 2, 320); });
  const BOARD30 = boardTex("30|DAYS LEFT"), BOARD_IDLE = boardTex("2045|BEAST GENES");
  { const wall = mat(0xe9e2cf, { roughness: 0.9 }), wood = mat(0x9c6b3e), floorM = mat(0xb9a58a, { map: canvasTex(256, 256, (g, w) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#b8a183" : "#ad9677"; g.fillRect(0, i * 32, w, 32); } }, [4, 4]) });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(28, 24), floorM); floor.rotation.x = -Math.PI / 2; floor.position.set(CL.x, 0.01, CL.z + 1); floor.receiveShadow = true; scene.add(floor);
    const back = box(28, 13, 0.6, wall, 0); back.castShadow = false; scene.add(at(back, CL.x, 6.5, CL.z - 11));
    for (const sx of [-1, 1]) { const w = box(0.6, 13, 24, wall, 0); w.castShadow = false; scene.add(at(w, CL.x + sx * 14, 6.5, CL.z + 1)); }
    const rear = box(28, 13, 0.6, wall, 0); rear.castShadow = false; scene.add(at(rear, CL.x, 6.5, CL.z + 13));
    for (let k = 0; k < 3; k++) { const win = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 3.6), new THREE.MeshBasicMaterial({ color: 0xcfe8ff })); win.position.set(CL.x + 13.65, 6.5, CL.z - 6 + k * 6.5); win.rotation.y = -Math.PI / 2; scene.add(win); }
    const board = new THREE.Mesh(new THREE.PlaneGeometry(12, 4.5), boardMat); at(board, CL.x, 6.4, CL.z - 10.65); scene.add(board);
    scene.add(at(box(4, 2.6, 2, wood, 0.08), CL.x - 7, 1.3, CL.z - 7.5));
    for (const z of [-4, -0.5, 3, 6.5]) for (const x of [-7.5, -2.5, 2.5, 7.5]) { scene.add(at(box(3, 0.2, 1.8, wood, 0.05), CL.x + x, 2.4, CL.z + z)); scene.add(at(box(2.6, 2.3, 0.2, mat(0x5a3a22), 0.02), CL.x + x, 1.15, CL.z + z + 0.75)); } }
  // the training field: a dummy built for B-rank fighters, and a tree to hide behind
  const F = V(-8, 0, -52);
  const dummy = new THREE.Group(), dTop = new THREE.Group();
  { const steel = mat(0x5b6470, { metalness: 0.6, roughness: 0.4 }), pad = mat(0x8a3b2b);
    dummy.add(at(box(2.4, 0.4, 2.4, steel, 0.1), 0, 0.2, 0)); dummy.add(at(box(0.6, 3.2, 0.6, steel, 0.05), 0, 1.8, 0)); dummy.add(at(box(2.2, 2.0, 1.3, pad, 0.15), 0, 4.0, 0));
    dTop.add(at(box(2.2, 2.0, 1.3, pad, 0.15), 0, 1.0, 0)); dTop.add(at(box(1.3, 1.3, 1.2, steel, 0.15), 0, 2.7, 0));
    const plate = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshStandardMaterial({ map: textTex("B", 128, 128, "#ffd23f", "#111111", `900 100px ${FONT}`) })); at(plate, 0, 1.0, 0.66); dTop.add(plate);
    dTop.position.y = 5.0; dummy.add(dTop); dummy.position.set(F.x, 0, F.z - 2); scene.add(dummy); }
  const TREE = V(F.x + 9, 0, F.z + 8);
  { const g = new THREE.Group(), lm = mat(0x2f6a2c); g.add(at(box(1.1, 9, 1.1, mat(0x5a3a22), 0.1), 0, 4.5, 0)); g.add(at(box(6, 3.4, 6, lm, 0.5), 0, 10, 0)); g.add(at(box(4.4, 2.6, 4.4, lm, 0.5), 0, 12.4, 0));
    g.position.copy(TREE); scene.add(g); }
  // small props: Dev's cup, Vikram's phone
  const cup = new THREE.Group(); cup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.34, 12), mat(0xfff4e0, { roughness: 0.2 })), 0, 0.17, 0)); cup.add(at(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.02, 12), mat(0x8a4a1a)), 0, 0.3, 0)); scene.add(cup);
  const phone = new THREE.Group(); phone.add(at(box(0.5, 0.95, 0.08, mat(0x111111), 0.05), 0, 0, 0)); phone.add(at(new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.82), glowMat(0x9fd8ff, 1.4)), 0, 0, -0.045)); phone.children[1].rotation.y = Math.PI;
  phone.add(at(new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), glowMat(0xff2020, 3)), 0.15, 0.38, 0.05)); scene.add(phone);
  // the rift: a tear in the sky (bright lilac rim, dark violet void inside), a soft glow behind it, crackles at the tips,
  // and, for cliffhangers, a monster's red eyes opening inside it. Two can be on screen at once.
  const glowTex = canvasTex(256, 256, (g) => { const gr = g.createRadialGradient(128, 128, 4, 128, 128, 128); gr.addColorStop(0, "rgba(230,190,255,1)"); gr.addColorStop(0.35, "rgba(150,70,255,.6)"); gr.addColorStop(1, "rgba(80,20,160,0)"); g.fillStyle = gr; g.fillRect(0, 0, 256, 256); });
  const crackTex = canvasTex(512, 1024, (g, w, h) => {
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const pts = []; for (let y = 0; y <= h; y += 22) { const k = Math.sin(Math.PI * y / h) ** 0.8; pts.push({ y, cx: w / 2 + Math.sin(y * 0.012) * 34 + (rnd() - 0.5) * 30, hw: 125 * k * (0.7 + rnd() * 0.6) }); }
    const poly = (grow) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo : g.moveTo).call(g, p.cx - Math.max(0, p.hw + grow), p.y)); for (let i = pts.length - 1; i >= 0; i--) g.lineTo(pts[i].cx + Math.max(0, pts[i].hw + grow), pts[i].y); g.closePath(); };
    g.shadowColor = "#b46bff"; g.shadowBlur = 60; g.fillStyle = "#f4e8ff"; poly(10); g.fill(); g.fill();
    g.shadowBlur = 0; const gr = g.createLinearGradient(w / 2 - 150, 0, w / 2 + 150, 0); gr.addColorStop(0, "#5a1aa8"); gr.addColorStop(0.5, "#0d0018"); gr.addColorStop(1, "#5a1aa8"); g.fillStyle = gr; poly(-12); g.fill();
    g.strokeStyle = "rgba(190,120,255,.5)"; g.lineWidth = 4; for (let k = 0; k < 9; k++) { const p = pts[3 + Math.floor(rnd() * (pts.length - 6))]; g.beginPath(); g.moveTo(p.cx + (rnd() - 0.5) * p.hw, p.y); g.lineTo(p.cx + (rnd() - 0.5) * p.hw, p.y + 60 + rnd() * 90); g.stroke(); }
    g.shadowColor = "#c58bff"; g.shadowBlur = 18; g.strokeStyle = "#efdcff"; g.lineCap = "round";
    for (let k = 0; k < 10; k++) { const p = pts[2 + Math.floor(rnd() * (pts.length - 4))], side = rnd() < 0.5 ? -1 : 1; let x = p.cx + side * (p.hw + 8), y = p.y; g.lineWidth = 6; g.beginPath(); g.moveTo(x, y);
      for (let j = 0; j < 3; j++) { x += side * (10 + rnd() * 14); y += (rnd() - 0.5) * 44; g.lineTo(x, y); } g.stroke(); }
  });
  const crackMat = new THREE.MeshBasicMaterial({ map: crackTex, transparent: true, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide });
  const glowM = new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, side: THREE.DoubleSide });
  const eyeM = new THREE.MeshBasicMaterial({ color: 0xff2a2a, fog: false, toneMapped: false });
  const rifts = [0, 1].map(() => {
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glowM), crack = new THREE.Mesh(new THREE.PlaneGeometry(1, 2), crackMat), eyes = new THREE.Group();
    for (const sx of [-1, 1]) { const e = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.36), eyeM); e.position.x = sx * 0.75; e.rotation.z = sx * 0.22; eyes.add(e); }
    const eg = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 2.2), new THREE.MeshBasicMaterial({ map: glowTex, color: 0xff3030, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false })); eg.position.z = -0.05; eyes.add(eg);
    for (const m of [glow, crack, eyes]) { m.visible = false; scene.add(m); }
    return { glow, crack, eyes };
  });
  let riftN = 0;
  const RIFT = V(-8, 44, -48);
  // c centre, size (half height), t clock, k how far it has torn open (0..1), from = where it faces (the camera), eyes 0..1
  const rift = (c, size, t, k = 1, from = null, eyes = 0) => {
    if (k <= 0) return; const R = rifts[riftN++ % rifts.length], to = from ? from.clone() : V(c.x * 0.3, c.y * 0.25, c.z + 70);
    const grow = clamp(k * 1.6), open = 0.06 + 0.94 * k, pulse = 1 + 0.03 * Math.sin(t * 9);
    R.crack.visible = R.glow.visible = true; R.crack.position.copy(c); R.crack.lookAt(to); R.crack.scale.set(size * 0.9 * open * pulse, size * grow, 1);
    R.glow.position.copy(c).add(to.clone().sub(c).setLength(-1)); R.glow.lookAt(to); R.glow.scale.set(size * (1.2 + 1.2 * k), size * 2.6 * grow, 1);
    const flick = Math.floor(t * 12);
    bolt(V(c.x, c.y + size * grow * 0.95, c.z), V(c.x + size * 0.25, c.y + size * grow * 1.25, c.z), 0xd9b8ff, 21 + (flick % 3), 0.25, 5, size * 0.06);
    bolt(V(c.x, c.y - size * grow * 0.95, c.z), V(c.x - size * 0.2, c.y - size * grow * 1.3, c.z), 0xd9b8ff, 33 + (flick % 2), 0.25, 5, size * 0.06);
    // the eyes sit up the tear, in its own plane (a world-up offset would put them behind the tilted crack)
    if (eyes > 0) { R.eyes.visible = true; R.eyes.position.copy(c).add(to.clone().sub(c).setLength(0.6)).add(V(0, size * grow * 0.38, 0).applyQuaternion(R.crack.quaternion)); R.eyes.lookAt(to); const e = size * 0.11; R.eyes.scale.set(e, e * ease(clamp(eyes)), 1); }
  };
  // ---------- helpers ----------
  const P = (c, x, z, fx_, fz, y = 0) => place(c, x, y, z, fx_, fz);
  const speaking = (S, lt) => { const t = S.start + lt; return t >= S.lineStart - 0.05 && t <= S.lineEnd; };
  const talk = (c, S, lt, expr = "happy") => c.face(expr, speaking(S, lt) && talkOn(lt));
  const wt = (S, re, frac = 0.5) => { const x = wordT(S, re); return x > 1e8 ? S.lineStart - S.start + frac * (S.lineEnd - S.lineStart) : x; };
  const run = (c, lt, ph = 0) => walk(c, lt + ph, 13, 1.0);
  const point = (c, up_ = 0) => { c.armR.rotation.x = -1.55 - up_; };
  const armsWide = (c, k = 1) => { c.armL.rotation.z = -1.25 * k; c.armR.rotation.z = 1.25 * k; };
  const sit = (c, lean = 0) => { c.body.position.y = -1.0; c.legL.rotation.x = c.legR.rotation.x = -1.5; c.body.rotation.x = lean; };
  const handPos = (c, side = "R", ext = 2.05) => { c.root.updateMatrixWorld(true); return (side === "R" ? c.armR : c.armL).localToWorld(V(0, -ext, 0)); };
  const NL = (x, y, z, i, col = 0xffc98a) => { nightLamp.position.set(x, y, z); nightLamp.intensity = i; nightLamp.color.setHex(col); };
  const shadowOn = (c, lt, k = 1) => { c.face("shadow"); swirl(V(c.root.position.x, c.root.position.y, c.root.position.z), lt, Math.round(26 * k), 3.4, 7, 0.45, PURPLE); };
  const crowdAt = (lt, face = "neutral", anim = null) => {   // students in front of the test stage
    const spots = [[121.5, 10.4], [124, 10.8], [126.6, 10.3], [131.6, 10.4], [134.2, 10.9], [136.6, 10.3], [119.6, 11.2], [123, 13.1], [125.6, 13.3], [128.2, 13.2], [133, 13.2], [135.6, 13.1], [138.6, 11.6]];
    CROWD.forEach((c, i) => { const [x, z] = spots[i]; P(c, x, z, STG.x, STG.z); c.face(face); idle(c, lt, i); if (anim) anim(c, lt, i); });
  };
  const inPod = (c, lt) => { P(c, POD.x, POD.z, POD.x, POD.z + 10, POD.y + 0.5); idle(c, lt); podRing.position.y = 3.8 + Math.sin(lt * 3) * 2.8; };
  const slow = (lt) => lt * 0.35;
  const lens = (fov) => { camera.fov = fov; camera.updateProjectionMatrix(); };   // wide lens for POV / sky shots (reset every frame)
  const slowAfter = (lt, t0, f = 0.3) => (lt < t0 ? lt : t0 + (lt - t0) * f);   // the animation clock slows down after t0
  const slowmo = (lt, t0, col) => { fx.bars = clamp((lt - t0) / 0.25); if (col && lt > t0 && lt - t0 < 0.9) fx.lines = { a: clamp(1 - (lt - t0 - 0.5) / 0.4), col }; };
  const nightFill = (k = 1) => { lights.hemi.intensity = 0.6 * k; lights.fill.intensity = 0.45 * k; };
  const onBench = (c, x) => { P(c, x, BENCH.z, x, BENCH.z - 10); sit(c); c.body.position.y = -0.95; };   // slow-motion clock for dramatic moments

  const SH = {
    _before() {
      screenMat.map = SCR.idle; boardMat.map = BOARD_IDLE; boardMat.needsUpdate = true; wings.visible = false; wings.scale.setScalar(1);
      shawl.visible = true; crest.visible = false; cup.visible = false; phone.visible = false; riftN = 0; for (const R of rifts) R.crack.visible = R.glow.visible = R.eyes.visible = false;
      dTop.position.set(0, 5.0, 0); dTop.rotation.set(0, 0, 0); podRing.position.y = 3.8;
      if (camera.fov !== 38) { camera.fov = 38; camera.updateProjectionMatrix(); }
    },

    // ===== every part: the hook =====
    hook_eyes(lt, d, S) {
      env("night", V(TS.x, 3, TS.z - 5)); nightFill(0.8);
      P(arjun, TS.x, TS.z - 5.6, TS.x, TS.z - 20); arjun.face("shadow"); arjun.headG.rotation.x = 0.05;
      swirl(V(TS.x, 0, TS.z - 3.0), lt, 26, 2.4, 7, 0.45, PURPLE);   // the aura stays behind him so it never crosses his eyes
      NL(TS.x + 1.5, 8, TS.z - 9, 18, 0xa8b8ff);
      if (lt < 1.8) fx.title = { text: "GENE AWAKENING", sub: `PART ${PART}`, a: clamp(lt / 0.2) * clamp((1.8 - lt) / 0.3) };
      fx.tint = [20, 0, 40, 0.12];
      cam(lt, d, [TS.x, 5.4, TS.z - 12.5], [TS.x, 5.3, TS.z - 9.6], [TS.x, 5.2, TS.z - 5.6], [TS.x, 5.25, TS.z - 5.6]);
    },

    // ===== Part 1 =====
    p1_world(lt, d, S) {   // low street-level angle: the sky over the town is torn open and a giant beast rises behind the roofs
      env("doomnight", V(-6, 3, 4)); nightFill(0.7); NL(-6, 16, -10, 40, PURPLE);
      cam(lt, d, [-3, 7.6, 14], [-3.4, 8.2, 12.6], [-6.4, 20, -44], [-6.8, 22.5, -44]);   // just above the roofline
      rift(V(-8, 34, -60), 18, lt, ease(clamp(0.3 + lt / 2.5)), camera.position, clamp((lt - 2.2) / 0.6));
      rift(V(18, 42, -90), 9, lt + 3, 1, camera.position);
      P(monster, -10.5 + lt * 0.4, -46, -4, 20); walk(monster, lt, 3, 0.4); monster.root.scale.setScalar(4); monster.face("neutral");
      fx.tint = [40, 0, 60, 0.12];
    },
    p1_test(lt, d, S) {   // crane down over the crowd onto the gene pod
      env("day", V(STG.x, 3, STG.z + 4));
      screenMat.map = SCR.scan; crowdAt(lt, "neutral");
      inPod(studs[0], lt); studs[0].face("shock"); ring(V(POD.x, POD.y + 0.6, POD.z), (lt % 1.4), 0x4fd8ff, 3, 1.4);
      P(teacher, STG.x + 4.5, STG.z + 1.5, STG.x, STG.z + 12, 1.2); teacher.face("neutral"); teacher.armR.rotation.x = -1.0;
      cam(lt, d, [130.4, 15, 15.5], [129, 9, 14.6], [127.5, 2, 2], [127, 5, 2]);
    },
    p1_vikram_test(lt, d, S) {   // SLOW MOTION on the reveal: low angle, tiger aura, claws out, orange speed lines, letterbox
      env("day", V(POD.x, 3, POD.z));
      const tr = wt(S, /^रैंक/, 0.7), t0 = tr - 0.6, st = slowAfter(lt, t0); screenMat.map = lt > tr - 0.2 ? SCR.vikram : SCR.scan;
      crowdAt(st, lt > tr ? "shock" : "neutral");
      inPod(vikram, st); vikram.face(lt > t0 ? "roar" : "neutral");
      if (lt < t0) { cam(lt, t0, [127.4, 7, 11], [127.2, 7, 9.6], [126, 7.2, 3], [126, 7.3, 3]); return; }
      slowmo(lt, t0, "255,150,40"); fx.roll = -0.08; fx.tint = [255, 120, 20, 0.08];
      const a = ease(clamp((lt - t0) / 1.4));
      vikram.setGlow(0.6, 0xff8a1e); swirl(V(POD.x, POD.y + 0.5, POD.z), st, 34, 2.4, 7, 0.5, 0xff8a1e);
      vikram.armL.rotation.z = -0.9 * a; vikram.armR.rotation.z = 0.9 * a; vikram.armL.rotation.x = vikram.armR.rotation.x = -0.7 * a; vikram.headG.rotation.x = -0.15 * a;
      if (lt - t0 < 0.5) for (let k = 0; k < 3; k++) beam(V(POD.x - 2 + k * 0.6, POD.y + 7, POD.z + 2), V(POD.x - 0.5 + k * 0.6, POD.y + 1, POD.z + 2), 0xff8a1e, 0.35, 1);
      cam(lt - t0, d - t0, [126.9, 3.0, 9.6], [126.7, 3.2, 8.9], [126, 6.9, 3], [126, 7.1, 3]);
    },
    p1_kavya_test(lt, d, S) {   // SLOW MOTION: the eagle wings unfold in gold, low angle from her left
      env("day", V(POD.x, 3, POD.z));
      const tr = wt(S, /^रैंक/, 0.7), t0 = tr - 0.6, st = slowAfter(lt, t0); screenMat.map = lt > tr - 0.2 ? SCR.kavya : SCR.scan;
      crowdAt(st, lt > tr ? "shock" : "neutral");
      inPod(kavya, st); kavya.face(lt > t0 ? "determined" : "neutral");
      if (lt < t0) { cam(lt, t0, [124.8, 6.8, 10.4], [125.1, 6.9, 9.2], [126, 6.9, 3], [126, 7, 3]); return; }
      slowmo(lt, t0, "255,225,120"); fx.roll = 0.07; fx.tint = [255, 220, 120, 0.06];
      const k = ease(clamp((lt - t0) / 1.6)); wings.visible = true; wings.scale.setScalar(0.15 + 0.85 * k); kavya.setGlow(0.45, 0xffd36b);
      swirl(V(POD.x, POD.y + 0.5, POD.z), st, 28, 2.3, 7, 0.42, 0xffd36b); sparkle(V(POD.x, POD.y + 5, POD.z), (lt - t0) * 0.5, 30);
      kavya.armL.rotation.z = -0.5 * k; kavya.armR.rotation.z = 0.5 * k; kavya.headG.rotation.x = -0.12 * k;
      cam(lt - t0, d - t0, [124.6, 3.2, 9.8], [124.9, 3.3, 9.2], [126, 6.9, 3], [126, 7.1, 3]);
    },
    p1_arjun_pod(lt, d, S) {   // heartbeat: a slow push-in that tilts more with every beat
      env("day", V(POD.x, 3, POD.z));
      screenMat.map = SCR.scan; inPod(arjun, lt); arjun.face(lt > d * 0.4 ? "shock" : "neutral");
      const beat = Math.max(0, Math.sin(lt * 7.5)) ** 8; fx.shake = 0.25 * beat; fx.tint = [60, 0, 0, 0.14 * beat]; fx.roll = 0.11 * clamp(lt / d);
      ring(V(POD.x, POD.y + 0.6, POD.z), (lt % 1.2), 0x4fd8ff, 3, 1.2);
      cam(lt, d, [126.2, 7, 9.6], [126.1, 7, 7.8], [126, 7, 3], [126, 7.05, 3]);
    },
    p1_zero(lt, d, S) {   // wide on the stage... ZERO slams onto the screen: crash zoom, dutch angle, red speed lines, slow motion
      env("day", V(STG.x, 4, STG.z));
      const tz = wt(S, /^ज़ीरो/, 0.8), a = lt - tz + 0.12; screenMat.map = a > -0.03 ? SCR.zero : SCR.scan;
      P(arjun, POD.x + 2.4, POD.z + 1.2, POD.x + 2.4, POD.z + 10, 1.2); idle(arjun, slowAfter(lt, tz, 0.25));
      crowdAt(slowAfter(lt, tz, 0.25), a > 0.2 ? "shock" : "neutral");
      if (a < 0) { arjun.face("shock"); cam(lt, tz, [129.6, 9.5, 15.4], [129.4, 8.6, 13.6], [128.8, 6.2, -2], [128.8, 6.4, -2]); return; }
      arjun.face(a > 0.5 ? "sad" : "shock");
      fx.flash = 0.3 * clamp(1 - a / 0.3); fx.tint = [255, 0, 0, 0.14]; fx.shake = 0.6 * clamp(1 - a / 0.6); fx.roll = 0.16; fx.bars = clamp(a / 0.25);
      if (a < 0.8) fx.lines = { a: clamp(1 - (a - 0.4) / 0.4), col: "255,70,70", r: 0.36 };
      const zk = clamp(a / 0.22); camera.position.set(128.4, 6.9, lerp(13.5, 9.8, zk * zk) - 0.25 * (a - 0.22) * (a > 0.22)); camera.lookAt(128.4, 6.5, 4.2);
    },
    p1_laugh(lt, d, S) {   // low angle on Vikram from the stage, the whole crowd laughing and pointing behind him
      env("day", V(130, 3, 8)); lights.fill.intensity = 0.7;
      screenMat.map = SCR.zero; crowdAt(lt, "laugh", (c, t, i) => { c.body.rotation.x = Math.sin(t * 10 + i) * 0.06; if (i % 2) point(c, 0.35); else c.armL.rotation.x = -0.4; });
      P(vikram, 131.1, 7.6, 128.4, 4.2); talk(vikram, S, lt, "laugh"); point(vikram, 0.3); vikram.body.rotation.z = Math.sin(lt * 12) * 0.04;
      fx.roll = -0.06;
      lens(50); cam(lt, d, [130.4, 4.3, -0.6], [130.3, 4.4, 0.4], [130.0, 5.3, 9], [130.0, 5.4, 9]);
    },
    p1_shame(lt, d, S) {   // SLOW MOTION: over Arjun's shoulder at the laughing school, then a high angle that leaves him small and alone
      env("day", V(POD.x + 2.4, 3, POD.z + 3)); const st = lt * 0.3, cut = d * 0.45;
      screenMat.map = SCR.zero; crowdAt(st, "laugh", (c, t, i) => { c.body.rotation.x = Math.sin(t * 10 + i) * 0.06; if (i % 3 === 0) point(c, 0.45); });
      P(arjun, POD.x + 2.4, POD.z + 1.2, POD.x + 2.4, POD.z + 10, 1.2); arjun.face("sad"); arjun.headG.rotation.x = 0.35; idle(arjun, st);
      fx.bars = 1; fx.tint = [20, 25, 50, 0.26];
      if (lt < cut) { arjun.root.visible = false; lens(62); fx.roll = 0.05 * Math.sin(lt * 1.5); cam(lt, cut, [128.4, 6.9, 4.6], [128.4, 6.8, 5.0], [128.4, 5.0, 12], [128.4, 5.0, 12]); }
      else { NL(POD.x + 2.4, 12, POD.z + 3, 30, 0xffffff); cam(lt - cut, d - cut, [128.4, 11.5, 15.2], [128.4, 15, 15.5], [128.4, 4.6, 3], [128.4, 4.2, 3]); }
    },
    p1_stall(lt, d, S) {
      env("night", V(BENCH.x, 3, BENCH.z)); nightFill(0.8); NL(BENCH.x, 7, BENCH.z - 5, 30);
      onBench(arjun, BENCH.x - 1.2); arjun.face("sad"); arjun.headG.rotation.x = 0.15;
      onBench(anaya, BENCH.x + 1.5); anaya.face("happy"); anaya.root.rotation.y -= 0.5; anaya.armR.rotation.x = -1.0; anaya.armR.rotation.z = 0.6; arjun.armL.rotation.x = -0.7;
      cam(lt, d, [BENCH.x, 3.4, BENCH.z - 8.5], [BENCH.x, 3.3, BENCH.z - 7.6], [BENCH.x, 2.8, BENCH.z], [BENCH.x, 2.8, BENCH.z]);
    },
    p1_anaya(lt, d, S) {
      env("night", V(BENCH.x, 3, BENCH.z)); nightFill(0.8); NL(BENCH.x + 1, 6, BENCH.z - 5, 30);
      onBench(arjun, BENCH.x - 1.2); arjun.face("happy"); arjun.root.rotation.y += 0.5;
      onBench(anaya, BENCH.x + 1.5); talk(anaya, S, lt, "happy"); anaya.root.rotation.y -= 0.3; anaya.headG.rotation.x = -0.25;
      cam(lt, d, [BENCH.x + 1.7, 2.8, BENCH.z - 5], [BENCH.x + 1.7, 2.8, BENCH.z - 4.6], [BENCH.x + 1.5, 2.8, BENCH.z], [BENCH.x + 1.5, 2.8, BENCH.z]);
    },
    p1_crack(lt, d, S) {   // faces turn up... then, from behind them, the night sky tears open in slow motion and red eyes open inside it
      env("night", V(-2, 3, 6)); nightFill(0.6);
      const tc = wt(S, /^फट/, 0.6);
      if (lt < tc - 0.35) {
        // two faces stacked for the portrait frame: Anaya in front and lower right, Arjun behind her, both looking up
        P(arjun, BENCH.x - 0.5, BENCH.z - 1.2, -8, -48); arjun.face("shock"); arjun.headG.rotation.x = -0.4;
        P(anaya, BENCH.x + 0.3, BENCH.z - 2.6, -8, -48); anaya.face("shock"); anaya.headG.rotation.x = -0.45;
        NL(BENCH.x, 7, BENCH.z - 6, 30 + 20 * Math.max(0, Math.sin(lt * 23)), 0xc58bff); lens(46);   // purple flicker from the sky on their faces
        cam(lt, tc - 0.35, [BENCH.x, 2.5, BENCH.z - 6.4], [BENCH.x, 2.4, BENCH.z - 6.0], [BENCH.x - 0.1, 4.3, BENCH.z - 1.8], [BENCH.x - 0.1, 4.4, BENCH.z - 1.8]);
        return;
      }
      const a = lt - tc + 0.35, k = ease(clamp(a / 1.8));
      P(arjun, -3.3, 6.0, -8, -60); arjun.face("shock"); arjun.headG.rotation.x = -0.45; arjun.armR.rotation.x = -0.5; arjun.armR.rotation.z = 0.5;   // arm out in front of his sister
      P(anaya, -1.0, 5.6, -8, -60); anaya.face("shock"); anaya.headG.rotation.x = -0.5; anaya.armL.rotation.x = -0.8;
      NL(-4, 14, -6, 40 + 30 * k, 0xb070ff);
      lens(55); cam(a, d - tc + 0.35, [-2.0, 4.0, 14.6], [-2.1, 3.9, 13.8], [-4.6, 30, -44], [-4.8, 31, -44]);
      rift(V(-8, 50, -62), 19, lt, 0.06 + 0.94 * k, camera.position, clamp((a - 1.0) / 0.6));
      fx.bars = clamp(a / 0.3); fx.tint = [60, 0, 120, 0.05 + 0.15 * Math.max(0, 1 - a / 0.5)]; fx.shake = 1.2 * clamp(1 - a / 1.8);
      if (a < 0.9) fx.lines = { a: clamp(1 - (a - 0.5) / 0.4), col: "210,160,255", r: 0.4 };
    },

    // ===== Part 2 =====
    p2_rift(lt, d, S) {
      env("doomnight", V(-7, 4, 2)); nightFill(0.6); NL(-7, 8, 6, 30, PURPLE);
      rift(RIFT, 20, lt, 1);
      const k = ease(clamp(lt / (d * 0.6))), y = lerp(40, 0, k);
      P(monster, -3.5, 0.5, -3.5, 20, y); monster.root.scale.setScalar(2.1); monster.face("neutral");
      if (k < 1) beam(V(-3.5, y + 8, 0.5), V(-8, 44, -48), 0xc58bff, 2.2, 0.8); else { monster.armL.rotation.x = monster.armR.rotation.x = -2.6 + Math.sin(lt * 6) * 0.2; }
      ring(V(-3.5, 0.3, 0.5), lt - d * 0.6, 0xc58bff, 14, 1.0); if (lt > d * 0.6) fx.shake = 1.6 * clamp(1 - (lt - d * 0.6) / 1.2);
      cam(lt, d, [1.5, 4, 19], [1, 4.2, 18.5], [-3.5, 13, 0.5], [-3.5, 8.5, 0.5]);
    },
    p2_panic(lt, d, S) {
      env("doomnight", V(-4, 4, 4)); nightFill(0.6); NL(-4, 8, 8, 30, PURPLE); rift(RIFT, 20, lt, 1);
      P(monster, -3.5, 0.5, 2, 12); walk(monster, lt, 4, 0.5); monster.armR.rotation.x = -2.2;
      const runners = [[tf1, -9, 8, 1], [tf2, -2, 6, -1], [b1, -12, 9.5, 1], [b2, 2, 7, -1], [b3, -5, 10.5, 1], [leo, -14, 6.5, 1]];
      runners.forEach(([c, x0, z, dir], i) => { const x = x0 + dir * lt * 4.5; P(c, x, z, x + dir * 10, z + 1); run(c, lt, i * 0.3); c.face("shock"); });
      fx.shake = 0.3;
      cam(lt, d, [2.5, 5, 18.5], [2, 5.2, 18], [-2, 7, 2], [-2.5, 8, 2]);
    },
    p2_anaya(lt, d, S) {
      env("doomnight", V(-4, 3, 6)); nightFill(0.6); NL(-3, 7, 10, 34, 0xffc0e0);
      P(monster, -3.5, 0.5, -4, 10); idle(monster, lt); monster.armR.rotation.x = -2.0;
      P(anaya, -4, 6.5, -4, 14); talk(anaya, S, lt, "cry"); anaya.armL.rotation.x = anaya.armR.rotation.x = -2.6 + Math.sin(lt * 9) * 0.2;
      cam(lt, d, [-4, 2.6, 12.4], [-4, 2.5, 11.8], [-4, 5.2, 4], [-4, 5.4, 4]);
    },
    p2_runs(lt, d, S) {
      env("doomnight", V(-6, 3, 7)); nightFill(0.6); NL(-6, 7, 11, 30, 0xc0c8ff);
      const x = lerp(-8, -5.6, clamp(lt / d)); P(arjun, x, 7.4, x + 10, 6.5); run(arjun, lt); arjun.face("determined");
      P(anaya, -4, 6.5, -4, 14); anaya.face("cry");
      cam(lt, d, [x - 1.5, 4, 15.5], [x - 0.8, 4, 15.5], [x, 3.6, 7.4], [x + 0.5, 3.6, 7.4]);
    },
    p2_shield(lt, d, S) {
      env("doomnight", V(-4, 3, 5)); nightFill(0.6); NL(-4, 7, 1.5, 30, 0xffb0d0);
      P(monster, -3.5, 0.6, -4, 6); idle(monster, lt);
      P(arjun, -4, 5, -3.5, 0.6); talk(arjun, S, lt, "determined"); armsWide(arjun, 0.8);
      P(anaya, -4.4, 6.7, -3.5, 0.6); anaya.face("cry"); anaya.armL.rotation.x = anaya.armR.rotation.x = -1.4;
      cam(lt, d, [-3.8, 6.6, 1.6], [-3.9, 6.4, 2], [-4.1, 4.6, 5.6], [-4.1, 4.5, 5.6]);
    },
    p2_claw(lt, d, S) {
      env("doomnight", V(-3.5, 6, 2)); nightFill(0.6); NL(-4, 4, 8, 26, PURPLE);
      const tu = wt(S, /^उठा/, 0.35), tb = wt(S, /^काला/, 0.75);
      P(monster, -3.5, 0.6, -4, 6); monster.face("neutral"); monster.armR.rotation.x = lerp(-0.4, -3.1, ease(clamp((lt - tu + 0.4) / 0.5))); if (lt > tb - 0.3) monster.armR.rotation.x = -0.6;
      P(arjun, -4, 5, -3.5, 0.6); armsWide(arjun, 0.8); arjun.face("shock");
      P(anaya, -4.4, 6.7, -3.5, 0.6); anaya.face("cry");
      if (lt > tb - 0.3 && lt < tb + 0.1) for (let k = 0; k < 3; k++) beam(V(-5.5 + k, 11, 3), V(-3 + k, 1, 6), 0xff3355, 0.3, 1);
      fx.tint = [0, 0, 0, clamp((lt - tb + 0.25) / 0.35)]; if (lt > tb - 0.3) fx.shake = 1.5;
      cam(lt, d, [-1.2, 2.4, 10.5], [-1.3, 2.2, 10.2], [-3.6, 10.5, 0.6], [-3.6, 11.5, 0.6]);
    },
    p2_black(lt, d, S) {
      env("night", V(0, 3, 0)); fx.tint = [0, 0, 0, 1];
      const beat = Math.max(0, Math.sin(lt * 4)) ** 12; fx.flash = 0.06 * beat;
      cam(lt, d, [0, 5, 10], [0, 5, 10], [0, 5, 0], [0, 5, 0]);
    },
    p2_teacher(lt, d, S) {
      env("day", V(CL.x, 3, CL.z - 4)); lights.fill.intensity = 0.6;
      boardMat.map = BOARD30; boardMat.needsUpdate = true;
      P(teacher, CL.x - 2, CL.z - 8, CL.x + 2.5, CL.z + 6); talk(teacher, S, lt, "determined"); point(teacher, 0.1);
      [[studs[0], -7.5, -4], [studs[1], -2.5, -4], [studs[2], 7.5, -0.5], [studs[3], -7.5, 3], [studs[4], -2.5, 6.5], [studs[5], 7.5, 3], [kavya, -2.5, -0.5], [vikram, 7.5, 6.5]].forEach(([c, x, z], i) => { P(c, CL.x + x, CL.z + z + 1.6, CL.x + x, CL.z - 20); sit(c); c.face(i % 2 ? "laugh" : "shock"); });
      P(arjun, CL.x + 2.5, CL.z + 4.6, CL.x + 2.5, CL.z - 20); sit(arjun, 0.85); arjun.face("neutral");
      cam(lt, d, [CL.x + 2.5, 5.2, CL.z + 9], [CL.x + 2.3, 5.2, CL.z + 8], [CL.x - 1.5, 5, CL.z - 8], [CL.x - 1.5, 5, CL.z - 8]);
    },
    p2_wake(lt, d, S) {
      env("day", V(CL.x + 2.5, 3, CL.z + 4)); lights.fill.intensity = 0.6;
      boardMat.map = BOARD30; boardMat.needsUpdate = true;
      const k = ease(clamp(lt / 0.8)); P(arjun, CL.x + 2.5, CL.z + 4.6, CL.x + 2.5, CL.z - 20); sit(arjun, 0.85 * (1 - k)); arjun.face("shock");
      arjun.armL.rotation.x = arjun.armR.rotation.x = lerp(-1.4, -0.9, k);
      cam(lt, d, [CL.x + 2.5, 4.2, CL.z - 1.2], [CL.x + 2.5, 4.2, CL.z - 0.4], [CL.x + 2.5, 3.9, CL.z + 4.6], [CL.x + 2.5, 3.9, CL.z + 4.6]);
    },
    p2_board(lt, d, S) {
      env("day", V(CL.x, 4, CL.z - 6)); lights.fill.intensity = 0.6;
      boardMat.map = BOARD30; boardMat.needsUpdate = true;
      P(arjun, CL.x + 2.5, CL.z + 4.6, CL.x, CL.z - 20); sit(arjun); arjun.face("shock");
      const tt = wt(S, /^तीस/, 0.7); if (lt > tt - 0.1) { fx.shake = 0.5 * clamp(1 - (lt - tt) / 0.8); fx.tint = [255, 0, 0, 0.1 * clamp(1 - (lt - tt) / 1.2)]; }
      cam(lt, d, [CL.x + 2.2, 4.6, CL.z + 8.5], [CL.x + 0.6, 6.2, CL.z - 1.5], [CL.x, 6, CL.z - 10], [CL.x, 6.3, CL.z - 10.6]);
    },

    // ===== Part 3 =====
    p3_realize(lt, d, S) {
      env("day", V(CL.x + 2.5, 3, CL.z + 4)); lights.fill.intensity = 0.6;
      boardMat.map = BOARD30; boardMat.needsUpdate = true;
      P(arjun, CL.x + 2.5, CL.z + 4.6, CL.x + 2.5, CL.z - 20); sit(arjun); arjun.face(lt > d * 0.5 ? "determined" : "shock");
      arjun.armL.rotation.x = arjun.armR.rotation.x = -1.5; arjun.armL.rotation.z = 0.25; arjun.armR.rotation.z = -0.25; arjun.headG.rotation.x = 0.25;
      cam(lt, d, [CL.x + 2.5, 4.6, CL.z - 1.8], [CL.x + 2.5, 4.4, CL.z - 1.2], [CL.x + 2.5, 3.4, CL.z + 4.4], [CL.x + 2.5, 3.4, CL.z + 4.4]);
    },
    p3_vikram(lt, d, S) {
      env("day", V(CL.x, 3, CL.z + 5)); lights.fill.intensity = 0.6;
      boardMat.map = BOARD30; boardMat.needsUpdate = true;
      P(arjun, CL.x, CL.z + 7, CL.x, CL.z - 20); arjun.face("neutral");
      const k = clamp(lt / (d * 0.5)), z = lerp(CL.z - 2, CL.z + 4.6, k); P(vikram, CL.x, z, CL.x, CL.z + 7); talk(vikram, S, lt, "laugh"); if (k < 1) walk(vikram, lt); else vikram.armR.rotation.x = -1.3;
      cam(lt, d, [CL.x + 9, 5, CL.z + 5.8], [CL.x + 8.6, 5, CL.z + 5.8], [CL.x, 5, CL.z + 5.8], [CL.x, 5, CL.z + 5.8]);
    },
    p3_same(lt, d, S) {
      env("day", V(CL.x, 3, CL.z + 6)); lights.fill.intensity = 0.6;
      P(arjun, CL.x, CL.z + 7, CL.x, CL.z - 20); arjun.face("determined");
      const flash = lt % 1.2 < 0.12; if (flash) fx.tint = [255, 255, 255, 0.35];
      cam(lt, d, [CL.x + 0.4, 5.3, CL.z + 1.2], [CL.x + 0.3, 5.3, CL.z + 1.8], [CL.x, 5.2, CL.z + 7], [CL.x, 5.25, CL.z + 7]);
    },
    p3_warn(lt, d, S) {
      env("night", V(K.x, 3, K.z));
      P(maa, K.x + 3.6, K.z - 7.6, K.x + 1.6, K.z + 2); maa.face("neutral"); maa.armR.rotation.x = -1.0;
      P(anaya, K.x - 2, K.z + 2.8, K.x - 2, K.z - 5); sit(anaya); anaya.face("neutral");
      P(arjun, K.x + 1.6, K.z + 1, K.x + 3.6, K.z - 7.6); talk(arjun, S, lt, "shock"); arjun.armL.rotation.x = arjun.armR.rotation.x = -1.2 + Math.sin(lt * 6) * 0.2;
      cam(lt, d, [K.x + 3.4, 5.4, K.z - 5], [K.x + 3.2, 5.4, K.z - 4.4], [K.x + 1.6, 5, K.z + 1], [K.x + 1.6, 5, K.z + 1]);
    },
    p3_maa(lt, d, S) {
      env("night", V(K.x + 3, 3, K.z - 6));
      P(maa, K.x + 3.6, K.z - 7.6, K.x + 1.6, K.z + 1); talk(maa, S, lt, "determined"); point(maa, 0.1); maa.armL.rotation.z = -0.6;
      P(arjun, K.x + 1.6, K.z + 1, K.x + 3.6, K.z - 7.6); arjun.face("sad");
      cam(lt, d, [K.x + 2, 5.4, K.z - 1], [K.x + 2.2, 5.4, K.z - 1.6], [K.x + 3.6, 5, K.z - 7.6], [K.x + 3.6, 5, K.z - 7.6]);
    },
    p3_anaya(lt, d, S) {
      env("night", V(K.x - 2, 3, K.z + 2));
      P(anaya, K.x - 2, K.z + 2.8, K.x + 1, K.z + 6); sit(anaya); talk(anaya, S, lt, "laugh"); anaya.body.rotation.z = Math.sin(lt * 10) * 0.05;
      cam(lt, d, [K.x - 0.8, 3.2, K.z + 7.4], [K.x - 0.9, 3.2, K.z + 6.8], [K.x - 2, 2.9, K.z + 2.8], [K.x - 2, 2.9, K.z + 2.8]);
    },
    p3_alone(lt, d, S) {
      env("night", V(BENCH.x, 2, BENCH.z)); nightFill(0.7); NL(BENCH.x + 2, 8, BENCH.z - 6, 22, 0x9fb4ff);
      onBench(arjun, BENCH.x); arjun.face("sad"); arjun.headG.rotation.x = 0.2; arjun.body.rotation.x = 0.25;
      cam(lt, d, [BENCH.x - 1.5, 5, BENCH.z - 13], [BENCH.x - 1, 4.6, BENCH.z - 11], [BENCH.x, 2.6, BENCH.z], [BENCH.x, 2.6, BENCH.z]);
    },
    p3_midnight(lt, d, S) {
      env("night", V(K.x - 7, 3, K.z - 6)); lights.lamp.intensity = 25;
      P(arjun, K.x - 7, K.z - 6.5, K.x - 7, K.z + 6); arjun.face("shock"); arjun.armL.rotation.x = arjun.armR.rotation.x = -1.1; arjun.armL.rotation.z = 0.7; arjun.armR.rotation.z = -0.7;
      const pulse = 0.5 + 0.5 * Math.sin(lt * 8); arjun.setGlow(0.06 + 0.08 * pulse * clamp(lt / d), PURPLE); NL(K.x - 6, 6, K.z - 2, 10, 0x9fb4ff); nightFill(0.5);
      fx.shake = 0.2 + 0.4 * clamp(lt / d); fx.tint = [20, 0, 40, 0.18];
      cam(lt, d, [K.x - 7, 5, K.z + 1.5], [K.x - 7, 5.1, K.z - 0.5], [K.x - 7, 4.6, K.z - 6.5], [K.x - 7, 4.8, K.z - 6.5]);
    },
    p3_eyes(lt, d, S) {
      env("night", V(K.x - 7, 3, K.z - 6)); lights.lamp.intensity = 15;
      const te = wt(S, /^बैंगनी/, 0.45); P(arjun, K.x - 7, K.z - 6.5, K.x - 7, K.z + 6);
      nightFill(0.5); NL(K.x - 6, 6, K.z - 2, 10, 0x9fb4ff); if (lt > te - 0.15) { shadowOn(arjun, lt); fx.flash = 0.4 * clamp(1 - (lt - te + 0.15) / 0.4); } else arjun.face("shock");
      fx.tint = [30, 0, 60, 0.25];
      cam(lt, d, [K.x - 7, 5.35, K.z - 1.5], [K.x - 7, 5.33, K.z - 3], [K.x - 7, 5.3, K.z - 6.5], [K.x - 7, 5.3, K.z - 6.5]);
    },

    // ===== Part 4 =====
    p4_stall(lt, d, S) {
      env("day", V(TS.x, 3, TS.z - 2));
      P(arjun, BEHIND.x, BEHIND.z, BEHIND.x, BEHIND.z - 10); arjun.face("neutral"); arjun.armR.rotation.x = -1.0;
      onBench(dev, BENCH.x); dev.face("happy"); dev.armR.rotation.x = -1.6;
      cup.visible = true; cup.position.copy(handPos(dev)).add(V(0, 0.1, 0));
      cam(lt, d, [TS.x - 1.4, 4.8, TS.z - 15], [TS.x - 1.2, 4.6, TS.z - 13.5], [TS.x - 0.4, 3.6, TS.z - 1.5], [TS.x - 0.4, 3.6, TS.z - 1.5]);
    },
    p4_flicker(lt, d, S) {
      env("day", V(TS.x, 3, TS.z - 1));
      P(arjun, BEHIND.x, BEHIND.z, BEHIND.x, BEHIND.z - 10); arjun.armR.rotation.x = -1.5;
      const tc = wt(S, /^चमक/, 0.6); if (lt > tc - 0.1 && lt < tc + 0.7 && Math.sin(lt * 30) > -0.3) { arjun.face("shadow"); arjun.setGlow(0.3, PURPLE); } else arjun.face("neutral");
      cup.visible = true; cup.position.copy(handPos(arjun)).add(V(0, 0.15, 0));
      cam(lt, d, [TS.x, 5.6, TS.z - 5], [TS.x, 5.6, TS.z - 4.3], [TS.x, 5.3, BEHIND.z], [TS.x, 5.3, BEHIND.z]);
    },
    p4_cup(lt, d, S) {
      env("day", V(BENCH.x, 2, BENCH.z));
      onBench(dev, BENCH.x); dev.face("shock"); dev.armR.rotation.x = -1.6;
      const h = handPos(dev), k = clamp((lt - 0.3) / (d - 0.6)), y = lerp(h.y, 0.1, k * k);
      cup.visible = true; cup.position.set(h.x + k * 0.4, y, h.z - k * 0.3); cup.rotation.set(k * 2.4, 0, k * 1.2);
      if (k >= 1) poof(V(cup.position.x, 0.3, cup.position.z), lt - (d - 0.3), 0.6);
      cam(lt, d, [BENCH.x - 1.6, 3.2, BENCH.z - 5], [BENCH.x - 1.5, 3, BENCH.z - 4.6], [h.x, 3, h.z], [h.x, 1.2, h.z]);
    },
    p4_dev(lt, d, S) {
      env("day", V(BENCH.x, 3, BENCH.z));
      P(dev, BENCH.x, BENCH.z, BEHIND.x, BEHIND.z); sit(dev); dev.body.position.y = -0.95; talk(dev, S, lt, "determined");
      cam(lt, d, [BENCH.x - 0.6, 4.4, BENCH.z + 4.2], [BENCH.x - 0.5, 4.4, BENCH.z + 3.8], [BENCH.x, 3.9, BENCH.z], [BENCH.x, 3.9, BENCH.z]);
    },
    p4_arjun_q(lt, d, S) {
      env("day", V(TS.x, 3, TS.z));
      P(arjun, BEHIND.x, BEHIND.z, BENCH.x, BENCH.z); talk(arjun, S, lt, "shock");
      cam(lt, d, [TS.x - 1.6, 5.6, TS.z - 4.4], [TS.x - 1.5, 5.6, TS.z - 4], [TS.x, 5.4, BEHIND.z], [TS.x, 5.4, BEHIND.z]);
    },
    p4_reveal(lt, d, S) {
      env("day", V(BENCH.x, 3, BENCH.z));
      const tk = wt(S, /^रिटायर्ड/, 0.55), k = ease(clamp(lt / 0.6));
      P(dev, BENCH.x, BENCH.z - 0.4, BEHIND.x, BEHIND.z); talk(dev, S, lt, "determined"); if (k < 1) sit(dev); dev.body.position.y = lerp(-0.95, 0, k);
      if (lt > tk - 0.3) { shawl.visible = false; crest.visible = true; swirl(V(BENCH.x, 0, BENCH.z - 0.4), lt, 26, 2.6, 6, 0.4); sparkle(V(BENCH.x, 4, BENCH.z - 0.2), lt - tk, 18); }
      cam(lt, d, [BENCH.x - 0.6, 2.6, BENCH.z + 5], [BENCH.x - 0.5, 2.5, BENCH.z + 4.4], [BENCH.x, 4.8, BENCH.z - 0.4], [BENCH.x, 5, BENCH.z - 0.4]);
    },
    p4_shadow(lt, d, S) {
      env("day", V(TS.x, 3, TS.z - 1));
      shawl.visible = false; crest.visible = true;
      P(dev, BENCH.x, BENCH.z - 0.4, BEHIND.x, BEHIND.z); talk(dev, S, lt, "determined"); point(dev, -0.05);
      P(arjun, BEHIND.x, BEHIND.z, BENCH.x, BENCH.z); arjun.face("shock"); if (Math.sin(lt * 5) > 0.6) arjun.face("shadow");
      fx.tint = [40, 0, 80, 0.06 + 0.06 * Math.sin(lt * 5)];
      cam(lt, d, [TS.x - 13.5, 5, (BENCH.z + BEHIND.z) / 2], [TS.x - 13, 5, (BENCH.z + BEHIND.z) / 2], [TS.x - 0.3, 4.7, (BENCH.z + BEHIND.z) / 2], [TS.x - 0.3, 4.7, (BENCH.z + BEHIND.z) / 2]);
    },
    p4_offer(lt, d, S) {
      env("day", V(TS.x, 3, TS.z - 3));
      shawl.visible = false; crest.visible = true;
      const x = lerp(BENCH.x, BENCH.x - 4, clamp(lt / d)); P(dev, x, BENCH.z - 1.2, x - 10, BENCH.z - 1.2); walk(dev, lt, 5, 0.5); talk(dev, S, lt, "determined"); dev.headG.rotation.y = 1.1;
      P(arjun, BEHIND.x, BEHIND.z, x, BENCH.z - 1.2); arjun.face("determined");
      cam(lt, d, [TS.x + 2.6, 5.6, BEHIND.z + 1.5], [TS.x + 2.4, 5.5, BEHIND.z + 1.3], [x, 4.4, BENCH.z - 1.2], [x, 4.4, BENCH.z - 1.2]);
    },

    // ===== Part 5 =====
    p5_field(lt, d, S) {
      env("night", V(F.x, 3, F.z)); nightFill(0.9); NL(F.x, 9, F.z + 7, 40, 0xbcd0ff);
      P(dev, F.x - 3.5, F.z + 1.5, F.x + 1.5, F.z + 3); dev.face("determined"); shawl.visible = false; crest.visible = true; dev.armR.rotation.x = -0.6;
      P(arjun, F.x + 1.5, F.z + 3, F.x - 3.5, F.z + 1.5); arjun.face("determined");
      cam(lt, d, [F.x - 1, 6, F.z + 16], [F.x - 1, 5.6, F.z + 14], [F.x - 1, 3.4, F.z + 1], [F.x - 1, 3.4, F.z + 1]);
    },
    p5_montage(lt, d, S) {
      env("night", V(F.x, 3, F.z)); nightFill(0.9); NL(F.x, 9, F.z + 7, 40, 0xbcd0ff); shawl.visible = false; crest.visible = true;
      const seg = Math.min(2, Math.floor(lt / (d / 3))), l2 = lt - seg * d / 3;
      if (seg === 0) { const x = F.x - 6 + l2 * 6; P(arjun, x, F.z + 5, x + 10, F.z + 5); run(arjun, lt); arjun.face("determined"); cam(l2, d / 3, [x + 1, 3, F.z + 11], [x + 2, 3, F.z + 11], [x, 3.2, F.z + 5], [x + 1, 3.2, F.z + 5]); }
      else if (seg === 1) { P(arjun, F.x + 1.5, F.z + 3, F.x + 1.5, F.z - 5); arjun.face("determined"); arjun.armL.rotation.x = Math.sin(lt * 14) > 0 ? -1.6 : -0.6; arjun.armR.rotation.x = Math.sin(lt * 14) > 0 ? -0.6 : -1.6; cam(l2, d / 3, [F.x + 1.5, 4.8, F.z - 3], [F.x + 1.5, 4.8, F.z - 2.4], [F.x + 1.5, 4.6, F.z + 3], [F.x + 1.5, 4.6, F.z + 3]); }
      else { P(arjun, F.x + 1.5, F.z + 3, F.x + 1.5, F.z - 5); shadowOn(arjun, lt, 0.7); P(dev, F.x - 3.5, F.z + 1.5, F.x + 1.5, F.z + 3); dev.face("happy"); cam(l2, d / 3, [F.x + 4, 4.8, F.z - 4], [F.x + 3, 4.8, F.z - 4.4], [F.x + 1.5, 4.8, F.z + 3], [F.x + 1.5, 4.8, F.z + 3]); }
    },
    p5_dummy(lt, d, S) {
      env("night", V(F.x, 3, F.z - 2)); nightFill(0.9); NL(F.x + 2, 9, F.z + 5, 40, 0xbcd0ff); shawl.visible = false; crest.visible = true;
      P(dev, F.x - 3.2, F.z + 0.5, F.x, F.z - 2); talk(dev, S, lt, "determined"); point(dev, 0);
      cam(lt, d, [F.x + 2.4, 2.4, F.z + 8.5], [F.x + 2.2, 2.6, F.z + 7.6], [F.x - 0.8, 5, F.z - 1.5], [F.x - 0.8, 5.2, F.z - 1.5]);
    },
    p5_focus(lt, d, S) {
      env("night", V(F.x + 1.5, 3, F.z + 3)); nightFill(0.9); NL(F.x + 1.5, 7, F.z + 7, 30, PURPLE);
      const to = wt(S, /^आज़ाद/, 0.4); P(arjun, F.x + 1.5, F.z + 3, F.x, F.z - 2);
      if (lt < to - 0.2) { arjun.face("neutral"); arjun.headG.rotation.x = 0.18; } else { shadowOn(arjun, slow(lt) * 3, 1); fx.flash = 0.3 * clamp(1 - (lt - to + 0.2) / 0.4); }
      fx.tint = [30, 0, 60, 0.2];
      cam(lt, d, [F.x + 1.2, 5.4, F.z - 1.8], [F.x + 1.3, 5.35, F.z - 0.6], [F.x + 1.5, 5.3, F.z + 3], [F.x + 1.5, 5.3, F.z + 3]);
    },
    p5_punch(lt, d, S) {
      env("night", V(F.x, 3, F.z)); nightFill(0.9); NL(F.x + 2, 8, F.z + 5, 40, PURPLE);
      const tp = wt(S, /^मुक्का/, 0.3), a = lt - tp;
      P(arjun, F.x + 1.0, F.z + 0.6, F.x, F.z - 2); shadowOn(arjun, lt, 0.8); arjun.armR.rotation.x = a > -0.2 ? -1.55 : -0.4;
      if (a > 0) { const k = clamp(a / 1.2); dTop.position.set(-k * 2, 5.0 + Math.sin(k * Math.PI) * 4 + k * 1, -k * 7); dTop.rotation.set(-k * 3, 0, k * 2); ring(V(F.x, 4.5, F.z - 1.2), a, PURPLE, 7, 0.8, false); fx.shake = 1.4 * clamp(1 - a / 1.2); if (a < 0.15) fx.flash = 0.6; }
      cam(lt, d, [F.x + 10.5, 4.8, F.z - 0.7], [F.x + 10, 4.9, F.z - 0.7], [F.x - 0.4, 4.4, F.z - 0.7], [F.x - 0.4, 4.6, F.z - 0.9]);
    },
    p5_dev_shock(lt, d, S) {
      env("night", V(F.x - 3, 3, F.z)); nightFill(0.9); NL(F.x - 1, 8, F.z + 5, 34, 0xbcd0ff); shawl.visible = false; crest.visible = true;
      dTop.position.set(-2, 0.6, -7); dTop.rotation.set(-3, 0, 2);
      P(dev, F.x - 3.2, F.z + 0.5, F.x + 1, F.z + 0.6); talk(dev, S, lt, "shock"); dev.armL.rotation.x = dev.armR.rotation.x = -0.9;
      cam(lt, d, [F.x - 0.6, 4.8, F.z + 7], [F.x - 0.7, 4.8, F.z + 6.4], [F.x - 3.2, 4.4, F.z + 0.5], [F.x - 3.2, 4.4, F.z + 0.5]);
    },
    p5_watch(lt, d, S) {
      env("night", V(TREE.x, 3, TREE.z)); nightFill(0.9); NL(TREE.x - 1, 6.5, TREE.z - 2.5, 20, 0x9fd8ff);
      P(arjun, F.x + 1.0, F.z + 0.6, F.x, F.z - 2); shadowOn(arjun, lt, 0.6);
      P(vikram, TREE.x + 1.5, TREE.z - 0.2, F.x, F.z); vikram.face("shock"); vikram.armR.rotation.x = -1.4;
      phone.visible = true; const h = handPos(vikram); phone.position.copy(h).add(V(0, 0.4, 0)); phone.rotation.set(0, vikram.root.rotation.y, 0);
      cam(lt, d, [F.x + 3.5, 4.8, F.z + 5], [F.x + 4.5, 5, F.z + 5.6], [TREE.x + 1.5, 5.6, TREE.z - 0.2], [TREE.x + 1.5, 6, TREE.z - 0.2]);
    },
    p5_vikram(lt, d, S) {
      env("night", V(TREE.x, 3, TREE.z)); nightFill(0.9); NL(TREE.x + 0.4, 6.2, TREE.z - 2.4, 18, 0x9fd8ff);
      P(vikram, TREE.x + 1.5, TREE.z - 0.2, F.x, F.z); talk(vikram, S, lt, "laugh"); vikram.armR.rotation.x = -1.4;
      phone.visible = true; const h = handPos(vikram); phone.position.copy(h).add(V(0, 0.4, 0)); phone.rotation.set(0, vikram.root.rotation.y, 0);
      fx.tint = [0, 20, 60, 0.2];
      cam(lt, d, [TREE.x - 1.9, 6.1, TREE.z - 3.5], [TREE.x - 1.6, 6.1, TREE.z - 3.2], [TREE.x + 1.5, 6, TREE.z - 0.2], [TREE.x + 1.5, 6, TREE.z - 0.2]);
    },
  };
  return SH;
};
