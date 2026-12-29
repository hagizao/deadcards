import type { StageText } from "./render";
import { bossName, placeNames, type IDLE } from "./text";

/** Os textos que o palco escreve em pixels, para o jogo e para o widget. */
export const stageText = (t: (typeof IDLE)["pt"]): StageText => ({
  boss: (kind) => bossName(t, kind), theft: (n) => `-${n} ${t.souls.toLocaleLowerCase()}`, skills: t.skills, exposed: t.exposed, cut: t.cut, taunt: t.taunt, rebirth: t.rebirth, returned: t.returned, level: t.level.up, omen: t.omen, rares: t.rares,
  hud: { wave: t.wave, scenes: placeNames(t), best: t.best, souls: t.souls, waves: t.waves, level: t.level.name, lv: t.sheet.short },
});
