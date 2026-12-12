import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { FullScreenQuad } from "three/addons/postprocessing/Pass.js";

// Only batch opaque, stationary props. Keep the crew and live displays separate.
export function batch(scene) {
  scene.updateMatrixWorld(true);
  const byMaterial = new Map();
  scene.traverse((o) => {
    if (
      !o.isMesh ||
      o.material.transparent ||
      !o.material.isMeshStandardMaterial ||
      !o.castShadow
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

// Downsample highlights before blurring. Retain the local halos at low frame rates.
export function bloom(renderer, exterior) {
  // Only the sky, planet and its satellites enter the glass transmission pass.
  function drawLayers(scene, camera) {
    renderer.render(exterior, camera);
    renderer.autoClear = false;
    renderer.clearDepth();
    renderer.render(scene, camera);
    renderer.autoClear = true;
  }
  const color = new T.WebGLRenderTarget(1, 1, {
    samples: 2,
    colorSpace: T.SRGBColorSpace,
  });
  const a = new T.WebGLRenderTarget(1, 1, { depthBuffer: false });
  const b = a.clone();
  const uniforms = {
    source: { value: null },
    base: { value: color.texture },
    stepSize: { value: new T.Vector2() },
    pass: { value: 0 },
  };
  const quad = new FullScreenQuad(
    new T.ShaderMaterial({
      uniforms,
      depthTest: false,
      depthWrite: false,
      vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
      fragmentShader: `
 varying vec2 v;
 uniform sampler2D source,base;
 uniform vec2 stepSize;
 uniform int pass;
 void main(){
   vec3 c=texture2D(source,v).rgb;
   if(pass==0){
    c*=smoothstep(.57,1.,max(max(c.r,c.g),c.b));
   } else if(pass==1){
    c*=.227027;
    for(int i=1;i<=2;i++){
      float k=i==1?1.3846:3.2308;
      float weight=i==1?.316216:.070270;
      c+=(texture2D(source,v+stepSize*k).rgb+texture2D(source,v-stepSize*k).rgb)*weight;
    }
   } else {
    c=texture2D(base,v).rgb+.34*c;
   }
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
 }`,
    }),
  );
  function filter(src, dest, pass, x = 0, y = 0) {
    uniforms.source.value = src.texture;
    uniforms.pass.value = pass;
    uniforms.stepSize.value.set(x / a.width, y / a.height);
    renderer.setRenderTarget(dest);
    quad.render(renderer);
  }
  return (scene, camera, enabled) => {
    if (!enabled) {
      if (color.width > 1) {
        color.setSize(1, 1);
        a.setSize(1, 1);
        b.setSize(1, 1);
      }
      drawLayers(scene, camera);
      return;
    }
    const { width, height } = renderer.domElement;
    color.setSize(width, height);
    a.setSize(width >> 2, height >> 2);
    b.setSize(a.width, a.height);
    renderer.setRenderTarget(color);
    drawLayers(scene, camera);
    filter(color, a, 0);
    filter(a, b, 1, 1.85, 0);
    filter(b, a, 1, 0, 1.85);
    filter(a, null, 2);
  };
}
