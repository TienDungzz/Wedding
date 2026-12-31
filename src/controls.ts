import { starts, arrivalStop } from "./journey";

export function controls(jump: (p: number) => void, stop: () => void) {
  const dialog = document.querySelector("dialog")!;
  const details = document.querySelector("#details")!;
  const content = dialog.querySelector("article")!;
  const read = document.querySelector<HTMLButtonElement>("#read")!;
  const section = document.querySelector("section")!;
  read.onclick = () => {
    stop();
    const image = section.querySelector("img");
    const source = image ?? details;
    const copy = source.cloneNode(true) as HTMLElement;
    copy.removeAttribute("id");
    copy.hidden = false;
    content.replaceChildren(copy);
    dialog.showModal();
  };
  const keys = [...Object.values(starts), arrivalStop].sort((a, b) => a - b);
  window.addEventListener("keydown", (event) => {
    if (dialog.open || event.altKey || event.metaKey || event.ctrlKey) return;
    const p =
      scrollY /
      Math.max(1, document.documentElement.scrollHeight - innerHeight);
    const next = keys.find((k) => k > p + 0.001) ?? 1;
    const current = keys.filter((k) => k <= p + 0.001).length - 1;
    const previous = keys[current - 1] ?? 0;
    const targets: Record<string, number> = {
      ArrowRight: next,
      ArrowDown: next,
      PageDown: next,
      ArrowLeft: previous,
      ArrowUp: previous,
      PageUp: previous,
      Home: 0,
      End: 1,
    };
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    jump(targets[event.key]);
  });
  for (const name of ["wheel", "touchmove"])
    window.addEventListener(name, stop, { passive: true });
  return dialog;
}
