import * as T from "three";
import { mesh, lit, texture, glow, tick, group, ball, pi } from "./kit";

// Include luminous, depth-tested effects in Three's transmission buffer.
// Additive blending is explicit, so these need not be in the transparent queue.
function luminous(obj, order) {
  obj.renderOrder = order;
  obj.material.transparent = false;
  obj.material.blending = T.AdditiveBlending;
  obj.material.depthWrite = false;
  return obj;
}

function starField(scene) {
  const sky = texture("sky");
  const backdrop = lit(0xc0b3f8, { map: sky });
  mesh(scene, new T.PlaneGeometry(104, 52), backdrop, 0, 5, -40).renderOrder =
    -5;
  mesh(scene, new T.PlaneGeometry(82, 48), backdrop, 0, 14, 0).rotation.x =
    pi / 2;
  const cloud = lit(0x7865bc, { map: sky, opacity: 0.34 });
  const nebula = luminous(
    mesh(scene, new T.PlaneGeometry(64, 37), cloud, 0, 7, -27),
    -3,
  );
  nebula.rotation.z = -0.54;
  tick.push((t) => (nebula.position.x = Math.sin(0.045 * t) * 1.8));
  for (const [z, count, size, speed] of [
    [-31, 1100, 0.041, 0.016],
    [-18, 420, 0.036, 0.036],
    [-7, 110, 0.022, 0.079],
  ]) {
    const g = new T.BufferGeometry(),
      coords = [],
      colors = [];
    for (let i = 0; i < count; i++) {
      const d = 10 - z;
      coords.push(
        (Math.random() - 0.5) * d,
        3 + (Math.random() - 0.5) * d * 0.59,
        z - Math.random() * 4,
      );
      const c = new T.Color(
        [0x97ceff, 0xffd6b8, 0xfff9ee][i % 3],
      ).multiplyScalar(0.25 + Math.random() * 0.85);
      colors.push(...c);
    }
    g.setAttribute("position", new T.Float32BufferAttribute(coords, 3));
    g.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
    const layer = luminous(
      new T.Points(g, new T.PointsMaterial({ size, vertexColors: true })),
      2,
    );
    scene.add(layer);
    tick.push((t) => {
      layer.position.x = 1.67 * Math.sin(t * speed);
      layer.position.y = 0.44 * Math.cos(t * speed * 1.4);
      layer.material.opacity = 0.73 + 0.19 * Math.cos(t * speed * 18);
    });
  }
}
const vertex = `
 varying vec2 vUv;
 varying vec3 n;
 varying vec3 eye;
 void main(){
   vUv=uv;
   n=normalMatrix*normal;
   vec4 p=modelViewMatrix*vec4(position,1.);
   eye=-p.xyz;
   gl_Position=projectionMatrix*p;
 }`;
function ringSystem(sky, time) {
  const pivot = group(sky);
  pivot.rotation.order = "ZXY";
  pivot.rotation.set(-1.34, 0, 0.29);
  const rings = new T.RingGeometry(2.43, 3.77, 180, 1);
  const material = new T.ShaderMaterial({
    vertexShader: vertex,
    side: T.DoubleSide,
    uniforms: { time },
    fragmentShader: `
    uniform float time;
    varying vec2 vUv;
    void main(){
      vec2 p=vUv*2.-1.;
      float r=length(p);
      float a=atan(p.y,p.x)-time*.053;
      float density=.42+.26*sin(r*196.)+.19*sin(r*397.)+.1*sin(r*720.);
      density*=smoothstep(.65,.76,r)*(1.-smoothstep(.87,1.,r));
      density*=.53+.41*cos(2.*a+sin(7.*a+29.*r));
      density+=.72*exp(-abs(r-.944)*330.)+.46*exp(-abs(r-.713)*320.);
      gl_FragColor=vec4(mix(vec3(1.,.54,.16),vec3(1.,.79,.66),r),density*.63);
      #include <colorspace_fragment>
    }`,
  });
  luminous(mesh(pivot, rings, material, 0, 0, 0), 3);
  const dust = new T.BufferGeometry();
  const coords = [];
  for (let i = 0; i < 885; i++) {
    const a = Math.random() * pi * 2,
      r = 2.66 + Math.random() * 0.99;
    coords.push(
      r * Math.cos(a),
      r * Math.sin(a),
      (Math.random() - 0.5) * 0.049,
    );
  }
  dust.setAttribute("position", new T.Float32BufferAttribute(coords, 3));
  const belt = luminous(
    new T.Points(
      dust,
      new T.PointsMaterial({ color: 0xffd3a4, size: 0.016, opacity: 0.34 }),
    ),
    4,
  );
  pivot.add(belt);
  tick.push((t) => (belt.rotation.z = t * 0.05));
}

export function orbit(scene) {
  starField(scene);
  const sky = group(scene, -0.55, 3.51, -12);
  const rock = texture("desert");
  rock.wrapS = rock.wrapT = T.RepeatWrapping;
  rock.anisotropy = 4;
  const time = { value: 0 };
  const globe = new T.ShaderMaterial({
    uniforms: { rock: { value: rock }, time },
    vertexShader: vertex,
    fragmentShader: `
   uniform sampler2D rock;
   uniform float time;
   varying vec2 vUv;
   varying vec3 n;
   varying vec3 eye;
   void main(){
     vec3 N=normalize(n);
     vec3 L=mat3(viewMatrix)*normalize(vec3(-.85,.58,.20));
     float sun=dot(N,L);
     float rim=1.-clamp(dot(N,normalize(eye)),0.,1.);
     vec2 uv=vUv+vec2(time*.003,0.);
     vec3 sand=texture2D(rock,uv).rgb;
     float detail=texture2D(rock,uv*3.5+vec2(time*.002,0.)).g;
     sand*=.84+detail*.78;
     vec3 color=mix(vec3(.032,.009,.047)+sand*.048,sand*1.67,smoothstep(-.33,.69,sun));
     color+=vec3(1.,.31,.061)*pow(rim,2.)*(sun+.99);
     color+=vec3(1.,.68,.5)*pow(rim,5.);
     gl_FragColor=vec4(color,1.);
     #include <colorspace_fragment>
   }`,
  });
  mesh(sky, new T.SphereGeometry(1.97, 96, 60), globe, 0, 0, 0).rotation.z =
    0.32;
  ringSystem(sky, time);
  luminous(glow(sky, 0, 0.1, -0.14, 8, 8, 0xff6929, 1.05), 1);
  luminous(glow(sky, -1.39, 1.52, 0.1, 2.4, 2.4, 0xffbb77, 0.55), 1);
  ball(sky, lit(0xffddc8), 3.25, 1.56, 0.1, 0.14);
  luminous(glow(sky, 3.25, 1.56, 0.12, 0.93, 0.93, 0xffc299), 1);
  tick.push((t) => (time.value = t));
}
