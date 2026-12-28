import { TZDate } from "@date-fns/tz";
const zone = "Europe/Warsaw";
export function edition(now: number) {
  const d = new TZDate(now, zone);
  return {
    label: new Intl.DateTimeFormat("pl-PL", {
      month: "long",
      year: "numeric",
      timeZone: zone,
    }).format(now),
    end: +new TZDate(d.getFullYear(), d.getMonth() + 1, 1, 0, 0, 0, zone),
  };
}
