import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Box, C, Person, Soft, Soil, extrude, glowMat, mat, roundRect, useTick } from "../kit";

const COUNT = 16;
const LIFE = 5.2;
const screen = glowMat("#dfe7ff", "#9fb4ff", 1.1);

const Envelope = ({ c }) => {
  const flap = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.46, 0).lineTo(0.46, 0).lineTo(0, -0.36).closePath();
    return extrude(s, 0.02, 0);
  }, []);
  return (
    <group>
      <Soft s={[0.96, 0.64, 0.08]} r={0.035} c={C.white} />
      <mesh geometry={flap} material={mat(c)} position={[0, 0.3, 0.04]} castShadow />
    </group>
  );
};

// Messages leave the phone and fan out over the plot.
const Sms = () => {
  const swarm = useRef();
  const place = (t) => {
    swarm.current.children.forEach((e, i) => {
      const k = ((t + (i * LIFE) / COUNT) % LIFE) / LIFE;
      const a = i * 2.4 + k * 1.5;
      const r = Math.pow(k, 0.8) * 2.9;
      e.position.set(Math.cos(a) * r, 2.4 + k * 3.9 - k * k * 1.3, Math.sin(a) * r);
      e.rotation.set(0.15 * Math.sin(t * 2 + i), 0.68 + Math.sin(t + i) * 0.35, Math.sin(t * 1.4 + i) * 0.18);
      e.scale.setScalar(Math.max(0.001, Math.min(1, k * 5, (1 - k) * 5)));
    });
  };
  useTick(place);
  const body = useMemo(() => extrude(roundRect(2.5, 4.4, 0.34), 0.3, 0.07), []);
  const glass = useMemo(() => new THREE.ShapeGeometry(roundRect(2.24, 4.1, 0.24)), []);
  return (
    <group>
      <Soil top={C.cobalt} />
      <group position={[0, 0.5, 0]} rotation={[-Math.PI / 2 + 0.34, 0, 0]} scale={1.12}>
        <group rotation={[0, 0, 0.5]}>
          <mesh geometry={body} material={mat(C.ink)} castShadow receiveShadow />
          <mesh geometry={glass} material={screen} position={[0, 0, 0.38]} receiveShadow />
          {[1.5, 0.75, 0, -0.75].map((y, i) => (
            <group key={y} position={[i % 2 ? 0.25 : -0.25, y, 0.4]}>
              <Soft s={[1.45, 0.5, 0.1]} r={0.05} c={i % 2 ? C.cobalt : C.white} />
              <Box c={i % 2 ? C.sky : C.zinc} s={[1, 0.08, 0.03]} position={[0, 0, 0.06]} />
            </group>
          ))}
          <Soft s={[1.9, 0.42, 0.1]} r={0.05} c={C.millet} position={[0, -1.6, 0.4]} />
        </group>
      </group>
      {[[-2.6, -1.4], [-2.7, 0.6], [-2.3, 2.5], [2.6, -2.5], [2.7, -0.6], [2.6, 1.3], [1.4, 2.7], [-0.6, 2.8], [0.9, -2.7]].map(([x, z], i) => (
        <Person key={`${x}${z}`} c={[C.coral, C.millet, C.white, C.pink][i % 4]} position={[x, 0, z]} scale={0.82} />
      ))}
      <group ref={swarm}>
        {Array.from({ length: COUNT }, (_, i) => (
          <group key={i} position={[Math.cos(i * 2.4) * (0.6 + i * 0.17), 2.6 + i * 0.16, Math.sin(i * 2.4) * (0.6 + i * 0.17)]}>
            <Envelope c={[C.coral, C.millet, C.pink, C.sky][i % 4]} />
          </group>
        ))}
      </group>
    </group>
  );
};

export default Sms;
