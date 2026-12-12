import * as T from "three";
import {
  panel,
  paint,
  tick,
  pi,
  ball,
  glow,
  white,
  mesh,
  texture,
} from "./kit";

const cyan = "#5cffff",
  ice = "#b6e9ff";
function trace(c, color, width, points) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.shadowColor = color;
  c.shadowBlur = 10;
  c.beginPath();
  for (const [x, y] of points) c.lineTo(x, y);
  c.stroke();
}
function arc(c, x, y, r, color, width = 3, start = 0, len = pi * 2) {
  c.strokeStyle = color;
  c.lineWidth = width;
  c.shadowColor = color;
  c.shadowBlur = 8;
  c.beginPath();
  c.arc(x, y, r, start, start + len);
  c.stroke();
}
function chart(c, left) {
  const gradient = c.createLinearGradient(0, 0, 1100, 560);
  gradient.addColorStop(0, "#458cff3d");
  gradient.addColorStop(0.42, "#4ea4ff0d");
  gradient.addColorStop(1, "#528dff30");
  c.fillStyle = gradient;
  c.beginPath();
  c.roundRect(5, 5, 1070, 630, 53);
  c.fill();
  c.lineWidth = 2;
  c.strokeStyle = "#98ecff74";
  c.stroke();
  for (const s of [1, -1]) {
    const x = s === 1 ? 5 : 1075;
    trace(c, cyan, 4, [
      [x, 166],
      [x, 60],
      [x + 50 * s, 5],
      [x + 177 * s, 5],
    ]);
    trace(c, ice, 4, [
      [x, 474],
      [x, 580],
      [x + 50 * s, 635],
      [x + 177 * s, 635],
    ]);
  }
  c.font = "600 34px system-ui";
  c.fillStyle = cyan;
  c.shadowColor = cyan;
  c.fillText(left ? "YILDIZ HARİTASI" : "ATMOSFER", 60, 80);
  c.fillStyle = ice;
  c.font = "28px monospace";
  c.fillText("LUNA   /   04", 795, 80);
  if (left) {
    for (const r of [105, 203, 273]) arc(c, 536, 344, r, "#aeabff98", 2);
    for (let i = 0; i < 160; i++) {
      c.fillStyle = i % 3 ? cyan : ice;
      c.fillRect(Math.random() * 1000 + 40, 110 + 490 * Math.random(), 4, 4);
    }
    const path = [
      [93, 423],
      [175, 240],
      [341, 298],
      [421, 144],
      [575, 224],
      [737, 149],
      [952, 282],
      [790, 336],
      [737, 149],
      [643, 483],
      [341, 298],
    ];
    trace(c, cyan, 4.2, path);
    for (const [x, y] of path) {
      c.fillStyle = "#edffff";
      c.beginPath();
      c.arc(x, y, 10, 0, pi * 2);
      c.fill();
      arc(c, x, y, 17, "#58ffffcc", 2);
    }
    arc(c, 869, 498, 56, ice, 4);
    c.beginPath();
    c.ellipse(869, 498, 106, 18, -0.47, 0, 2 * pi);
    c.stroke();
  } else {
    for (const r of [135, 190, 209]) arc(c, 285, 354, r, "#879aff99", 2);
    arc(c, 285, 354, 161, cyan, 12, 2.36, 3.76);
    arc(c, 285, 354, 161, ice, 7, 0.04, 1.73);
    for (let i = 0; i < 54; i++)
      arc(c, 285, 354, 183, cyan, 12, (i * pi) / 27, 0.017);
    c.font = "bold 67px monospace";
    c.fillStyle = cyan;
    c.fillText("−12°", 204, 376);
    for (let i = 0; i < 3; i++) {
      const y = 175 + i * 55;
      trace(c, "#a5b8ffc0", 4, [
        [546, y],
        [1000, y],
      ]);
      trace(c, i === 1 ? ice : cyan, 11, [
        [546, y],
        [956 - 93 * i, y],
      ]);
    }
    for (let i = 0; i < 5; i++)
      trace(c, "#978aff83", 2, [
        [546, 372 + 44 * i],
        [1000, 372 + 44 * i],
      ]);
  }
}
export function display(p, s) {
  const left = s < 0;
  const map = paint(1080, 640, (c) => chart(c, left));
  const screen = panel(p, map, 0, 0, 0, 3.71, 2.2, 1, true);
  const clock = { value: 0 };
  screen.material = new T.ShaderMaterial({
    vertexShader: vertex,
    uniforms: { chart: { value: map }, time: clock },
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    fragmentShader: `
    varying vec2 v;uniform sampler2D chart;uniform float time;
    void main(){
      vec4 ink=texture2D(chart,v);
      vec2 q=min(v,1.-v);
      float edge=exp(-min(q.x*1.7,q.y)*126.);
      float scan=.78+.22*sin((v.y-time*.018)*335.);
      gl_FragColor=vec4(ink.rgb*2.4+vec3(.12,.9,1.8)*edge,(ink.a+.55*edge)*scan);
    }`,
  });
  const dot = ball(p, white, 0, 0, 0.024, 0.035);
  glow(dot, 0, 0, 0.3, 0.56, 0.56, 0x4bedff, 0.9);
  const scan = paint(512, 64, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 64);
    g.addColorStop(0, "#49e4ff00");
    g.addColorStop(0.87, "#49e4ff24");
    g.addColorStop(0.9, "#72ffffac");
    g.addColorStop(1, "#49e4ff00");
    c.fillStyle = g;
    c.fillRect(0, 0, 512, 64);
  });
  const sweep = panel(p, scan, 0, 0, 0.015, 3.5, 0.158, 0.71, true);
  const graph = left
    ? null
    : mesh(
        p,
        new T.PlaneGeometry(1.58, 0.63),
        new T.ShaderMaterial({
          transparent: true,
          blending: T.AdditiveBlending,
          depthWrite: false,
          uniforms: { time: { value: 0 } },
          vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
          fragmentShader: `
   varying vec2 v;uniform float time;
   void main(){
    float x=v.x*17.+time*1.8;
    float y=.5+.23*sin(x)+.13*sin(x*2.32)+.04*sin(8.*x);
    float d=abs(v.y-y);
    gl_FragColor=vec4(.19,1.7,2.,.86*exp(-d*33.)+.22*exp(-d*8.));
    #include <colorspace_fragment>
   }`,
        }),
        0.8,
        -0.46,
        0.026,
      );
  tick.push((t) => {
    clock.value = t;
    p.position.y = 2.91 + Math.sin(0.98 * t + s) * 0.047;
    p.position.z = 0.127 + 0.028 * Math.cos(0.83 * t);
    sweep.position.y = 0.97 * Math.sin(0.68 * t + s);
    dot.position.set(
      (left ? -0.014 : -0.875) + (left ? 0.697 : 0.647) * Math.cos(t * 0.76),
      (left ? -0.083 : -0.117) + (left ? 0.697 : 0.647) * Math.sin(t * 0.76),
      0.037,
    );
    if (graph) graph.material.uniforms.time.value = t;
  });
}

