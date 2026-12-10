// ─────────────────────────────────────────────────────────────
//  Ship engine: hyperspace intro → exterior → board → interior rooms.
//  "Stops" for the room bar: 0 = exterior, 1..4 = ship rooms.
// ─────────────────────────────────────────────────────────────
import { THREE } from "./three/lib.js";
import { buildSpace } from "./three/space.js";
import { buildShip } from "./three/ship.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RGBELoader } from "three/addons/loaders/RGBELoader.js";
import { dressProps } from "./three/props.js";

let labelBoxesReset = null;
const RAIL = 0; // px reserved on the left for the room rail (interior only)

const BASE_FOV = 38;

export function createWorld(container, { onSelect, onHover, onReady, onLevel, onLabels } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  // pixel budget: big/high-DPI screens would otherwise shade 2-4x the pixels of a 1080p screen
  let MAX_PR = Math.min(window.devicePixelRatio, 1.5);
  const budgetPR = () => Math.max(0.75, Math.min(Math.min(window.devicePixelRatio, 1.5), Math.sqrt(2.0e6 / (container.clientWidth * container.clientHeight))));
  renderer.setPixelRatio(MAX_PR);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x000000, 200, 400);
  const camera = new THREE.PerspectiveCamera(BASE_FOV, 1, 0.05, 400);
  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.55, 0.45, 0.82); composer.addPass(bloom);
  const bloomSetSize = bloom.setSize.bind(bloom); bloom.setSize = (w, h) => bloomSetSize(Math.round(w / 2), Math.round(h / 2)); // half-res bloom
  composer.addPass(new OutputPass());

  const makeWorld = (build) => {
    const root = new THREE.Group(); root.visible = false; scene.add(root);
    const interactables = [];
    const register = (group, id, label, focus) => {
      group.traverse(o => { if (o.isMesh && o.material && !Array.isArray(o.material)) { o.material = o.material.clone(); o.userData.baseEmissive = o.material.emissive ? o.material.emissive.clone() : null; o.userData.baseEI = o.material.emissiveIntensity; } });
      group.userData.interactive = { id, label, focus }; interactables.push(group); return group;
    };
    const w = build({ root, register }); w.root = root; w.interactables = interactables; return w;
  };
  const space = makeWorld(buildSpace);
  const ship = makeWorld(buildShip);
  const ROOM_X = ship.rooms.map(r => r.x), BOUNDS = [-15, -5, 5, 15, 25];
  const roomOfObj = new Map(), _cb = new THREE.Box3();
  function assignRooms() {
    roomOfObj.clear();
    for (const c of ship.root.children) {
      if (c.isLight) continue;
      _cb.setFromObject(c); if (_cb.isEmpty()) continue;
      if (_cb.max.x - _cb.min.x > 11) continue;                       // shell: floor, walls, pipes
      const cx = (_cb.min.x + _cb.max.x) / 2;
      if (BOUNDS.some(b => Math.abs(cx - b) < 0.4)) continue;          // bulkheads stay visible
      let best = 0; ROOM_X.forEach((x, k) => { if (Math.abs(cx - x) < Math.abs(cx - ROOM_X[best])) best = k; });
      roomOfObj.set(c, best);
    }
  }
  const roomLights = ROOM_X.map(() => []);
  for (const l of [...ship.root.children]) if (l.isPointLight) {
    let best = 0; ROOM_X.forEach((x, k) => { if (Math.abs(l.position.x - x) < Math.abs(l.position.x - ROOM_X[best])) best = k; });
    roomLights[best].push({ pos: l.position.clone(), color: l.color.clone(), intensity: l.intensity, distance: l.distance, decay: l.decay }); ship.root.remove(l);
  }
  const POOL = Math.max(...roomLights.map(r => r.length));
  const pool = Array.from({ length: POOL }, () => { const l = new THREE.PointLight(0xffffff, 0); ship.root.add(l); return l; });
  function lightRoom(r) { pool.forEach((l, k) => { const spec = roomLights[r] && roomLights[r][k]; if (!spec) { l.intensity = 0; return; } l.position.copy(spec.pos); l.color.copy(spec.color); l.intensity = spec.intensity; l.distance = spec.distance; l.decay = spec.decay; }); }
  function cullTo(stopIdx) { const r = stopIdx - 1; roomOfObj.forEach((idx, c) => { c.visible = r < 0 || idx === r; }); if (r >= 0) lightRoom(r); renderer.shadowMap.needsUpdate = true; }
  assignRooms();
  space.onFlash = () => onLevel && onLevel(STOPS_FLASH, "flash");
  const STOPS_FLASH = { key: "space", index: 0 };
  // image-based lighting: reflections that make metal read as metal
  const pmrem = new THREE.PMREMGenerator(renderer);
  new RGBELoader().load("assets/tex/small_hangar_01_1k.hdr", hdr => { scene.environment = pmrem.fromEquirectangular(hdr).texture; hdr.dispose();
    // hand-built materials get a gentle share of the reflections; real props keep their own
    for (const [r, k] of [[ship.root, 0.35], [space.root, 0.55]]) r.traverse(o => { if (o.isMesh && o.material && !o.userData.prop && "envMapIntensity" in o.material) o.material.envMapIntensity = o.material.userData.keepEnv ? 0.9 : k; });
  });
  dressProps({ root: ship.root, anchors: ship.anchors }).then(() => { labelBoxesReset && labelBoxesReset(); assignRooms(); if (inShip()) cullTo(stop); });
  space.home.pos = new THREE.Vector3(...space.home.pos); space.home.target = new THREE.Vector3(...space.home.target);

  const STOPS = [
    { key: "space", index: 0, title: "Exterior", sub: "deep space", bg: 0x000000, home: space.home },
    ...ship.rooms.map(r => ({ key: r.key, index: r.index + 1, title: r.title, sub: r.sub, bg: 0x10131f, home: r.home }))
  ];
  let stop = 0;
  const inShip = () => stop > 0;
  function applyWorld(isShip) {
    space.root.visible = !isShip; ship.root.visible = isShip;
    const bg = isShip ? 0x10131f : 0x000000;
    scene.background = new THREE.Color(bg); scene.fog.color.setHex(bg);
    scene.fog.near = isShip ? 14 : 200; scene.fog.far = isShip ? 32 : 400;
    renderer.toneMappingExposure = isShip ? 0.92 : 0.95;
    if (typeof applyOffset === "function") applyOffset(isShip);
  }
  function applyOffset(isShip = ship.root.visible) {
    const w = container.clientWidth, h = container.clientHeight;
    if (isShip && w > 760) camera.setViewOffset(w, h, -RAIL, 0, w, h); else camera.clearViewOffset();
    bloom.strength = isShip ? 0.32 : 0.4; bloom.threshold = isShip ? 0.93 : 0.97;
    camera.updateProjectionMatrix();
  }
  applyWorld(false);

  // ── camera ──
  const camTarget = space.home.target.clone();
  camera.position.copy(space.home.pos);
  const tween = { active: false };
  const easeInOut = t => -(Math.cos(Math.PI * t) - 1) / 2;
  const easeIn = t => t * t * t, easeOut = t => 1 - Math.pow(1 - t, 3);
  function fly(pos, tgt, { dur = 1.1, fov = BASE_FOV, ease = easeInOut } = {}) {
    cancelSpring(); // a leftover spring must never steer the camera after a cinematic move
    return new Promise(res => Object.assign(tween, { active: true, t: 0, dur, ease, done: res, fromFov: camera.fov, toFov: fov, fromPos: camera.position.clone(), toPos: pos.clone(), fromTgt: camTarget.clone(), toTgt: tgt.clone() }));
  }
  // critically damped spring for in-ship moves: smooth, and interruptible mid-flight
  const spring = { active: false, pos: new THREE.Vector3(), tgt: new THREE.Vector3(), vp: new THREE.Vector3(), vt: new THREE.Vector3(), done: null, w: 4.2 };
  function glide(pos, tgt, w = 4.2) {
    if (spring.done) spring.done();
    tween.active = false;
    return new Promise(res => { spring.active = true; spring.pos.copy(pos); spring.tgt.copy(tgt); spring.done = res; spring.w = w; });
  }
  function cancelSpring() { if (!spring.active && !spring.done) return; spring.active = false; spring.vp.set(0, 0, 0); spring.vt.set(0, 0, 0); const d = spring.done; spring.done = null; d && d(); }
  function stepSpring(dt) {
    const w = spring.w, k = w * w, c = 2 * w;
    for (const [cur, goal, v] of [[camera.position, spring.pos, spring.vp], [camTarget, spring.tgt, spring.vt]]) {
      v.addScaledVector(goal.clone().sub(cur), k * dt).addScaledVector(v, -c * dt); cur.addScaledVector(v, dt);
    }
    if (camera.fov !== BASE_FOV) { camera.fov += (BASE_FOV - camera.fov) * Math.min(1, dt * 6); camera.updateProjectionMatrix(); }
    if (camera.position.distanceTo(spring.pos) < 0.004 && camTarget.distanceTo(spring.tgt) < 0.004 && spring.vp.length() < 0.01) { spring.active = false; const d = spring.done; spring.done = null; d && d(); }
  }
  function fitHome(s = STOPS[stop]) {
    const p = s.home.pos.clone(), a = camera.aspect;
    if (a < 1.6) p.sub(s.home.target).multiplyScalar(1 + (1.6 - a) * 0.75).add(s.home.target);
    return p;
  }

  let transitioning = false, focused = null, enabled = false, pendingStop = null;
  async function goTo(i) {
    i = Math.max(0, Math.min(STOPS.length - 1, i));
    if (transitioning) { pendingStop = i; return; } // remember clicks made mid-transition
    if (i === stop) { if (focused) { focused = null; await fly(fitHome(), STOPS[stop].home.target); } return; }
    transitioning = true; focused = null; setHover(null);
    const to = STOPS[i];
    if (!inShip() && i > 0) {
      // board: dive into the hatch
      onLevel && onLevel(to, "out");
      const portal = space.shipGroup.localToWorld(new THREE.Vector3(...space.portal));
      await fly(portal.clone().add(new THREE.Vector3(0.6, 0.4, 1.2)), portal, { dur: 1.1, fov: 14, ease: easeIn });
      stop = i; applyWorld(true); cullTo(i);
      const home = fitHome(to);
      camera.position.copy(home.clone().add(new THREE.Vector3(0, 0.6, 7))); camTarget.copy(to.home.target); camera.fov = 60; camera.updateProjectionMatrix();
      onLevel && onLevel(to, "in");
      await fly(home, to.home.target, { dur: 1.4, ease: easeOut });
    } else if (inShip() && i === 0) {
      // exit: pull out of the hull into space
      onLevel && onLevel(to, "out"); cancelSpring(); focused = null;
      await fly(camera.position.clone().add(new THREE.Vector3(0, 1.5, 9)), camTarget, { dur: 0.9, fov: 60, ease: easeIn });
      stop = 0; applyWorld(false);
      const portal = space.shipGroup.localToWorld(new THREE.Vector3(...space.portal));
      camera.position.copy(portal.clone().add(new THREE.Vector3(0.4, 0.3, 0.9))); camTarget.copy(portal); camera.fov = 16; camera.updateProjectionMatrix();
      onLevel && onLevel(to, "in");
      await fly(fitHome(to), to.home.target, { dur: 1.5, ease: easeOut });
    } else {
      // walk between rooms: lateral dolly
      const dir = Math.sign(i - stop) || 1;
      stop = i; onLevel && onLevel(to, "walk");
      await new Promise(r => setTimeout(r, 170));
      cancelSpring(); cullTo(i);
      const home = fitHome(to);
      camera.position.copy(home).add(new THREE.Vector3(0.9 * dir, 0.25, 1.4)); camTarget.copy(to.home.target).add(new THREE.Vector3(0.35 * dir, 0, 0));
      onLevel && onLevel(to, "cut");
      transitioning = false; onLevel && onLevel(to, "done");
      if (pendingStop !== null && pendingStop !== stop) { const n = pendingStop; pendingStop = null; goTo(n); return; }
      await glide(home, to.home.target, 3.6);
      return;
    }
    transitioning = false;
    onLevel && onLevel(to, "done");
    if (pendingStop !== null && pendingStop !== stop) { const n = pendingStop; pendingStop = null; goTo(n); } else pendingStop = null;
  }

  const allInteractables = () => (inShip() ? ship.interactables : space.interactables);
  async function focus(id) {
    const r = ship.roomOf(id);
    if (r < 0) return false;
    if (stop !== r + 1) await goTo(r + 1);
    const g = ship.interactables.find(o => o.userData.interactive.id === id && o.userData.interactive.focus);
    if (!g) return false;
    focused = g; const f = g.userData.interactive.focus;
    // don't make people wait for the camera to fully settle: open the panel while it glides in
    await Promise.race([glide(new THREE.Vector3(...f.pos), new THREE.Vector3(...f.target), 4.5), new Promise(r => setTimeout(r, 700))]);
    return true;
  }
  function reset() { focused = null; return inShip() ? glide(fitHome(), STOPS[stop].home.target, 3.8) : fly(fitHome(), STOPS[stop].home.target); }

  // ── picking ──
  const raycaster = new THREE.Raycaster(), pointer = new THREE.Vector2(9, 9), pSmooth = new THREE.Vector2(), zero = new THREE.Vector2();
  const lookPoint = new THREE.Vector3();
  let hovered = null, lastClient = { x: 0, y: 0 };
  function pick() {
    if (Math.abs(pointer.x) > 2) return null;
    raycaster.setFromCamera(pointer, camera);
    for (const h of raycaster.intersectObjects(allInteractables(), true)) { let o = h.object; while (o && !o.userData.interactive) o = o.parent; if (o) return o; }
    return null;
  }
  function setHighlight(group, on) {
    group.traverse(o => { if (!o.isMesh || !o.userData.baseEmissive) return;
      if (on) { o.material.emissive.setHex(0xd49aae); o.material.emissiveIntensity = Math.max(0.3, o.userData.baseEI || 0); }
      else { o.material.emissive.copy(o.userData.baseEmissive); o.material.emissiveIntensity = o.userData.baseEI; } });
  }
  const el = renderer.domElement;
  function setHover(g) {
    if (g === hovered) { if (g && onHover) onHover(g.userData.interactive, lastClient); return; }
    if (hovered) setHighlight(hovered, false);
    hovered = g; if (g && g.userData.interactive.id !== "deco-saber") setHighlight(g, true);
    el.style.cursor = g ? "pointer" : "default";
    onHover && onHover(g ? g.userData.interactive : null, lastClient);
  }
  const setPointer = e => { const r = el.getBoundingClientRect(); pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); lastClient = { x: e.clientX, y: e.clientY }; };
  el.addEventListener("pointermove", setPointer);
  el.addEventListener("pointerleave", () => pointer.set(9, 9));
  el.addEventListener("click", e => {
    if (!space.introDone) { space.skipIntro(); return; }
    if (!enabled || transitioning) return; setPointer(e);
    const g = pick(); if (!g) return;
    const { id } = g.userData.interactive;
    if (id === "board") { goTo(2); return; }
    if (id === "about") ship.droid.hop();
    onSelect && onSelect(id);
  });
  // arrow keys walk between stops
  window.addEventListener("keydown", e => { if (!enabled || transitioning || document.body.classList.contains("panel-open")) return; if (e.key === "ArrowRight") goTo(stop + 1); if (e.key === "ArrowLeft") goTo(stop - 1); });

  function resize() {
    const w = container.clientWidth, h = container.clientHeight;
    MAX_PR = budgetPR(); if (renderer.getPixelRatio() > MAX_PR) { renderer.setPixelRatio(MAX_PR); composer.setPixelRatio(MAX_PR); }
    renderer.setSize(w, h); composer.setSize(w, h); camera.aspect = w / h;
    applyOffset();
    if (!focused && !tween.active) camera.position.copy(fitHome());
  }
  window.addEventListener("resize", resize); resize();

  // ── floating labels over focusable things in the current room ──
  const labelBoxes = new Map(); const tmp = new THREE.Vector3(), box3 = new THREE.Box3();
  let frameN = 0, ftAcc = performance.now(), ftN = 0, fxLevel = 0;
  // ?fps in the URL shows a live readout, for diagnosing slow machines
  const fpsEl = new URLSearchParams(location.search).has("fps") ? Object.assign(document.body.appendChild(document.createElement("div")), { style: "position:fixed;left:12px;bottom:12px;z-index:99;font:13px sans-serif;color:#fff;background:#000a;padding:4px 8px;border-radius:6px" }) : null;
  labelBoxesReset = () => labelBoxes.clear();
  function computeLabels() {
    if (!inShip() || transitioning || focused || tween.active) return [];
    const room = ship.rooms[stop - 1], out = [];
    const r = el.getBoundingClientRect();
    for (const g of ship.interactables) {
      const info = g.userData.interactive; if (!info.focus || ship.roomOf(info.id) !== stop - 1) continue;
      if (info.id === "about") { g.getWorldPosition(tmp); tmp.y += 1.15; }
      else { if (!labelBoxes.has(g)) { box3.setFromObject(g); labelBoxes.set(g, new THREE.Vector3((box3.min.x + box3.max.x) / 2, box3.max.y + 0.18, (box3.min.z + box3.max.z) / 2)); } tmp.copy(labelBoxes.get(g)); }
      if (Math.abs(tmp.x - room.x) > 5) continue;
      tmp.project(camera); if (tmp.z > 1) continue;
      out.push({ id: info.id, x: r.left + (tmp.x + 1) / 2 * r.width, y: r.top + (1 - tmp.y) / 2 * r.height, hot: hovered === g });
    }
    return out;
  }

  // ── loop ──
  const clock = new THREE.Clock();
  const state = { hovered: null, focused: null, lookPoint, pointer };
  let introNotified = false;
  function frame() {
    const dt = Math.min(clock.getDelta(), 0.1), t = clock.elapsedTime;
    setHover(enabled && space.introDone && !tween.active && !transitioning ? pick() : null);
    pSmooth.lerp(Math.abs(pointer.x) > 2 ? zero : pointer, 0.04);
    if (spring.active && !tween.active) stepSpring(dt);
    else if (tween.active) {
      tween.t = Math.min(1, tween.t + dt / tween.dur); const k = tween.ease(tween.t);
      camera.position.lerpVectors(tween.fromPos, tween.toPos, k); camTarget.lerpVectors(tween.fromTgt, tween.toTgt, k);
      camera.fov = tween.fromFov + (tween.toFov - tween.fromFov) * k; camera.updateProjectionMatrix();
      if (tween.t >= 1) { tween.active = false; tween.done && tween.done(); }
    } else if (!focused && !transitioning && !spring.active) {
      const base = fitHome(), amt = inShip() ? 0.45 : 0.9;
      camera.position.x += (base.x + pSmooth.x * amt - camera.position.x) * 0.06;
      camera.position.y += (base.y + pSmooth.y * amt * 0.5 - camera.position.y) * 0.06;
      camera.position.z += (base.z - camera.position.z) * 0.06;
    }
    camera.lookAt(camTarget);
    raycaster.setFromCamera(Math.abs(pointer.x) > 2 ? zero : pointer, camera);
    lookPoint.copy(raycaster.ray.origin).addScaledVector(raycaster.ray.direction, 6);
    state.hovered = hovered; state.focused = focused;
    (inShip() ? ship : space).update(t, dt, state);
    if (!introNotified && space.introDone && enabled) { introNotified = true; onLevel && onLevel(STOPS[0], "intro-done"); }
    if (frameN % 4 === 0) renderer.shadowMap.needsUpdate = true;
    if (fxLevel === 0) composer.render(); else renderer.render(scene, camera); // level 1+: skip bloom
    // adaptive resolution: drop pixel ratio if frames run long
    // quality ladder, judged on real time every 1.5 s: resolution down to 0.6x, then no bloom, then no shadows
    const now = performance.now(); ftN++;
    if (now - ftAcc > 1500) { const fps = ftN * 1000 / (now - ftAcc); ftAcc = now; ftN = 0; const pr = renderer.getPixelRatio();
      if (fpsEl) fpsEl.textContent = `${fps.toFixed(0)} fps · ${pr.toFixed(2)}x · fx ${fxLevel}`;
      if (fps < 45) {
        if (pr > 0.6) { renderer.setPixelRatio(Math.max(0.6, pr - 0.2)); composer.setPixelRatio(renderer.getPixelRatio()); }
        else if (fxLevel < 2 && ++fxLevel === 2) { renderer.shadowMap.enabled = false; scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); }
      } else if (fps > 58 && pr < MAX_PR && fxLevel === 0) { renderer.setPixelRatio(Math.min(pr + 0.1, MAX_PR)); composer.setPixelRatio(renderer.getPixelRatio()); }
    }
    if (onLabels && (frameN++ % 2 === 0)) onLabels(computeLabels());
  }
  // compile both worlds up front
  applyWorld(true); renderer.compile(scene, camera); applyWorld(false); renderer.compile(scene, camera); resize();
  renderer.setAnimationLoop(frame);
  requestAnimationFrame(() => { onLevel && onLevel(STOPS[0], "done"); onReady && onReady(); });

  return {
    get moving() { return spring.active || tween.active || transitioning; },
    levels: STOPS.map(s => ({ key: s.key, title: s.title, sub: s.sub })),
    get level() { return stop; },
    goTo, focus, reset,
    levelOf(id) { const r = ship.roomOf(id); return r < 0 ? -1 : r + 1; },
    startIntro() { enabled = true; introNotified = false; space.startIntro(); },
    setEnabled(v) { enabled = v; if (!v) setHover(null); },
    pause() { renderer.setAnimationLoop(null); },
    resume() { clock.getDelta(); renderer.setAnimationLoop(frame); },
    droidScreenPos() {
      if (!inShip()) return { x: -999, y: -999 };
      const d = ship.droid, v = new THREE.Vector3(); d.head.getWorldPosition(v); v.y += 0.35 * d.group.scale.y; v.project(camera);
      const r = el.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height };
    }
  };
}
