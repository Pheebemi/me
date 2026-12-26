import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Ball, C, Cone, Soil, extrude, mat, useTick } from "../kit";
import { TARABA } from "../taraba";

const TINTS = ["#5b3fd6", "#7a5cf0", C.coral, "#8f74ff", C.millet, "#4a34b8", C.pink, "#6a4be6"];
// Ibi and Wukari are neighbours and would otherwise share a colour.
const tintOf = (name, i) => (name === "Ibi" ? C.pink : TINTS[i % TINTS.length]);
const SCALE = 6.5 / 1158;
const point = (x, y) => [(x - 510) * SCALE, (579 - y) * SCALE];

const areas = () =>
  TARABA.map(([name, cx, cy, ring], i) => {
    const shape = new THREE.Shape();
    for (let k = 0; k < ring.length; k += 2) {
      const [x, y] = point(ring[k], ring[k + 1]);
      if (k) shape.lineTo(x, y);
      else shape.moveTo(x, y);
    }
    return { name, at: point(cx, cy), height: 0.28 + ((i * 7) % 5) * 0.13, tint: tintOf(name, i), geometry: extrude(shape, 1, 0) };
  });

// All 16 local governments of Taraba State, with an agent standing on each.
const Agents = () => {
  const list = useMemo(areas, []);
  const pins = useRef();
  useTick((t) => {
    pins.current.children.forEach((pin, i) => {
      const k = (t * 0.55 + i * 0.37) % 6;
      const hop = k < 1 ? Math.abs(Math.sin(k * Math.PI)) * 0.55 : 0;
      pin.position.z = list[i].height + hop;
    });
  });
  return (
    <group>
      <Soil top='#f3e6c8' />
      <group rotation={[-Math.PI / 2, 0, 0.79]}>
        {list.map((a) => (
          <mesh key={a.name} geometry={a.geometry} material={mat(a.tint)} scale={[0.985, 0.985, a.height]} castShadow receiveShadow />
        ))}
        <group ref={pins}>
          {list.map((a, i) => (
            <group key={a.name} position={[a.at[0], a.at[1], a.height]} rotation={[Math.PI / 2, 0, 0]}>
              <Cone c={i % 3 ? C.white : C.lime} s={[0.24, 0.5, 0.24]} rotation={[Math.PI, 0, 0]} position={[0, 0.25, 0]} />
              <Ball c={i % 3 ? C.white : C.lime} s={0.34} position={[0, 0.6, 0]} />
            </group>
          ))}
        </group>
      </group>
    </group>
  );
};

export default Agents;
