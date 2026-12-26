import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Box, C, Cyl, Person, Prism, Soft, Soil, Tree, glowMat, mat, useTick } from "../kit";

const pane = glowMat("#b9d3ea", "#ffc45e", 2.2);
const LEAVES = mat(C.white);

const Flag = () => {
  const ref = useRef();
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(1.5, 0.9, 18, 1).toNonIndexed();
    const colors = [];
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i += 3) {
      const x = (p.getX(i) + p.getX(i + 1) + p.getX(i + 2)) / 3;
      const c = new THREE.Color(Math.abs(x) < 0.25 ? "#ffffff" : "#0b8a4b");
      for (let k = 0; k < 3; k++) colors.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    return g;
  }, []);
  useTick((t) => {
    const p = ref.current.geometry.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i) + 0.75;
      p.setZ(i, Math.sin(x * 4 - t * 4) * 0.12 * x);
    }
    p.needsUpdate = true;
  });
  return (
    <mesh ref={ref} geometry={geometry} position={[0.8, 3.45, 0]} castShadow>
      <meshStandardMaterial vertexColors side={THREE.DoubleSide} roughness={0.8} />
    </mesh>
  );
};

const Book = ({ c, w = 2, ...rest }) => (
  <group {...rest}>
    <Soft s={[w, 0.09, 1.4]} r={0.04} c={c} position={[0, 0.05, 0]} />
    <Box m={LEAVES} s={[w - 0.12, 0.24, 1.24]} position={[0.03, 0.2, 0]} />
    <Soft s={[w, 0.09, 1.4]} r={0.04} c={c} position={[0, 0.36, 0]} />
    <Soft s={[0.1, 0.4, 1.4]} r={0.04} c={c} position={[-w / 2 + 0.03, 0.2, 0]} />
  </group>
);

const Laazeere = () => (
  <group>
    <Soil top={C.lime} />
    <group position={[-1.1, 0, -0.9]}>
      <Box c={C.dust} s={[3.8, 0.16, 4]} position={[0.2, 0.08, 0]} />
      <Box c='#fff0c9' s={[2.2, 2, 3.7]} position={[-0.4, 1.1, 0]} />
      <Box c={C.cobalt} s={[2.24, 0.5, 3.74]} position={[-0.4, 0.4, 0]} />
      <Prism w={3.7} h={1.05} d={4.2} c={C.red} position={[0.1, 2.1, 0]} />
      {[-1.55, -0.52, 0.52, 1.55].map((z) => (
        <Cyl key={z} c={C.white} s={[0.2, 1.95, 0.2]} position={[1.55, 1.12, z]} />
      ))}
      {[-1.1, 1.1].map((z) => (
        <Box key={z} m={pane} s={[0.06, 0.7, 0.95]} position={[0.72, 1.35, z]} />
      ))}
      <Box c={C.indigo} s={[0.07, 1.4, 0.75]} position={[0.72, 0.86, 0]} />
    </group>
    <group position={[2.1, 0, -2.3]}>
      <Cyl c={C.white} s={[0.09, 4, 0.09]} position={[0, 2, 0]} />
      <Flag />
    </group>
    <group position={[0.5, 0.02, 2.15]} rotation={[0, 0.35, 0]}>
      <Book c={C.indigo} w={2.3} />
      <Book c={C.coral} w={2} position={[0.1, 0.41, 0]} rotation={[0, -0.2, 0]} />
      <Book c={C.millet} w={1.7} position={[0, 0.82, 0]} rotation={[0, 0.25, 0]} />
      <Person c={C.leaf} scale={0.85} position={[0, 1.24, 0]} />
    </group>
    <Person c={C.cobalt} position={[1.7, 0, 0.5]} scale={0.8} />
    <Person c={C.pink} position={[2.45, 0, 0.9]} scale={0.72} />
    <Person c={C.cobalt} position={[2.3, 0, 0]} scale={0.66} />
    <Tree h={1.1} position={[-2.55, 0, 2.6]} scale={0.75} c={C.moss} c2={C.leaf} />
  </group>
);

export default Laazeere;
