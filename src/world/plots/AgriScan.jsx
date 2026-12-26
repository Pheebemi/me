import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Box, C, Crops, Cyl, Furrows, Soil, extrude, mat, useTick } from "../kit";

const ray = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
const veil = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });

const Corner = ({ x, y }) => (
  <group position={[x * 1.75, y * 2, 0]}>
    <Box c={C.white} s={[0.62, 0.13, 0.13]} position={[-x * 0.25, 0, 0]} />
    <Box c={C.white} s={[0.13, 0.62, 0.13]} position={[0, -y * 0.25, 0]} />
  </group>
);

const Leaf = () => {
  const blade = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -1.9).bezierCurveTo(1.75, -1.2, 1.5, 0.75, 0, 2.05).bezierCurveTo(-1.5, 0.75, -1.75, -1.2, 0, -1.9);
    return extrude(s, 0.12, 0.05, 24);
  }, []);
  const vein = mat(C.lime);
  return (
    <group>
      <mesh geometry={blade} material={mat(C.leaf)} castShadow receiveShadow />
      <Box m={vein} s={[0.09, 3.5, 0.06]} position={[0, -0.05, 0.2]} />
      {[-1.1, -0.5, 0.1, 0.7].map((y, i) => (
        <group key={y} position={[0, y, 0.2]}>
          <Box m={vein} s={[0.05, 0.95 - i * 0.12, 0.05]} rotation={[0, 0, -0.95]} position={[0.36 - i * 0.03, 0.24, 0]} />
          <Box m={vein} s={[0.05, 0.95 - i * 0.12, 0.05]} rotation={[0, 0, 0.95]} position={[-0.36 + i * 0.03, 0.24, 0]} />
        </group>
      ))}
      {[[0.62, 0.35, 0.44], [0.86, -0.25, 0.3], [0.42, 0.95, 0.24], [-0.7, -0.8, 0.26]].map(([x, y, r]) => (
        <group key={x} position={[x, y, 0.18]} rotation={[Math.PI / 2, 0, 0]}>
          <Cyl c='#e2b23a' s={[r * 1.35, 0.05, r * 1.35]} />
          <Cyl c='#7b3f1d' s={[r * 0.85, 0.09, r * 0.85]} />
        </group>
      ))}
    </group>
  );
};

const AgriScan = () => {
  const beam = useRef();
  useTick((t) => {
    const k = Math.sin(t * 1.25);
    beam.current.position.y = k * 1.85;
    beam.current.children[1].position.y = Math.cos(t * 1.25) > 0 ? -0.35 : 0.35;
  });
  return (
    <group>
      <Soil top={C.dust} />
      <Furrows n={7} w={5.9} d={5.4} position={[0, 0, 0]} />
      <Crops rows={7} cols={13} w={5.6} d={5.4} h={0.62} color={C.lime} position={[0, 0.1, 0]} />
      <group position={[0, 2.75, 0]} rotation={[-0.06, 0.5, 0]}>
        <group rotation={[0, 0, -0.16]}>
          <Leaf />
        </group>
        <Corner x={-1} y={1} />
        <Corner x={1} y={1} />
        <Corner x={-1} y={-1} />
        <Corner x={1} y={-1} />
        <group ref={beam} position={[0, 0, 0.42]}>
          <mesh material={ray}><planeGeometry args={[3.7, 0.07]} /></mesh>
          <mesh material={veil}><planeGeometry args={[3.7, 0.7]} /></mesh>
        </group>
      </group>
    </group>
  );
};

export default AgriScan;
