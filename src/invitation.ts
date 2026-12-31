export interface Invitation {
  couple: readonly [string, string];
  greeting: string;
  arrivalTitle: string;
  sample?: boolean;
  timeZone: string;
  schedule: readonly { label: string; startsAt: string }[];
  venue: string;
  address: string;
  mapUrl?: string;
  story: Record<
    | "ticket"
    | "arrival"
    | "meeting"
    | "summer"
    | "rain"
    | "proposal"
    | "ceremony"
    | "ending",
    string
  >;
  photos?: readonly { src: string; alt: string }[];
}

export const invitation: Invitation = {
  couple: ["Minh", "An"],
  greeting: "Trân trọng kính mời Quý khách",
  arrivalTitle: "Hai người xa lạ",
  sample: true,
  timeZone: "Asia/Ho_Chi_Minh",
  schedule: [
    { label: "Đón khách", startsAt: "2027-12-20T17:30:00+07:00" },
    { label: "Lễ thành hôn", startsAt: "2027-12-20T18:00:00+07:00" },
  ],
  venue: "Ga Hạnh Phúc · Sảnh Hoa Trắng",
  address: "12 Đường Hoa, Đà Lạt",
  story: {
    ticket: "The Wedding Express",
    arrival: "Trước khi gặp nhau, mỗi người một hành trình.",
    meeting: "Mình gặp nhau dưới tháp đồng hồ.",
    summer: "Mùa hè ấy, mình đi đâu cũng có nhau.",
    rain: "Qua những ngày mưa, mình vẫn bên nhau.",
    proposal: "Em đi cùng anh đến hết cuộc đời nhé?",
    ceremony:
      "Trân trọng kính mời Quý khách đến dự lễ thành hôn của chúng mình.",
    ending: "Từ hôm nay, mình có nhau.",
  },
  photos: [
    {
      src: new URL("../art/references/story-v04/04.png", import.meta.url).href,
      alt: "Buổi dã ngoại mùa hè",
    },
    {
      src: new URL("../art/references/story-v04/05.png", import.meta.url).href,
      alt: "Hai người chung ô trên cầu dưới mưa",
    },
  ],
};

export function invitationDetails(data: Invitation) {
  const format = new Intl.DateTimeFormat("vi-VN", {
    timeZone: data.timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  return {
    names: data.couple.join(" & "),
    schedule: data.schedule.map(
      ({ label, startsAt }) =>
        label + " · " + format.format(new Date(startsAt)),
    ),
    mapUrl:
      data.mapUrl ??
      "https://www.google.com/maps/search/?api=1&query=" +
        encodeURIComponent(data.address),
  };
}
