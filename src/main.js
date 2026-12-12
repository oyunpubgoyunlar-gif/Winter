import { glazing } from "./glass";
import { lightCrew } from "./materials";
import * as T from "three";
import {
  createIcons,
  MessageCircleMore,
  Camera,
  Maximize,
  Orbit,
  Compass,
  Scan,
  Layers,
  AudioLines,
  Smartphone,
} from "lucide";
import { batch, bloom } from "./render";
import { scene, tick } from "./kit";
import { orbit } from "./orbit";
import { bridge } from "./bridge";
import { interior } from "./interior";
import { crew } from "./crew";

createIcons({
  icons: {
    MessageCircleMore,
    Camera,
    Maximize,
    Orbit,
    Compass,
    Scan,
    Layers,
    AudioLines,
    Smartphone,
  },
});
document.addEventListener("pointerdown", (e) => {
  const button = e.target.closest("button.glass");
  if (!button) return;
  const r = button.getBoundingClientRect();
  const ripple = document.createElement("span");
  ripple.className = "splash";
  ripple.style.left = e.clientX - r.left + "px";
  ripple.style.top = e.clientY - r.top + "px";
  ripple.addEventListener("animationend", () => ripple.remove(), {
    once: true,
  });
  button.append(ripple);
});
const el = (id) => document.getElementById(id);
const canvas = document.querySelector("canvas");
const renderer = new T.WebGLRenderer({
  canvas,
  antialias: true,
  powerPreference: "low-power",
});
const camera = new T.PerspectiveCamera(44, 1, 0.08, 90);
camera.position.set(0, 3.25, 10);
camera.rotation.order = "YXZ";
const exterior = new T.Scene();
orbit(exterior);
bridge(renderer);
glazing(exterior, scene.environment);
interior();
batch(scene);
const render = bloom(renderer, exterior);
const actors = crew();
lightCrew(actors);
const roots = actors.map((a) => a.root);
let t = 0,
  quality = 1,
  zoom = 1,
  targetZoom = 1,
  yaw = 0,
  pitch = 0,
  view = 0,
  timer;
const line = el("line");
function say(text, ms = 3500) {
  clearTimeout(timer);
  line.querySelector("span").textContent = text;
  line.classList.add("show");
  timer = setTimeout(() => line.classList.remove("show"), ms);
}
const lines = [
  "Kızıl Çöl’ün rüzgârını şimdiden hissediyorum!",
  "Astro, bu gece yıldızları birlikte sayalım mı?",
  "Köprüye hoş geldin! Manzara harika, değil mi?",
];
let index = 0;
function interact(i) {
  actors[i].act(t);
  say(
    i === 0
      ? lines[index++ % lines.length]
      : i === 1
        ? "Merhaba! Ben Astro."
        : "Mırrr…",
  );
}
el("chat").onclick = () => interact(0);
for (const [id, text] of [
  ["explore", "Keşif"],
  ["collection", "Koleksiyon"],
  ["score", "Keşif puanları"],
]) {
  el(id).onclick = () => say(text + " · Yakında", 2200);
}
function aim(angle, tilt, scale) {
  yaw = angle;
  pitch = tilt;
  targetZoom = scale;
  el("focus").setAttribute("aria-pressed", scale === 1.57);
}
el("focus").onclick = () => {
  view = 0;
  targetZoom === 1.57 ? aim(0, 0, 1) : aim(0, -0.104, 1.57);
};
el("camera").onclick = () => {
  view = (view + 1) % 3;
  aim(
    ...[
      [0, 0, 1],
      [0.305, -0.04, 1.39],
      [-0.34, -0.025, 1.39],
    ][view],
  );
};
async function fullscreen() {
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
      return;
    }
    await document.documentElement.requestFullscreen();
    await screen.orientation?.lock?.("landscape");
  } catch {
    if (!document.fullscreenElement) {
      say("Bu tarayıcıda tam ekran desteklenmiyor.");
      el("turn").textContent = "Tam ekran desteklenmiyor";
    }
  }
}
el("full").onclick = el("turn").onclick = fullscreen;
document.addEventListener("fullscreenchange", () => {
  el("full").setAttribute("aria-pressed", !!document.fullscreenElement);
  el("turn").textContent = document.fullscreenElement
    ? "Tam ekrandan çık"
    : "Tam ekran";
});
const ray = new T.Raycaster();
let down;
canvas.onpointerdown = (e) => {
  if (!e.isPrimary) return;
  canvas.setPointerCapture(e.pointerId);
  down = { x: e.clientX, y: e.clientY, yaw, pitch, moved: false };
};
canvas.onpointermove = (e) => {
  if (!down || !e.isPrimary) return;
  const dx = e.clientX - down.x,
    dy = e.clientY - down.y;
  if (Math.hypot(dx, dy) > 6) down.moved = true;
  if (down.moved) {
    yaw = T.MathUtils.clamp(down.yaw + (dx / innerWidth) * 1.45, -0.43, 0.43);
    pitch = T.MathUtils.clamp(down.pitch + dy / innerHeight, -0.24, 0.45);
  }
};
canvas.onpointercancel = () => (down = null);
canvas.onpointerup = (e) => {
  if (!down || !e.isPrimary) return;
  const tap = !down.moved;
  down = null;
  if (!tap) return;
  ray.setFromCamera(
    {
      x: (2 * e.clientX) / innerWidth - 1,
      y: 1 - (2 * e.clientY) / innerHeight,
    },
    camera,
  );
  const hit = ray.intersectObjects(roots)[0];
  if (hit) {
    let o = hit.object;
    while (o.parent !== scene) o = o.parent;
    interact(roots.indexOf(o));
  } else line.classList.remove("show");
};
function resize() {
  camera.aspect = innerWidth / innerHeight;
  camera.fov = T.MathUtils.radToDeg(
    2 * Math.atan(Math.max(0.432, 0.83 / camera.aspect)),
  );
  camera.updateProjectionMatrix();
  renderer.transmissionResolutionScale = quality === 1 ? 1 : 0.76;
  renderer.setPixelRatio(
    Math.min(
      devicePixelRatio,
      1.65,
      Math.sqrt(2100000 / (innerWidth * innerHeight)),
    ) * quality,
  );
  renderer.setSize(innerWidth, innerHeight, false);
}
resize();
window.addEventListener("resize", resize);
let last = 0,
  frames = 0,
  elapsed = 0;
function draw(now) {
  requestAnimationFrame(draw);
  if (innerWidth <= innerHeight || document.hidden) return;
  const interval = (now - last) / 1000;
  const dt = Math.min(interval, 0.08);
  if (dt < 0.015) return;
  if (!last) say(lines[index++], 8500);
  last = now;
  t += dt;
  elapsed += Math.min(interval, 0.25);
  frames++;
  if (elapsed > 3) {
    if (frames / elapsed < 32 && quality > 0.72) {
      quality = Math.max(0.72, quality * 0.85);
      resize();
    }
    frames = elapsed = 0;
  }
  const damp = (v, to) => T.MathUtils.damp(v, to, 6, dt);
  camera.rotation.y = damp(camera.rotation.y, yaw);
  camera.position.x = -0.93 * Math.sin(camera.rotation.y);
  camera.position.y = 3.25 + 0.4 * (camera.rotation.x + 0.144);
  camera.rotation.x = damp(camera.rotation.x, -0.144 + pitch);
  zoom = damp(zoom, targetZoom);
  camera.zoom = zoom;
  camera.updateProjectionMatrix();
  for (const fn of tick) fn(t);
  render(scene, camera, quality === 1);
}
camera.rotation.x = -0.144;
requestAnimationFrame(draw);
