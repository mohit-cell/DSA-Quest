import * as T from "three";
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { writeFileSync } from "node:fs";
global.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};
const mats = {},
  geos = {};
function group(parent, name, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.name = name;
  g.position.set(x, y, z);
  parent?.add(g);
  return g;
}
function part(parent, name, x, y, z, w, h, d, color, shape = "box", roll = 0) {
  let geo = (geos[shape] ??=
    shape === "box"
      ? new RoundedBoxGeometry(1, 1, 1, 1, 0.16)
      : shape === "gem"
        ? new T.OctahedronGeometry(0.67)
        : shape === "ball"
          ? new T.SphereGeometry(0.5, 16, 12)
          : new T.CylinderGeometry(shape === "cone" ? 0 : 0.5, 0.5, 1, 8));
  let m = (mats[color] ??= new T.MeshStandardMaterial({
    color,
    metalness: 0.28,
    roughness: 0.42,
    emissive: color == cyan || color == red ? color : 0,
    emissiveIntensity: 0.65,
  }));
  let o = new T.Mesh(geo, m);
  o.name = name;
  o.scale.set(w, h, d);
  o.position.set(x, y, z);
  o.rotation.z = roll;
  parent.add(o);
  return o;
}
const dark = "#151e39",
  black = "#070e20",
  steel = "#50628d",
  white = "#edf6ff",
  cyan = "#3cfff4",
  red = "#ff355c",
  gold = "#ffbc40";
async function output(root, track, height) {
  let clip = new T.AnimationClip("Idle", 3, [
    new T.VectorKeyframeTrack(
      track.name + ".position",
      [0, 1.5, 3],
      [
        0,
        track.position.y,
        0,
        0,
        track.position.y + height,
        0,
        0,
        track.position.y,
        0,
      ],
    ),
  ]);
  let glb = await new GLTFExporter().parseAsync(root, {
    binary: true,
    animations: [clip],
  });
  writeFileSync("public/" + root.name + ".glb", new Uint8Array(glb));
}
const hero = group(null, "Vega"),
  torso = group(hero, "Torso", 0, 1.13),
  head = group(torso, "Head", 0, 0.9);
part(torso, "Suit", 0, 0, 0, 0.83, 0.88, 0.6, dark);
part(torso, "Plate", 0, 0.1, 0.18, 0.87, 0.54, 0.38, steel);
part(torso, "Belt", 0, -0.26, 0, 0.93, 0.17, 0.68, black);
part(torso, "Buckle", 0, -0.26, 0.36, 0.25, 0.13, 0.08, gold);
part(torso, "Core", 0, 0.08, 0.41, 0.24, 0.28, 0.12, cyan, "gem");
part(torso, "Scarf", 0, 0.42, 0, 1.02, 0.28, 0.8, red);
part(torso, "Tail", -0.63, 0.16, -0.43, 0.48, 1.39, 0.1, red, "box", -0.88);
part(torso, "Cape", 0, -0.23, -0.43, 0.95, 1.34, 0.1, "#be234c").rotation.x =
  -0.24;
part(head, "Shell", 0, 0.1, 0, 1.36, 1.19, 1.17, white);
part(head, "Seal", 0, 0.04, 0.32, 1.39, 0.92, 0.72, dark);
part(head, "Glass", 0, 0.03, 0.48, 1.24, 0.76, 0.52, black);
part(head, "Stripe", 0, 0.69, 0.02, 0.24, 0.06, 1, steel);
part(head, "Brow", 0, 0.53, 0.56, 0.22, 0.25, 0.19, cyan, "gem");
for (let i of [-1, 1]) {
  part(head, "Ear" + i, i * 0.71, 0.07, 0, 0.23, 0.6, 0.58, steel);
  part(head, "Beacon" + i, i * 0.83, 0.08, 0, 0.05, 0.34, 0.27, cyan);
  part(head, "Eye" + i, i * 0.26, 0.04, 0.75, 0.116, 0.32, 0.06, cyan);
  part(head, "Glint" + i, i * 0.4, -0.14, 0.75, 0.12, 0.033, 0.04, steel);
  part(hero, "Leg" + i, i * 0.25, 0.56, 0, 0.36, 0.64, 0.38, black);
  part(hero, "Boot" + i, i * 0.29, 0.28, 0.06, 0.48, 0.48, 0.63, steel);
  part(hero, "Sole" + i, i * 0.29, 0.085, 0.06, 0.51, 0.14, 0.66, dark);
  part(hero, "Knee" + i, i * 0.28, 0.51, 0.23, 0.34, 0.27, 0.16, white);
  let arm = group(torso, i === 1 ? "SwordArm" : "Arm", i * 0.56, 0.25, 0);
  arm.rotation.z = i * 0.16;
  part(arm, "Sleeve" + i, 0, -0.3, 0, 0.35, 0.75, 0.42, dark);
  part(arm, "Guard" + i, 0, -0.04, 0, 0.47, 0.36, 0.57, white);
  part(arm, "Cuff" + i, 0, -0.48, 0, 0.39, 0.16, 0.45, steel);
  part(arm, "Fist" + i, 0, -0.68, 0.05, 0.36, 0.36, 0.42, black);
}
await output(hero, torso, 0.052);
let bot = group(null, "Pip"),
  pod = group(bot, "Pod");
part(pod, "Hull", 0, 0, 0, 1.54, 1.08, 1.1, white);
part(pod, "Face", 0, 0.02, 0.4, 1.36, 0.84, 0.6, black);
part(pod, "Antenna", 0, 0.7, 0, 0.06, 0.38, 0.06, steel);
part(pod, "Orb", 0, 0.95, 0, 0.25, 0.25, 0.25, gold, "ball");
part(pod, "Engine", 0, -0.54, 0, 0.64, 0.23, 0.64, steel, "tube");
part(pod, "Flame", 0, -0.75, 0, 0.3, 0.52, 0.3, cyan, "gem");
for (let i of [-1, 1]) {
  part(pod, "Eye" + i, i * 0.25, 0.04, 0.72, 0.13, 0.34, 0.06, cyan);
  part(
    pod,
    "Wing" + i,
    i * 0.89,
    -0.12,
    0,
    0.22,
    0.64,
    0.48,
    gold,
    "box",
    i * 0.32,
  );
}
await output(bot, pod, 0.18);
let boss = group(null, "Warden"),
  mask = group(boss, "Mask");
part(mask, "Skull", 0, 0, 0, 1.7, 1.46, 1.3, dark);
part(mask, "Jaw", 0, -0.56, 0.45, 0.96, 0.65, 0.7, steel);
part(mask, "Mouth", 0, -0.6, 0.81, 0.55, 0.15, 0.1, black);
for (let i of [-1, 1]) {
  part(
    mask,
    "Eye" + i,
    i * 0.37,
    0.01,
    0.68,
    0.56,
    0.16,
    0.14,
    red,
    "box",
    i * 0.35,
  );
  part(
    mask,
    "Horn" + i,
    i * 0.83,
    0.66,
    0,
    0.45,
    1.26,
    0.51,
    gold,
    "cone",
    -i * 0.38,
  );
  part(
    mask,
    "Fang" + i,
    i * 0.28,
    -0.63,
    0.9,
    0.15,
    0.36,
    0.15,
    white,
    "cone",
    Math.PI,
  );
  part(mask, "Gauntlet" + i, i * 1.2, -0.52, 0.41, 0.61, 0.74, 0.68, steel);
  part(mask, "Rune" + i, i * 1.2, -0.52, 0.78, 0.25, 0.34, 0.1, red, "gem");
}
await output(boss, mask, 0.12);
