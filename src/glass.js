import * as T from "three";
import { mesh, pi } from "./kit";

export function glazing(exterior, environment) {
  exterior.environment = environment;
  exterior.environmentIntensity = 0.66;
  const glass = new T.MeshPhysicalMaterial({
    color: 0xf4faff,
    transmission: 0.984,
    roughness: 0.012,
    thickness: 0.12,
    ior: 1.44,
    specularIntensity: 0.78,
    attenuationColor: 0xa6dfff,
    attenuationDistance: 4.2,
  });
  const front = mesh(
    exterior,
    new T.PlaneGeometry(10.65, 4.55),
    glass,
    0,
    2.92,
    -4.34,
  );
  front.castShadow = false;
  const canopy = glass.clone();
  canopy.side = T.BackSide;
  canopy.thickness = 0.078;
  canopy.ior = 1.31;
  canopy.specularIntensity = 0.48;
  const dome = mesh(
    exterior,
    new T.SphereGeometry(4.08, 64, 20, 0, 2 * pi, 0, pi / 2),
    canopy,
    0,
    5.45,
    0.73,
  );
  dome.scale.y = 1.65 / 4.08;
  dome.castShadow = false;
}
