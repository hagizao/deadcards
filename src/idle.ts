import { currentUser } from "./auth";
import { BORN, SAVE_MAX, cleanSave, unfair, type IdleGet, type IdlePut } from "./lib/idle/fair";
import { newSave, parseSave } from "./lib/idle/save";
import type { Env } from "./worker";

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "private, no-store" } });
const bad = (error: string, status: number, code: string) => json({ error, code }, status);
type Row = { save_json: string; rev: string; updated_at: number };

/**
 * Progresso do Cards Game na conta. GET devolve o save da pessoa (ou `user: null` para visitante); PUT grava por cima.
 * O navegador é quem luta, então o servidor confere se o ganho cabe no tempo desde a última gravação.
 */
export async function idle(env: Env, request: Request): Promise<Response> {
  const user = await currentUser(env, request);
  const read = (id: string) => env.DB.prepare("SELECT save_json, rev, updated_at FROM idle_saves WHERE user_id = ?").bind(id).first<Row>();
  if (request.method === "GET") {
    const row = user && await read(user.id);
    return json({ user: user?.id ?? null, save: row ? parseSave(row.save_json) : null, rev: row?.rev ?? null } satisfies IdleGet);
  }
  if (request.method !== "PUT") return bad("método não aceito", 405, "method");
  if (!user) return bad("faça login", 401, "login");

  const text = await request.text();
  if (text.length > SAVE_MAX) return bad("save grande demais", 413, "size");
  let body: Partial<IdlePut> | null = null;
  try { body = JSON.parse(text) as Partial<IdlePut> | null; } catch { /* recusado logo abaixo */ }
  const { base, rev, fresh } = body ?? {}, save = cleanSave(body?.save);
  if (!save || typeof rev !== "string" || !/^[\w-]{8,64}$/.test(rev) || (base !== null && typeof base !== "string")) return bad("save inválido", 400, "invalid");

  const row = await read(user.id), now = Date.now();
  // a resposta se perdeu no caminho e a pessoa mandou de novo: já está gravado
  if (row?.rev === rev) return json({ ok: true });
  if ((row?.rev ?? null) !== base) return bad("o jogo foi salvo em outro lugar", 409, "stale");
  const start = !row || fresh === true;
  const why = unfair(start ? newSave() : parseSave(row.save_json), save, (now - (start ? BORN : row.updated_at)) / 60_000, now, import.meta.env.MODE === "development");
  if (why) return bad("ganho maior que o tempo jogado", 422, why);

  // só grava se ninguém gravou desde a leitura
  const done = row
    ? await env.DB.prepare("UPDATE idle_saves SET save_json = ?, rev = ?, updated_at = ? WHERE user_id = ? AND rev = ?").bind(JSON.stringify(save), rev, now, user.id, row.rev).run()
    : await env.DB.prepare("INSERT INTO idle_saves (user_id, save_json, rev, updated_at) VALUES (?, ?, ?, ?) ON CONFLICT(user_id) DO NOTHING").bind(user.id, JSON.stringify(save), rev, now).run();
  return done.meta.changes ? json({ ok: true }) : bad("o jogo foi salvo em outro lugar", 409, "stale");
}
