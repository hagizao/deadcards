import { currentUser } from "./auth";
import { PURSE, RANK_TOP, SAVE_MAX, SPAN, cleanSave, fitted, headStart, judge, readPurse, type IdleGet, type IdlePut, type Ranking } from "./lib/idle/fair";
import { weekOf } from "./lib/idle/goals";
import { GUIDES_PATH, cleanPlan, codeOf, readCode, type Plan } from "./lib/idle/guides";
import { LIVE_MAX, WIDGET_PATH, cleanLive, type Live, type WidgetGet } from "./lib/idle/live";
import { newSave, parseSave } from "./lib/idle/save";
import type { Env } from "./worker";

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "private, no-store" } });
const bad = (error: string, status: number, code: string) => json({ error, code }, status);
type Row = { save_json: string; rev: string; updated_at: number; purse_json: string | null };

/**
 * Progresso do Cards Game na conta. GET devolve o save da pessoa (ou `user: null` para visitante); PUT grava por cima.
 * O navegador é quem luta, então o servidor confere se o ganho cabe no tempo desde a última gravação.
 */
export async function idle(env: Env, request: Request): Promise<Response> {
  const user = await currentUser(env, request);
  const read = (id: string) => env.DB.prepare("SELECT save_json, rev, updated_at, purse_json FROM idle_saves WHERE user_id = ?").bind(id).first<Row>();
  if (request.method === "GET") {
    const row = user && await read(user.id);
    return json({ user: user?.id ?? null, save: row ? parseSave(row.save_json) : null, rev: row?.rev ?? null } satisfies IdleGet);
  }
  if (request.method !== "PUT") return bad("método não aceito", 405, "method");
  if (!user) return bad("faça login", 401, "login");

  // grande demais nem é lido
  if (Number(request.headers.get("content-length") ?? 0) > SAVE_MAX * 2) return bad("save grande demais", 413, "size");
  const text = await request.text();
  if (text.length > SAVE_MAX) return bad("save grande demais", 413, "size");
  let body: Partial<IdlePut> | null = null;
  try { body = JSON.parse(text) as Partial<IdlePut> | null; } catch { /* recusado logo abaixo */ }
  const { base, rev, fresh } = body ?? {}, sent = cleanSave(body?.save);
  if (!sent || typeof rev !== "string" || !/^[\w-]{8,64}$/.test(rev) || (base !== null && typeof base !== "string")) return bad("save inválido", 400, "invalid");

  const row = await read(user.id), now = Date.now();
  // a resposta se perdeu no caminho e a pessoa mandou de novo: já está gravado
  if (row?.rev === rev) return json({ ok: true });
  if ((row?.rev ?? null) !== base) return bad("o jogo foi salvo em outro lugar", 409, "stale");
  const start = !row || fresh === true;
  // progresso trazido de fora vale um tanto fixo de jogo, e não o tempo desde a última gravação
  const minutes = start ? SPAN : (now - row.updated_at) / 60_000;
  const before = start ? newSave() : parseSave(row.save_json), local = import.meta.env.MODE === "development", save = local ? sent : fitted(before, sent, minutes, now), purse = judge(before, save, minutes, now, local, readPurse(row?.purse_json));
  if (typeof purse === "string") return bad("ganho maior que o tempo jogado", 422, purse);

  // a semana entra no ranking aos poucos: nunca mais do que dá para subir desde a última gravação, contando do começo do local mais longe que já estava aberto
  const week = weekOf(now), from = headStart(before), was = await env.DB.prepare("SELECT wave FROM idle_weeks WHERE week = ? AND user_id = ?").bind(week, user.id).first<number>("wave") ?? 0;
  const climb = readPurse(row?.purse_json).rank + (start ? 0 : minutes * PURSE.rank[0]), reach = Math.max(was, from), wave = save.week?.id === week ? Math.min(save.week.best, Math.floor(reach + climb)) : 0;
  purse.rank = Math.min(PURSE.rank[1], climb - Math.max(0, wave - reach));

  // só grava se ninguém gravou desde a leitura
  const done = row
    ? await env.DB.prepare("UPDATE idle_saves SET save_json = ?, rev = ?, updated_at = ?, purse_json = ? WHERE user_id = ? AND rev = ?").bind(JSON.stringify(save), rev, now, JSON.stringify(purse), user.id, row.rev).run()
    : await env.DB.prepare("INSERT INTO idle_saves (user_id, save_json, rev, updated_at, purse_json) VALUES (?, ?, ?, ?, ?) ON CONFLICT(user_id) DO NOTHING").bind(user.id, JSON.stringify(save), rev, now, JSON.stringify(purse)).run();
  if (!done.meta.changes) return bad("o jogo foi salvo em outro lugar", 409, "stale");
  if (wave > was) await env.DB.prepare("INSERT INTO idle_weeks (week, user_id, wave, at) VALUES (?, ?, ?, ?) ON CONFLICT(week, user_id) DO UPDATE SET wave = excluded.wave, at = excluded.at WHERE excluded.wave > wave").bind(week, user.id, wave, now).run();
  return json({ ok: true });
}

