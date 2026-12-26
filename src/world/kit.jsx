import { useLayoutEffect, useMemo, useRef, useState, useEffect } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { live, reducedMotion } from "./stage";

export const C = {
  laterite: "#b9472b", clay: "#8d3322", sand: "#e9b872", dust: "#d99a5b",
  leaf: "#3f8f3c", moss: "#2f6f3a", lime: "#8cc63f", millet: "#f0b429",
  indigo: "#2b2f86", cobalt: "#2456e0", sky: "#8fd0ee", coral: "#ff6b4a",
  red: "#d8362f", pink: "#ff8fb1", white: "#fffaf2", zinc: "#a9b8c9",
  slate: "#39406b", ink: "#15173d", wood: "#8a5a35",
};

const materials = new Map();
export const mat = (color, opts) => {
  const key = color + (opts ? JSON.stringify(opts) : "");
  if (!materials.has(key)) {
    materials.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.82, metalness: 0, ...opts }));
  }
  return materials.get(key);
};

// Lamps and windows: dull by day, lit at dusk. World drives the intensity.
export const glowing = new Set();
export const glowMat = (color, emissive, strength = 1.6) => {
  const m = mat(color, { emissive, emissiveIntensity: 0 });
  m.userData.strength = strength;
  glowing.add(m);
  return m;
};

const GEO = {
  box: new THREE.BoxGeometry(1, 1, 1),
  cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 20),
  cone: new THREE.ConeGeometry(0.5, 1, 20),
  ball: new THREE.SphereGeometry(0.5, 24, 18),
  rock: new THREE.IcosahedronGeometry(0.5, 1),
  dome: new THREE.SphereGeometry(0.5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
};

const Prim = ({ g, s = 1, c, m, flat, children, ...rest }) => (
  <mesh geometry={GEO[g]} material={m ?? mat(c, flat ? { flatShading: true } : undefined)} scale={s} castShadow receiveShadow {...rest}>
    {children}
  </mesh>
);
export const Box = (p) => <Prim g='box' {...p} />;
export const Cyl = (p) => <Prim g='cyl' {...p} />;
export const Cone = (p) => <Prim g='cone' {...p} />;
export const Ball = (p) => <Prim g='ball' {...p} />;
export const Rock = (p) => <Prim g='rock' flat {...p} />;
export const Dome = (p) => <Prim g='dome' {...p} />;

export const Soft = ({ s, r = 0.12, c, m, ...rest }) => (
  <RoundedBox args={s} radius={r} smoothness={3} material={m ?? mat(c)} castShadow receiveShadow {...rest} />
);

// A square of land, cut out of the ground with its layers showing.
export const Soil = ({ top, w = 6.6, d = 6.6 }) => (
  <group>
    <Soft s={[w, 0.4, d]} r={0.14} c={top} position={[0, -0.2, 0]} />
    <Soft s={[w - 0.16, 0.95, d - 0.16]} r={0.14} c={C.laterite} position={[0, -0.75, 0]} />
    <Soft s={[w - 0.5, 0.7, d - 0.5]} r={0.2} c={C.clay} position={[0, -1.4, 0]} />
  </group>
);

export const extrude = (shape, depth, bevel = 0.05, curveSegments = 10) =>
  new THREE.ExtrudeGeometry(shape, {
    depth, curveSegments, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3,
  });

export const Prism = ({ w, h, d, c, m, ...rest }) => {
  const geometry = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2, 0).lineTo(w / 2, 0).lineTo(0, h).closePath();
    return extrude(s, d, 0).translate(0, 0, -d / 2);
  }, [w, h, d]);
  return <mesh geometry={geometry} material={m ?? mat(c)} castShadow receiveShadow {...rest} />;
};

