import * as T from "three";
import { scene, mesh, lit, texture, glow, tick, group, ball } from "./kit";

export function orbit() {
  const stars = texture("sky");
  mesh(
    scene,
    new T.PlaneGeometry(112, 56),
    lit(0xffffff, { map: stars }),
    0,
    5,
    -40,
  );
  mesh(
    scene,
    new T.PlaneGeometry(50, 25),
    lit(0xffffff, { map: stars }),
    0,
    12,
    1,
  ).rotation.x = Math.PI / 2;
  const sky = group(scene, -0.65, 3.5, -12);
  const rock = texture("desert");
  const globe = new T.ShaderMaterial({
    uniforms: { rock: { value: rock }, time: { value: 0 } },
    vertexShader: `
 varying vec2 vUv;
 varying vec3 n;
 varying vec3 eye;
 void main(){
   vUv=uv;
   n=normalMatrix*normal;
   vec4 p=modelViewMatrix*vec4(position,1.);
   eye=-p.xyz;
   gl_Position=projectionMatrix*p;
 }`,
    fragmentShader: `
 uniform sampler2D rock;
 uniform float time;
 varying vec2 vUv;
 varying vec3 n;
 varying vec3 eye;
 void main(){
  vec3 N=normalize(n);
  float sun=dot(N,normalize(vec3(-.85,.58,.30)));
  float rim=1.-max(dot(N,normalize(eye)),0.);
  vec3 sand=texture2D(rock,vec2(fract(vUv.x+time*.003),vUv.y)).rgb;
  vec3 color=mix(vec3(.033,.011,.055)+sand*.046,sand*1.55,smoothstep(-.34,.66,sun));
  color+=vec3(1.,.37,.105)*pow(rim,2.)*(sun+.95);
  color+=vec3(.92,.62,.55)*pow(rim,6.);
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
 }`,
  });
  mesh(sky, new T.SphereGeometry(2.02, 96, 60), globe, 0, 0, 0).rotation.z =
    0.32;
  glow(sky, 0, 0.1, -0.14, 9, 9, 0xff6929, 1.2);
  glow(sky, -1.45, 1.6, 0.1, 3, 3, 0xffb05a, 0.7);
  ball(sky, lit(0xffddc8), 3.18, 0.36, 0.1, 0.22);
  glow(sky, 3.18, 0.36, 0.12, 1, 1, 0xffc299);
  const particles = new T.BufferGeometry();
  const coords = [];
  for (let i = 0; i < 1450; i++)
    coords.push(
      Math.random() * 42 - 21,
      Math.random() * 18 - 6,
      -6 - Math.random() * 19,
    );
  particles.setAttribute("position", new T.Float32BufferAttribute(coords, 3));
  const dust = new T.Points(
    particles,
    new T.PointsMaterial({
      size: 0.04,
      color: 0xffedff,
      transparent: true,
      opacity: 0.78,
      blending: T.AdditiveBlending,
    }),
  );
  scene.add(dust);
  tick.push((t) => {
    globe.uniforms.time.value = t;
    dust.position.x = Math.sin(t * 0.07) * 1.3;
    dust.position.y = Math.sin(t * 0.19) * 0.39;
  });
}
