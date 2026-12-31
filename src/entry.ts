import { invitation, invitationDetails } from "./invitation";

const details = invitationDetails(invitation);

function showStaticInvitation() {
  document.querySelector("section")!.remove();
  const main = document.querySelector("main")!;
  main.className = "static";
  fillDetails(main);
}

function fillDetails(main: HTMLElement, standalone = true) {
  if (invitation.sample) main.append("Thiệp mẫu");
  for (const line of [
    ...(standalone ? [invitation.greeting] : []),
    details.names,
    ...details.schedule,
    invitation.venue,
    invitation.address,
  ]) {
    const element = document.createElement(line === details.names ? "h1" : "p");
    element.textContent = line;
    main.append(element);
  }
  const map = document.createElement("a");
  map.href = details.mapUrl;
  map.textContent = "Xem trên Google Maps";
  main.append(map);
}

function startInvitation() {
  document.title = details.names + " · " + invitation.story.ticket;
  const canvas = document.createElement("canvas");
  if (!canvas.getContext("webgl2", { antialias: true }))
    return showStaticInvitation();
  fillDetails(document.querySelector("#details")!, false);
  document.body.prepend(canvas);
  document.querySelector("small")!.textContent = invitation.story.ticket;
  document.querySelector("h1")!.textContent = invitation.arrivalTitle;
  void import("./main").catch((error) => {
    console.error(error);
    canvas.remove();
    showStaticInvitation();
  });
}

if (new URLSearchParams(location.search).get("engine") === "v3")
  void import("./review");
else if (new URLSearchParams(location.search).has("engine"))
  void import("./engine");
else startInvitation();
