const TIME_ZONE = "Asia/Jakarta";

export const EVENT_STATUS_LABEL = {
  UPCOMING: "Akan datang",
  ONGOING: "Sedang berlangsung",
  ENDED: "Ended",
};

export function getEventStatus(event, now = new Date()) {
  if (new Date(event.endAt) < now) return "ENDED";
  if (new Date(event.startAt) <= now) return "ONGOING";
  return "UPCOMING";
}

const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });

export function formatPrice(event) {
  if (event.type === "FREE" || !event.price) return "Gratis";
  return rupiah.format(event.price);
}

const dateFormat = new Intl.DateTimeFormat("id-ID", { timeZone: TIME_ZONE, weekday: "long", day: "numeric", month: "long", year: "numeric" });
const shortDateFormat = new Intl.DateTimeFormat("id-ID", { timeZone: TIME_ZONE, day: "numeric", month: "short", year: "numeric" });
const timeFormat = new Intl.DateTimeFormat("id-ID", { timeZone: TIME_ZONE, hour: "2-digit", minute: "2-digit", hour12: false });
const partsFormat = new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hour12: false });

export const formatDate = (value) => dateFormat.format(new Date(value));
export const formatShortDate = (value) => shortDateFormat.format(new Date(value));
export const formatTime = (value) => timeFormat.format(new Date(value)).replace(":", ".");

export function formatTimeRange(event) {
  return `${formatTime(event.startAt)}–${formatTime(event.endAt)} WIB`;
}

export function formatDateRange(event) {
  const start = formatDate(event.startAt);
  const end = formatDate(event.endAt);
  return start === end ? start : `${start} – ${end}`;
}

// Day and month badge for cards, e.g. { day: "20", month: "Des" }.
export function dateBadge(value) {
  const parts = new Intl.DateTimeFormat("id-ID", { timeZone: TIME_ZONE, day: "2-digit", month: "short" }).formatToParts(new Date(value));
  return {
    day: parts.find((part) => part.type === "day")?.value ?? "",
    month: (parts.find((part) => part.type === "month")?.value ?? "").replace(".", ""),
  };
}

// Splits a stored date into WIB form values: { date: "2026-12-20", time: "09:00" }.
export function toWibInputs(value) {
  const parts = Object.fromEntries(partsFormat.formatToParts(new Date(value)).map((part) => [part.type, part.value]));
  const hour = parts.hour === "24" ? "00" : parts.hour;
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${hour}:${parts.minute}` };
}

// Start of the current WIB day as a UTC Date.
export function startOfWibDay(now = new Date()) {
  const { date } = toWibInputs(now);
  return new Date(`${date}T00:00:00+07:00`);
}
