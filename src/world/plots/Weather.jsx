import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useScene } from "../stage";
import { Ball, Box, C, Crops, Cyl, Furrows, Soft, Soil, mat, useTick } from "../kit";

const DROPS = 90;
const cloudMat = mat("#ffffff", { roughness: 1 });
const sunMat = mat("#ffd23c", { emissive: "#ffb300", emissiveIntensity: 0.55 });
const moonMat = mat("#eef1ff", { emissive: "#dfe6ff", emissiveIntensity: 0.8 });

const Rain = () => {
  const ref = useRef();
  const drops = useMemo(
    () => Array.from({ length: DROPS }, (_, i) => {
      const r = (k) => Math.abs(Math.sin((i + 1) * k) * 9301) % 1;
      return [(r(12.9) - 0.5) * 3.1, r(78.2) * 3, (r(37.7) - 0.5) * 2, 2.6 + r(5.1)];
    }),
    []
  );
  const o = useMemo(() => new THREE.Object3D(), []);
  const place = (t) => {
    drops.forEach(([x, y, z, v], i) => {
      o.position.set(x, 3 - ((y + t * v) % 3), z);
      o.updateMatrix();
      ref.current.setMatrixAt(i, o.matrix);
    });
    ref.current.instanceMatrix.needsUpdate = true;
  };
  useLayoutEffect(() => place(0));
  useTick(place);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, DROPS]} frustumCulled={false}>
      <boxGeometry args={[0.035, 0.26, 0.035]} />
      <meshStandardMaterial color={C.cobalt} roughness={0.4} />
    </instancedMesh>
  );
};

const Cloud = (props) => (
  <group {...props}>
    <Ball m={cloudMat} s={[1.9, 1.5, 1.6]} />
    <Ball m={cloudMat} s={[1.5, 1.15, 1.3]} position={[1.15, -0.15, 0.1]} />
    <Ball m={cloudMat} s={[1.4, 1, 1.2]} position={[-1.15, -0.2, 0]} />
    <Ball m={cloudMat} s={[1.2, 1, 1.1]} position={[0.45, 0.35, -0.2]} />
    <Soft m={cloudMat} s={[3.4, 0.7, 1.3]} r={0.34} position={[0, -0.35, 0]} />
  </group>
);

const WindPump = (props) => {
  const rotor = useRef();
  useTick((t) => { rotor.current.rotation.z = -t * 1.7; });
  return (
    <group {...props}>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([x, z]) => (
        <Box key={`${x}${z}`} c={C.slate} s={[0.08, 3.3, 0.08]} position={[x * 0.26, 1.6, z * 0.26]} rotation={[z * -0.1, 0, x * 0.1]} />
      ))}
      <Box c={C.slate} s={[0.75, 0.06, 0.75]} position={[0, 1.1, 0]} />
      <group position={[0, 3.25, 0]} rotation={[0, 0.62, 0]}>
        <Box c={C.slate} s={[0.1, 0.1, 1.3]} position={[0, 0, -0.35]} />
        <Box c={C.red} s={[0.06, 0.6, 0.6]} position={[0, 0, -1.1]} />
        <group ref={rotor} position={[0, 0, 0.35]}>
          <Cyl c={C.red} s={[0.3, 0.16, 0.3]} rotation={[Math.PI / 2, 0, 0]} />
          {Array.from({ length: 10 }, (_, i) => (
            <group key={i} rotation={[0, 0, (i / 10) * Math.PI * 2]}>
              <Box c={C.white} s={[0.26, 0.85, 0.04]} position={[0, 0.6, 0]} rotation={[0, 0.5, 0]} />
            </group>
          ))}
        </group>
      </group>
    </group>
  );
};

const Weather = () => {
  const night = useScene() === "contact";
  const sky = useRef();
  useTick((t) => { sky.current.position.x = -0.9 + Math.sin(t * 0.35) * 0.5; });
  return (
    <group>
      <Soil top={C.leaf} />
      <Soft s={[2.8, 0.1, 2.8]} r={0.05} c={C.millet} position={[1.55, 0.04, 1.55]} />
      <Soft s={[2.8, 0.1, 2.8]} r={0.05} c={C.laterite} position={[-1.55, 0.04, 1.55]} />
      <Soft s={[2.8, 0.1, 2.8]} r={0.05} c={C.lime} position={[-1.55, 0.04, -1.55]} />
      <Crops rows={7} cols={7} w={2.3} d={2.3} h={0.75} color='#c98a1b' tassel={C.red} position={[1.55, 0.08, 1.55]} />
      <Furrows n={5} w={2.5} d={2.1} position={[-1.55, 0.06, 1.55]} />
      <Crops rows={5} cols={6} w={2.2} d={2.1} h={0.4} color={C.lime} position={[-1.55, 0.18, 1.55]} />
      <Crops rows={7} cols={7} w={2.3} d={2.3} h={0.85} color={C.moss} position={[-1.55, 0.08, -1.55]} />
      <WindPump position={[1.7, 0, -1.6]} />
      <group rotation={[0, 0.62, 0]}>
        <Ball m={night ? moonMat : sunMat} s={1.7} position={[0.9, 5.7, -1.9]} castShadow={false} />
        <group ref={sky} position={[-0.9, 3.9, 0.2]}>
          <Cloud position={[0, 0.7, 0]} />
          <group position={[0, -3.3, 0]}><Rain /></group>
        </group>
      </group>
    </group>
  );
};

export default Weather;
