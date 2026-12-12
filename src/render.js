import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Only batch opaque, stationary props. Keep the crew and live displays separate.
export function batch(scene) {
  scene.updateMatrixWorld(true);
  const byMaterial = new Map();
  scene.traverse((o) => {
    if (
      !o.isMesh ||
      o.userData.replaceable ||
      o.material.transparent ||
      (!o.userData.staticLED && !o.material.isMeshStandardMaterial)
    )
      return;
    const list = byMaterial.get(o.material) ?? [];
    byMaterial.set(o.material, list);
    list.push(o);
  });
  for (const [mat, objects] of byMaterial) {
    if (objects.length < 3) continue;
    const geometries = objects.map((o) => {
      const g = o.geometry.index
        ? o.geometry.toNonIndexed()
        : o.geometry.clone();
      return g.applyMatrix4(o.matrixWorld);
    });
    const merged = new T.Mesh(mergeGeometries(geometries), mat);
    merged.castShadow = merged.receiveShadow = true;
    scene.add(merged);
    objects.forEach((o) => o.removeFromParent());
    geometries.forEach((g) => g.dispose());
  }
}
