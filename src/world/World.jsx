import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Html, PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { easing } from "maath";
import { LAYOUT, SCENES, showsPlot } from "./scenes";
import { getScene, live, reducedMotion, useScene } from "./stage";
import { blowWind, glowing } from "./kit";
import { featured } from "../content/projects";
import Road, { kekeX } from "./Road";
import Home from "./plots/Home";
import Jenjo from "./plots/Jenjo";
import AgriScan from "./plots/AgriScan";
import Jamaa from "./plots/Jamaa";
import Weather from "./plots/Weather";
import Agents from "./plots/Agents";
import Scan from "./plots/Scan";
import Laazeere from "./plots/Laazeere";
import Sms from "./plots/Sms";

const PLOTS = { home: Home, jenjo: Jenjo, agriscan: AgriScan, jamaa: Jamaa, weather: Weather, agents: Agents, scan: Scan, laazeere: Laazeere, sms: Sms };
const NAMES = Object.fromEntries(featured.map((p) => [p.id, p.name]));
const FOV = 24;

const goTo = (id) =>
  document.getElementById(id)?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });

const Plot = ({ id, order }) => {
  const scene = useScene();
  const ref = useRef();
  const [hover, setHover] = useState(false);
  const Model = PLOTS[id];
  const shown = showsPlot(scene, id);
  const overview = scene === "hero" || scene === "contact";
  const clickable = overview && scene === "hero";
  const state = useRef({ rise: 0, wait: 0.15 + order * 0.07 });

  useEffect(() => {
    if (!clickable) setHover(false);
  }, [clickable]);

  useFrame(({ clock }, dt) => {
    const s = state.current;
    const g = ref.current;
    if (s.wait > 0 && !reducedMotion) s.wait -= dt;
    else if (reducedMotion) s.rise = shown ? 1 : 0;
    else easing.damp(s, "rise", shown ? 1 : 0, shown ? 0.32 : 0.16, dt);
    g.visible = s.rise > 0.015;
    if (!g.visible) return;
    const bob = overview && !reducedMotion ? Math.sin(clock.elapsedTime * 0.7 + order * 1.7) * 0.13 : 0;
    const e = s.rise;
    g.scale.setScalar(e);
    g.position.y = (1 - e) * -7 + bob + (g.userData.lift ?? 0);
    if (!reducedMotion) {
      g.userData.lift = THREE.MathUtils.damp(g.userData.lift ?? 0, hover ? 0.9 : 0, 8, dt);
      const sway = overview ? 0 : live.pointer[0] * 0.3;
      g.rotation.y = THREE.MathUtils.damp(g.rotation.y, sway + (1 - e) * -1.1, 5, dt);
    }
  });

  const events = clickable
    ? {
        onPointerOver: (e) => { e.stopPropagation(); setHover(true); document.body.style.cursor = "pointer"; },
        onPointerOut: () => { setHover(false); document.body.style.cursor = ""; },
        onClick: (e) => { e.stopPropagation(); document.body.style.cursor = ""; goTo(id === "home" ? "about" : id); },
      }
    : {};

  return (
    <group ref={ref} position={LAYOUT[id]} visible={false} {...events}>
      <Model />
      {hover && (
        <Html center position={[0, 5.4, 0]} style={{ pointerEvents: "none" }} zIndexRange={[5, 0]}>
          <span className='plot-label'>{id === "home" ? "About me" : NAMES[id]}</span>
        </Html>
      )}
    </group>
  );
};

// Stars hang in front of the camera, only in the part of the sky the text leaves free.
const Stars = () => {
  const { camera, size } = useThree();
  const sky = useRef();
  const ref = useRef();
  const wide = size.width >= 1024;
  const aspect = size.width / size.height;
  const positions = useMemo(() => {
    const count = 260;
    const a = new Float32Array(count * 3);
    const h = 2 * Math.tan((FOV / 2) * THREE.MathUtils.DEG2RAD) * 150;
    const [x0, x1, y0, y1] = wide ? [-0.24, 0.31, -0.52, 0.52] : [-0.52, 0.52, -0.22, 0.28];
    for (let i = 0; i < count; i++) {
      a.set([(x0 + Math.random() * (x1 - x0)) * h * aspect, (y0 + Math.random() * (y1 - y0)) * h, -150], i * 3);
    }
    return a;
  }, [wide, aspect]);
  useFrame((_, dt) => {
    const m = ref.current.material;
    const to = getScene() === "contact" ? 0.9 : 0;
    m.opacity = reducedMotion ? to : THREE.MathUtils.damp(m.opacity, to, 3, dt);
    sky.current.visible = m.opacity > 0.01;
    sky.current.position.copy(camera.position);
    sky.current.quaternion.copy(camera.quaternion);
  });
  return (
    <group ref={sky} visible={false}>
      <points ref={ref} key={positions.length + aspect} frustumCulled={false}>
        <bufferGeometry><bufferAttribute attach='attributes-position' args={[positions, 3]} /></bufferGeometry>
        <pointsMaterial color='#dfe4ff' size={2.4} sizeAttenuation={false} transparent opacity={0} depthWrite={false} toneMapped={false} />
      </points>
    </group>
  );
};

