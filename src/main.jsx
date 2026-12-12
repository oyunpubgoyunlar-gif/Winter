import { Models } from "./models";
import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, MeshReflectorMaterial } from "@react-three/drei";
import {
  EffectComposer,
  Bloom,
  N8AO,
  ToneMapping,
  FXAA,
} from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";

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
import { batch } from "./render";
import { scene, tick, grain } from "./kit";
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
const canvas = el("room");
const camera = new T.PerspectiveCamera(44, 1, 0.18, 820);
camera.position.set(0, 3.25, 10);
camera.rotation.order = "YXZ";
camera.rotation.x = -0.144;
orbit(scene);
bridge();
interior();
batch(scene);
const actors = crew();
lightCrew(actors);
const roots = actors.map((a) => a.root);
let t = 0,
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
  "Halkaların arasından bir yıldız kaydı!",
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

const mobile = matchMedia("(pointer: coarse)").matches;
function FlightDeck() {
  const { size, invalidate, setDpr } = useThree();
  const [eco, setEco] = useState(false);
  useEffect(() => {
    camera.fov = T.MathUtils.radToDeg(
      2 * Math.atan(Math.max(0.432, (0.785 * size.height) / size.width)),
    );
    camera.updateProjectionMatrix();
    setDpr(
      Math.min(
        devicePixelRatio,
        mobile ? 1.55 : 1.65,
        Math.sqrt((mobile ? 1050000 : 2100000) / (size.width * size.height)),
      ) * (eco ? 0.77 : 1),
    );
  }, [size, setDpr, eco]);
  useEffect(() => {
    let frame,
      last = 0,
      count = 0,
      elapsed = 0;
    function step(now) {
      frame = requestAnimationFrame(step);
      if (document.hidden || innerHeight >= innerWidth) {
        last = 0;
        return;
      }
      const ms = now - last;
      if (ms < (mobile ? 31 : 15)) return;
      if (last && !eco) {
        elapsed += Math.min(ms, 250);
        count++;
        if (elapsed > 4000) {
          if ((count * 1000) / elapsed < 24) setEco(true);
          elapsed = count = 0;
        }
      }
      last = now;
      invalidate();
    }
    step(performance.now());
    return () => cancelAnimationFrame(frame);
  }, [invalidate, eco]);
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.08);
    if (!t && innerWidth > innerHeight) {
      say(lines[index++], 6500);
      requestAnimationFrame(() => el("loading").remove());
    }
    if (innerWidth <= innerHeight) return;
    t += dt;
    const damp = (v, to) => T.MathUtils.damp(v, to, 6, dt);
    camera.rotation.y = damp(camera.rotation.y, yaw);
    camera.position.x = -0.93 * Math.sin(camera.rotation.y);
    camera.position.y = 3.25 + 0.4 * (camera.rotation.x + 0.144);
    camera.rotation.x = damp(camera.rotation.x, -0.144 + pitch);
    zoom = damp(zoom, targetZoom);
    camera.zoom = zoom;
    camera.updateProjectionMatrix();
    for (const fn of tick) fn(t);

    camera.updateMatrixWorld();
  }, -1);
  return (
    <>
      <Environment files="./bridge.hdr" environmentIntensity={0.083} />
      <directionalLight
        position={[-1, 2, -7]}
        color="#8dcaff"
        intensity={0.48}
      />
      <primitive object={scene} />
      <Models />
      <mesh rotation-x={-Math.PI / 2} position-z={5}>
        <circleGeometry args={[11.04, 128]} />
        {eco ? (
          <meshStandardMaterial
            color="#19283c"
            metalness={0.45}
            roughness={0.33}
          />
        ) : (
          <MeshReflectorMaterial
            color="#253854"
            metalness={0.26}
            roughness={0.5}
            bumpMap={grain}
            bumpScale={0.012}
            resolution={mobile ? 384 : 640}
            mirror={0.48}
            mixStrength={3.3}
            blur={[280, 120]}
            mixBlur={0.82}
          />
        )}
      </mesh>
      <EffectComposer multisampling={mobile || eco ? 0 : 2}>
        <N8AO
          enabled={!eco}
          halfRes
          quality="performance"
          aoRadius={0.39}
          intensity={2.4}
          distanceFalloff={0.64}
        />
        <Bloom
          mipmapBlur
          luminanceThreshold={0.81}
          intensity={0.32}
          levels={5}
        />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <FXAA enabled={mobile || eco} />
      </EffectComposer>
    </>
  );
}
createRoot(canvas).render(
  <Canvas
    camera={camera}
    frameloop="demand"
    flat
    gl={{ antialias: false, powerPreference: "low-power" }}
  >
    <FlightDeck />
  </Canvas>,
);
