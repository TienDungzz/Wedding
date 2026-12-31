import type { Object3D } from "three";

// All distances use one driving wheel diameter. Positive X points to the lamp.
export function crank(distance: number, side: number) {
  const angle = -2 * distance + (side === 1 ? Math.PI / 2 : 0);
  const dx = 0.18 * Math.cos(angle);
  const dy = 0.18 * Math.sin(angle);
  const reach = Math.sqrt(1.1 ** 2 - dy ** 2);
  return {
    angle,
    dx,
    dy,
    tilt: Math.atan2(-dy, reach),
    slide: dx + reach - 1.1,
  };
}

export function mountDrive(root: Object3D) {
  const mechanism = [-1, 1].map((side) => {
    function part(name: string) {
      const node = root.getObjectByName(name + "_" + side);
      if (!node) throw Error("Missing locomotive part: " + name);
      return { node, origin: node.position.clone() };
    }
    return {
      side,
      wheels: Array.from({ length: 5 }, (_, i) => part("Wheel_" + i)),
      link: part("Link"),
      rod: part("Rod"),
      slider: part("Slider"),
    };
  });
  return (distance: number) => {
    for (const { side, wheels, link, rod, slider } of mechanism) {
      const { angle, dx, dy, tilt, slide } = crank(distance, side);
      wheels.forEach(({ node }, i) => {
        node.rotation.z = i < 3 ? angle : -distance / 0.25;
      });
      for (const { node, origin } of [link, rod]) {
        node.position.set(origin.x + dx, origin.y + dy, origin.z);
      }
      rod.node.rotation.z = tilt;
      slider.node.position.x = slider.origin.x + slide;
    }
  };
}
