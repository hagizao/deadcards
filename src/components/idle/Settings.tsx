import { HoldButton } from "../HoldButton";
import { useT } from "../../lib/i18n";
import { setPrefs, usePrefs } from "../../lib/idle/prefs";
import { playSound } from "../../lib/idle/sound";
import { IDLE } from "../../lib/idle/text";
import { TRAINING } from "../../lib/idle/trainingText";
import { pixelBtn, PixelButton } from "./pixel";
import { WoodDialog } from "./WoodDialog";
import { TestPanel } from "./TestPanel";
import type { Game } from "../../lib/idle/game";
import { countdown, useNow } from "./useNow";
import { canMini } from "./useMini";
import type { CastLink } from "./useCaster";
import { WidgetLink } from "./WidgetLink";
import { askNotify, useNotifyPermission } from "./useFallAlert";

function Switch({ label, on, text, stack, onChange }: { /** Rótulo em cima do botão. */ stack?: boolean; label: string; on: boolean; text: string; onChange: (on: boolean) => void }) {
  return (
    <div className={stack ? "flex flex-col gap-2" : "flex items-center justify-between gap-4"}>
      <span aria-hidden>{label}</span>
      <button type="button" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={`${pixelBtn} min-w-30 ${on ? "text-px-gold" : "text-px-dim"}`}>{text}</button>
    </div>
  );
}

function Volume({ label, value, disabled, onChange }: { label: string; value: number; disabled: boolean; onChange: (v: number) => void }) {
  return (
    <label className={`flex flex-wrap items-center justify-between gap-x-4 ${disabled ? "opacity-50" : ""}`}>
      <span className="sr-only">{label}</span>
      <span className="relative flex h-11 items-center gap-1 has-focus-visible:outline-4 has-focus-visible:outline-offset-4 has-focus-visible:outline-zinc-100">
        {Array.from({ length: 10 }, (_, i) => <span key={i} aria-hidden className={`h-6 w-3 sm:w-4 ${i < value ? "bg-px-gold" : "bg-px-rim/50"}`} />)}
        <input type="range" min={0} max={10} step={1} value={value} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))} className="absolute inset-0 h-full! w-full cursor-pointer opacity-0 disabled:cursor-not-allowed" />
      </span>
    </label>
  );
}

/** O medidor de tempo: o total e o de agora, contando na frente da pessoa. */
function Played({ game }: { game: Game }) {
  const s = useT(IDLE).settings; useNow();
  const { total, visit } = game.playtime();
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 p-4 pixel-slot">
      <h3>{s.played}</h3>
      <p className="flex flex-col items-end tabular-nums"><span className="text-px-gold">{countdown(total * 1000)}</span><span className="text-px-dim">{s.visit(countdown(visit * 1000))}</span></p>
    </div>
  );
}

/** Ajustes do jogo: tela cheia, sons, música, efeitos e recomeçar. */
export function Settings({ game, full, onFull, onReset, onTraining, onClose, link, guest }: { link: CastLink; guest: boolean; game: Game; full: boolean; onFull: () => void; onReset: () => void; /** Abre o treino da primeira visita de novo. */ onTraining: () => void; onClose: () => void }) {
  const t = useT(IDLE), s = t.settings, { again } = useT(TRAINING);
  const { sound, volume, music, musicVolume, runMusic, runVolume, calm, alert } = usePrefs(), allowed = useNotifyPermission();
  return (
    <WoodDialog title={s.title} onClose={onClose}>
      {(close) => (
        <div className="flex flex-col gap-5">
          {/* a janela fecha antes: com ela aberta, o jogo em tela cheia ficaria travado atrás */}
          {import.meta.env.DEV && <TestPanel game={game} />}
          <Played game={game} />
          <div className="grid gap-4 sm:grid-cols-2">
            <PixelButton onClick={() => { close(); onFull(); }}>{full ? s.leaveFull : s.full}</PixelButton>
            <PixelButton onClick={() => { close(); onTraining(); }}>{again}</PixelButton>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {([
              ["sound", s.sound, s.volume, sound, volume, (on: boolean) => { setPrefs({ sound: on }); playSound("coin"); }, (v: number) => { setPrefs({ volume: v }); playSound("coin"); }],
              ["music", s.music, s.musicVolume, music, musicVolume, (on: boolean) => setPrefs({ music: on }), (v: number) => setPrefs({ musicVolume: v })],
              ["run", s.runMusic, s.runVolume, runMusic, runVolume, (on: boolean) => setPrefs({ runMusic: on }), (v: number) => setPrefs({ runVolume: v })],
            ] as const).map(([key, name, level, on, value, turn, set]) => (
              <div key={key} className="flex flex-col gap-2 p-3 pixel-slot">
                <Switch stack label={name} on={on} text={on ? s.on : s.off} onChange={turn} />
                <Volume label={level} value={value} disabled={!on} onChange={set} />
              </div>
            ))}
          </div>
          <div className="flex flex-col gap-5 p-4 pixel-slot">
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
          </div>
          <WidgetLink link={link} guest={guest} />
          <div className="flex flex-wrap items-center justify-between gap-4">
            <HoldButton label={t.resetLabel} className={`${pixelBtn} text-px-apple-light`} onConfirm={() => { onReset(); close(); }}>{t.reset}</HoldButton>
          </div>
        </div>
      )}
    </WoodDialog>
  );
}
