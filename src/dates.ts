export const GIFT_DATE = "2026-12-24";
export const MAX_DATES = 3;
export const STORAGE_KEY = "winteradventure:2026:wish-dates";

export function localDateString(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function minimumDate(): string {
  return localDateString() > GIFT_DATE ? localDateString() : GIFT_DATE;
}

export function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  return parsed.toISOString().slice(0, 10) === value;
}

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat("de-AT", {
    weekday: "short", day: "numeric", month: "long", year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${value}T12:00:00Z`));
}

/** Published 2026/27 season dates for the rink at Rathausplatz; subject to change. */
export function hasRathausIce(date: string): boolean {
  return (
    (date >= "2026-11-13" && date <= "2027-01-06" && date !== "2026-12-31") ||
    (date >= "2027-01-22" && date <= "2027-03-07")
  );
}

export function validDates(values: string[], min = minimumDate()): string[] {
  return [...new Set(values.filter((value) => isValidDate(value) && value >= min))].sort().slice(0, MAX_DATES);
}

export function makeMessage(values: string[]): string {
  const dates = values.map(formatDate);
  if (dates.length === 0) return "";
  return `Oiso für Wien hätt i Zeit am...\n ${dates.length === 1 ? "am" : "an diesen Tagen:"}\n${dates.join("\n")}\nBei dir?`;
}

export function loadDates(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (Array.isArray(value)) {
      const dates = validDates(value.filter((date): date is string => typeof date === "string"));
      if (dates.length) return dates;
    }
  } catch {
    // The form still works when storage is disabled or unavailable.
  }
  return [""];
}
