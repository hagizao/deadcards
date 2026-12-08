import { strings, useT } from "../../lib/i18n";
import { field } from "../../lib/ui";
import { steamAccountId } from "../../lib/steam";
import { Field } from "./Controls";

const S = strings({
  pt: { label: "Steam ID · vínculo para partidas", help: "Opcional. Use account_id, SteamID64, SteamID3 ou URL /profiles/. Vincule apenas a identidade verificada do jogador. As versões usam o vínculo da carta principal.", invalid: "Steam ID inválido." },
  en: { label: "Steam ID · match identity", help: "Optional. Use account_id, SteamID64, SteamID3 or a /profiles/ URL. Link only the player's verified identity. Versions use the main card's link.", invalid: "Invalid Steam ID." },
  es: { label: "Steam ID · vínculo de partidas", help: "Opcional. Usa account_id, SteamID64, SteamID3 o una URL /profiles/. Vincula solo la identidad verificada del jugador. Las versiones usan el vínculo de la carta principal.", invalid: "Steam ID inválido." },
});
export function SteamIdentityField({ value, onChange }: { value: string; onChange: (value: string) => void }) {
  const t = useT(S);
  const invalid = !!value && !steamAccountId(value);
  return <div className="flex flex-col gap-2"><Field label={t.label}><input className={`${field} min-h-11 w-full`} value={value} maxLength={100} aria-invalid={invalid} onChange={(e) => onChange(e.target.value)} /></Field><p className="text-sm text-zinc-400">{t.help}</p>{invalid && <p className="text-sm text-red-300">{t.invalid}</p>}</div>;
}
