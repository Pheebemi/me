import { useEffect, useSyncExternalStore } from "react";
import { SCENES } from "./scenes";

// Shared between the page (which knows what is on screen) and the 3D world (which reacts to it).
const listeners = new Set();
let scene = "hero";

export const live = { progress: 0, pointer: [0, 0], sentAt: 0, invalidate: () => {} };

export const reducedMotion =
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const getScene = () => scene;

export const setScene = (next) => {
  if (!SCENES[next]) return;
  scene = next;
  const root = document.documentElement.style;
  root.setProperty("--air", SCENES[next].sky);
  root.setProperty("--ink", SCENES[next].ink);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", SCENES[next].sky);
  listeners.forEach((l) => l());
  live.invalidate();
};

const subscribe = (l) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const useScene = () => useSyncExternalStore(subscribe, getScene);

// Whichever [data-scene] section crosses the middle of the viewport owns the stage.
export const useStage = () => {
  useEffect(() => {
    const sections = [...document.querySelectorAll("[data-scene]")];
    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) setScene(hit.target.dataset.scene);
      },
      { rootMargin: "-50% 0px -50% 0px" }
    );
    sections.forEach((s) => observer.observe(s));

    const road = sections.find((s) => s.dataset.scene === "experience");
    const onScroll = () => {
      if (!road) return;
      const r = road.getBoundingClientRect();
      const travel = (window.innerHeight / 2 - r.top) / r.height;
      live.progress = Math.min(1, Math.max(0, travel));
      if (scene === "experience") live.invalidate();
    };
    const onPointer = (e) => {
      if (e.pointerType === "touch") return;
      live.pointer = [(e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1];
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);
};