// Text painted to a canvas with the page's own webfont, so Jenjo letters like ə and ɨ render properly.
export const useTextTexture = (text, { color = "#fff", w = 512, h = 256, size = 150 } = {}) => {
  const [texture] = useState(() => {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  });
  useEffect(() => {
    const font = `800 ${size}px "Ojuju Variable", sans-serif`;
    const draw = () => {
      const ctx = texture.image.getContext("2d");
      ctx.clearRect(0, 0, w, h);
      ctx.font = font;
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      const box = ctx.measureText(text);
      ctx.fillText(text, w / 2, h / 2 + (box.actualBoundingBoxAscent - box.actualBoundingBoxDescent) / 2);
      texture.needsUpdate = true;
      live.invalidate();
    };
    draw();
    document.fonts.load(font, text).then(draw, () => {});
  }, [texture, text, color, w, h, size]);
  return texture;
};

export const Label = ({ text, color, w, h, size, scale, ...rest }) => {
  const map = useTextTexture(text, { color, w, h, size });
  return (
    <mesh scale={scale} {...rest}>
      <planeGeometry />
      <meshBasicMaterial map={map} transparent toneMapped={false} depthWrite={false} />
    </mesh>
  );
};

// Some logo files carry wide transparent margins; measure what is actually drawn.
const visibleArea = (img) => {
  const { width: w, height: h } = img;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.drawImage(img, 0, 0);
  const { data } = ctx.getImageData(0, 0, w, h);
  let [x0, y0, x1, y1] = [w, h, -1, -1];
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < 16) continue;
    const x = ((i - 3) / 4) % w;
    const y = Math.floor((i - 3) / 4 / w);
    x0 = Math.min(x0, x);
    x1 = Math.max(x1, x);
    y0 = Math.min(y0, y);
    y1 = Math.max(y1, y);
  }
  return x1 < 0 ? [0, 0, w, h] : [x0, y0, x1 - x0 + 1, y1 - y0 + 1];
};

export const Logo = ({ src, w, h, ...rest }) => {
  const [map] = useState(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 640;
    canvas.height = Math.round((640 * h) / w);
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  });
  useEffect(() => {
    const img = new Image();
    img.onload = () => {
      const { width: cw, height: ch } = map.image;
      const ctx = map.image.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, cw, ch);
      const [x, y, iw, ih] = visibleArea(img);
      const k = Math.min((cw * 0.86) / iw, (ch * 0.8) / ih);
      ctx.drawImage(img, x, y, iw, ih, (cw - iw * k) / 2, (ch - ih * k) / 2, iw * k, ih * k);
      map.needsUpdate = true;
      live.invalidate();
    };
    img.src = src;
  }, [src, map]);
  return (
    <mesh {...rest}>
      <planeGeometry args={[w, h]} />
      <meshStandardMaterial map={map} emissive='#ffffff' emissiveMap={map} emissiveIntensity={0.55} roughness={0.9} />
    </mesh>
  );
};

// Runs only while motion is allowed; the callback gets elapsed seconds.
export const useTick = (fn) =>
  useFrame(({ clock }, dt) => {
    if (!reducedMotion) fn(clock.elapsedTime, Math.min(dt, 0.05));
  });

const wind = { value: 0 };
export const blowWind = (t) => { wind.value = t; };

const cropGeometry = (() => {
  const blade = (turn, len, lean, y) => {
    const g = new THREE.PlaneGeometry(0.13, len, 1, 5).translate(0, len / 2, 0);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const k = p.getY(i) / len;
      p.setXYZ(i, p.getX(i) * (1 - k * 0.85), p.getY(i) * (1 - k * 0.35) + y, k * k * lean);
    }
    g.computeVertexNormals();
    return g.rotateY(turn);
  };
  const stalk = new THREE.CylinderGeometry(0.025, 0.04, 1, 5).translate(0, 0.5, 0);
  const parts = [stalk, blade(0, 0.7, 0.42, 0.15), blade(2.2, 0.75, 0.46, 0.3), blade(4.1, 0.7, 0.42, 0.45), blade(5.4, 0.55, 0.34, 0.6)];
  return mergeGeometries(parts.map((g) => g.toNonIndexed()));
})();

