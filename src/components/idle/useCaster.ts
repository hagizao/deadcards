import { useCallback, useEffect, useRef, useState } from "react";
import type { Game } from "../../lib/idle/game";
import { WIDGET_PATH, type LiveLook } from "../../lib/idle/live";
import { Caster } from "../../lib/idle/liveRun";

export type CastLink = { /** `undefined` enquanto a conta não respondeu; `null` sem link criado. */ key: string | null | undefined; failed: boolean; make: () => void };

/** Manda a run para o widget do OBS de quem criou o link. Sem link, não manda nada. */
export function useCaster(game: Game, look: LiveLook, signed: boolean): CastLink {
  const [key, setKey] = useState<string | null>(), [failed, setFailed] = useState(false), live = useRef(look);
  useEffect(() => { live.current = look; }, [look]);
  useEffect(() => {
    if (!signed) return;
    let on = true;
    void fetch(WIDGET_PATH).then(async (r) => { const got = r.ok ? ((await r.json()) as { key: string | null }).key : null; if (on) setKey(got); }).catch(() => { if (on) setKey(null); });
    return () => { on = false; };
  }, [signed]);

  useEffect(() => {
    if (!signed || !key) return;
    const caster = new Caster(game);
    let busy = false, after = 0;
    const put = (body: unknown, keepalive = false) => fetch(WIDGET_PATH, { method: "PUT", body: JSON.stringify(body), headers: { "content-type": "application/json" }, keepalive });
    const tick = () => {
      const now = Date.now();
      if (busy || now < after) return;
      const shot = caster.poll(now, live.current);
      if (!shot) return;
      busy = true;
      void put(shot).then((r) => { if (!r.ok) throw new Error(String(r.status)); }).catch(() => { caster.retry(); after = Date.now() + 10_000; }).finally(() => { busy = false; });
    };
    const leave = () => { const shot = caster.leave(live.current); if (shot) void put(shot, true).catch(() => {}); };
    const timer = setInterval(tick, 1000);
    addEventListener("pagehide", leave);
    return () => { clearInterval(timer); removeEventListener("pagehide", leave); leave(); };
  }, [game, key, signed]);

  const make = useCallback(() => {
    setFailed(false);
    void fetch(WIDGET_PATH, { method: "POST" }).then(async (r) => { if (!r.ok) throw new Error(String(r.status)); setKey(((await r.json()) as { key: string }).key); }).catch(() => setFailed(true));
  }, []);
  return { key: signed ? key : null, failed, make };
}