const vertex = `
 varying vec2 v;
 varying vec3 n,eye;
 void main(){
  v=uv;
  n=normalMatrix*normal;
  vec4 p=modelViewMatrix*vec4(position,1.);
  eye=-p.xyz;
  gl_Position=projectionMatrix*p;
 }`;
export function projection(p, holo) {
  const time = { value: 0 };
  const common = {
    vertexShader: vertex,
    transparent: true,
    blending: T.AdditiveBlending,
    depthWrite: false,
  };
  const orb = new T.ShaderMaterial({
    ...common,
    blending: T.NormalBlending,
    uniforms: { time, rock: { value: texture("desert") } },
    fragmentShader: `
   varying vec3 n,eye;
   varying vec2 v;
   uniform sampler2D rock;
   uniform float time;
   void main(){
    float edge=1.-max(dot(normalize(n),normalize(eye)),0.);
    float land=smoothstep(.15,.38,texture2D(rock,v).g);
    float scan=.5+.5*cos((v.y-.006*time)*175.93);
    scan=mix(scan,.48,clamp(fwidth(v.y)*28.-.3,0.,1.));
    vec2 coords=fract(v*vec2(16.,8.));
    float grid=1.-smoothstep(0.,.046,min(abs(coords.x-.5),abs(coords.y-.5)));
    vec3 tint=mix(vec3(.04,.055,.48),vec3(.015,1.,1.32),land);
    gl_FragColor=vec4(tint*(.29+.71*scan)+vec3(.15,.75,1.)*(grid*.55+pow(edge,2.)*3.1),.28+.28*land+.36*edge);
    #include <colorspace_fragment>
   }`,
  });
  const planet = mesh(holo, new T.SphereGeometry(0.52, 48, 32), orb, 0, 0, 0);
  // Three concentric, open shells with moving shafts and a soft vertical fade.
  const rays = new T.ShaderMaterial({
    ...common,
    uniforms: { time },
    fragmentShader: `
   varying vec2 v;uniform float time;
   void main(){
    float streak=pow(.5+.5*sin(94.248*v.x+time*.6),9.);
    float brightness=pow(1.-v.y,1.24)*(.1+.29*streak)*(.88+.12*sin(v.y*18.-time*3.));
    gl_FragColor=vec4(.08,.66,1.,brightness);
    #include <colorspace_fragment>
   }`,
  });
  for (const r of [0.28, 0.44, 0.61])
    mesh(
      p,
      new T.CylinderGeometry(r, r * 0.38, 0.98, 48, 1, true),
      rays,
      0,
      1.88,
      0,
    );
  tick.push((t) => {
    planet.rotation.y = t * 0.22;
    time.value = t;
  });
}