const cropMaterials = new Map();
const cropMat = (color) => {
  if (!cropMaterials.has(color)) {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.8, side: THREE.DoubleSide });
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uWind = wind;
      shader.vertexShader = shader.vertexShader
        .replace("#include <common>", "#include <common>\nuniform float uWind;")
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
           float ph = instanceMatrix[3].x * 0.7 + instanceMatrix[3].z * 0.5;
           float bend = position.y * position.y * 0.16;
           transformed.x += (sin(uWind * 1.5 + ph) + 0.4 * sin(uWind * 3.7 + ph * 2.0)) * bend;
           transformed.z += cos(uWind * 1.1 + ph) * bend * 0.6;`
        );
    };
    cropMaterials.set(color, m);
  }
  return cropMaterials.get(color);
};

const noise = (i) => {
  const x = Math.sin(i * 127.1) * 43758.5453;
  return x - Math.floor(x);
};

export const Crops = ({ rows, cols, w, d, h = 0.9, color = C.leaf, tassel, position }) => {
  const plants = useRef();
  const heads = useRef();
  const count = rows * cols;
  useLayoutEffect(() => {
    const o = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const c = i % cols;
      const r = Math.floor(i / cols);
      const x = cols > 1 ? (c / (cols - 1) - 0.5) * w : 0;
      const z = rows > 1 ? (r / (rows - 1) - 0.5) * d : 0;
      const k = h * (0.8 + noise(i + 3) * 0.4);
      o.position.set(x + (noise(i) - 0.5) * 0.12, 0, z + (noise(i + 9) - 0.5) * 0.12);
      o.rotation.set(0, noise(i + 5) * 6.28, 0);
      o.scale.set(h * 1.05, k, h * 1.05);
      o.updateMatrix();
      plants.current.setMatrixAt(i, o.matrix);
      if (tassel) {
        o.position.y = k;
        o.scale.setScalar(h * 0.2);
        o.scale.y *= 2;
        o.updateMatrix();
        heads.current.setMatrixAt(i, o.matrix);
      }
    }
    plants.current.instanceMatrix.needsUpdate = true;
    if (tassel) heads.current.instanceMatrix.needsUpdate = true;
  }, [count, cols, rows, w, d, h, tassel]);
  return (
    <group position={position}>
      <instancedMesh ref={plants} args={[cropGeometry, cropMat(color), count]} castShadow receiveShadow />
      {tassel && <instancedMesh ref={heads} args={[GEO.rock, mat(tassel), count]} castShadow />}
    </group>
  );
};

export const Furrows = ({ n, w, d, c = C.clay, ...rest }) => (
  <group {...rest}>
    {Array.from({ length: n }, (_, i) => (
      <Cyl key={i} c={c} s={[0.42, w, 0.26]} rotation={[0, 0, Math.PI / 2]} position={[0, 0, (i / (n - 1) - 0.5) * d]} />
    ))}
  </group>
);

export const Tree = ({ h = 1.6, c = C.leaf, c2 = C.moss, ...rest }) => (
  <group {...rest}>
    <Cyl c={C.wood} s={[0.2, h, 0.2]} position={[0, h / 2, 0]} />
    <Rock c={c} s={[1.7, 1.25, 1.7]} position={[0, h + 0.35, 0]} />
    <Rock c={c2} s={[1.1, 0.9, 1.1]} position={[0.6, h + 0.05, 0.35]} />
    <Rock c={c} s={[1, 0.85, 1]} position={[-0.6, h + 0.1, 0.2]} />
  </group>
);

export const Person = ({ c, skin = "#5b3524", ...rest }) => (
  <group {...rest}>
    <Cone c={c} s={[0.46, 0.8, 0.46]} position={[0, 0.4, 0]} />
    <Ball c={skin} s={0.32} position={[0, 0.86, 0]} />
  </group>
);

export const roundRect = (w, h, r) => {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y).lineTo(x + w - r, y).quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r).quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h).quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r).quadraticCurveTo(x, y, x + r, y);
  return s;
};
