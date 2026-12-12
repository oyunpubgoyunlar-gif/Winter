import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

export const scene = new T.Scene(),
  pi = Math.PI,
  tick = [];
export const metal = (color, metalness = 0.24, roughness = 0.52, opts = {}) =>
  new T.MeshStandardMaterial({ color, metalness, roughness, ...opts });
export const lit = (color, opts = {}) =>
  new T.MeshBasicMaterial({ color, ...opts });
export function texture(path) {
  const map = new T.TextureLoader().load("./" + path + ".webp");
  map.colorSpace = T.SRGBColorSpace;
  return map;
}
export const grain = texture("grain");
grain.wrapS = grain.wrapT = T.RepeatWrapping;
grain.repeat.set(3, 3);
export const ivory = metal(0x161b26, 0.54, 0.41),
  trim = metal(0x111e31, 0.68, 0.31),
  silver = metal(0x4c6381, 0.76, 0.36),
  gold = metal(0x648cb1, 0.65, 0.32),
  navy = metal(0x071420, 0.33),
  white = lit(0xf4ffff),
  blue = lit(new T.Color(0.01, 1.2, 2.6)),
  ice = lit(new T.Color(0.14, 1.64, 2.45));
export function place(parent, obj, x, y, z) {
  parent.add(obj);
  obj.position.set(x, y, z);
  return obj;
}
export const group = (parent, x = 0, y = 0, z = 0) =>
  place(parent, new T.Group(), x, y, z);
export function mesh(p, g, m, x, y, z) {
  const o = place(p, new T.Mesh(g, m), x, y, z);
  o.castShadow = o.receiveShadow = m.isMeshStandardMaterial && !m.transparent;
  return o;
}
const sphere = new T.SphereGeometry(1, 22, 16),
  cube = new T.BoxGeometry();
export function ball(p, m, x, y, z, a, b = a, c = a) {
  const o = mesh(p, sphere, m, x, y, z);
  o.scale.set(a, b, c);
  return o;
}
export function box(p, m, x, y, z, w, h, d, r = 0) {
  const o = mesh(
    p,
    r ? new RoundedBoxGeometry(w, h, d, 3, r) : cube,
    m,
    x,
    y,
    z,
  );
  if (!r) o.scale.set(w, h, d);
  return o;
}
export const cyl = (p, m, x, y, z, r, h, b = r, n = 32) =>
  mesh(p, new T.CylinderGeometry(r, b, h, n), m, x, y, z);
export function ring(p, m, x, y, z, r, t, tilt = pi / 2) {
  const o = mesh(p, new T.TorusGeometry(r, t, 6, 72), m, x, y, z);
  o.rotation.x = tilt;
  return o;
}
export function bar(p, m, start, end, r) {
  const a = new T.Vector3(...start),
    b = new T.Vector3(...end);
  const o = cyl(p, m, ...a.clone().lerp(b, 0.5), r, a.distanceTo(b), r, 10);
  o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), b.sub(a).normalize());
  return o;
}
export function curve(p, m, pts, r) {
  return mesh(
    p,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(pts.map((v) => new T.Vector3(...v))),
      22,
      r,
      8,
    ),
    m,
    0,
    0,
    0,
  );
}
export function paint(w, h, draw) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const map = new T.CanvasTexture(c);
  map.colorSpace = T.SRGBColorSpace;
  return map;
}
export function panel(p, map, x, y, z, w, h, opacity = 1, add = false) {
  return mesh(
    p,
    new T.PlaneGeometry(w, h),
    lit(0xffffff, {
      map,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: add ? T.AdditiveBlending : T.NormalBlending,
    }),
    x,
    y,
    z,
  );
}
const fade = paint(128, 128, (c) => {
  const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [i, a] of [
    [0, 1],
    [0.28, 0.78],
    [0.6, 0.32],
    [1, 0],
  ])
    g.addColorStop(i, "rgba(255,255,255," + a + ")");
  c.fillStyle = g;
  c.fillRect(0, 0, 128, 128);
});
export function glow(p, x, y, z, w, h, color, opacity = 0.6) {
  const s = place(
    p,
    new T.Sprite(
      new T.SpriteMaterial({
        map: fade,
        color,
        transparent: true,
        opacity,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    ),
    x,
    y,
    z,
  );
  s.scale.set(w, h, 1);
  return s;
}
export function pool(
  p,
  x,
  z,
  w,
  d,
  y = 0.012,
  color = 0x05132e,
  alpha = 0.84,
  add = false,
) {
  const o = panel(p, fade, x, y, z, w, d, alpha, add);
  o.material.color.set(color);
  o.userData.floorEffect = true;
  o.rotation.x = -pi / 2;
  return o;
}
export const lamp = (p, color, power, x, y, z, d = 7) =>
  place(p, new T.PointLight(color, power, d, 1.65), x, y, z);
