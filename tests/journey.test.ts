import { expect, it } from "vitest";
import { journeyAt, starts } from "../src/journey";

it("keeps both trains together and stops before the couple appears", () => {
  const points = [0, 0.1, 0.2, 0.26, 0.32, 0.35];
  const states = points.map(journeyAt);
  expect(states.map((s) => s.stage)).toEqual([
    "waiting",
    "straight",
    "turning",
    "approaching",
    "stopped",
    "stopped",
  ]);
  for (const s of states) {
    expect(s.trains).toEqual([s.trains[0], s.trains[0]]);
    expect(s.people).toBe(0);
  }
  expect(states[4].trains).toEqual(states[5].trains);
  expect(journeyAt(starts.meeting)).toMatchObject({ trains: [], people: 2 });
});

it("reconstructs the same chapters, camera and actors on reverse scroll", () => {
  const forward = Object.values(starts).map(journeyAt);
  expect(forward.map((s) => s.chapter)).toEqual(Object.keys(starts));
  for (const state of forward.reverse())
    expect(journeyAt(state.progress)).toEqual(state);
  expect(journeyAt(-1)).toEqual(journeyAt(0));
  expect(journeyAt(2)).toEqual(journeyAt(1));
  expect(journeyAt(1).camera.radius).toBeLessThan(
    journeyAt(starts.ending).camera.radius,
  );
});

const boundaries = [
  [0.08, "ticket", "arrival"],
  [0.36, "arrival", "meeting"],
  [0.47, "meeting", "summer"],
  [0.58, "summer", "rain"],
  [0.69, "rain", "proposal"],
  [0.8, "proposal", "ceremony"],
  [0.93, "ceremony", "ending"],
] as const;

it.each(boundaries)(
  "switches at %f from %s to %s in either direction",
  (at, previous, next) => {
    const before = journeyAt(at - 1e-7);
    expect(before.chapter).toBe(previous);
    expect(before.local).toBeCloseTo(1, 5);
    expect(journeyAt(at)).toMatchObject({ chapter: next, local: 0 });
    expect(journeyAt(at + 1e-7).chapter).toBe(next);
    expect(journeyAt(at - 1e-7)).toEqual(before);
  },
);

it("keeps a single pair of actors and continuous camera motion at every sample", () => {
  const frames = Array.from({ length: 1001 }, (_, i) => journeyAt(i / 1000));
  for (let i = frames.length - 1; i >= 0; i--) {
    const frame = journeyAt(i / 1000);
    expect(frame).toEqual(frames[i]);
    expect([frame.trains.length, frame.people]).toEqual(
      i < 360 ? [2, 0] : [0, 2],
    );
    if (i === 0) continue;
    const prev = frames[i - 1];
    for (const axis of ["angle", "radius", "elevation"] as const) {
      expect(Math.abs(frame.camera[axis] - prev.camera[axis])).toBeLessThan(
        0.16,
      );
    }
    if (i < 360) expect(frame.trains[0]).toBeGreaterThanOrEqual(prev.trains[0]);
  }
});
