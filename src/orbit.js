import * as T from "three";
import { mesh, group, texture, pi, tick, lit, glow } from "./kit";

const planetRadius = 45;
const orbitScale = planetRadius / 5.21;
export function orbit(parent) {
  const scene = group(parent);
  scene.name = "Exterior";
  scene.renderOrder = -3;
  dust(scene);
  const sky = mesh(
    scene,
    new T.SphereGeometry(680, 64, 40),
    lit(0x8495b9, { map: texture("nebula"), side: T.BackSide }),
    0,
    3,
    10,
  );
  sky.rotation.set(0.15, 1.4, 0.38);
  const system = group(scene, -18, -5, -250);
  system.name = "Planet and rings";
  system.renderOrder = -4;
  system.rotation.z = 0.31;
  const vertexShader = `
 varying vec3 n,eye;
 varying vec2 v;
 void main(){
 vec4 p=modelViewMatrix*vec4(position,1.);
 n=normalMatrix*normal;
 eye=-p.xyz;
 v=uv;
 gl_Position=projectionMatrix*p;
 }`;
  const planet = mesh(
    system,
    new T.SphereGeometry(planetRadius, 96, 64),
    new T.ShaderMaterial({
      vertexShader,
      uniforms: { clouds: { value: texture("storm") } },
      fragmentShader: `
 varying vec3 n,eye;varying vec2 v;
 uniform sampler2D clouds;
 void main(){
 vec3 N=normalize(n);
 float edge=1.-max(0.,dot(N,normalize(eye)));
 float sun=dot(N,normalize(vec3(-.85,.6,.12)));
 float storm=texture2D(clouds,v).r;
 vec3 tint=mix(vec3(.004,.057,.25),vec3(.55,1.02,1.74),pow(storm,.75));
 vec3 col=tint*(.022+0.83*smoothstep(-.5,.92,sun));
 col+=vec3(.03,.36,1.18)*pow(edge,1.7)+vec3(1.4,2.,2.6)*pow(edge,4.2);
 gl_FragColor=vec4(col,1.);
 }`,
    }),
    0,
    0,
    0,
  );
  tick.push((t) => (planet.rotation.y = 0.3 + t * 0.013));
  const halo = mesh(
    system,
    new T.PlaneGeometry(24, 24),
    new T.ShaderMaterial({
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
      vertexShader,
      fragmentShader: `varying vec2 v;
 void main(){
 float d=max(0.,length(v-.5)*24.-5.25);
 gl_FragColor=vec4(.08,.46,1.,1.19*exp(-d*3.)+.21*exp(-d*.66));
 }`,
    }),
    0,
    0,
    0,
  );
  halo.scale.setScalar(orbitScale);
  halo.lookAt(0, 3, 10);
  const rings = mesh(
    system,
    new T.RingGeometry(6.35, 13.4, 192),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      forceSinglePass: true,
      vertexShader: `varying vec3 pos;void main(){pos=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);}`,
      fragmentShader: `varying vec3 pos;
 void main(){
 float r=length(pos.xy);
 float band=1.-smoothstep(.05,.38,fwidth(r));
 float b=.52+band*.13*sin(25.*r)+.1*sin(7.*r);
 float gaps=smoothstep(.08,.14,abs(r-10.62))*smoothstep(.028,.072,abs(r-9.35));
 float a=smoothstep(6.35,8.4,r)*(1.-smoothstep(11.,13.4,r))*gaps;
 a+=.71*exp(-abs(r-12.65)*13.)+.54*exp(-abs(r-6.78)*18.);
 gl_FragColor=vec4(vec3(.34,.72,1.24)*(.56+b),a*b*.81);
 }`,
    }),
    0,
    0,
    0,
  );
  rings.scale.setScalar(orbitScale);
  rings.rotation.x = -pi / 2 + 0.18;
  // A conservative bound includes all possible ring inclinations.
  if (
    system.position.z + rings.geometry.parameters.outerRadius * orbitScale >=
    -6
  )
    throw new Error("Planet system intersects the window");
  const stars = group(scene, 0, 3, -400);
  stars.scale.setScalar(10);
  stars.renderOrder = -5;
  for (const [x, y, r] of [
    [-14, 5, 1.5],
    [-8, 1, 1],
    [10, 9, 1.8],
    [-4, 8, 1.4],
  ]) {
    glow(stars, x, y - 3, 0, r * 1.84, r * 1.84, 0x3c9cff, 0.29);
    glow(stars, x, y - 3, 0, 0.43, 0.43, 0xffffff, 1);
    for (const s of [1, -1])
      glow(stars, x, y - 3, 0, s > 0 ? r : 0.09, s > 0 ? 0.09 : r, 0xc5ffff, 1);
  }
}

// Sparse points at different depths between the glazing and the planet.
function dust(scene) {
  let seed = 738;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (const near of [false, true]) {
    const positions = [],
      colors = [];
    for (let i = 0; i < (near ? 630 : 4900); i++) {
      const d = near ? 165 + random() * 24 : 410;
      const x = random() * 2 - 1;
      const y = random() - 0.18;
      positions.push(x * d, 3 + y * d, 10 - d);
      const amount =
        (0.06 + Math.pow(random(), 5) * 2.7) * (near ? 0.19 : 0.82);
      colors.push(0.54 * amount, 0.85 * amount, amount);
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    const points = new T.Points(
      g,
      new T.PointsMaterial({
        vertexColors: true,
        size: near ? 0.38 : 0.81,
        depthWrite: false,
        transparent: true,
        blending: T.AdditiveBlending,
      }),
    );
    scene.add(points);
    if (near)
      tick.push((t) => {
        points.position.x = 3.2 * Math.sin(t * 0.09);
        points.position.y = 2.1 * Math.cos(t * 0.18);
      });
  }
}
