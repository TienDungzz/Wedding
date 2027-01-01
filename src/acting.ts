import { MathUtils } from "three";
import type { starts } from "./journey";
import { crossing, stillPose } from "./gait";

type Chapter = keyof typeof starts;
const ease = (p: number, a: number, b: number) =>
  MathUtils.smootherstep(p, a, b);

// Scroll sets the story beat. Breathing and blinks have independent clocks.
export function blink(time: number, bride: boolean) {
  const t = (time + (bride ? 1.74 : 0.37)) % (bride ? 8.7 : 9.35);
  const close = (start: number) =>
    ease(t, start, start + 0.095) - ease(t, start + 0.124, start + 0.266);
  return close(2.86) + close(bride ? 6.13 : 7.15);
}

function beat(chapter: Chapter, bride: boolean, p: number) {
  switch (chapter) {
    case "meeting":
      return ease(p, bride ? 0.22 : 0.04, bride ? 0.76 : 0.53);
    case "summer":
      return ease(p, 0.06, 0.6);
    case "proposal":
      return ease(p, bride ? 0.34 : 0.08, bride ? 0.87 : 0.57);
    case "ceremony":
      return ease(p, bride ? 0.19 : 0.07, bride ? 0.85 : 0.71);
    case "ending":
      return ease(p, bride ? 0.16 : 0.02, bride ? 0.93 : 0.84);
    default:
      return 1;
  }
}

function bridgeGesture(p: number, bride: boolean, sign: number) {
  const phase = crossing(p).cycle * 2 * Math.PI;
  const sway = Math.sin(phase - 0.22);
  const look = ease(p, 0.04, 0.42) - 0.67 * ease(p, 0.82, 1);
  return {
    lean: 0.054 + 0.013 * Math.cos(phase * 2),
    roll: sign * (0.034 + 0.043 * sway),
    pitch: bride ? 0.195 * (1 - look) - 0.062 : -0.038 - 0.102 * (1 - look),
    yaw: sign * (0.36 * (1 - look) + 0.056 * Math.cos(phase)),
    tilt: sign * (bride ? 0.106 : 0.05) * look,
    lift: 0,
  };
}

// Angles are local to the actor. Lean pivots at the waist, gaze at the neck.
function gesture(chapter: Chapter, bride: boolean, t: number, p: number) {
  const sign = bride ? 1 : -1;
  const nod = Math.sin(Math.PI * t);
  switch (chapter) {
    case "meeting":
      return {
        lean: 0.035 + t * (bride ? 0.04 : 0.09),
        roll: sign * (bride ? 0.047 : -0.028),
        pitch: bride ? 0.226 * (1 - t) - 0.038 : 0.078 * nod - 0.049 * t,
        yaw: sign * (1 - t) * (bride ? 0.39 : 0.48),
        tilt: sign * (bride ? 0.136 : 0.072) * t,
        lift: 0,
      };
    case "summer":
      return {
        lean: bride ? 0.066 : 0.035,
        roll: sign * 0.039,
        pitch: bride ? -0.157 : -0.04 - 0.06 * t,
        yaw: sign * 0.107,
        tilt: bride ? 0.182 * t : -0.035,
        lift: bride ? 0 : -0.247 * (1 - t),
      };
    case "rain":
      return bridgeGesture(p, bride, sign);
    case "proposal":
      return {
        lean: bride ? 0.064 + 0.095 * t : 0.062 + 0.054 * t,
        roll: sign * 0.043,
        pitch: bride ? 0.21 * nod - 0.11 * t : 0.172 * (1 - t) - 0.087,
        yaw: sign * 0.045,
        tilt: sign * (bride ? 0.126 : 0.055) * t,
        lift: bride ? 0.088 * t : -0.174 * (1 - t),
      };
    case "ceremony":
      return {
        lean: 0.044,
        roll: sign * (bride ? 0.084 : 0.05),
        pitch: bride ? 0.086 * t : -0.106 * t,
        yaw: sign * 0.734 * t,
        tilt: sign * (bride ? 0.081 : 0.042),
        lift: 0,
      };
    default:
      return {
        lean: 0.077 * t,
        roll: sign * 0.052 * t,
        pitch: bride ? 0.047 * t : -0.241 * (1 - t),
        yaw: sign * (0.096 - 0.074 * t),
        tilt: sign * 0.034 * t,
        lift: 0.039 * ease(p, 0.08, 0.85),
      };
  }
}

export function acting(
  chapter: Chapter,
  bride: boolean,
  local: number,
  time: number,
) {
  const still = time === 0;
  const p = still
    ? chapter === "rain"
      ? stillPose
      : chapter === "ceremony"
        ? 0.11
        : 1
    : local;
  const t = beat(chapter, bride, p);
  const g = gesture(chapter, bride, t, p);
  const phase = time * (bride ? 1.74 : 1.46) + (bride ? 0.74 : 0);
  const breath = still ? 0 : Math.sin(phase);
  const settle = still ? 0 : Math.sin(phase * 0.65 + 1.5);
  const close = chapter === "ending" ? ease(t, 0.24, 0.84) : 0;
  return {
    ...g,
    breath,
    hem:
      chapter === "rain"
        ? 0.061 * Math.sin(crossing(p).cycle * 2 * Math.PI - 0.86)
        : 0,
    tilt: g.tilt + 0.019 * settle,
    pitch: g.pitch + 0.018 * breath,
    yaw: g.yaw + 0.026 * settle,
    lids: Math.max(close, still ? 0 : blink(time, bride)),
    hair:
      0.012 * settle +
      (chapter === "rain" ? 0.023 * Math.sin(4 * Math.PI * p - 0.7) : 0),
    // The last shot starts with the two faces apart and ends forehead to forehead.
    inset: chapter === "ending" ? (bride ? 1 : -1) * (0.058 * (1 - t)) : 0,
  };
}
