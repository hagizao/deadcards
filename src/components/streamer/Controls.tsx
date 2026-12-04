import type { ButtonHTMLAttributes, ReactNode } from "react";
import { pill, primaryBtn } from "../../lib/ui";
import { useT } from "../../lib/i18n";
import type { StreamConfig } from "../../lib/streamer";
import { streamerText } from "./text";

export function Action({ primary, selected, className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { primary?: boolean; selected?: boolean }) {
  return <button type="button" className={`${primary ? primaryBtn : pill(!!selected)} min-h-11 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transition-none ${className}`} {...props} />;
}
export function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="flex min-w-0 flex-col gap-2 text-sm text-zinc-300"><span>{label}</span>{children}</label>;
}
function Slider({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (n: number) => void }) {
  return <Field label={`${label} · ${value}`}><input type="range" min={min} max={max} value={value} onChange={(e) => onChange(Number(e.target.value))} className="min-h-11 w-full cursor-pointer accent-zinc-100 hover:accent-white focus-visible:outline-2 focus-visible:outline-zinc-100 active:opacity-80 disabled:cursor-not-allowed disabled:opacity-40" /></Field>;
}
export function LayoutControls({ config: c, onChange }: { config: StreamConfig; onChange: (patch: Partial<StreamConfig>) => void }) {
  const t = useT(streamerText);
  return (
    <details className="flex flex-col rounded-2xl bg-zinc-900/70 p-5" open>
      <summary className="min-h-11 cursor-pointer text-lg font-bold text-zinc-100 hover:text-white focus-visible:outline-2 focus-visible:outline-zinc-100 active:opacity-80">{t.layout}</summary>
      <div className="flex flex-wrap gap-6">
        <div className="flex min-w-0 flex-1 basis-56 flex-col gap-3">
          <Slider label={t.scale} value={c.scale} min={25} max={200} onChange={(scale) => onChange({ scale })} />
          <Slider label={t.x} value={c.x} min={0} max={100} onChange={(x) => onChange({ x })} />
          <Slider label={t.y} value={c.y} min={0} max={100} onChange={(y) => onChange({ y })} />
        </div>
        <div className="flex min-w-0 flex-1 basis-56 flex-col gap-3">
          <Slider label={t.gap} value={c.gap} min={0} max={96} onChange={(gap) => onChange({ gap })} />
          <fieldset className="flex flex-wrap gap-2"><legend className="text-sm text-zinc-300">{t.align}</legend>
            {(["start", "center", "end"] as const).map((align) => <Action key={align} selected={c.align === align} aria-pressed={c.align === align} onClick={() => onChange({ align })}>{t.alignments[align]}</Action>)}
          </fieldset>
          <Action selected={c.animations} aria-pressed={c.animations} onClick={() => onChange({ animations: !c.animations })}>{t.animations}</Action>
          {c.mode === "match" && <Action selected={c.compact} aria-pressed={c.compact} onClick={() => onChange({ compact: !c.compact })}>{t.compact}</Action>}
        </div>
      </div>
      <p className="text-sm text-zinc-400">{t.fit}</p>
    </details>
  );
}
