import { useRef } from "react";
import * as THREE from "three";
import { Box, C, Cyl, Soft, Soil, mat, useTick } from "../kit";

const SHEETS = 4;
const SPEED = 0.62;
const TRAVEL = 6.4;
const ROWS = 5;
const COLS = 4;
const beam = new THREE.MeshBasicMaterial({ color: "#eafff7", transparent: true, opacity: 0.35, side: THREE.DoubleSide, depthWrite: false, toneMapped: false });
const cellTint = [C.indigo, C.coral, C.millet, C.cobalt];

const Sheet = () => (
  <group>
    <Box c={C.white} s={[0.95, 0.05, 1.25]} />
    <Box c={C.slate} s={[0.3, 0.02, 0.36]} position={[-0.24, 0.035, -0.36]} />
    {[-0.42, -0.24, 0.05, 0.23, 0.41].map((z, i) => (
      <Box key={z} c='#b8bfd6' s={[i < 2 ? 0.36 : 0.72, 0.02, 0.06]} position={[i < 2 ? 0.2 : 0, 0.035, z]} />
    ))}
  </group>
);

// Paper forms go in one side; each comes out as a tidy row of data.
const Scan = () => {
  const sheets = useRef();
  const cells = useRef();
  useTick((t) => {
    sheets.current.children.forEach((s, i) => {
      s.position.x = -TRAVEL / 2 + ((t * SPEED + (i * TRAVEL) / SHEETS) % TRAVEL);
      s.scale.setScalar(Math.min(1, (TRAVEL / 2 - Math.abs(s.position.x)) * 3));
    });
    const scanned = ((t * SPEED) / (TRAVEL / SHEETS)) % (ROWS + 1.6);
    cells.current.children.forEach((c, i) => {
      const row = Math.floor(i / COLS);
      const k = THREE.MathUtils.clamp((scanned - row) * 3 - (i % COLS) * 0.35, 0, 1);
      const out = THREE.MathUtils.clamp((scanned - ROWS - 1) * 3, 0, 1);
      c.scale.setScalar(Math.max(0.001, k * (1 - out)));
    });
  });
  return (
    <group>
      <Soil top='#d4eee4' />
      <group position={[0, 0, 1.15]}>
        <Soft s={[6.2, 0.5, 1.75]} r={0.12} c={C.slate} position={[0, 0.3, 0]} />
        <Box c={C.ink} s={[6, 0.04, 1.45]} position={[0, 0.56, 0]} />
        {[-2.5, -1.5, -0.5, 0.5, 1.5, 2.5].map((x) => (
          <Cyl key={x} c={C.zinc} s={[0.34, 1.86, 0.34]} rotation={[Math.PI / 2, 0, 0]} position={[x, 0.3, 0]} />
        ))}
        <group ref={sheets} position={[0, 0.63, 0]}>
          {Array.from({ length: SHEETS }, (_, i) => (
            <group key={i} position={[-2.4 + i * 1.6, 0, 0]}><Sheet /></group>
          ))}
        </group>
        <Soft s={[0.9, 2.1, 0.32]} r={0.1} c={C.coral} position={[0, 1.05, -1.05]} />
        <Soft s={[0.9, 2.1, 0.32]} r={0.1} c={C.coral} position={[0, 1.05, 1.05]} />
        <Soft s={[1.1, 0.6, 2.5]} r={0.16} c={C.coral} position={[0, 2.2, 0]} />
        <Box m={mat("#ffffff", { emissive: "#c9ffe9", emissiveIntensity: 1 })} s={[0.16, 0.06, 1.6]} position={[0, 1.88, 0]} />
        <mesh material={beam} position={[0, 1.24, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[1.7, 1.25]} /></mesh>
      </group>
      <group position={[0, 0, -1.7]}>
        <Soft s={[4.7, 3.7, 0.3]} r={0.12} c={C.white} position={[0, 2.15, 0]} />
        <Box c={C.slate} s={[4.7, 0.3, 0.7]} position={[0, 0.15, 0]} />
        <Box c={C.leaf} s={[4.3, 0.4, 0.1]} position={[0, 3.6, 0.17]} />
        <group ref={cells} position={[0, 3.1, 0.2]}>
          {Array.from({ length: ROWS * COLS }, (_, i) => {
            const col = i % COLS;
            return <Box key={i} c={cellTint[col]} s={[1, 1, 1]} position={[(col - 1.5) * 1.08, -Math.floor(i / COLS) * 0.56, 0]}><boxGeometry args={[0.94, 0.38, 0.16]} /></Box>;
          })}
        </group>
      </group>
    </group>
  );
};

export default Scan;
