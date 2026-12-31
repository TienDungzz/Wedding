import { expect, it } from "vitest";
import { invitation, invitationDetails } from "../src/invitation";

it("uses the wedding time zone even across midnight", () => {
  const details = invitationDetails({
    ...invitation,
    schedule: [{ label: "Lễ", startsAt: "2027-12-19T17:30:00Z" }],
  });
  expect(details.schedule[0]).toContain("00:30");
  expect(details.schedule[0]).toContain("20/12/2027");
});

it("keeps the sample invitation shared and links to its address", () => {
  expect(invitation.greeting).toBe("Trân trọng kính mời Quý khách");
  const details = invitationDetails(invitation);
  expect(details.schedule[0]).toContain("17:30");
  expect(details.schedule[1]).toContain("18:00");
  expect(new URL(details.mapUrl).searchParams.get("query")).toBe(
    invitation.address,
  );
});

it("supports a new couple and a venue pin without photos", () => {
  const mapUrl = "https://maps.google.com/?q=Da+Lat";
  const details = invitationDetails({
    ...invitation,
    couple: ["Lan", "Nam"],
    photos: undefined,
    mapUrl,
  });
  expect(details.names).toBe("Lan & Nam");
  expect(details.mapUrl).toBe(mapUrl);
});

it("preserves the schedule and directions without an album", () => {
  for (const photos of [undefined, []]) {
    expect(invitationDetails({ ...invitation, photos })).toEqual(
      invitationDetails(invitation),
    );
  }
});
