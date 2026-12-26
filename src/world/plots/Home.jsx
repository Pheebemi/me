import { useRef } from "react";
import { useTexture } from "@react-three/drei";
import * as THREE from "three";
import { profile } from "../../assets";
import { Box, C, Cyl, Dome, Prism, Soft, Soil, Tree, glowMat, mat, useTick } from "../kit";
import { live } from "../stage";

const pane = glowMat("#b9d3ea", "#ffc45e", 2.2);

const Billboard = () => {
  const map = useTexture(profile, (t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
  });
  return (
    <group position={[-1.15, 0, 2.05]} rotation={[0, 0.66, 0]} scale={1.18}>
      <Cyl c={C.slate} s={[0.13, 1.6, 0.13]} position={[-0.9, 0.7, -0.08]} />
      <Cyl c={C.slate} s={[0.13, 1.6, 0.13]} position={[0.9, 0.7, -0.08]} />
      <Soft s={[2.86, 3.5, 0.16]} r={0.06} c={C.white} position={[0, 2.35, 0]} />
      <mesh position={[0, 2.35, 0.086]}>
        <planeGeometry args={[2.62, 3.26]} />
        <meshStandardMaterial map={map} roughness={0.9} emissive='#ffffff' emissiveMap={map} emissiveIntensity={0.28} />
      </mesh>
    </group>
  );
};

// Rises over the house when the contact form goes through.
const Lantern = () => {
  const ref = useRef();
  useTick(() => {
    const age = (performance.now() - live.sentAt) / 1000;
    const flying = live.sentAt > 0 && age < 14;
    ref.current.visible = flying;
    if (flying) {
      ref.current.position.set(0.4 + Math.sin(age * 0.9) * 0.6, 2.8 + age * 1.15, -1.5 + age * 0.25);
      ref.current.rotation.y = age * 0.6;
    }
  });
  return (
    <group ref={ref} visible={false}>
      <Soft s={[0.9, 1.15, 0.9]} r={0.2} m={mat("#ffb03a", { emissive: "#ff9a1f", emissiveIntensity: 2.2 })} castShadow={false} />
      <pointLight color='#ffb25c' intensity={30} distance={12} />
    </group>
  );
};

const Home = () => (
  <group>
    <Soil top={C.sand} />
    <group position={[0.35, 0, -1.55]}>
      <Box c={C.white} s={[2.7, 1.5, 2.1]} position={[0, 0.75, 0]} />
      <Box c={C.cobalt} s={[2.74, 0.42, 2.14]} position={[0, 0.21, 0]} />
      <Prism w={2.7} h={0.95} d={3.1} c={C.zinc} position={[0, 1.5, 0]} rotation={[0, Math.PI / 2, 0]} />
      <Box c={C.indigo} s={[0.56, 1.05, 0.08]} position={[0.55, 0.53, 1.06]} />
      <Box m={pane} s={[0.68, 0.52, 0.08]} position={[-0.55, 0.92, 1.06]} />
      <Box m={pane} s={[0.08, 0.52, 0.7]} position={[1.36, 0.92, 0.1]} />
      <Box c={C.indigo} s={[1.05, 0.06, 0.8]} position={[-0.55, 2.04, 0.72]} rotation={[0.61, 0, 0]} />
    </group>
    <group position={[2.55, 0, -2.45]} scale={0.9}>
      {[[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]].map(([x, z]) => (
        <Box key={`${x}${z}`} c={C.slate} s={[0.1, 1.7, 0.1]} position={[x, 0.85, z]} />
      ))}
      <Cyl c={C.indigo} s={[1.35, 1.05, 1.35]} position={[0, 2.2, 0]} />
      <Dome c={C.indigo} s={[1.35, 0.6, 1.35]} position={[0, 2.72, 0]} />
    </group>
    <Tree h={1.3} position={[-2.35, 0, -1.7]} />
    <Billboard />
    <Lantern />
  </group>
);

export default Home;
