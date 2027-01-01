// Four shared steps across the bridge. Distances are in scene units.
const period = 0.56;
const stance = 0.57;
export const stillPose = 0.545;

export function crossing(local: number) {
  const cycle = (local - stillPose) * 2;
  const weight = Math.sin(cycle * 2 * Math.PI);
  return {
    cycle,
    advance: cycle * period,
    bounce: 0.018 * weight ** 2,
  };
}

export function footfall(
  motion: ReturnType<typeof crossing>,
  scale: number,
  lead: boolean,
) {
  const phase = motion.cycle + (lead ? 0 : 0.5);
  const fraction = phase - Math.floor(phase);
  const swing = Math.max(0, (fraction - stance) / (1 - stance));
  // Hold the planted shoe still in world space. Ease it to the next
  // contact point with zero velocity at lift-off and landing.
  const travel = swing ** 3 * (10 - 15 * swing + 6 * swing ** 2);
  const lift = Math.sin(Math.PI * swing) ** 2;
  const z = (period * (stance / 2 - fraction + travel)) / scale;
  const rise = 0.086 * lift;
  return {
    z,
    rise: (rise - motion.bounce) / scale,
    floor: -motion.bounce / scale,
    knee: z * 0.5 + 0.125 * lift,
    pitch: lift * (0.44 - 0.65 * swing),
    planted: fraction <= stance,
  };
}
