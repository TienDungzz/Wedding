import type { Invitation } from "./invitation";

// Normalized scroll positions. Each boundary belongs to the new chapter.
export const starts = {
  ticket: 0,
  arrival: 0.08,
  meeting: 0.36,
  summer: 0.47,
  rain: 0.58,
  proposal: 0.69,
  ceremony: 0.8,
  ending: 0.93,
} satisfies Record<keyof Invitation["story"], number>;

type Chapter = keyof typeof starts;
const chapters = Object.keys(starts) as Chapter[];
export const arrivalStop = 0.32;
const bend = { enter: 0.14, exit: 0.24, stop: arrivalStop };

function ease(value: number, from: number, to: number) {
  const t = Math.max(0, Math.min(1, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

function railStage(p: number) {
  if (p < starts.arrival) return "waiting";
  if (p < bend.enter) return "straight";
  if (p < bend.exit) return "turning";
  if (p < bend.stop) return "approaching";
  return "stopped";
}

export function journeyAt(value: number) {
  const progress = Number.isNaN(value) ? 0 : Math.max(0, Math.min(1, value));
  const index = chapters.reduce(
    (current, key, i) => (progress >= starts[key] ? i : current),
    0,
  );
  const chapter = chapters[index];
  const start = starts[chapter];
  const end = starts[chapters[index + 1]] ?? 1;
  const distance = 12 + 36 * ease(progress, starts.arrival, bend.stop);
  const reveal = ease(progress, 0, 0.13);
  const turn = ease(progress, bend.enter, bend.exit);
  const zoom = ease(progress, starts.ending, 1);
  return {
    progress,
    chapter,
    local: (progress - start) / (end - start),
    stage: railStage(progress),
    trains: progress < starts.meeting ? [distance, distance] : [],
    people: progress < starts.meeting ? 0 : 2,
    camera: {
      focus: chapter,
      angle:
        0.52 - (0.52 + Math.PI / 2) * reveal + 0.28 * Math.sin(Math.PI * turn),
      elevation: 0.23 + 0.42 * reveal - 0.12 * turn,
      radius: 15 - 2 * turn - 7 * zoom,
    },
  };
}
