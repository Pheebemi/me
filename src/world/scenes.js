// Every page section is a "scene": a sky, an ink colour, a time of day and a camera.
// Camera angles are in radians; `fit` is how many world units must stay visible across.

const INK = "#15173d";
const PAPER = "#fbf7ff";

export const PITCH = 8.2;
export const cell = (col, row) => [(col - 1) * PITCH, 0, (row - 1) * PITCH];
export const ROAD_Z = 44;

export const LAYOUT = {
  jenjo: cell(1, 2),
  agriscan: cell(2, 1),
  jamaa: cell(0, 2),
  weather: cell(2, 0),
  home: cell(1, 1),
  agents: cell(0, 1),
  scan: cell(1, 0),
  laazeere: cell(0, 0),
  sms: cell(2, 2),
};

const LIGHT = {
  dawn: { sun: "#ffd2a1", sunI: 3.1, dir: [9, 7.5, 3], up: "#cfdcff", down: "#b3664a", hemi: 1.75, glow: 0 },
  day: { sun: "#fff4de", sunI: 2.55, dir: [5, 11, 8], up: "#eef1ff", down: "#c98a63", hemi: 1.6, glow: 0 },
  dusk: { sun: "#ff9d78", sunI: 1.5, dir: [7, 6, 9], up: "#b7a4ff", down: "#7a3f6e", hemi: 1.75, glow: 1 },
  night: { sun: "#a9b8ff", sunI: 1.35, dir: [9, 9, 2], up: "#7488ec", down: "#3a2a70", hemi: 1.6, glow: 1 },
};

const plot = (id, sky, az, extra) => ({
  sky, ink: INK, light: LIGHT.day, at: LAYOUT[id], lift: 1.1, az, el: 0.5, fit: 10.6, ...extra,
});

export const SCENES = {
  hero: { sky: "#b7c8f7", ink: INK, light: LIGHT.dawn, at: [0, 0, 0], lift: -0.6, az: 0.79, el: 0.56, fit: 35 },
  about: { sky: "#ffd7b8", ink: INK, light: LIGHT.dawn, at: LAYOUT.home, lift: 2.75, off: [-0.75, 1.75], az: 0.62, el: 0.14, fit: 6.7, tall: 0.86 },
  jenjo: plot("jenjo", "#ffc83d", 0.72),
  agriscan: plot("agriscan", "#b6e07a", 0.5),
  jamaa: plot("jamaa", "#ff9d80", 0.95),
  weather: plot("weather", "#93d3f5", 0.62, { lift: 1.9 }),
  agents: plot("agents", "#d5bdfb", 0.79, { el: 0.82, lift: 0.4 }),
  scan: plot("scan", "#a9e3cf", 0.45),
  laazeere: plot("laazeere", "#ffb1c8", 0.98),
  sms: plot("sms", "#a7bbff", 0.68, { lift: 2 }),
  more: { sky: "#f1eefc", ink: INK, light: LIGHT.day, at: [0, 0, 0], lift: 0, az: 0.79, el: 0.7, fit: 34, empty: true },
  experience: { sky: "#3a2464", ink: PAPER, light: LIGHT.dusk, at: [0, 0, ROAD_Z], lift: 1.9, az: 1.33, el: 0.36, fit: 12.5, tall: 0.7, road: true },
  contact: { sky: "#101540", ink: PAPER, light: LIGHT.night, at: [0, 0, 0], lift: -0.6, az: 1.0, el: 0.5, fit: 34 },
  privacy: { sky: "#f1eefc", ink: INK, light: LIGHT.day, at: [0, 0, 0], lift: 0, az: 0.79, el: 0.7, fit: 34, empty: true },
};

export const showsPlot = (scene, id) => {
  const s = SCENES[scene];
  if (s.empty || s.road) return false;
  if (scene === "hero" || scene === "contact") return true;
  return scene === id || (scene === "about" && id === "home");
};
