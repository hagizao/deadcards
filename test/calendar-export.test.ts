import { describe, expect, it } from "vitest";
import { eventCalendarFile, googleCalendarUrl } from "../src/lib/calendarExport";
import type { ScheduleEntry, Tournament } from "../src/lib/types";

const tournament: Tournament = { id: "cup", name: "Copa América", description: "Finais", stream: "https://example.com/live" };
const event: ScheduleEntry = { id: "round-1", tournamentId: "cup", startsAt: Date.parse("2026-12-01T18:30:00-03:00") / 1000, label: "Final", brazil: true };

describe("Exportar evento", () => {
  it("preserva o horário UTC e preenche o link do Google com dados e transmissão", () => {
    const url = new URL(googleCalendarUrl(event, tournament, "https://cards.example"));
    expect(url.origin).toBe("https://calendar.google.com");
    expect(url.searchParams.get("dates")).toBe("20261201T213000Z/20261201T223000Z");
    expect(url.searchParams.get("text")).toBe("Copa América Final");
    expect(url.searchParams.get("details")).toContain(tournament.stream);
    expect(url.searchParams.get("details")).toContain("https://cards.example/");
  });

  it("gera arquivo com identidade estável e impede injetar propriedades por título ou descrição", () => {
    const text = eventCalendarFile(event, { ...tournament, name: "Copa; Sul, Norte\\Teste\r\nBEGIN:VEVENT" }, "https://cards.example", 0);
    expect(text).toContain("DTSTART:20261201T213000Z\r\n");
    expect(text).toContain("DTSTAMP:19700101T000000Z\r\n");
    expect(text.split("\r\n").filter((line) => line === "BEGIN:VEVENT")).toHaveLength(1);
    expect(text.replace(/\r\n /g, "")).toContain("SUMMARY:Copa\\; Sul\\, Norte\\\\Teste\\nBEGIN:VEVENT");
    expect(text).toContain("UID:round-1@deadcards.hagizao.github.com");
    expect(text.endsWith("END:VCALENDAR\r\n")).toBe(true);
  });

  it("dobra linhas em 75 bytes preservando caracteres multibyte", () => {
    const description = "São Paulo 🃏; ".repeat(40);
    const file = eventCalendarFile(event, { ...tournament, description }, "https://cards.example", 0);
    for (const line of file.split("\r\n")) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75);
    expect(file.replace(/\r\n /g, "")).toContain("São Paulo 🃏\\;");
    expect(file).not.toContain("�");
  });
});
