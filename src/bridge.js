import * as T from "three";
import {
  scene,
  pi,
  paint,
  panel,
  navy,
  mesh,
  group,
  silver,
  trim,
  ivory,
  blue,
  ice,
  ring,
  curve,
  cyl,
  lamp,
  pool,
  box,
  glow,
} from "./kit";
import { glazing } from "./glass";
import { display } from "./holograms";
import { titanium } from "./materials";

const shell = titanium(),
  height = 5.65,
  radius = 11;
// Arc length along the window wall and radial inset are independent.
function point(u, y, d) {
  const a = u / radius;
  return [Math.sin(a) * (radius - d), y, 5 - Math.cos(a) * (radius - d)];
}
function strip(mat, pathA, pathB) {
  const vertices = [],
    indices = [],
    uv = [];
  for (let i = 0; i < pathA.length; i++) {
    vertices.push(...pathA[i], ...pathB[i]);
    uv.push(i / (pathA.length - 1), 0, i / (pathA.length - 1), 1);
    const j = i * 2;
    if (i) indices.push(j - 2, j - 1, j, j, j - 1, j + 1);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(vertices, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  mat.side = T.DoubleSide;
  const face = mesh(scene, geo, mat, 0, 0, 0);
  if (mat === glazing) face.renderOrder = -1;
}
function arc(start, end, y, d) {
  return Array.from({ length: 81 }, (_, i) =>
    point(start + ((end - start) * i) / 80, y, d),
  );
}
function wall(start, end, y1, y2, d, mat) {
  strip(mat, arc(start, end, y1, d), arc(start, end, y2, d));
}
function windowFrame() {
  wall(-8.96, 8.96, 0, height, 0, glazing);
  // Layered rounded reveals, with the upper corners softer than the sill.
  function outline(pad, d, outer = false) {
    const path = [];
    for (const [x, y] of [
      [1, 1],
      [-1, 1],
      [-1, -1],
      [1, -1],
    ]) {
      const a0 = Math.atan2(y, x) - pi / 4;
      const r = outer ? 0 : (y > 0 ? 1.46 : 0.83) + pad;
      const w = outer ? 8.96 : 8.47 + pad;
      const h = outer ? height / 2 : 2.41 + pad;
      for (let i = 0; i <= 18; i++) {
        const a = a0 + (i * pi) / 36;
        const u = x * (w - r) + r * Math.cos(a);
        const v = y * (h - r) + r * Math.sin(a);
        path.push(point(u, height / 2 + v, d));
      }
      for (let i = 1; i < 50; i++) {
        const f = 1 - i / 25;
        path.push(
          point(
            x * (x === y ? (w - r) * f : w),
            height / 2 +
              y * (x === y ? h : (h - r) * f + (outer ? 0 : (0.63 * i) / 50)),
            d,
          ),
        );
      }
    }
    return [...path, path[0]];
  }
  strip(shell, outline(0, 0.43, true), outline(0, 0, true));
  const layers = [
    [0, 0, trim],
    [0.034, 0.1, silver],
    [0.085, 0.14, silver],
    [0.14, 0.28, trim],
    [0.184, 0.29, shell],
    [0.25, 0.39, trim],
    [0.28, 0.39, ivory],
    [0.4, 0.43, shell],
  ];
  layers.forEach(([w, d, m], i) => {
    const next = layers[i + 1];
    strip(
      m,
      outline(w, d),
      next ? outline(next[0], next[1]) : outline(0, 0.43, true),
    );
  });
}
// Low angled control surfaces below the floating readouts.
function station(s) {
  const p = group(scene, 7.29 * s, 0, 0.25);
  p.rotation.y = -s * 0.89;
  pool(p, 0, 0, 4.68, 2);
  box(p, trim, 0, 0.58, 0, 3.33, 1.15, 0.83, 0.17);
  box(p, shell, 0, 0.65, 0.29, 2.73, 0.94, 0.55, 0.12);
  box(p, blue, 0, 0.29, 0.568, 2.33, 0.016, 0.014);
  const deck = group(p, 0, 1.28, 0);
  deck.rotation.x = 0.42;
  box(deck, silver, 0, 0, 0, 3.71, 0.22, 1.15, 0.085);
  box(deck, navy, 0, 0.11, 0, 3.52, 0.05, 0.98, 0.025);
  box(deck, blue, 0, 0.014, 0.574, 3.37, 0.018, 0.014);
  const controls = paint(1024, 256, (c) => {
    c.fillStyle = "#041933";
    c.fillRect(0, 0, 1024, 256);
    c.strokeStyle = "#299ccc";
    c.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      c.roundRect(12 + 250 * i, 15, 233, 226, 19);
      c.stroke();
      for (let j = 0; j < 8; j++) {
        c.fillStyle = j % 3 ? "#2385bb" : "#68eaff";
        c.fillRect(
          29 + i * 250,
          45 + j * 23,
          30 + 77 * (1 + Math.cos(j * 1.26 + i)),
          8,
        );
      }
    }
  });
  const display = panel(deck, controls, 0, 0.141, 0, 3.42, 0.92);
  display.rotation.x = -pi / 2;
  display.material.color.multiplyScalar(1.9);
}
function bays(s) {
  station(s);
  const side = (a, b, y, Y, d, m) => wall(a * s, b * s, y, Y, d, m);
  // Close both halves at the rear seam. Overlap the floor and roof edges.
  side(8.92, pi * radius + 0.06, -0.05, height + 0.05, 0, shell);
  side(9.45, 14.1, 1.38, 4.47, 0.045, trim);
  for (const [y, h, d, m] of [
    [0, 0.23, 0.39, trim],
    [0.23, 0.045, 0.4, blue],
    [0.28, 0.13, 0.29, ivory],
    [1.22, 0.026, 0.02, trim],
    [4.63, 0.035, 0.02, trim],
    [5.18, 0.12, 0.1, silver],
    [5.32, 0.022, 0.14, ice],
    [5.4, 0.25, 0.23, ivory],
  ]) {
    side(8.96, 26, y, y + h, d, m);
  }
  for (const u of [9.05, 14.53, 19.8]) {
    const root = group(scene, ...point(s * u, 0, 0.28));
    root.rotation.y = (-s * u) / radius;
    cyl(root, ivory, 0, height / 2, 0, 0.49, height);
    for (const y of [0.26, 0.44, 5.14, 5.33]) {
      cyl(root, silver, 0, y, 0, 0.508, 0.114);
      ring(root, blue, 0, y + 0.065, 0, 0.497, 0.018);
    }
    box(root, trim, 0, 2.79, 0.484, 0.14, 4.22, 0.042, 0.02);
    box(root, blue, 0, 2.79, 0.512, 0.034, 4.08, 0.032);
    glow(root, 0, 2.8, 0.54, 1.16, 5.6, 0x029aff, 0.19);
    glow(root, 0, 0.55, 0.54, 1.58, 1.57, 0x00caff, 0.26);
  }
  const hud = group(scene, ...point(s * 11.78, 0, 0.89));
  hud.rotation.y = (-s * 11.78) / radius;
  display(group(hud), s);
  for (const u of [9.68, 14.23]) {
    const led = group(scene, ...point(u * s, 2.92, 0.064));
    led.rotation.y = (-u * s) / radius;
    box(led, ice, 0, 0, 0, 0.021, 2.9, 0.02);
  }
}
function dome() {
  const z = 0.05,
    r = 5.59;
  const roof = mesh(
    scene,
    new T.RingGeometry(r, 11.04, 128),
    ivory,
    0,
    height,
    z,
  );
  const positions = roof.geometry.attributes.position;
  for (let i = 129; i < positions.count; i++)
    positions.setY(i, positions.getY(i) + 5 - z);
  roof.rotation.x = pi / 2;
  const glass = mesh(
    scene,
    new T.SphereGeometry(r, 64, 24, 0, pi * 2, 0, pi / 2),
    glazing,
    0,
    height,
    z,
  );
  glass.scale.y = 0.49;
  glass.renderOrder = -1;
  for (const [size, t, m, y] of [
    [4.78, 0.08, trim, 0],
    [4.9, 0.093, silver, 0],
    [5.05, 0.034, silver, 0],
    [5.24, 0.15, ivory, 0.01],
    [5.45, 0.051, trim, 0],
    [5.56, 0.026, blue, 0],
    [5.75, 0.12, shell, 0],
    [6.39, 0.023, silver, 0],
    [7.17, 0.066, trim, 0],
  ]) {
    ring(scene, m, 0, height - y, z, size + 0.73, t);
  }
  for (const a of [0.63, 1.27])
    ring(
      scene,
      silver,
      0,
      height + r * 0.49 * Math.sin(a),
      z,
      r * Math.cos(a),
      0.021,
    );
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) * pi) / 4;
    curve(
      scene,
      trim,
      Array.from({ length: 14 }, (_, j) => {
        const b = (j * pi) / 26;
        return [
          r * Math.cos(a) * Math.cos(b),
          height + r * 0.49 * Math.sin(b),
          z + r * Math.sin(a) * Math.cos(b),
        ];
      }),
      0.028,
    );
  }
}
export function bridge() {
  windowFrame();
  bays(1);
  bays(-1);
  dome();
  for (const [r, m, t] of [
    [3.82, silver, 0.016],
    [4, blue, 0.011],
    [4.08, trim, 0.011],
    [7.64, silver, 0.035],
    [7.77, silver, 0.024],
    [10.1, trim, 0.044],
    [10.19, silver, 0.025],
  ]) {
    ring(scene, m, 0, 0.002, 1.24, r, t);
  }
  for (let i = 0; i < 24; i++) {
    const rail = group(scene, 0, 0, 1.24);
    rail.rotation.y = (i * pi) / 12;
    box(rail, trim, 0, 0.005, 5.87, 0.025, 0.005, 3.54);
    box(rail, silver, 0, 0.004, 4.18, 0.054, 0.006, 0.21);
  }
  for (const x of [-6.45, 6.45]) {
    glow(scene, x, 4.48, -2.65, 2.7, 3.3, 0x3185ff, 0.08);
    pool(scene, x, -2.1, 4.3, 6.8, 0.007, 0x008bff, 0.17, true);
  }
  pool(scene, -3.55, 1.24, 4.1, 3.9, 0.008, 0x009fff, 0.24, true);
  pool(scene, 1.79, 0.04, 1.34, 1.15, 0.008, 0x12bfff, 0.19, true);

  lamp(scene, 0xff9a43, 5.4, 4.48, 2.72, -0.83, 4.9);
}
