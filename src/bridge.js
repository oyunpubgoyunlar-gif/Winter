import { titanium } from "./materials";
import { display } from "./holograms";
import * as T from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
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
  pink,
  white,
  group,
  glow,
  pool,
  lamp,
  pi,
  paint,
  panel,
  place,
} from "./kit";

function lighting(renderer) {
  const env = new RoomEnvironment();
  const pm = new T.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(env, 0.04).texture;
  scene.environmentIntensity = 0.32;
  pm.dispose();
  env.dispose();
  scene.add(new T.HemisphereLight(0xb2bafa, 0xedb2c1, 0.57));
  const key = place(scene, new T.DirectionalLight(0xffdec1, 1.01), -4, 7, 4);
  key.castShadow = true;
  Object.assign(key.shadow.camera, {
    left: -9,
    right: 9,
    top: 9,
    bottom: -9,
    near: 0.1,
    far: 24,
  });
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.normalBias = 0.026;
  key.shadow.bias = -0.0005;
  key.shadow.radius = 4;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  lamp(scene, 0x746aff, 24, -3, 4.8, -1, 10);
  lamp(scene, 0xc6a9ff, 11, 1, 5, 1);
  lamp(scene, 0xff7946, 23, 0, 3, -3);
  lamp(scene, 0x46caff, 7, -3.15, 2, 1.35, 4);
  lamp(scene, 0xff872a, 12, 4.55, 2.77, -0.84, 6);
}
function dome() {
  const p = group(scene, 0, 5.45, 0.73);
  const ceiling = mesh(
    p,
    new T.RingGeometry(4.05, 18, 112),
    metal(0x77718c, 0.35, 0.65),
    0,
    0,
    0,
  );
  // Terminate the ceiling at the window instead of covering the sky outside.
  const edge = ceiling.geometry.attributes.position;
  for (let i = 0; i < edge.count; i++)
    edge.setY(i, Math.max(edge.getY(i), -5.18));
  ceiling.rotation.x = pi / 2;
  ceiling.castShadow = false;
  for (const [r, y, w, m] of [
    [4.93, -0.01, 0.03, trim],
    [4.58, -0.08, 0.21, ivory],
    [4.38, -0.12, 0.14, white],
    [4.17, -0.11, 0.15, trim],
    [4, -0.08, 0.038, pink],
    [3.9, 0, 0.05, silver],
  ]) {
    ring(p, m, 0, y, 0, r, w).castShadow = false;
  }
  for (let i = 0; i < 12; i++) {
    const a = (i * pi) / 6;
    bar(
      p,
      trim,
      [Math.cos(a) * 4, 0, Math.sin(a) * 4],
      [0, 1.65, 0],
      0.037,
    ).castShadow = false;
    glow(
      p,
      4.34 * Math.cos(a),
      -0.24,
      4.34 * Math.sin(a),
      3,
      1,
      0xc39bff,
      0.28,
    );
  }
  ring(p, trim, 0, 0.82, 0, 2, 0.045);
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++) {
      cyl(p, white, s * (5.4 + i * 0.36), -0.04, -2 + i * 1.6, 0.145, 0.05);
      glow(p, s * (5.4 + i * 0.36), -0.07, -2 + i * 1.6, 0.92, 0.44, 0xffddbb);
    }
}
function niche(x) {
  const p = group(scene, x, 0, -3.52);
  p.rotation.y = -Math.sign(x) * 0.44;
  cyl(p, ivory, 0, 2.72, 0, 0.776, 5.44);
  for (const y of [0.16, 1.04, 4.64, 5.32]) {
    cyl(p, trim, 0, y, 0, 0.793, 0.11);
    ring(
      p,
      y == 1.04 || y == 4.64 ? pink : silver,
      0,
      y + 0.05,
      0,
      0.793,
      0.018,
    );
  }
  for (const y of [1.95, 3.67]) {
    box(p, trim, 0, y, 0.716, 1.02, 1.42, 0.18, 0.08);
    box(
      p,
      metal(0x473861, 0.22, 0.55, { emissive: 0x2d125d }),
      0,
      y,
      0.805,
      0.93,
      1.32,
      0.04,
      0.04,
    );
    box(p, pink, 0, y + 0.61, 0.85, 0.81, 0.038, 0.04);
    box(p, silver, 0, y - 0.62, 0.86, 1.02, 0.065, 0.28);
    glow(p, 0, y + 0.3, 0.88, 1.35, 1.38, 0xb271ff, 0.71);
    const rocket = group(p, 0, y - 0.17, 0.96);
    ball(rocket, ivory, 0, 0, 0, 0.137, 0.387, 0.137);
    cyl(rocket, gold, 0, 0.31, 0, 0.016, 0.238, 0.124);
    ball(rocket, blue, 0, 0.06, 0.132, 0.065, 0.065, 0.02);
    for (const s of [-1, 1])
      ball(rocket, gold, 0.14 * s, -0.239, 0, 0.055, 0.184, 0.07).rotation.z =
        s * 0.38;
    cyl(rocket, trim, 0, -0.39, 0, 0.118, 0.12, 0.175);
  }
  pool(scene, x, -3.4, 3, 3);
}
function window() {
  const frame = metal(0x4a445f, 0.67);
  pool(scene, 0, -3.94, 16, 2);
  box(scene, ivory, 0, 0.376, -4.33, 11, 0.75, 0.93);
  box(scene, trim, 0, 0.79, -4.28, 11, 0.13, 1.16, 0.05);
  box(scene, pink, 0, 0.82, -3.69, 11, 0.025, 0.042);
  for (const x of [-4.96, -2.53, 2.53, 4.96]) {
    box(scene, frame, x, 3, -4.22, 0.113, 5, 0.22, 0.032);
    box(scene, silver, x - 0.058, 3, -4.14, 0.015, 5, 0.05);
  }
  for (const s of [-1, 1])
    box(scene, trim, 3.78 * s, 4.55, -4.24, 2.5, 0.073, 0.16);
  box(scene, ivory, 0, 5.28, -4.48, 11, 0.49, 0.42);
  box(scene, white, 0, 5.04, -4.25, 11, 0.04, 0.053);
  const reflection = paint(1024, 512, (c) => {
    c.strokeStyle = "#dacfff";
    c.lineWidth = 8;
    c.beginPath();
    c.ellipse(512, -20, 389, 77, 0, 0, pi);
    c.stroke();
    for (let i = 0; i < 4; i++) c.fillRect(180 + 205 * i, 398, 22, 3);
  });
  panel(scene, reflection, 0, 2.92, -4.07, 10, 4.14, 0.115, true);
  for (const s of [-1, 1]) {
    const p = group(scene, 5.2 * s, 0, -4.28);
    p.rotation.y = -s * 0.966;
    const x = s * 7.2;
    box(p, titanium(false, s), x, 2.72, -0.18, 14.4, 5.44, 0.36);
    for (const y of [0.18, 0.96, 4.47, 5.27]) {
      box(p, trim, x, y, 0.012, 14.4, y == 0.18 ? 0.28 : 0.042, 0.062);
      if (y != 0.96)
        box(
          p,
          y == 4.47 ? gold : pink,
          x,
          y + 0.065,
          0.052,
          14.4,
          0.024,
          0.036,
        );
    }
    pool(p, x, 0, 19, 2.6);
    pool(p, x, 0, 19, 0.92);
    niche(s * 5.18);
    // A recessed joint behind each floating display gives the glass a depth cue.
    for (const offset of [2.42, 5.78, 9.14]) {
      box(p, trim, s * offset, 2.71, 0.004, 0.011, 3.46, 0.007);
      for (const y of [1.09, 4.33])
        box(p, silver, s * offset, y, 0.009, 0.034, 0.119, 0.008);
    }
    display(group(p, s * 3.46, 2.79, 0.115), s);
  }
}
export function bridge(renderer) {
  lighting(renderer);
  const floor = titanium(true);
  box(scene, floor, 0, -0.105, 5, 38, 0.2, 19);
  for (const r of [3.9, 3.98, 5.6, 7.53])
    ring(scene, r === 3.98 ? gold : trim, 0, 0, 0.5, r, 0.012);
  for (let i = 0; i < 24; i++) {
    const g = group(scene, 0, 0, 0.5);
    g.rotation.y = (i * pi) / 12;
    box(g, trim, 0, -0.004, 4.79, 0.012, 0.01, 1.57);
  }
  pool(scene, -3, 1.35, 6, 5, 0.013, 0x568aff, 0.48, true);
  pool(scene, 4.8, -0.65, 6, 6, 0.013, 0xff9b36, 0.38, true);
  const inlay = lit(0xe5caff, {
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });
  for (const r of [1.7, 1.755]) ring(scene, inlay, 0, 0.008, 2.34, r, 0.009);
  for (let i = 0; i < 16; i++) {
    const g = group(scene, 0, 0.009, 2.34);
    g.rotation.y = (i * pi) / 8;
    box(g, inlay, 0, 0, 1.58, 0.018, 0.003, i % 4 ? 0.09 : 0.33);
  }
  pool(scene, 0, 2.34, 4.7, 4.7, 0.006, 0xb794eb, 0.24, true);
  dome();
  window();
}
