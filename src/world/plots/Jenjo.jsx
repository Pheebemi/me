import { useMemo, useRef } from "react";
import { Box, C, Label, Soft, Soil, extrude, mat, useTick } from "../kit";
import * as THREE from "three";

const WEAVE = [C.red, C.millet, C.cobalt, C.leaf, C.red, C.millet, C.cobalt];

const bubble = (w, h, tail) => {
  const s = new THREE.Shape();
  const r = 0.42;
  s.moveTo(r, 0);
  if (tail > 0) s.lineTo(w * 0.24, 0).lineTo(w * 0.2, -tail).lineTo(w * 0.46, 0);
  else s.lineTo(w * 0.54, 0).lineTo(w * 0.8, tail).lineTo(w * 0.76, 0);
  s.lineTo(w - r, 0).quadraticCurveTo(w, 0, w, r).lineTo(w, h - r).quadraticCurveTo(w, h, w - r, h);
  s.lineTo(r, h).quadraticCurveTo(0, h, 0, h - r).lineTo(0, r).quadraticCurveTo(0, 0, r, 0);
  return extrude(s, 0.42, 0.07).translate(-w / 2, 0, -0.21);
};

const Bubble = ({ w, h, tail, c, text, color, size, ...rest }) => {
  const geometry = useMemo(() => bubble(w, h, tail), [w, h, tail]);
  return (
    <group {...rest}>
      <mesh geometry={geometry} material={mat(c)} castShadow receiveShadow />
      <Label text={text} color={color} size={size} scale={[w, w / 2, 1]} position={[0, h / 2, 0.3]} />
    </group>
  );
};

// Three letters English doesn't have.
const Letter = ({ text, c, color = "#fff", ...rest }) => (
  <group {...rest}>
    <Soft s={[0.98, 0.98, 0.98]} r={0.12} c={c} />
    <Label text={text} color={color} w={256} h={256} size={210} scale={0.9} position={[0, 0, 0.5]} />
    <Label text={text} color={color} w={256} h={256} size={210} scale={0.9} position={[0.5, 0, 0]} rotation={[0, Math.PI / 2, 0]} />
  </group>
);

const Jenjo = () => {
  const a = useRef();
  const b = useRef();
  useTick((t) => {
    a.current.position.y = 1.75 + Math.sin(t * 1.3) * 0.1;
    a.current.rotation.z = Math.sin(t * 0.9) * 0.025;
    b.current.position.y = 3.35 + Math.sin(t * 1.3 + 2) * 0.1;
  });
  return (
    <group>
      <Soil top='#f3dcb4' />
      {WEAVE.map((c, i) => (
        <Box key={i} c={c} s={[5.6, 0.07, 0.56]} position={[0, 0.03, (i - 3) * 0.72]} />
      ))}
      {[-2, 0, 2].map((x) => (
        <Box key={x} c={C.white} s={[0.14, 0.085, 5.05]} position={[x, 0.035, 0]} />
      ))}
      <group rotation={[0, 0.72, 0]}>
        <group ref={a} position={[-0.35, 1.75, 0]}>
          <Bubble w={4.1} h={1.9} tail={0.6} c={C.cobalt} text='Səko!' color='#fff' size={150} />
        </group>
        <group ref={b} position={[1.35, 3.35, -1.1]}>
          <Bubble w={2.5} h={1.15} tail={-0.45} c={C.white} text='Hello' color={C.ink} size={130} position={[0, 0.65, 0]} />
        </group>
      </group>
      <Letter text='ə' c={C.red} position={[-1.2, 0.56, 2.2]} rotation={[0, 0.25, 0]} />
      <Letter text='ɨ' c={C.leaf} position={[0.55, 0.56, 2.45]} rotation={[0, -0.1, 0]} />
      <Letter text='ŋ' c={C.millet} color={C.ink} position={[2.3, 0.56, 1.35]} rotation={[0, 0.4, 0]} />
    </group>
  );
};

export default Jenjo;
