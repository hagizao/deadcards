import { useState } from "react";
import { eventCalendarFile, googleCalendarUrl } from "../lib/calendarExport";
import { strings, useT } from "../lib/i18n";
import type { ScheduleEntry, Tournament } from "../lib/types";
import { pill } from "../lib/ui";

const S = strings({
  pt: { google: "Google Agenda", download: "Baixar calendário (.ics)", hint: "Duração sugerida: 1 hora. Ajuste na sua agenda se necessário.", failed: "Não foi possível baixar o calendário." },
  en: { google: "Google Calendar", download: "Download calendar (.ics)", hint: "Suggested duration: 1 hour. Adjust it in your calendar if needed.", failed: "Couldn't download the calendar." },
  es: { google: "Google Calendar", download: "Descargar calendario (.ics)", hint: "Duración sugerida: 1 hora. Ajústala en tu calendario si es necesario.", failed: "No se pudo descargar el calendario." },
});

export function CalendarExport({ event, tournament }: { event: ScheduleEntry; tournament: Tournament }) {
  const t = useT(S);
  const [failed, setFailed] = useState(false);
  const download = () => {
    setFailed(false);
    try {
      const url = URL.createObjectURL(new Blob([eventCalendarFile(event, tournament, location.origin)], { type: "text/calendar;charset=utf-8" }));
      const link = document.createElement("a");
      link.href = url; link.download = `cardslock-${event.id.replace(/[^\w-]/g, "")}.ics`; link.hidden = true;
      document.body.appendChild(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch { setFailed(true); }
  };
  return <div className="flex flex-col gap-2">
    <div className="flex flex-wrap gap-2"><a href={googleCalendarUrl(event, tournament, location.origin)} target="_blank" rel="noreferrer" className={pill(false)}>{t.google}</a><button type="button" className={pill(false)} onClick={download}>{t.download}</button></div>
    <p className="text-xs text-zinc-500">{t.hint}</p>
    {failed && <p role="alert" className="text-xs text-red-300">{t.failed}</p>}
  </div>;
}
