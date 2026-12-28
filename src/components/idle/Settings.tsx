import { HoldButton } from "../HoldButton";
import { useT } from "../../lib/i18n";
import { setPrefs, usePrefs } from "../../lib/idle/prefs";
import { playSound } from "../../lib/idle/sound";
import { IDLE } from "../../lib/idle/text";
import { TRAINING } from "../../lib/idle/trainingText";
import { pixelBtn, PixelButton } from "./pixel";
import { PixelDialog } from "./PixelDialog";
import { TestPanel } from "./TestPanel";
import type { Game } from "../../lib/idle/game";
import { canMini } from "./useMini";
import { askNotify, useNotifyPermission } from "./useFallAlert";

function Switch({ label, on, text, onChange }: { label: string; on: boolean; text: string; onChange: (on: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <span aria-hidden>{label}</span>
      <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={`${pixelBtn} min-w-30 ${on ? "text-px-gold" : "text-px-dim"}`}>{text}</button>
    </div>
  );
}

function Volume({ label, value, disabled, onChange }: { label: string; value: number; disabled: boolean; onChange: (v: number) => void }) {
  return (
    <label className={`flex flex-wrap items-center justify-between gap-x-4 ${disabled ? "opacity-50" : ""}`}>
      {label}
      <span className="relative flex h-11 items-center gap-1 has-focus-visible:outline-4 has-focus-visible:outline-offset-4 has-focus-visible:outline-zinc-100">
        {Array.from({ length: 10 }, (_, i) => <span key={i} aria-hidden className={`h-6 w-3 sm:w-4 ${i < value ? "bg-px-gold" : "bg-px-well"}`} />)}
        <input type="range" min={0} max={10} step={1} value={value} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))} className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-not-allowed" />
      </span>
    </label>
  );
}

/** Ajustes do jogo: tela cheia, sons, música, efeitos e recomeçar. */
export function Settings({ game, full, onFull, onReset, onTraining, onClose }: { game: Game; full: boolean; onFull: () => void; onReset: () => void; /** Abre o treino da primeira visita de novo. */ onTraining: () => void; onClose: () => void }) {
  const t = useT(IDLE), s = t.settings, { again } = useT(TRAINING);
  const { sound, volume, music, musicVolume, runMusic, runVolume, calm, alert } = usePrefs(), allowed = useNotifyPermission();
  return (
    <PixelDialog title={s.title} onClose={onClose}>
      {(close) => (
        <div className="flex flex-col gap-5">
          <h2 className="font-pixel-display text-pixel-title">{s.title}</h2>
          {/* a janela fecha antes: com ela aberta, o jogo em tela cheia ficaria travado atrás */}
          {import.meta.env.DEV && <TestPanel game={game} />}
          <PixelButton onClick={() => { close(); onFull(); }}>{full ? s.leaveFull : s.full}</PixelButton>
          <PixelButton onClick={() => { close(); onTraining(); }}>{again}</PixelButton>
          <Switch label={s.sound} on={sound} text={sound ? s.on : s.off} onChange={(on) => { setPrefs({ sound: on }); playSound("coin"); }} />
          <Volume label={s.volume} value={volume} disabled={!sound} onChange={(v) => { setPrefs({ volume: v }); playSound("coin"); }} />
          <Switch label={s.music} on={music} text={music ? s.on : s.off} onChange={(on) => setPrefs({ music: on })} />
          <Volume label={s.musicVolume} value={musicVolume} disabled={!music} onChange={(v) => setPrefs({ musicVolume: v })} />
          <Switch label={s.runMusic} on={runMusic} text={runMusic ? s.on : s.off} onChange={(on) => setPrefs({ runMusic: on })} />
          <Volume label={s.runVolume} value={runVolume} disabled={!runMusic} onChange={(v) => setPrefs({ runVolume: v })} />
          <div className="flex flex-col gap-1">
            <Switch label={s.calm} on={calm} text={calm ? s.on : s.off} onChange={(on) => setPrefs({ calm: on })} />
            <p className="text-px-dim">{s.calmHint}</p>
          </div>
          <div className="flex flex-col gap-1">
            <Switch label={t.alert.setting} on={alert} text={alert ? s.on : s.off} onChange={(on) => { setPrefs({ alert: on }); if (on) askNotify(); }} />
            <p className="text-pretty text-px-dim">{t.alert.hint}</p>
            {alert && allowed === "denied" && <p className="text-pretty text-amber-200">{t.alert.blocked}</p>}
          </div>
          <div className="hidden flex-col gap-1 xl:flex"><p>{s.keys}</p><p className="text-pretty text-px-dim">{s.keysHint}</p></div>
          {!canMini() && <p className="text-pretty text-px-dim">{t.mini.unsupported}</p>}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t-2 border-px-rim pt-5">
            <HoldButton label={t.resetLabel} className={`${pixelBtn} text-px-apple-light`} onConfirm={() => { onReset(); close(); }}>{t.reset}</HoldButton>
            <PixelButton gold onClick={close}>{t.close}</PixelButton>
          </div>
        </div>
      )}
    </PixelDialog>
  );
}
