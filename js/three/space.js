// EXTERIOR — a classic black starfield and the ship dropping out of hyperspace.
import { THREE, P, mat, shadow, box, cyl, sph, at, canvasTex, glow, dotTex } from "./lib.js";

export function buildSpace({ root, register }) {
  root.add(new THREE.AmbientLight(0x6070a0, 0.18));
  const sun = new THREE.DirectionalLight(0xfff1e8, 2.6); sun.position.set(-7, 6, 7); root.add(sun);
  const rimL = new THREE.DirectionalLight(0x8fb4ff, 1.5); rimL.position.set(6, 2.5, -9); root.add(rimL);
  const under = new THREE.DirectionalLight(0xd49aae, 0.5); under.position.set(0, -6, 4); root.add(under);

  // classic starfield: pure black, crisp white dots in three brightness layers
  const starTex = (() => { const c = document.createElement("canvas"); c.width = c.height = 32; const g = c.getContext("2d"); const r = g.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(0.25, "rgba(255,255,255,.9)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
  const starLayers = [];
  for (const [n, size, op] of [[2600, 0.35, 0.75], [700, 0.6, 0.95], [90, 1.1, 1]]) {
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(90 + Math.random() * 30); pos.set([v.x, v.y, v.z], i * 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size, map: starTex, transparent: true, opacity: op, depthWrite: false, fog: false }));
    pts.userData.op = op; root.add(pts); starLayers.push(pts);
  }
  const stars = { material: { set opacity(v) { starLayers.forEach(l => (l.material.opacity = l.userData.op * v)); } } };

  // hyperspace streaks (only during the arrival)
  const S = 700, streakPos = new Float32Array(S * 6), seeds = [];
  for (let i = 0; i < S; i++) { const a = Math.random() * Math.PI * 2, r = 2.5 + Math.random() * 34; seeds.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, z: -Math.random() * 170 }); }
  const streakGeo = new THREE.BufferGeometry(); streakGeo.setAttribute("position", new THREE.BufferAttribute(streakPos, 3));
  const streaks = new THREE.LineSegments(streakGeo, new THREE.LineBasicMaterial({ color: 0xeef3ff, transparent: true, opacity: 0.9, fog: false }));
  root.add(streaks);

  // ── the ship: YT-1300-style light freighter (Falcon look) ──
  const ship = new THREE.Group(); root.add(ship);
  const hullTex = canvasTex(1024, 512, (g, w, h) => {
    g.fillStyle = "#c3c7cf"; g.fillRect(0, 0, w, h);
    // concentric bands (v runs centre → rim → underside)
    for (const y of [40, 95, 150, 205, 250, 262, 300, 360, 430]) { g.fillStyle = "rgba(40,44,60,.45)"; g.fillRect(0, y, w, 2); }
    // radial panel seams + plates
    for (let band = 0; band < 6; band++) {
      const y0 = [0, 40, 95, 150, 205, 262][band], y1 = [40, 95, 150, 205, 250, 300][band];
      let x = 0;
      while (x < w) { const pw = 18 + Math.random() * 60; g.fillStyle = "rgba(40,44,60,.35)"; g.fillRect(x, y0, 1.5, y1 - y0);
        const r = Math.random();
        if (r < 0.12) { g.fillStyle = "rgba(201,127,152,.55)"; g.fillRect(x + 2, y0 + 3, pw - 4, y1 - y0 - 6); }
        else if (r < 0.35) { g.fillStyle = `rgba(${Math.random() < 0.5 ? "120,126,142" : "220,224,232"},.35)`; g.fillRect(x + 2, y0 + 3, pw - 4, y1 - y0 - 6); }
        x += pw; }
    }
    // weathering streaks + scorch
    for (let i = 0; i < 220; i++) { g.fillStyle = `rgba(60,58,66,${Math.random() * 0.12})`; g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 3, 6 + Math.random() * 40); }
    for (let i = 0; i < 18; i++) { const x = Math.random() * w, y = 60 + Math.random() * 200, r = 10 + Math.random() * 30; const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, "rgba(50,46,52,.35)"); gr.addColorStop(1, "rgba(50,46,52,0)"); g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); }
  });
  const tl = new THREE.TextureLoader();
  const detail = (k, rx, ry) => { const t = tl.load(`assets/tex/blue_metal_plate_${k}.webp`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); return t; };
  const hull = new THREE.MeshStandardMaterial({ map: hullTex, normalMap: detail("nor", 14, 3), normalScale: new THREE.Vector2(0.55, 0.55), roughnessMap: detail("arm", 14, 3), roughness: 0.9, metalness: 0.55 });
  hull.userData.keepEnv = true;
  const hullD = new THREE.MeshStandardMaterial({ color: 0xa9aeb8, normalMap: detail("nor", 3, 3), normalScale: new THREE.Vector2(0.5, 0.5), roughnessMap: detail("arm", 3, 3), roughness: 0.95, metalness: 0.3 }), dark = mat(0x22273a, { roughness: 0.55, metalness: 0.4 }), mid = mat(0x8a909e, { roughness: 0.6, metalness: 0.45 });
  // saucer (lathe profile)
  const prof = [[0.001, 0.66], [0.55, 0.66], [0.62, 0.52], [1.0, 0.5], [2.6, 0.38], [3.1, 0.22], [3.25, 0.06], [3.25, -0.06], [3.1, -0.22], [2.6, -0.34], [1.0, -0.42], [0.001, -0.45]].map(([r, y]) => new THREE.Vector2(r, y));
  const saucer = shadow(new THREE.Mesh(new THREE.LatheGeometry(prof, 96), hull)); ship.add(saucer);
  const topY = r => (r < 1 ? 0.5 : 0.5 - (r - 1) * 0.075);
  // mandibles
  for (const sgn of [1, -1]) {
    const sh = new THREE.Shape(); const pts = [[1.9, 0.42], [5.0, 0.48], [5.1, 0.62], [4.95, 1.12], [2.6, 1.62], [1.9, 1.6]]; pts.forEach(([x, y], i) => (i ? sh.lineTo(x, y * sgn) : sh.moveTo(x, y * sgn))); sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.34, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 1 });
    const m = shadow(new THREE.Mesh(geo, hullD)); m.rotation.x = -Math.PI / 2; m.position.y = -0.17; ship.add(m);
    for (let i = 0; i < 7; i++) at(ship, box(0.18 + Math.random() * 0.3, 0.05, 0.12 + Math.random() * 0.2, Math.random() < 0.5 ? mid : hullD, 0.01), 2.3 + Math.random() * 2.4, 0.2, sgn * (0.65 + Math.random() * 0.7));
    at(ship, box(2.6, 0.04, 0.05, dark, 0.01), 3.4, 0.19, sgn * 0.48);
  }
  at(ship, box(0.6, 0.3, 0.9, mid, 0.04), 2.05, 0, 0);
  // cockpit tube on the starboard side
  const ck0 = new THREE.Vector3(1.55, 0.04, 2.55), ck1 = new THREE.Vector3(3.05, 0.04, 2.95), ckDir = ck1.clone().sub(ck0), ckLen = ckDir.length(); ckDir.normalize();
  const tubeProf = [[0.001, 0], [0.36, 0], [0.37, 0.15], [0.33, ckLen * 0.55], [0.3, ckLen * 0.85], [0.27, ckLen], [0.001, ckLen]].map(([r, y]) => new THREE.Vector2(r, y));
  const tube = shadow(new THREE.Mesh(new THREE.LatheGeometry(tubeProf, 40), hullD)); tube.position.copy(ck0); tube.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), ckDir); ship.add(tube);
  for (let i = 1; i < 4; i++) { const rr = new THREE.Mesh(new THREE.TorusGeometry(0.335 - i * 0.015, 0.012, 6, 40), dark); rr.position.copy(ck0.clone().addScaledVector(ckDir, ckLen * i / 4)); rr.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), ckDir); ship.add(rr); }
  const canopy = new THREE.Group(); canopy.position.copy(ck1); canopy.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), ckDir); ship.add(canopy);
  const coneProf = [[0.27, 0], [0.24, 0.18], [0.16, 0.34], [0.001, 0.4]].map(([r, y]) => new THREE.Vector2(r, y));
  at(canopy, new THREE.Mesh(new THREE.LatheGeometry(coneProf, 40), mat(0x141a2c, { roughness: 0.08, metalness: 0.85, emissive: 0x6f9fd0, emissiveIntensity: 0.12 })), 0, 0, 0);
  at(canopy, new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.015, 6, 40), mid), 0, 0.18, 0).rotation.x = Math.PI / 2;
  // radar dish (port-forward) + quad turret (top centre)
  const dishG = new THREE.Group(); dishG.position.set(1.5, topY(1.9), -1.25); ship.add(dishG);
  at(dishG, cyl(0.05, 0.08, 0.3, mid, 10), 0, 0.15, 0);
  const dsh = at(dishG, new THREE.Mesh(new THREE.SphereGeometry(0.6, 32, 10, 0, Math.PI * 2, 0, 0.75), mat(0xd3d7df, { side: THREE.DoubleSide, roughness: 0.5, metalness: 0.3 })), 0, 0.55, 0); dsh.rotation.set(Math.PI, 0, 0.5);
  at(dishG, cyl(0.03, 0.03, 0.3, dark, 6), 0.1, 0.35, 0).rotation.z = 0.5;
  const turret = new THREE.Group(); turret.position.set(0, 0.66, 0); ship.add(turret);
  at(turret, cyl(0.42, 0.48, 0.12, mid, 32), 0, 0.02, 0);
  at(turret, new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(0x2b3550, { roughness: 0.15, metalness: 0.5, emissive: 0x9fd0f0, emissiveIntensity: 0.12 })), 0, 0.06, 0);
  for (const dz of [-0.12, 0.12]) for (const dy of [0.12, 0.2]) at(turret, cyl(0.025, 0.025, 0.7, dark, 8), 0.5, dy, dz).rotation.z = Math.PI / 2;
  // docking rings on both flanks
  for (const sgn of [1, -1]) { const d = at(ship, cyl(0.28, 0.32, 0.36, mid, 24), -0.2, 0, sgn * 3.15); d.rotation.x = Math.PI / 2; at(ship, cyl(0.2, 0.2, 0.38, dark, 24), -0.2, 0, sgn * 3.16).rotation.x = Math.PI / 2; }
  // surface detail: flush equipment in two rings, radial ribs, rim ribs
  const gMats = [mid, hullD, mat(0x9aa0ad, { roughness: 0.7, metalness: 0.4 })];
  for (let i = 0; i < 260; i++) {
    const band = i % 3 === 0 ? [1.05, 1.28] : i % 3 === 1 ? [1.36, 1.62] : [2.28, 2.62];
    const a2 = Math.random() * Math.PI * 2, r = band[0] + Math.random() * (band[1] - band[0]);
    if (Math.cos(a2) > 0.6 && Math.abs(Math.sin(a2)) < 0.55 && r > 1.9) continue;
    const h = 0.012 + Math.random() * 0.035;
    const g = at(ship, box(0.04 + Math.random() * 0.12, h, 0.04 + Math.random() * 0.1, gMats[i % 3], 0.006), Math.cos(a2) * r, topY(r) + h / 2 - 0.004, Math.sin(a2) * r);
    g.rotation.y = -a2; g.rotation.z = (r - 1) * 0.075; g.castShadow = false;
  }
  for (let i = 0; i < 72; i++) { const a2 = i / 72 * Math.PI * 2; if (Math.cos(a2) > 0.62 && Math.abs(Math.sin(a2)) < 0.5) continue; const rr = at(ship, box(0.05, 0.2, 0.09, i % 2 ? mid : dark, 0.01), Math.cos(a2) * 3.22, 0, Math.sin(a2) * 3.22); rr.rotation.y = -a2; }
  for (const r of [1.3, 2.2]) { const tr = at(ship, new THREE.Mesh(new THREE.TorusGeometry(r, 0.025, 6, 96), dark), 0, topY(r) + 0.01, 0); tr.rotation.x = Math.PI / 2; }
  // rear engine strip (the big blue curve)
  const engineGlows = [];
  const engG = new THREE.Group(); engG.rotation.y = -(Math.PI - 0.75); ship.add(engG);
  const eng = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.09, 8, 64, 1.5), glow(0xbfe0ff)); eng.rotation.x = Math.PI / 2; engG.add(eng);
  const engBack = new THREE.Mesh(new THREE.TorusGeometry(3.15, 0.16, 8, 64, 1.5), dark); engBack.rotation.x = Math.PI / 2; engG.add(engBack);
  for (let i = 0; i <= 6; i++) { const a = Math.PI - 0.75 + i * 0.25; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: dotTex(), color: 0x8fc3ff, transparent: true, opacity: 0.7, depthWrite: false, blending: THREE.AdditiveBlending })); sp.position.set(Math.cos(a) * 3.45, 0, Math.sin(a) * 3.45); sp.scale.setScalar(1.6); ship.add(sp); engineGlows.push(sp); }
  const engLight = new THREE.PointLight(0x8fc3ff, 10, 8, 2); engLight.position.set(-3.8, 0.3, 0); ship.add(engLight);
  // running lights at the mandible tips
  const nav = [at(ship, sph(0.06, glow(P.rose)), 5.05, 0.05, 0.55), at(ship, sph(0.06, glow(0x9fd0f0)), 5.05, 0.05, -0.55)];
  // boarding ramp glow underneath
  const ramp = at(ship, new THREE.Mesh(new THREE.PlaneGeometry(0.8, 1.1), glow(0xffd7b0, { transparent: true, opacity: 0.0 })), -0.6, -0.47, 1.2); ramp.rotation.x = Math.PI / 2;
  register(ship, "board", "Board the ship →", null);
  ship.scale.setScalar(0.92);
  ship.rotation.set(0.38, -0.62, 0.05);

  // arrival: in hyperspace (streaks) → flash → ship snaps out of its stretch and coasts in
  const IN_HYPER = 1.9, SNAP = 0.55, COAST = 1.6;
  let introT = -1, introDur = IN_HYPER + SNAP + COAST, flashed = false, onFlash = null;
  const ease = t => 1 - Math.pow(1 - t, 3);
  const heading = new THREE.Vector3();
  function setStreaks(len, speed, dt, alpha) {
    const a = streakGeo.attributes.position.array;
    seeds.forEach((s, i) => {
      s.z += speed * dt; if (s.z > 10) s.z -= 170;
      a[i * 6] = s.x; a[i * 6 + 1] = s.y; a[i * 6 + 2] = s.z; a[i * 6 + 3] = s.x; a[i * 6 + 4] = s.y; a[i * 6 + 5] = s.z - len;
    });
    streakGeo.attributes.position.needsUpdate = true; streaks.material.opacity = alpha; streaks.visible = alpha > 0.01;
  }
  setStreaks(0, 0, 0, 0);

  const rest = new THREE.Vector3(0, 0, 0);
  return {
    key: "space", title: "Deep space", sub: "the ship",
    bg: 0x000000, fog: [200, 400], exposure: 1.05,
    home: { pos: [0.6, 3.4, 14.5], target: [0.8, 0.0, 0] },
    portal: [-0.6, -0.45, 1.2],
    shipGroup: ship,
    set onFlash(fn) { onFlash = fn; },
    startIntro() { introT = 0; flashed = false; ship.visible = false; },
    skipIntro() { introT = introDur; ship.visible = true; ship.scale.setScalar(0.92); },
    get introDone() { return introT < 0 || introT >= introDur; },
    update(t, dt, s) {
      heading.set(1, 0, 0).applyQuaternion(ship.quaternion);
      if (introT >= 0 && introT < introDur) {
        introT += dt;
        if (introT < IN_HYPER) {
          // still in hyperspace: tunnel of streaks, no stars, no ship
          const k = introT / IN_HYPER;
          setStreaks(26 + 10 * Math.sin(k * 3), 230, dt, Math.min(1, k * 3));
          stars.material.opacity = 0; ship.visible = false;
        } else if (introT < IN_HYPER + SNAP) {
          // drop out: streaks collapse into stars, ship un-stretches and decelerates hard
          if (!flashed) { flashed = true; onFlash && onFlash(); }
          const k = (introT - IN_HYPER) / SNAP, e = ease(k);
          setStreaks(26 * (1 - e) + 0.05, 230 * (1 - e) + 2, dt, 1 - e);
          stars.material.opacity = e;
          ship.visible = true; ship.scale.set(0.92 * (1 + 14 * Math.pow(1 - e, 2)), 0.92, 0.92);
          ship.position.copy(rest).addScaledVector(heading, -26 * Math.pow(1 - e, 2) + 2.2);
        } else {
          // coast to a stop
          const k = (introT - IN_HYPER - SNAP) / COAST, e = ease(k);
          if (streaks.visible) setStreaks(0, 0, 0, 0);
          stars.material.opacity = 1; ship.scale.setScalar(0.92);
          ship.position.copy(rest).addScaledVector(heading, 2.2 * (1 - e));
        }
      } else {
        if (streaks.visible) setStreaks(0, 0, 0, 0); stars.material.opacity = 1; ship.visible = true; ship.scale.setScalar(0.92);
        ship.position.set(0, Math.sin(t * 0.6) * 0.06, 0);
      }
      const hot = s.hovered === ship;
      ship.rotation.y = -0.62 + Math.sin(t * 0.2) * 0.04; ship.rotation.z = 0.05 + Math.sin(t * 0.5) * 0.015;
      engineGlows.forEach((g, i) => { if (g.isSprite) g.material.opacity = 0.6 + Math.sin(t * 9 + i) * 0.12; });
      nav.forEach((n, i) => (n.visible = Math.sin(t * 3 + i * Math.PI) > 0));
      ramp.material.opacity += ((hot ? 0.8 : 0.15 + Math.sin(t * 2) * 0.1) - ramp.material.opacity) * 0.1;
    }
  };
}
