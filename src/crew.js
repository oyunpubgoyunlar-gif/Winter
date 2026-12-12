import * as T from "three";
import {
  scene,
  metal,
  lit,
  box,
  ring,
  bar,
  mesh,
  cyl,
  ball,
  trim,
  navy,
  ivory,
  gold,
  silver,
  blue,
  white,
  group,
  glow,
  pool,
  pi,
  curve,
  tick,
  grain,
} from "./kit";

const plush = new T.MeshPhysicalMaterial({
  color: 0xfafcff,
  roughness: 0.92,
  map: grain,
  sheen: 1,
  sheenColor: 0xbfeaff,
  sheenRoughness: 0.78,
});
const cocoa = metal(0x311b29, 0.09, 0.2),
  blush = metal(0xff9683, 0, 1);
const silk = metal(0x007dd9, 0.16, 0.5, { map: grain });
// Short tapered tufts follow an ellipsoid normal, with a little gravity.
function fuzzy(p, x, y, z, a, b, c, count) {
  const part = group(p, x, y, z);
  ball(part, plush, 0, 0, 0, a, b, c);
  const vertices = [],
    colors = [];
  const n = new T.Vector3(),
    pos = new T.Vector3(),
    side = new T.Vector3();
  for (let i = 0; i < count; i++) {
    n.randomDirection();
    pos.set(n.x * a, n.y * b, n.z * c);
    side
      .randomDirection()
      .cross(n)
      .normalize()
      .multiplyScalar(0.006 + Math.random() * 0.007);
    vertices.push(...pos.clone().sub(side), ...pos.clone().add(side));
    pos.addScaledVector(n, 0.012 + 0.026 * Math.random());
    pos.y -= 0.019;
    vertices.push(...pos);
    const shade = 0.75 + Math.random() * 0.21;
    for (const v of [shade, shade, 1]) colors.push(v, v, v);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.setAttribute(
    "normal",
    new T.BufferAttribute(new Float32Array(vertices.length), 3),
  );
  const normals = geo.attributes.normal;
  for (let i = 0; i < vertices.length; i += 3) {
    n.fromArray(vertices, i).normalize();
    normals.setXYZ(i / 3, n.x, n.y, n.z);
  }
  const fluff = mesh(
    part,
    geo,
    metal(0xffffff, 0, 0.98, { vertexColors: true, emissive: 0x223042 }),
    0,
    0,
    0,
  );
  fluff.castShadow = false;
  return part;
}
function eye(p, x, y, z, r) {
  const o = group(p, x, y, z);
  ball(o, cocoa, 0, 0, 0, r, r * 1.23, r * 0.58);
  ball(o, white, -r * 0.29, r * 0.46, r * 0.52, r * 0.254);
  ball(o, white, r * 0.31, -r * 0.42, r * 0.54, r * 0.102);
  return o;
}
function captain() {
  const root = group(scene, 0, 0, 2.34),
    body = group(root);
  pool(root, 0, 0, 2.75, 1.75);
  const contact = pool(root, 0, 0.13, 1.55, 0.84);
  const head = group(body, 0, 1.661, 0);
  head.rotation.x = -0.19;
  fuzzy(head, 0, 0, 0, 0.758, 0.708, 0.638, 19000);
  ball(head, metal(0xc69771, 0, 1), 0, -0.026, 0.36, 0.629, 0.492, 0.333);
  ball(head, metal(0xffd19b, 0.01, 0.86), 0, -0.034, 0.399, 0.61, 0.47, 0.321);
  fuzzy(body, 0, 0.778, 0, 0.588, 0.678, 0.493, 11600);
  const arms = [],
    eyes = [];
  for (const s of [-1, 1]) {
    const arm = group(body, 0.463 * s, 1.054, 0);
    fuzzy(arm, 0, -0.326, 0, 0.188, 0.469, 0.208, 3100);
    ball(arm, plush, -0.104 * s, -0.574, 0.139, 0.09, 0.14, 0.086);
    arms.push(arm);
    fuzzy(body, 0.291 * s, 0.182, 0.114, 0.247, 0.18, 0.324, 2200);
    eyes.push(eye(head, 0.244 * s, 0.008, 0.693, 0.056));
    ball(head, blush, 0.369 * s, -0.104, 0.641, 0.098, 0.047, 0.02).rotation.y =
      s * 0.42;
  }
  curve(
    head,
    cocoa,
    [
      [-0.065, -0.105, 0.715],
      [0, -0.14, 0.715],
      [0.065, -0.105, 0.715],
    ],
    0.012,
  );
  ring(body, silk, 0, 1.136, 0, 0.466, 0.103).scale.y = 0.86;
  box(body, silk, -0.341, 0.886, 0.377, 0.2, 0.497, 0.082, 0.04).rotation.z =
    -0.29;
  ball(body, gold, 0, 1.09, 0.505, 0.119, 0.119, 0.044);
  ball(body, navy, 0, 1.09, 0.543, 0.091, 0.091, 0.018);
  for (const a of [0, pi / 2])
    ball(body, white, 0, 1.09, 0.563, 0.019, 0.073, 0.012).rotation.z = a;
  let start = -3;
  tick.push((t) => {
    const dt = t - start,
      joy = Math.max(0, 1 - dt / 2.1);
    body.position.y = joy * 0.215 * Math.abs(Math.sin(dt * 6));
    contact.material.opacity = 0.84 - body.position.y * 2.5;
    contact.scale.setScalar(1 + body.position.y * 1.4);
    body.scale.y = 1 + Math.sin(t * 2.38) * 0.016;
    head.rotation.y = 0.17 * Math.sin(t * 0.91);
    head.rotation.z =
      0.042 * Math.sin(t * 1.49) + joy * 0.135 * Math.sin(dt * 6);
    arms.forEach(
      (a, i) =>
        (a.rotation.z =
          (i ? 1 : -1) *
          (0.57 +
            0.04 * Math.sin(t * 2.38) +
            joy * (1.06 + 0.39 * Math.sin(dt * 10)))),
    );
    for (const e of eyes)
      e.scale.y = Math.max(
        0.07,
        1 - Math.pow(Math.max(0, Math.cos(t * 1.57)), 188),
      );
  });
  return { root, act: (t) => (start = t) };
}
function astro() {
  const root = group(scene, 1.79, 2.51, 0.04);
  const hull = new T.MeshPhysicalMaterial({
    color: 0xf3faff,
    metalness: 0.24,
    roughness: 0.23,
    clearcoat: 1,
    clearcoatRoughness: 0.13,
  });
  const visor = metal(0x080e26, 0.32, 0.2);
  ball(root, hull, 0, 0, 0, 0.561, 0.467, 0.474);
  ball(root, trim, 0, -0.013, 0.218, 0.523, 0.382, 0.333);
  ball(root, visor, 0, -0.013, 0.25, 0.491, 0.357, 0.33);
  const arm = group(root, 0.284, -0.381, 0);
  const eyes = [],
    smiles = [];
  for (const s of [-1, 1]) {
    ball(root, silver, s * 0.534, -0.05, 0, 0.104, 0.205, 0.187);
    ring(root, blue, s * 0.602, -0.05, 0, 0.118, 0.026, 0).rotation.y = pi / 2;
    eyes.push(ball(root, blue, 0.168 * s, 0.006, 0.565, 0.042, 0.102, 0.03));
    glow(root, 0.168 * s, 0.008, 0.593, 0.33, 0.39, 0x35cfff);
    smiles.push(
      curve(
        root,
        blue,
        [
          [0.168 * s - 0.074, 0.004, 0.574],
          [0.168 * s, 0.068, 0.58],
          [0.168 * s + 0.074, 0.004, 0.574],
        ],
        0.021,
      ),
    );
  }
  curve(
    root,
    blue,
    [
      [-0.065, -0.119, 0.56],
      [0, -0.15, 0.561],
      [0.065, -0.119, 0.56],
    ],
    0.012,
  );
  bar(root, silver, [0.16, 0.38, 0], [0.25, 0.611, 0], 0.019);
  ball(root, blue, 0.25, 0.615, 0, 0.058);
  glow(root, 0.25, 0.615, 0, 0.32, 0.32, 0x4fefff);
  ball(root, hull, 0, -0.508, 0, 0.322, 0.321, 0.274);
  ring(root, trim, 0, -0.711, 0, 0.218, 0.049);
  ring(root, blue, 0, -0.766, 0, 0.164, 0.023);
  ball(root, blue, 0, -0.505, 0.267, 0.051);
  ball(arm, hull, 0.094, -0.178, 0, 0.094, 0.23, 0.128).rotation.z = 0.43;
  ball(root, hull, -0.396, -0.535, 0, 0.094, 0.23, 0.128).rotation.z = -0.43;
  glow(root, 0, -0.825, 0, 0.69, 0.46, 0x48e5ff, 0.95);
  cyl(
    root,
    lit(0x63dfff, { transparent: true, opacity: 0.16, depthWrite: false }),
    0,
    -0.976,
    0,
    0.152,
    0.396,
    0.04,
  );
  const shadow = pool(scene, 1.79, 0.04, 1.72, 1.2, 0.014, 0x19172b, 0.42);
  let until = -1;
  tick.push((t) => {
    const waving = t < until;
    root.position.y = 2.49 + 0.123 * Math.sin(t * 1.89);
    root.position.x = 1.79 + 0.071 * Math.sin(t * 0.9);
    shadow.position.x = root.position.x;
    shadow.material.opacity = 0.42 - (root.position.y - 2.49) * 0.5;
    root.rotation.set(
      -0.079,
      -0.31 + 0.119 * Math.sin(t * 1.15),
      0.085 * Math.sin(t * 1.49),
    );
    arm.rotation.z = waving ? 1.61 + 0.334 * Math.sin(t * 13) : 0.05;
    eyes.forEach((o) => (o.visible = !waving));
    smiles.forEach((o) => (o.visible = waving));
  });
  return { root, act: (t) => (until = t + 2.52) };
}
let audio;
function purr() {
  if (!window.AudioContext) return;
  audio ??= new AudioContext();
  audio.resume();
  const gain = audio.createGain(),
    time = audio.currentTime;
  gain.connect(audio.destination);
  gain.gain.setValueAtTime(0.001, time);
  gain.gain.linearRampToValueAtTime(0.105, time + 0.12);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 1.78);
  for (const freq of [76, 101, 126, 151]) {
    const o = audio.createOscillator();
    o.frequency.value = freq;
    o.connect(gain);
    o.start();
    o.stop(time + 1.8);
  }
}
function cat() {
  const root = group(scene, 1.54, 0, 2.56);
  root.rotation.y = -0.32;
  const grey = metal(0x607895, 0.03, 0.92, { map: grain });
  const head = group(root, 0, 0.813, 0.091),
    ears = [],
    eyes = [];
  pool(root, 0, 0, 1.67, 1.16);
  pool(root, 0, 0.1, 0.94, 0.71);
  ball(root, grey, 0, 0.357, 0, 0.303, 0.418, 0.29);
  ball(root, plush, 0, 0.369, 0.147, 0.25, 0.374, 0.186);
  ball(head, plush, 0, 0, 0, 0.372, 0.319, 0.315);
  for (const s of [-1, 1]) {
    const ear = group(head, s * 0.224, 0.195, 0);
    cyl(ear, grey, 0, 0.092, 0, 0.013, 0.319, 0.158, 12);
    cyl(ear, blush, 0, 0.082, 0.042, 0.008, 0.244, 0.124, 12);
    ears.push(ear);
    ball(root, plush, s * 0.137, 0.09, 0.251, 0.11, 0.088, 0.158);
    ball(head, grey, s * 0.141, 0.109, 0.239, 0.124, 0.134, 0.06);
    eyes.push(eye(head, s * 0.142, 0.029, 0.292, 0.052));
    ball(head, plush, s * 0.056, -0.066, 0.287, 0.09, 0.067, 0.051);
    for (let j = 0; j < 3; j++)
      bar(
        head,
        ivory,
        [0.135 * s, -0.073, 0.297],
        [0.432 * s, -0.03 - 0.065 * j, 0.24],
        0.004,
      );
  }
  ball(head, blush, 0, -0.031, 0.343, 0.039, 0.026, 0.018);
  const tailShadow = pool(root, 0.55, -0.144, 0.84, 0.4, 0.014, 0x181326, 0.67);
  const tail = group(root, 0.19, 0.121, -0.144);
  curve(
    tail,
    grey,
    [
      [0, 0, 0],
      [0.41, 0, 0],
      [0.561, 0.164, 0],
      [0.524, 0.379, 0],
    ],
    0.076,
  );
  ball(tail, plush, 0.524, 0.379, 0, 0.077);
  let until = -1;
  tick.push((t) => {
    const happy = t < until;
    tail.rotation.y = 0.53 * Math.sin(t * (happy ? 6 : 2));
    tailShadow.position.z = -0.144 - 0.36 * Math.sin(tail.rotation.y);
    tailShadow.rotation.z = -tail.rotation.y;
    head.rotation.set(
      -0.25 + (happy ? 0.11 * Math.sin(t * 9) : 0),
      0.16 * Math.sin(t),
      0.08 * Math.cos(t * 1.5),
    );
    ears.forEach(
      (e, i) =>
        (e.rotation.z =
          (i ? 1 : -1) * (-0.226 + 0.188 * Math.pow(Math.sin(2 * t + i), 14))),
    );
    for (const e of eyes) e.scale.y = happy ? 0.11 : 1;
  });
  return {
    root,
    act: (t) => {
      until = t + 2;
      purr();
    },
  };
}
export function crew() {
  return [captain(), astro(), cat()];
}