/** Nome para mostrar a todos: o @ público de quem tem e, para os outros, o primeiro nome com a inicial do último. */
const shown = (name: string, handle: string | null) => { const [first, ...rest] = name.trim().split(/\s+/), last = rest.at(-1); return (handle ?? (last ? `${first} ${last[0]}.` : first)).slice(0, 25); };

/** Os dez melhores da semana e, embaixo, a posição de quem está olhando. Aberto também para visitante. */
export async function idleRanking(env: Env, request: Request): Promise<Response> {
  if (request.method !== "GET") return bad("método não aceito", 405, "method");
  const user = await currentUser(env, request), week = weekOf(Date.now());
  type Line = { user_id: string; name: string; handle: string | null; image: string | null; wave: number; at: number };
  const line = `SELECT w.user_id, u.name, h.handle, u.image, w.wave, w.at FROM idle_weeks w JOIN "user" u ON u.id = w.user_id LEFT JOIN profile_handles h ON h.user_id = w.user_id WHERE w.week = ?1`;
  const { results } = await env.DB.prepare(`${line} ORDER BY w.wave DESC, w.at, w.user_id LIMIT ?2`).bind(week, RANK_TOP).all<Line>();
  const place = results.findIndex((r) => r.user_id === user?.id) + 1;
  let me: Ranking["me"] = null;
  if (user) {
    const own = place ? results[place - 1] : await env.DB.prepare(`${line} AND w.user_id = ?2`).bind(week, user.id).first<Line>();
    if (own) {
      const ahead = place ? place - 1 : await env.DB.prepare("SELECT COUNT(*) AS n FROM idle_weeks WHERE week = ?1 AND (wave > ?2 OR (wave = ?2 AND (at < ?3 OR (at = ?3 AND user_id < ?4))))").bind(week, own.wave, own.at, user.id).first<number>("n") ?? 0;
      me = { place: ahead + 1, name: shown(own.name, own.handle), image: own.image, wave: own.wave };
    }
  }
  return json({ week, top: results.map((r) => ({ name: shown(r.name, r.handle), image: r.image, wave: r.wave, me: r.user_id === user?.id })), me } satisfies Ranking);
}

/**
 * Widget para o OBS. Com login, GET devolve a chave do link, POST cria ou troca e PUT guarda a foto da run.
 * Com a chave no caminho, qualquer um só lê: o navegador do OBS não tem o login da pessoa.
 */
