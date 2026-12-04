import type { ScheduleEntry, Tournament } from "./types";

/** O catálogo só tem início; uma hora é uma duração sugerida, editável na agenda da pessoa. */
export const SUGGESTED_EVENT_SECONDS = 3600;
const utc = (seconds: number) => new Date(seconds * 1000).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
const text = (value: string) => value.replace(/\\/g, "\\\\").replace(/\r\n|\r|\n/g, "\\n").replace(/;/g, "\\;").replace(/,/g, "\\,");

/** RFC 5545: linhas de no máximo 75 octetos, sem cortar um caractere UTF-8. */
const fold = (line: string) => {
  let result = "";
  let bytes = 0;
  const encoder = new TextEncoder();
  for (const char of line) {
    const length = encoder.encode(char).length;
    if (bytes + length > 75) { result += "\r\n "; bytes = 1; }
    result += char; bytes += length;
  }
  return result;
};

const details = (event: ScheduleEntry, tournament: Tournament, origin: string) => [tournament.description, event.stream || tournament.stream, event.watch || tournament.watch, new URL(origin).origin + "/"].filter(Boolean).join("\n");
export function googleCalendarUrl(event: ScheduleEntry, tournament: Tournament, origin: string) {
  const params = new URLSearchParams({ action: "TEMPLATE", text: `${tournament.name}${event.label ? ` ${event.label}` : ""}`, dates: `${utc(event.startsAt)}/${utc(event.startsAt + SUGGESTED_EVENT_SECONDS)}`, details: details(event, tournament, origin) });
  return `https://calendar.google.com/calendar/r/eventedit?${params}`;
}

export function eventCalendarFile(event: ScheduleEntry, tournament: Tournament, origin: string, now = Date.now()) {
  const title = `${tournament.name}${event.label ? ` ${event.label}` : ""}`;
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Cardslock//Tournaments//EN", "CALSCALE:GREGORIAN", "BEGIN:VEVENT",
    `UID:${text(event.id)}@deadcards.hagizao.github.com`, `DTSTAMP:${utc(Math.floor(now / 1000))}`, `DTSTART:${utc(event.startsAt)}`,
    `DTEND:${utc(event.startsAt + SUGGESTED_EVENT_SECONDS)}`, `SUMMARY:${text(title)}`, `DESCRIPTION:${text(details(event, tournament, origin))}`,
    `URL:${new URL(origin).origin}/`, "END:VEVENT", "END:VCALENDAR", ""].map(fold).join("\r\n");
}
