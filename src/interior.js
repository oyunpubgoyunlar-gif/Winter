import { modelSlot } from "./models";
import { projection } from "./holograms";

import {
  scene,
  metal,
  lit,
  box,
  ring,
  bar,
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

function consoleTable() {
  const p = group(scene, -3.55, 0, 1.24);
  pool(p, 0, 0, 3.8, 2.74);
  cyl(p, trim, 0, 0.092, 0, 0.69, 0.18, 0.84);
  ring(p, blue, 0, 0.066, 0, 0.8, 0.021);
  cyl(p, silver, 0, 0.24, 0, 0.27, 0.205, 0.72);
  cyl(p, ivory, 0, 0.659, 0, 0.174, 0.68, 0.31);
  for (const y of [0.39, 0.95, 1.04]) ring(p, blue, 0, y, 0, 0.3, 0.031);
  cyl(p, trim, 0, 1.09, 0, 1.09, 0.31, 0.29);
  cyl(p, silver, 0, 1.253, 0, 1.19, 0.14, 1.12);
  ring(p, white, 0, 1.298, 0, 1.182, 0.025);
  cyl(p, navy, 0, 1.34, 0, 1.17, 0.06);
  for (const r of [0.28, 0.39, 0.65, 1, 1.12])
    ring(p, r === 0.39 ? white : blue, 0, 1.379, 0, r, 0.009);
  for (let i = 0; i < 24; i++) {
    const g = group(p, 0, 1.381, 0);
    g.rotation.y = (i * pi) / 12;
    box(
      g,
      i % 4 ? blue : white,
      0,
      0,
      0.864,
      0.021,
      0.012,
      i % 4 ? 0.036 : 0.144,
    ).userData.staticLED = true;
  }
  modelSlot("masa", p, 1.38);
  const holo = group(p, 0, 2.3, 0);
  projection(p, holo);
  const orbit = ring(holo, white, 0, 0, 0, 0.81, 0.012, 1.23);
  orbit.rotation.y = 0.34;
  ring(holo, blue, 0, 0, 0, 0.66, 0.009, 0.36).rotation.y = 1.1;
  const star = ball(holo, white, 0, 0, 0, 0.045);
  glow(holo, 0, 0, 0, 2.4, 2.4, 0x23acff, 0.21);
  glow(p, 0, 1.43, 0, 2.79, 0.66, 0x58eeff, 0.71);
  for (let i = 0; i < 3; i++)
    ring(p, blue, 0, 1.49 + i * 0.115, 0, 0.2 + i * 0.04, 0.007);
  tick.push((t) => {
    holo.position.y = 2.34 + Math.sin(t * 0.92) * 0.06;
    star.position
      .set(0.81 * Math.cos(t), 0.81 * Math.sin(t), 0)
      .applyQuaternion(orbit.quaternion);
  });
}
const foliage = [0x125052, 0x198376, 0x349f87].map((color) => metal(color));
function plant(x, y, z, k) {
  const p = group(scene, x, y, z);
  p.scale.setScalar(k);
  pool(p, 0, 0, 1.55, 1.33);
  cyl(p, ivory, 0, 0.31, 0, 0.432, 0.6, 0.311);
  ring(p, gold, 0, 0.575, 0, 0.43, 0.026);
  cyl(p, navy, 0, 0.615, 0, 0.388, 0.025);
  for (let i = 0; i < 12; i++) {
    const g = group(p, 0, 0.6, 0);
    g.rotation.y = i * 2.4;
    const h = 0.46 + 0.04 * i;
    const leaf = ball(g, foliage[i % 3], 0, h * 0.83, 0.32, 0.156, h, 0.064);
    leaf.rotation.x = 1.1 - 0.079 * i;
  }
}
function telescope() {
  const p = group(scene, -2.48, 0, -2.71);
  pool(p, 0, 0, 2.55, 1.79);
  for (let i = 0; i < 3; i++) {
    const g = group(p);
    g.rotation.y = (i * pi * 2) / 3;
    bar(g, silver, [0, 1.88, 0], [0, 0.07, 0.81], 0.057);
    bar(g, trim, [0, 1.85, 0], [0, 0.83, 0.475], 0.082);
    ball(g, navy, 0, 0.065, 0.81, 0.097, 0.082, 0.097);
  }
  cyl(p, trim, 0, 1.87, 0, 0.177, 0.29);
  const scope = group(p, 0, 2.22, 0);
  scope.rotation.z = -1.19;
  scope.rotation.x = -0.32;
  cyl(scope, silver, 0, 0, 0, 0.237, 1.58, 0.19);
  for (const [y, r, h, m] of [
    [-0.91, 0.121, 0.42, trim],
    [-1.13, 0.15, 0.11, gold],
    [0.71, 0.292, 0.3, trim],
    [0.87, 0.254, 0.034, blue],
    [0.88, 0.29, 0.024, gold],
    [0, 0.254, 0.127, trim],
    [-0.71, 0.225, 0.12, trim],
  ]) {
    cyl(scope, m, 0, y, 0, r, h);
  }
  cyl(scope, trim, -0.33, -0.12, 0, 0.064, 0.68);
  bar(scope, gold, [0, 0, 0], [-0.33, 0, 0], 0.052);
  modelSlot("teleskop", p, 2.84);
}
function library() {
  const p = group(scene, 3.54, 0, -3.05);
  p.rotation.y = -0.24;
  pool(p, 0, 0, 2.63, 1.42);
  box(p, trim, 0, 1.35, -0.25, 1.54, 2.64, 0.12, 0.05);
  for (const s of [-1, 1])
    box(p, ivory, s * 0.737, 1.37, 0, 0.089, 2.72, 0.63, 0.04);
  const books = [0x325384, 0x427a87, 0xa88f7a, 0x457082, 0x203358].map((c) =>
    metal(c),
  );
  for (let i = 0; i < 5; i++) {
    const y = 0.1 + i * 0.645;
    box(p, ivory, 0, y, 0, 1.55, 0.09, 0.68, 0.032);
    if (i === 4) break;
    for (let j = 0; j < 8; j++) {
      const x = -0.598 + j * 0.147,
        h = 0.32 + 0.2 * Math.abs(Math.sin(i + j * 2));
      box(
        p,
        books[(i * 2 + j) % 5],
        x,
        y + 0.05 + h / 2,
        0.095,
        0.129,
        h,
        0.315,
        0.012,
      );
      box(p, gold, x, y + 0.17, 0.255, 0.112, 0.024, 0.012);
    }
  }
  modelSlot("kitaplik", p, 2.73);
  plant(3.7, 2.738, -3, 0.34);
}
function lounge() {
  const rug = metal(0x1f3046, 0.05, 1, { map: grain });
  pool(scene, 4.69, -0.48, 4.8, 4.66);
  cyl(scene, rug, 4.69, 0.016, -0.48, 1.79, 0.026);
  ring(scene, gold, 4.69, 0.034, -0.48, 1.655, 0.016);
  const p = group(scene, 4.39, 0.04, -0.42);
  p.rotation.y = -0.48;
  pool(p, 0, 0, 3.13, 2.47);
  pool(p, 0, 0, 1.85, 1.45);
  cyl(p, trim, 0, 0.41, 0, 0.094, 0.7);
  for (let i = 0; i < 5; i++) {
    const g = group(p);
    g.rotation.y = (i * 2 * pi) / 5;
    bar(g, silver, [0, 0.29, 0], [0, 0.064, 0.736], 0.036);
    ball(g, navy, 0, 0.066, 0.736, 0.075);
    pool(g, 0, 0.736, 0.52, 0.41);
  }
  const fabric = metal(0x5d6676, 0, 0.86, {
    map: grain,
    bumpMap: grain,
    bumpScale: 0.022,
  });
  ball(p, fabric, 0, 1.44, -0.45, 0.956, 0.949, 0.347).rotation.x = -0.33;
  ball(p, ivory, 0, 0.84, 0, 1.012, 0.287, 0.912);
  for (const s of [-1, 1])
    ball(p, fabric, 0.827 * s, 1.227, 0, 0.183, 0.549, 0.758).rotation.x = 0.62;
  ball(p, fabric, 0, 1.044, 0.14, 0.811, 0.211, 0.736);
  const pillow = box(
    p,
    metal(0x99492b, 0, 0.93, { map: grain }),
    0.229,
    1.468,
    -0.016,
    0.747,
    0.623,
    0.321,
    0.154,
  );
  pillow.rotation.set(-0.32, 0.12, -0.195);
  modelSlot("koltuk", p, 2.39);
  const light = group(scene, 5.66, 0.04, -1.48);
  cyl(light, trim, 0, 0.059, 0, 0.48, 0.11);
  curve(
    light,
    gold,
    [
      [0, 0.06, 0],
      [0, 2.84, 0],
      [-0.18, 3.57, 0],
      [-0.68, 3.87, 0],
      [-1.1, 3.68, 0],
      [-1.17, 3.33, 0],
    ],
    0.039,
  );
  cyl(
    light,
    metal(0x815336, 0.6, 0.39, { emissive: 0x703410 }),
    -1.17,
    3.145,
    0,
    0.33,
    0.456,
    0.508,
  );
  ring(light, gold, -1.17, 3.37, 0, 0.33, 0.034);
  ball(light, lit(0xffbf6b), -1.17, 2.89, 0, 0.496, 0.099, 0.496);
  glow(light, -1.17, 2.94, 0.48, 2.91, 2.91, 0xff852d, 0.27);
  glow(light, -1.17, 2.89, 0.48, 1.46, 0.49, 0xffbc52, 0.53);
  modelSlot("lamba", light, 3.9);
  const table = group(scene, 5.75, 0, 0.38);
  pool(table, 0, 0, 1.4, 1, 0.047);
  cyl(table, gold, 0, 0.49, 0, 0.045, 0.91);
  cyl(table, trim, 0, 0.085, 0, 0.291, 0.066);
  cyl(table, ivory, 0, 0.926, 0, 0.512, 0.087);
  ring(table, gold, 0, 0.917, 0, 0.514, 0.021);
  for (let i = 0; i < 3; i++)
    box(
      table,
      [navy, ivory, gold][i],
      0.085,
      1.02 + i * 0.096,
      0,
      0.49,
      0.084,
      0.344,
      0.023,
    ).rotation.y = i * 0.356;
  const moon = group(table, -0.192, 1.367, 0);
  const pts = [];
  for (let i = 0; i < 12; i++)
    pts.push([
      0.168 * Math.cos(1 + i * 0.39),
      0.168 * Math.sin(1 + i * 0.39),
      0,
    ]);
  curve(moon, white, pts, 0.036);
  glow(moon, 0, 0, 0, 0.77, 0.77, 0x88dcff);
}
export function interior() {
  telescope();
  plant(-5.16, 0, -0.54, 0.97);

  consoleTable();
  library();
  lounge();
}
