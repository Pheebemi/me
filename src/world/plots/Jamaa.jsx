import { useRef } from "react";
import * as THREE from "three";
import { Box, C, Cyl, Dome, Person, Prism, Soft, Soil, mat, useTick } from "../kit";

const CASES = 6;
const LOOP = 9;
const MAST_TOP = new THREE.Vector3(1.9, 4.35, -1.9);
const ringMat = [0, 1, 2].map(() => new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0, toneMapped: false, depthWrite: false }));
const clamp = THREE.MathUtils.clamp;

// Cases pile up above the tent while there is no signal, then all fly to the mast when it returns.
const Jamaa = () => {
  const cases = useRef();
  const rings = useRef();
  useTick((t) => {
    const k = t % LOOP;
    cases.current.children.forEach((cube, i) => {
      const born = 0.5 + i * 0.7;
      const sent = 5.4 + i * 0.28;
      const grow = clamp((k - born) * 3, 0, 1);
      const fly = clamp((k - sent) / 1.1, 0, 1);
      const e = fly * fly * (3 - 2 * fly);
      const y = 2.45 + i * 0.4;
      cube.position.set(
        THREE.MathUtils.lerp(-1.2, MAST_TOP.x, e),
        THREE.MathUtils.lerp(y, MAST_TOP.y, e) + Math.sin(e * Math.PI) * 1.1,
        THREE.MathUtils.lerp(0.6, MAST_TOP.z, e)
      );
      cube.rotation.y = e * 4;
      cube.scale.setScalar(Math.max(0.001, grow * (fly < 1 ? 1 - e * 0.45 : 0)));
    });
    rings.current.children.forEach((ring, i) => {
      const p = ((k - 5.2 + 3 - i * 0.55) % 1.65) / 1.65;
      const on = k > 5.2 && k < 8.4;
      ring.scale.setScalar(0.5 + p * 2.6);
      ringMat[i].opacity = on ? (1 - p) * 0.9 : 0;
    });
  });
  return (
    <group>
      <Soil top={C.sand} />
      <group position={[-1.2, 0, 0.5]} rotation={[0, 0.5, 0]}>
        <Prism w={2.9} h={1.9} d={2.9} c={C.white} />
        <Prism w={1.1} h={1.35} d={0.1} c={C.slate} position={[0, 0, 1.44]} />
        <Box c={C.cobalt} s={[0.12, 0.12, 3.1]} position={[0, 1.92, 0]} />
      </group>
      <group position={[-1.5, 0, -2.1]} rotation={[0, 1.1, 0]}>
        <Prism w={1.9} h={1.25} d={1.9} c={C.sky} />
        <Prism w={0.7} h={0.85} d={0.1} c={C.slate} position={[0, 0, 0.94]} />
      </group>
      <group position={[MAST_TOP.x, 0, MAST_TOP.z]}>
        <Soft s={[1.1, 0.5, 1.1]} c={C.slate} position={[0, 0.25, 0]} />
        <Cyl c={C.red} s={[0.16, 1.3, 0.16]} position={[0, 1.1, 0]} />
        <Cyl c={C.white} s={[0.14, 1.3, 0.14]} position={[0, 2.4, 0]} />
        <Cyl c={C.red} s={[0.12, 1.2, 0.12]} position={[0, 3.6, 0]} />
        <Dome m={mat(C.white, { side: THREE.DoubleSide })} s={[1, 0.7, 1]} position={[0.2, 2.9, 0.25]} rotation={[-1.9, 0.6, 0]} />
        <Box c={C.indigo} s={[1.2, 0.07, 0.8]} position={[0.1, 0.85, 0.75]} rotation={[0.6, 0, 0]} />
      </group>
      <group ref={rings} position={MAST_TOP} rotation={[0, 0.95, 0]}>
        {ringMat.map((m, i) => (
          <mesh key={i} material={m}><torusGeometry args={[0.5, 0.025, 8, 40]} /></mesh>
        ))}
      </group>
      <group ref={cases}>
        {Array.from({ length: CASES }, (_, i) => (
          <Soft key={i} s={[0.52, 0.34, 0.52]} r={0.06} c={[C.cobalt, C.millet, C.leaf][i % 3]} position={[-1.2, 2.45 + i * 0.4, 0.6]} />
        ))}
      </group>
      <Person c={C.indigo} position={[1.2, 0, 1.6]} />
      <Person c={C.millet} position={[1.95, 0, 1.25]} scale={0.78} />
      <Person c={C.leaf} position={[2.1, 0, 2.1]} scale={0.62} />
      <Person c={C.red} position={[0.6, 0, 2.5]} scale={0.95} />
    </group>
  );
};

export default Jamaa;
