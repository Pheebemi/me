import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Box, C, Cyl, Logo, Person, Soft, Tree, glowMat, mat } from "./kit";
import { live, reducedMotion, useScene } from "./stage";
import { ROAD_Z } from "./scenes";
import { jobs } from "../content/jobs";

const GAP = 7;
const LENGTH = (jobs.length + 1) * GAP;
const lampX = (i) => (i - (jobs.length - 1) / 2) * GAP;

const cone = new THREE.MeshBasicMaterial({ color: "#ffd98a", transparent: true, opacity: 0.17, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, blending: THREE.AdditiveBlending });
const headlight = glowMat("#fff4cf", "#ffe19a", 3);

const Lamp = ({ index, ...rest }) => {
  const bulb = useRef();
  const shaft = useRef();
  useFrame((_, dt) => {
    const near = live.progress * jobs.length - index;
    const on = near > 0 ? 1 : 0;
    const m = bulb.current.material;
    m.emissiveIntensity = reducedMotion ? on * 3 : THREE.MathUtils.damp(m.emissiveIntensity, on * 3, 6, dt);
    shaft.current.scale.setScalar(Math.max(0.001, m.emissiveIntensity / 3));
  });
  return (
    <group {...rest}>
      <Cyl c={C.zinc} s={[0.13, 4.2, 0.13]} position={[0, 2.1, 0]} />
      <Box c={C.zinc} s={[0.1, 0.1, 1.3]} position={[0, 4.15, 0.6]} />
      <mesh ref={bulb} position={[0, 4.05, 1.2]}>
        <boxGeometry args={[0.42, 0.12, 0.6]} />
        <meshStandardMaterial color='#fff1c9' emissive='#ffcf6b' emissiveIntensity={0} />
      </mesh>
      <mesh ref={shaft} material={cone} position={[0, 2.05, 1.2]}>
        <coneGeometry args={[1.75, 4, 28, 1, true]} />
      </mesh>
    </group>
  );
};

const Sign = ({ logo, ...rest }) => (
  <group {...rest}>
    <Cyl c={C.zinc} s={[0.12, 1.7, 0.12]} position={[-1.1, 0.8, -0.08]} />
    <Cyl c={C.zinc} s={[0.12, 1.7, 0.12]} position={[1.1, 0.8, -0.08]} />
    <Soft s={[3.5, 2, 0.16]} r={0.07} c={C.white} position={[0, 2.35, 0]} />
    <Logo src={logo} w={3.3} h={1.8} position={[0, 2.35, 0.09]} />
  </group>
);

// A keke, the three-wheeled taxi found in every Nigerian town.
const Keke = () => (
  <group scale={1.15}>
    <Soft s={[2.3, 0.62, 1.35]} r={0.2} c={C.millet} position={[-0.1, 0.72, 0]} />
    <Soft s={[0.75, 0.75, 1]} r={0.28} c={C.millet} position={[1.05, 0.82, 0]} />
    <Soft s={[2.15, 0.16, 1.42]} r={0.07} c={C.ink} position={[-0.18, 2.02, 0]} />
    {[[0.8, 0.6], [0.8, -0.6], [-1.12, 0.6], [-1.12, -0.6]].map(([x, z]) => (
      <Box key={`${x}${z}`} c={C.ink} s={[0.09, 1.05, 0.09]} position={[x, 1.5, z]} />
    ))}
    <Box m={mat("#cfe6ff", { transparent: true, opacity: 0.5, roughness: 0.2 })} s={[0.05, 0.75, 1.1]} position={[0.86, 1.55, 0]} castShadow={false} />
    <Box c={C.leaf} s={[2.32, 0.14, 1.37]} position={[-0.1, 0.72, 0]} />
    <Box c={C.indigo} s={[0.3, 0.6, 1.1]} position={[-0.85, 1.25, 0]} />
    <Person c={C.white} position={[0.2, 0.85, 0]} scale={0.85} />
    <Cyl m={headlight} s={[0.3, 0.1, 0.3]} position={[1.43, 0.9, 0]} rotation={[0, 0, Math.PI / 2]} />
    {[[1.05, 0], [-0.75, 0.68], [-0.75, -0.68]].map(([x, z]) => (
      <group key={`${x}${z}`} name='wheel' position={[x, 0.32, z]}>
        <Cyl c={C.ink} s={[0.64, 0.2, 0.64]} rotation={[Math.PI / 2, 0, 0]} />
        <Cyl c={C.zinc} s={[0.26, 0.23, 0.26]} rotation={[Math.PI / 2, 0, 0]} />
        <Box c={C.zinc} s={[0.46, 0.06, 0.22]} />
      </group>
    ))}
  </group>
);

export const kekeX = () => {
  const span = lampX(jobs.length - 1) - lampX(0);
  return lampX(0) - GAP * 0.35 + live.progress * (span + GAP * 0.6);
};

const Road = () => {
  const scene = useScene();
  const root = useRef();
  const keke = useRef();
  const wheels = useRef([]);
  useFrame((_, dt) => {
    root.current.visible = scene === "experience" || root.current.visible && scene !== "contact" && scene !== "more";
    if (!root.current.visible) return;
    const before = keke.current.position.x;
    const x = reducedMotion ? kekeX() : THREE.MathUtils.damp(before, kekeX(), 3.2, dt);
    keke.current.position.x = x;
    keke.current.position.y = reducedMotion ? 0 : Math.abs(Math.sin(x * 2.1)) * 0.05;
    if (!wheels.current.length) keke.current.traverse((o) => o.name === "wheel" && wheels.current.push(o));
    wheels.current.forEach((w) => { w.rotation.z -= (x - before) / 0.37; });
  });
  return (
    <group ref={root} position={[0, 0, ROAD_Z]} visible={false}>
      <Soft s={[LENGTH, 0.4, 8.4]} r={0.14} c='#4c7a4a' position={[0, -0.2, -0.6]} />
      <Soft s={[LENGTH - 0.2, 0.95, 8.2]} r={0.14} c={C.laterite} position={[0, -0.75, -0.6]} />
      <Soft s={[LENGTH - 0.6, 0.7, 7.8]} r={0.2} c={C.clay} position={[0, -1.4, -0.6]} />
      <Box c='#3a3560' s={[LENGTH - 0.1, 0.06, 3.9]} position={[0, 0.02, 0.9]} />
      {Array.from({ length: Math.floor(LENGTH / 2.8) }, (_, i) => (
        <Box key={i} c='#e8dcff' s={[1.2, 0.03, 0.12]} position={[-LENGTH / 2 + 1.8 + i * 2.8, 0.06, 0.9]} />
      ))}
      {jobs.map((j, i) => (
        <Lamp key={j.company} index={i} position={[lampX(i), 0, 3.15]} rotation={[0, Math.PI, 0]} />
      ))}
      {jobs.map((j, i) => (
        <Sign key={j.company} logo={j.logo} position={[lampX(i) + 1.9, 0, -3.1]} rotation={[0, 1.02, 0]} />
      ))}
      {jobs.map((j, i) => (
        <Tree key={j.company} h={1.2 + (i % 3) * 0.3} c='#3f7f52' c2='#2d6547' position={[lampX(i) + 5, 0, -3.7]} scale={0.8 + (i % 2) * 0.2} />
      ))}
      <group ref={keke} position={[lampX(0) - GAP * 0.35, 0, 1.1]}>
        <Keke />
        <pointLight color='#ffd7a0' intensity={46} distance={13} position={[2.6, 4.4, 0.6]} />
      </group>
    </group>
  );
};

export default Road;
