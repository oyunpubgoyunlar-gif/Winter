import React, { Suspense, useLayoutEffect, useMemo } from "react";
import { useGLTF } from "@react-three/drei";
import { Box3, Group, Vector3 } from "three";
import { clone } from "three/addons/utils/SkeletonUtils.js";

// Vite includes only files actually present at build time, with hashed URLs.
const files = import.meta.glob("../models/*.glb", {
  eager: true,
  query: "?url&no-inline",
  import: "default",
});
const slots = [];

export function modelSlot(name, anchor, height, base = 0) {
  const url = files[`../models/${name}.glb`];
  if (!url) return;
  // Leave floor shadows and any later additions (e.g. the hologram) in place.
  const fallback = anchor.children.filter(
    (child) => !child.userData.floorEffect,
  );
  for (const child of fallback)
    child.traverse((part) => {
      part.userData.replaceable = true;
    });
  slots.push({ name, url, anchor, height, base, fallback });
}

function fitModel(source, { name, height, base }) {
  const object = clone(source);
  // Imported studio lights must not relight the cabin.
  const lights = [];
  object.traverse((child) => {
    if (child.isLight) lights.push(child);
  });
  lights.forEach((light) => light.removeFromParent());
  const bounds = new Box3().setFromObject(object);
  const size = bounds.getSize(new Vector3());
  if (!Number.isFinite(size.y) || size.y <= 0)
    throw new Error("Geçersiz model boyutu");
  const center = bounds.getCenter(new Vector3());
  const scale = height / size.y;
  const frame = new Group();
  frame.name = name;
  frame.scale.setScalar(scale);
  frame.position.set(
    -center.x * scale,
    base - bounds.min.y * scale,
    -center.z * scale,
  );
  frame.add(object);
  return frame;
}

function Model({ slot }) {
  const { scene } = useGLTF(slot.url);
  const model = useMemo(() => fitModel(scene, slot), [scene, slot]);
  useLayoutEffect(() => {
    const { anchor, fallback } = slot;
    anchor.remove(...fallback);
    anchor.add(model);
    return () => {
      model.removeFromParent();
      anchor.add(...fallback);
    };
  }, [slot, model]);
  return null;
}

class ModelBoundary extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error) {
    console.warn(
      this.props.name + ".glb yüklenemedi, yerleşik model korunuyor.",
      error,
    );
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function Models() {
  return slots.map((slot) => (
    <ModelBoundary key={slot.name} name={slot.name}>
      <Suspense fallback={null}>
        <Model slot={slot} />
      </Suspense>
    </ModelBoundary>
  ));
}
