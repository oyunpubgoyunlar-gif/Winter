import * as T from "three";
import { metal } from "./kit";

// The normal and roughness maps share the same microscopic brush strokes.
// Keep the occlusion map independent of the tiled finish.
function makeMap(size, sample) {
  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const value = sample(x, y, size);
      pixels[i] = value[0];
      pixels[i + 1] = value[1];
      pixels[i + 2] = value[2];
      pixels[i + 3] = 255;
    }
  const tex = new T.DataTexture(pixels, size, size);
  tex.generateMipmaps = true;
  tex.minFilter = T.LinearMipMapLinearFilter;
  tex.magFilter = T.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}
function brush() {
  const size = 512;
  const striations = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    const line = Math.random() - 0.5;
    let local = 0;
    for (let x = 0; x < size; x++) {
      local = local * 0.95 + 0.23 * (Math.random() - 0.5);
      striations[y * size + x] =
        line * 0.44 + local + (Math.random() - 0.5) * 0.14;
    }
  }
  const h = (x, y) =>
    striations[((y + size) % size) * size + ((x + size) % size)];
  const normalMap = makeMap(size, (x, y) => [
    128 + (h(x + 1, y) - h(x - 1, y)) * 38,
    128 + (h(x, y + 1) - h(x, y - 1)) * 72,
    253,
  ]);
  const roughnessMap = makeMap(size, (x, y) => [
    0,
    T.MathUtils.clamp(176 + h(x, y) * 145, 50, 254),
    0,
  ]);
  return (floor) => {
    const maps = [normalMap, roughnessMap].map((m) => {
      const map = m.clone();
      map.wrapS = map.wrapT = T.RepeatWrapping;
      map.repeat.set(floor ? 7 : 2.5, floor ? 4 : 1.15);
      map.anisotropy = 4;
      return map;
    });
    return {
      normalMap: maps[0],
      roughnessMap: maps[1],
      normalScale: new T.Vector2(0.27, 0.42),
    };
  };
}
const brushed = brush();
function occlusion(floor, sign) {
  return makeMap(256, (x, y, n) => {
    const u = x / (n - 1),
      v = y / (n - 1);
    let d;
    if (floor) {
      // Top UVs of the 38 × 19 deck. Side walls are angled inward.
      const X = Math.abs((u - 0.5) * 38),
        Z = 14.5 - v * 19;
      d = Math.min(
        Z + 3.91,
        (Z + 4.28) * Math.cos(0.966) - (X - 5.2) * Math.sin(0.966),
        Math.hypot(X - 5.18, Z + 3.52) - 0.8,
      );
    } else {
      const s = (sign === 1 ? u : 1 - u) * 14.4,
        height = v * 5.44;
      d = Math.min(
        s - 1.17,
        height - 0.27,
        5.31 - height,
        Math.abs(height - 0.96) * 7 + 0.17,
        Math.abs(height - 4.47) * 7 + 0.16,
      );
    }
    const ao = 1 - 0.95 * Math.exp(-Math.max(0, d) * 3.4);
    return [ao * 255, 0, 0];
  });
}
export function titanium(floor = false, sign = 1) {
  return metal(
    floor ? 0xa59bad : 0x88899d,
    floor ? 0.52 : 0.58,
    floor ? 0.49 : 0.64,
    {
      ...brushed(floor),
      aoMap: occlusion(floor, sign),
      aoMapIntensity: 1,
    },
  );
}

// A cool skylight above the crew and an amber reflection from the reading nook.
// Clone shared materials so that the effect doesn't leak onto the furniture.
export function lightCrew(actors) {
  const copies = new Map();
  for (const { root } of actors)
    root.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = false;
      if (!o.material.isMeshStandardMaterial) return;
      const base = o.material;
      if (!copies.has(base)) {
        const mat = base.clone();
        mat.onBeforeCompile = (shader) => {
          shader.fragmentShader = shader.fragmentShader.replace(
            "#include <opaque_fragment>",
            `
       vec3 worldN = inverseTransformDirection(normal, viewMatrix);
       float grazing = pow(1. - clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.35);
       vec3 edge = vec3(.22,.43,1.)*max(0.,dot(worldN,normalize(vec3(-1.,.9,-.25))))
         +vec3(1.,.42,.13)*max(0.,dot(worldN,normalize(vec3(1.,.55,-.38))));
       outgoingLight += edge*grazing*1.48;
       #include <opaque_fragment>
    `,
          );
        };
        copies.set(base, mat);
      }
      o.material = copies.get(base);
    });
}
