const DAY_MS = 86_400_000;

export const SEASON_START = Date.parse("2026-12-01T00:00:00+06:00");
export const LAUNCH_AT = Date.parse("2027-02-01T00:00:00+06:00");
export const SEASON_DAYS = Math.round((LAUNCH_AT - SEASON_START) / DAY_MS) + 1;

export function timeLeft(now) {
  const total = Math.max(0, Math.ceil((LAUNCH_AT - now) / 1000));
  return {
    days: Math.floor(total / 86_400),
    hours: Math.floor((total % 86_400) / 3_600),
    minutes: Math.floor((total % 3_600) / 60),
    seconds: total % 60,
    launched: total === 0,
  };
}

export function seasonDay(now) {
  const day = Math.floor((now - SEASON_START) / DAY_MS);
  return Math.min(SEASON_DAYS - 1, Math.max(-1, day));
}

export function growth(index, today) {
  const age = today - index;
  if (age < 0) return 0;
  return 0.34 + 0.66 * Math.min(1, age / 21);
}

export function describeDay(index, today) {
  const date = new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).format(SEASON_START + index * DAY_MS);
  const remaining = SEASON_DAYS - 1 - index;

  if (remaining === 0) return `${date}: the day we open.`;
  const span = `${remaining} ${remaining === 1 ? "day" : "days"} before we open`;
  return index === today ? `Today, ${date}: ${span}.` : `${date}: ${span}.`;
}
