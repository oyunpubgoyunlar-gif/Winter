import * as T from "three";

// Thin coated glass. Alpha blending avoids an extra refraction render per camera.
export const glazing = new T.MeshPhysicalMaterial({
  color: 0x3388bb,
  transparent: true,
  opacity: 0.023,
  depthWrite: false,
  ior: 1.47,
  roughness: 0.12,
  clearcoat: 0.35,
  clearcoatRoughness: 0.19,
  side: T.DoubleSide,
  forceSinglePass: true,
  envMapIntensity: 0.48,
});