// Moves the camera and the sun to wherever the current scene says they belong.
const Director = () => {
  const { camera, size, scene: graph, invalidate } = useThree();
  const sun = useRef();
  const hemi = useRef();
  const now = useRef(null);
  const target = useMemo(() => new THREE.Vector3(), []);
  const goal = useMemo(() => ({ at: new THREE.Vector3(), dir: new THREE.Vector3(), color: new THREE.Color() }), []);

  useEffect(() => {
    live.invalidate = invalidate;
    invalidate();
    return () => { live.invalidate = () => {}; };
  }, [invalidate]);

  useEffect(() => {
    const light = sun.current;
    graph.add(light.target);
    return () => graph.remove(light.target);
  }, [graph]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const s = SCENES[getScene()];
    blowWind(clock.elapsedTime);

    const wide = size.width >= 1024;
    const aspect = size.width / size.height;
    const tan = 2 * Math.tan((FOV / 2) * THREE.MathUtils.DEG2RAD);
    // Share of the viewport the 3D subject may fill, beside the text on desktop and above it on phones.
    const free = wide ? [0.58, 0.94] : [1, 0.5];
    const fitH = s.fit * (s.tall ?? 0.84);
    const dist = Math.max(s.fit / (tan * aspect * free[0]), fitH / (tan * free[1]));

    goal.at.fromArray(s.at);
    if (s.off) goal.at.add(goal.dir.set(s.off[0], 0, s.off[1]));
    goal.at.y += s.lift;
    if (s.road) goal.at.x = kekeX() + 0.4;

    if (!now.current || reducedMotion) {
      now.current = { az: s.az, el: s.el, dist, ox: wide ? -0.21 : 0, oy: wide ? 0 : 0.235 };
      target.copy(goal.at);
    } else {
      const n = now.current;
      const soft = s.road ? 0.45 : 0.55;
      easing.damp3(target, goal.at, soft, dt);
      easing.damp(n, "az", s.az, 0.6, dt);
      easing.damp(n, "el", s.el, 0.6, dt);
      easing.damp(n, "dist", dist, 0.55, dt);
      n.ox = wide ? -0.21 : 0;
      n.oy = wide ? 0 : 0.235;
    }
    const n = now.current;
    const px = reducedMotion ? 0 : live.pointer[0];
    const py = reducedMotion ? 0 : live.pointer[1];
    const az = n.az - px * 0.06;
    const el = n.el + py * 0.035;
    camera.position.set(
      target.x + Math.sin(az) * Math.cos(el) * n.dist,
      target.y + Math.sin(el) * n.dist,
      target.z + Math.cos(az) * Math.cos(el) * n.dist
    );
    camera.lookAt(target);
    camera.setViewOffset(size.width, size.height, n.ox * size.width, n.oy * size.height, size.width, size.height);

    const L = s.light;
    const k = reducedMotion ? 1 : 1 - Math.exp(-3.5 * dt);
    const light = sun.current;
    light.color.lerp(goal.color.set(L.sun), k);
    light.intensity += (L.sunI - light.intensity) * k;
    goal.dir.fromArray(L.dir).normalize().multiplyScalar(40);
    light.userData.dir = (light.userData.dir ?? goal.dir.clone()).lerp(goal.dir, k);
    light.position.copy(target).add(light.userData.dir);
    light.target.position.copy(target);
    hemi.current.color.lerp(goal.color.set(L.up), k);
    hemi.current.groundColor.lerp(goal.color.set(L.down), k);
    hemi.current.intensity += (L.hemi - hemi.current.intensity) * k;
    glowing.forEach((m) => { m.emissiveIntensity += (L.glow * m.userData.strength - m.emissiveIntensity) * k; });
  });

  return (
    <>
      <hemisphereLight ref={hemi} args={["#cfdcff", "#b3664a", 1.7]} />
      <directionalLight
        ref={sun}
        intensity={3}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      >
        <orthographicCamera attach='shadow-camera' args={[-19, 19, 19, -19, 1, 90]} />
      </directionalLight>
    </>
  );
};

const World = () => {
  const [dpr, setDpr] = useState(() => Math.min(window.devicePixelRatio, 1.75));
  return (
    <Canvas
      className='world'
      shadows='soft'
      dpr={dpr}
      frameloop={reducedMotion ? "demand" : "always"}
      camera={{ fov: FOV, near: 1, far: 260, position: [40, 30, 40] }}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NoToneMapping;
      }}
      eventSource={document.getElementById("root")}
      eventPrefix='client'
      aria-hidden='true'
    >
      <PerformanceMonitor onDecline={() => setDpr((d) => Math.max(0.9, d - 0.35))} flipflops={3} onFallback={() => setDpr(1)} />
      <Director />
      <Stars />
      <Suspense fallback={null}>
        {Object.keys(PLOTS).map((id, i) => <Plot key={id} id={id} order={i} />)}
        <Road />
      </Suspense>
    </Canvas>
  );
};

export default World;
