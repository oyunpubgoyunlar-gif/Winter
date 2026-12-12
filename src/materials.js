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
export function titanium() {
  return metal(0x161b26, 0.62, 0.64, brushed(false));
}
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
       vec3 edge = vec3(.04,.43,1.)*max(0.,dot(worldN,normalize(vec3(-1.,.9,-.25))))
         +vec3(.15,.76,1.)*max(0.,dot(worldN,normalize(vec3(1.,.55,-.38))));
       outgoingLight += edge*grazing*.97 + diffuseColor.rgb * .088 * max(0.,worldN.z);
       #include <opaque_fragment>
    `,
          );
        };
        copies.set(base, mat);
      }
      o.material = copies.get(base);
    });
}