export async function idleWidget(env: Env, request: Request): Promise<Response> {
  const url = new URL(request.url), key = url.pathname.slice(WIDGET_PATH.length + 1), now = Date.now();
  if (key) {
    if (request.method !== "GET") return bad("método não aceito", 405, "method");
    const row = /^[0-9a-f]{32}$/.test(key) ? await env.DB.prepare("SELECT live_json, updated_at FROM idle_widgets WHERE key = ?").bind(key).first<{ live_json: string | null; updated_at: number }>() : null;
    if (!row) return bad("link não existe", 404, "key");
    const rev = row.updated_at, age = Math.max(0, now - rev) / 1000;
    return json((url.searchParams.get("rev") === String(rev) ? { rev, age } : { rev, age, live: row.live_json ? (JSON.parse(row.live_json) as Live) : null }) satisfies WidgetGet);
  }
  const user = await currentUser(env, request);
  if (request.method === "GET") return json({ key: user ? await env.DB.prepare("SELECT key FROM idle_widgets WHERE user_id = ?").bind(user.id).first<string>("key") : null });
  if (!user) return bad("faça login", 401, "login");
  if (request.method === "POST") {
    const made = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
    await env.DB.prepare("INSERT INTO idle_widgets (user_id, key, updated_at) VALUES (?, ?, ?) ON CONFLICT(user_id) DO UPDATE SET key = excluded.key").bind(user.id, made, now).run();
    return json({ key: made });
  }
  if (request.method !== "PUT") return bad("método não aceito", 405, "method");
  if (Number(request.headers.get("content-length") ?? 0) > LIVE_MAX * 2) return bad("run grande demais", 413, "size");
  const text = await request.text();
  if (text.length > LIVE_MAX) return bad("run grande demais", 413, "size");
  let live: Live | null = null;
  try { live = cleanLive(JSON.parse(text)); } catch { /* recusada logo abaixo */ }
  if (!live) return bad("run inválida", 400, "invalid");
  // sem link criado não há o que guardar; e a hora sempre avança, porque é por ela que o widget sabe que mudou
  const done = await env.DB.prepare("UPDATE idle_widgets SET live_json = ?, updated_at = MAX(updated_at + 1, ?) WHERE user_id = ?").bind(JSON.stringify(live), now, user.id).run();
  return done.meta.changes ? json({ ok: true }) : bad("link não existe", 404, "key");
}

/** Códigos que cada conta pode ter, e o tamanho máximo do que chega. */
const CODES_MAX = 60, PLAN_BYTES = 6000;
/** Builds por código. POST, com login, guarda uma e devolve o código dela; GET com o código no caminho mostra a build para qualquer um. */
export async function idleBuilds(env: Env, request: Request): Promise<Response> {
  const path = new URL(request.url).pathname.slice(GUIDES_PATH.length + 1);
  if (request.method === "GET") {
    const code = readCode(path);
    const row = code && await env.DB.prepare(`SELECT b.build_json, u.name, h.handle FROM idle_builds b JOIN "user" u ON u.id = b.user_id LEFT JOIN profile_handles h ON h.user_id = b.user_id WHERE b.code = ?`).bind(code).first<{ build_json: string; name: string; handle: string | null }>();
    const plan = row ? cleanPlan(JSON.parse(row.build_json)) : null;
    return row && plan ? json({ code, plan, by: shown(row.name, row.handle) }) : bad("build não existe", 404, "code");
  }
  if (request.method !== "POST" || path) return bad("método não aceito", 405, "method");
  const user = await currentUser(env, request);
  if (!user) return bad("faça login", 401, "login");
  if (Number(request.headers.get("content-length") ?? 0) > PLAN_BYTES * 2) return bad("build grande demais", 413, "size");
  const text = await request.text();
  if (text.length > PLAN_BYTES) return bad("build grande demais", 413, "size");
  let plan: Plan | null = null;
  try { plan = cleanPlan(JSON.parse(text)); } catch { /* recusada logo abaixo */ }
  if (!plan) return bad("build inválida", 400, "invalid");
  const build = JSON.stringify(plan), hash = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(user.id + build)));
  // o código sai da própria build: pedir de novo devolve o mesmo. Se um já é de outra build, tenta os oito bytes seguintes
  for (let i = 0; i < 4; i++) {
    const code = codeOf(hash.slice(i * 8)), row = await env.DB.prepare("SELECT user_id, build_json FROM idle_builds WHERE code = ?").bind(code).first<{ user_id: string; build_json: string }>();
    if (row) { if (row.user_id === user.id && row.build_json === build) return json({ code }); continue; }
    // o limite entra na própria gravação, para dois pedidos juntos não passarem dele
    const done = await env.DB.prepare("INSERT INTO idle_builds (code, user_id, build_json, created_at) SELECT ?1, ?2, ?3, ?4 WHERE (SELECT COUNT(*) FROM idle_builds WHERE user_id = ?2) < ?5 ON CONFLICT(code) DO NOTHING").bind(code, user.id, build, Date.now(), CODES_MAX).run();
    if (done.meta.changes) return json({ code });
    if ((await env.DB.prepare("SELECT COUNT(*) AS n FROM idle_builds WHERE user_id = ?").bind(user.id).first<number>("n") ?? 0) >= CODES_MAX) return bad("limite de códigos", 429, "limit");
  }
  return bad("tente de novo", 503, "code");
}
