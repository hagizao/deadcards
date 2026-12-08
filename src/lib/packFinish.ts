/**
 * Acabamento da maleta do pack: um preset (material) e, por cima dele, cores ajustadas no Editor.
 * Vale para a maleta 2D (inventário, faixa do resgate) e para a 3D (abertura).
 */
export const FINISH_PRESETS = ["leather", "leather-black", "steel", "wood", "gold", "military"] as const;
export type FinishPreset = (typeof FINISH_PRESETS)[number];

export type PackFinish = {
  preset: FinishPreset;
  /** Cor do corpo; sem ela, a do preset. */
  body?: string;
  /** Cor do metal (travas e cantos). */
  metal?: string;
  /** Cor do papel da etiqueta. */
  paper?: string;
  /** Carimbo opcional na etiqueta. */
  stamp?: string;
};

export type FinishLook = {
  label: string;
  body: string;
  metal: string;
  paper: string;
  /** Corpo na cena 3D, quando difere do 2D (o couro original da abertura é mais frio). */
  shell3d?: string;
  roughness: number;
  metalness: number;
  /** Textura do corpo: veio de madeira, aço escovado ou lona. */
  grain?: "wood" | "brushed" | "canvas";
};

export const FINISH_LOOKS: Record<FinishPreset, FinishLook> = {
  leather: { label: "Couro", body: "#2b241d", metal: "#c9c2b6", paper: "#e9d9bd", shell3d: "#1b1d20", roughness: 0.72, metalness: 0.15 },
  "leather-black": { label: "Couro preto", body: "#1a1a1c", metal: "#b9bec4", paper: "#e9d9bd", roughness: 0.6, metalness: 0.2 },
  steel: { label: "Aço escovado", body: "#8b9198", metal: "#3a3d42", paper: "#e4e1da", roughness: 0.38, metalness: 0.85, grain: "brushed" },
  wood: { label: "Madeira", body: "#6b4426", metal: "#b08d3c", paper: "#efe2c4", roughness: 0.8, metalness: 0.05, grain: "wood" },
  gold: { label: "Dourado", body: "#a8823a", metal: "#2e2820", paper: "#f2e6c8", roughness: 0.3, metalness: 0.9 },
  military: { label: "Caixa militar", body: "#4b5134", metal: "#77735f", paper: "#d9cfae", roughness: 0.85, metalness: 0.1, grain: "canvas" },
};

export const DEFAULT_FINISH: PackFinish = { preset: "leather" };
export const STAMP_MAX = 16;
/** Tinta do carimbo da etiqueta (2D e 3D). */
export const STAMP_INK = "#8f2a22";

const HEX = /^#[0-9a-f]{6}$/;

/** Cores finais do acabamento: as ajustadas ou, sem elas, as do preset. */
export function resolveFinish(f: PackFinish | undefined) {
  const look = FINISH_LOOKS[f?.preset ?? "leather"] ?? FINISH_LOOKS.leather;
  return {
    preset: f?.preset ?? "leather",
    look,
    body: f?.body ?? look.body,
    shell3d: f?.body ?? look.shell3d ?? look.body,
    metal: f?.metal ?? look.metal,
    paper: f?.paper ?? look.paper,
    stamp: f?.stamp?.trim() || "",
  };
}

/** Valida o acabamento vindo do Editor; null se inválido. Cor igual à do preset não é gravada. */
export function parseFinish(v: unknown): PackFinish | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  if (!FINISH_PRESETS.includes(o.preset as FinishPreset)) return null;
  const preset = o.preset as FinishPreset;
  const out: PackFinish = { preset };
  for (const k of ["body", "metal", "paper"] as const) {
    const c = o[k];
    if (c === undefined || c === null || c === "") continue;
    if (typeof c !== "string" || !HEX.test(c.toLowerCase())) return null;
    if (c.toLowerCase() !== FINISH_LOOKS[preset][k]) out[k] = c.toLowerCase();
  }
  if (o.stamp !== undefined && o.stamp !== null && o.stamp !== "") {
    if (typeof o.stamp !== "string") return null;
    const s = o.stamp.trim().replace(/\s+/g, " ");
    if (s.length > STAMP_MAX) return null;
    if (s) out.stamp = s;
  }
  return out;
}

/** Acabamento igual ao padrão (couro sem ajuste): não precisa ser gravado. */
export const isDefaultFinish = (f: PackFinish | undefined) => !f || (f.preset === "leather" && !f.body && !f.metal && !f.paper && !f.stamp);
