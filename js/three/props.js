// Real CC0 models from Poly Haven (polyhaven.com), placed into the ship.
// Loaded after the ship is built so the hyperspace intro is never blocked.
import { THREE } from "./lib.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

const K = 1.22; // the ship is built ~1.2x real-world scale

export async function dressProps({ root, anchors }) {
  const loader = new GLTFLoader(); loader.setMeshoptDecoder(MeshoptDecoder);
  const cache = new Map();
  const load = (name) => {
    if (!cache.has(name)) cache.set(name, loader.loadAsync(`assets/models/${name}.glb`).then(g => g.scene));
    return cache.get(name).then(src => src.clone(true));
  };
  // place: real scale ×K (or fit the largest side to `fit`), sit it on y, rotate, cast shadows
  async function put(name, { x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1, fit, parent = root, ground = true } = {}) {
    const obj = await load(name);
    const box = new THREE.Box3().setFromObject(obj), size = box.getSize(new THREE.Vector3());
    const k = fit ? fit / Math.max(size.x, size.y, size.z) : K * s;
    obj.scale.setScalar(k);
    const wrap = new THREE.Group(); wrap.add(obj);
    const c = box.getCenter(new THREE.Vector3());
    obj.position.set(-c.x * k, ground ? -box.min.y * k : -c.y * k, -c.z * k);
    wrap.position.set(x, y, z); wrap.rotation.set(rx, ry, rz);
    const big = Math.max(size.x, size.y, size.z) * k > 0.6;
    obj.traverse(o => { if (o.isMesh) { o.castShadow = big; o.receiveShadow = true; o.userData.prop = true; if (o.material) o.material.envMapIntensity = 0.6; } });
    parent.add(wrap); return wrap;
  }

  const B = -3; // back wall z
  const jobs = [];
  const add = (...a) => jobs.push(put(...a).catch(e => console.warn("prop", a[0], e)));

  // ── every room: wall lamps by the bulkheads, ceiling fluorescents, an air duct
  for (const X of [-10, 0, 10, 20]) {
    for (const dx of [-4.35, 4.35]) add("industrial_wall_lamp", { x: X + dx, y: 2.95, z: B + 0.02, ground: false, s: 1.3 });
    for (const dx of [-2.2, 2.2]) add("mounted_fluorescent_lights", { x: X + dx, y: 4.36, z: 0.4, rx: Math.PI, ground: false, s: 1.2 });
  }

  // ── cockpit (x = -10)
  add("vintage_spacecraft_instrument", { x: -11.9, y: 1.12, z: B + 0.8, ry: 0, s: 1.2, ground: false });
  add("vintage_radio_transceiver", { x: -8.4, y: 1.0, z: B + 0.72, ry: -0.15, s: 1 });
  add("office_notepads", { x: -9.0, y: 1.06, z: B + 1.05, ry: 0.4, s: 0.45 });
  add("wooden_military_crate", { x: -13.8, y: 0, z: -2.3, ry: 0.1 });
  add("old_military_crate", { x: -13.6, y: 0.56, z: -2.35, ry: -0.2, s: 0.75 });

  // ── lounge (x = 0)
  add("sofa_02", { x: 0.7, y: 0, z: -2.45, s: 1.25 });
  add("throw_pillows_01", { x: 0.7, y: 0.5, z: -2.5, s: 1.25 });
  add("side_table_01", { x: -1.25, y: 0, z: -2.4 });
  add("gamepad", { x: -1.25, y: 0.68, z: -2.35, ry: 0.6, s: 0.9 });
  add("potted_plant_01", { x: 2.35, y: 0, z: -2.55, s: 1.1 });
  add("potted_plant_02", { x: -2.2, y: 0, z: -2.5, ry: 1.2 });

  // ── workbench (x = 10)
  const BY = 1.1, BZ = -2.2;
  add("metal_tool_chest", { x: 13.3, y: 0, z: -2.25, ry: 0, s: 1.25 });
  add("metal_toolbox", { x: 9.6, y: 0, z: -0.9, ry: 0.3 });
  add("retro_multimeter", { x: 10.35, y: BY, z: BZ + 0.45, ry: -0.3 });
  add("desk_lamp_arm_01", { x: 12.25, y: BY, z: BZ - 0.25, ry: -0.6 });
  add("screwdrivers_02", { x: 8.1, y: BY, z: BZ + 0.5, ry: 0.4 });
  add("pliers", { x: 8.45, y: BY + 0.01, z: BZ + 0.45, rx: Math.PI / 2, ry: 0.2, ground: false, s: 1.2 });
  add("steel_frame_shelves_01", { x: 5.75, y: 0, z: -0.5, ry: Math.PI / 2, fit: 2.4 });
  add("old_military_crate", { x: 5.9, y: 0, z: 1.5, ry: 0.15, s: 0.8 });
  if (anchors.saber) {
    jobs.push(put("bench_vice_01", { parent: anchors.saber, fit: 0.42, ry: Math.PI / 2 }).then(v => {
      const b = new THREE.Box3().setFromObject(v); anchors.hilt.position.y = (b.max.y - anchors.saber.position.y) - 0.05;
    }).catch(e => console.warn("vice", e)));
  }
  if (anchors.tiny) add("circuit_board", { parent: anchors.tiny, x: 0, y: 0, z: -0.02, fit: 0.55 });

  // ── terrarium (x = 20): plants, a small lab cart with microscope + chemistry set
  add("potted_plant_02", { x: 16.4, y: 0, z: 0.3, ry: 0.4, s: 1.2 });
  add("potted_plant_01", { x: 23.8, y: 0, z: 0.7, ry: 2.1 });
  add("potted_plant_02", { x: 17.3, y: 0, z: 1.1, ry: 2.6, s: 0.9 });
  const cart = new THREE.Group(); cart.position.set(22.9, 0, -0.9); root.add(cart);
  const cm = new THREE.MeshStandardMaterial({ color: 0x5a6480, metalness: 0.7, roughness: 0.4 });
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.05, 0.7), cm); top.position.y = 0.92; top.castShadow = top.receiveShadow = true; cart.add(top);
  const shelf = top.clone(); shelf.position.y = 0.3; cart.add(shelf);
  for (const [dx, dz] of [[-0.6, -0.3], [0.6, -0.3], [-0.6, 0.3], [0.6, 0.3]]) { const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.92, 8), cm); leg.position.set(dx, 0.46, dz); cart.add(leg); }
  add("industrial_microscope", { parent: cart, x: -0.35, y: 0.945, z: 0, ry: -0.5 });
  add("chemistry_set", { parent: cart, x: 0.3, y: 0.945, z: 0.05, ry: -0.2, s: 0.8 });
  add("seeding_tray_01", { parent: cart, x: 0.2, y: 0.33, z: 0 });

  await Promise.all(jobs);
}

export const PROP_CREDITS = "3D models, textures and lighting: Poly Haven (polyhaven.com), CC0.";
