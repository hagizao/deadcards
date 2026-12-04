// Controlled end-to-end test against the production bundle and an ephemeral local D1/R2.
// npm run build, then PW_DIR=<directory with playwright> node scripts/test-streamer-browser.mjs
// Optional CHROME_PATH selects an installed Chromium; no production services or credentials are used.
/* global document, window, getComputedStyle, Image */
import assert from "node:assert/strict";
import { createHmac, randomBytes } from "node:crypto";
import { existsSync, globSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { convertV4MiniflareOptions, Miniflare } from "miniflare";
import { readD1Migrations } from "@cloudflare/vitest-plugin";

const root = resolve(import.meta.dirname, "..");
const { chromium } = createRequire(join(process.env.PW_DIR ?? join(root, ".wrangler", "streamer-browser"), "noop.js"))("playwright");
const out = join(root, ".wrangler", "streamer-browser", "results");
mkdirSync(out, { recursive: true });
const secret = randomBytes(32).toString("hex");
const mf = new Miniflare(convertV4MiniflareOptions({ workers: [{
  name: "streamer-browser",
  modules: [join(root, "dist/deadcards/index.js"), ...globSync("assets/*.js", { cwd: join(root, "dist/deadcards") }).map((file) => join(root, "dist/deadcards", file))].map((path) => ({ type: "ESModule", path })),
  modulesRoot: join(root, "dist/deadcards"), compatibilityDate: "2026-11-01", compatibilityFlags: ["nodejs_compat"],
  d1Databases: ["DB"], r2Buckets: ["ASSETS_BUCKET"],
  bindings: { BETTER_AUTH_SECRET: secret, TWITCH_CLIENT_ID: "test", TWITCH_CLIENT_SECRET: "test", GOOGLE_CLIENT_ID: "test", GOOGLE_CLIENT_SECRET: "test", ADMINS: "", DEADLOCK_API_BASE: "https://invalid.example" },
  assets: { directory: join(root, "dist/client"), binding: "ASSETS", run_worker_first: ["/api/*", "/img/*"], routerConfig: { has_user_worker: true }, assetConfig: { not_found_handling: "single-page-application" } },
}] }));
let browser, panelForFailure;
const errors = [];
const expectedHttpErrors = new Set();
try {
  const origin = (await mf.ready).origin;
  const db = await mf.getD1Database("DB");
  for (const migration of await readD1Migrations(join(root, "migrations"))) {
    for (const query of migration.queries) await db.prepare(query).run();
  }
  const now = new Date().toISOString(), token = randomBytes(24).toString("hex");
  await db.batch([
    db.prepare('INSERT INTO "user" (id,name,email,emailVerified,createdAt,updatedAt) VALUES (?,?,?,?,?,?)').bind("browser-user", "Streamer Test", "test@example.invalid", 1, now, now),
    db.prepare('INSERT INTO "session" (id,expiresAt,token,createdAt,updatedAt,userId) VALUES (?,?,?,?,?,?)').bind("browser-session", new Date(Date.now() + 3600000).toISOString(), token, now, now, "browser-user"),
    db.prepare("INSERT INTO teams (id,name,tag) VALUES ('fixture-team','Fixture Team','TEST')"),
    db.prepare("INSERT INTO heroes (name,image_key,zoom,x,y) VALUES ('Abrams','streamer-fixture.svg',100,50,30)"),
  ]);
  const r2 = await mf.getR2Bucket("ASSETS_BUCKET");
  await r2.put("streamer-fixture.svg", '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 295 430"><rect width="295" height="430" fill="#1c3342"/><circle cx="150" cy="130" r="62" fill="#547787"/><path d="M38 360Q40 190 150 190Q260 190 267 360" fill="#315567"/><text x="147" y="300" fill="#d4d4d8" text-anchor="middle" font-size="16">TEST FIXTURE</text></svg>', { httpMetadata: { contentType: "image/svg+xml" } });
  const participants = [];
  for (let i = 1; i <= 12; i++) {
    const stats = Object.fromEntries(["MIR", "MAC", "SUP", "MOV", "POL", "CON"].map((k, index) => [k, 70 + i + index]));
    await db.prepare("INSERT INTO players (id,team_id,name,hero,stats_json,c1,c2,extra_json) VALUES (?,'fixture-team',?,'Abrams',?,'#155e75','#083344',?)")
      .bind(`fixture-${i}`, `Player ${String(i).padStart(2, "0")}`, JSON.stringify(stats), JSON.stringify({ accountId: String(100 + i) })).run();
    participants.push({ account_id: 100 + i, hero_id: 1, team_parsed: i <= 6 ? "Team0" : "Team1" });
  }
  await db.batch([
    db.prepare("INSERT INTO api_cache VALUES (?, ?, unixepoch() + 3600)").bind("/v1/matches/active", JSON.stringify([{ match_id: 9001, players: participants }, { match_id: 9002, players: participants.slice(0, 4) }])),
    db.prepare("INSERT INTO api_cache VALUES (?, ?, unixepoch() + 3600)").bind("/v1/assets/heroes", JSON.stringify([{ id: 1, name: "Abrams", player_selectable: true }])),
  ]);
  const health = await mf.dispatchFetch(`${origin}/api/data`);
  if (!health.ok) throw new Error(`Fixture API failed: ${health.status} ${(await health.text()).slice(0, 2000)}`);
  const installedChrome = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
  const executablePath = process.env.CHROME_PATH ?? (existsSync(installedChrome) ? installedChrome : undefined);
  browser = await chromium.launch({ headless: true, executablePath });
  const operator = await browser.newContext({ viewport: { width: 1440, height: 1100 }, locale: "pt-BR", reducedMotion: "reduce" });
  const anonymous = await browser.newContext({ viewport: { width: 1920, height: 1080 }, locale: "pt-BR" });
  const signature = createHmac("sha256", secret).update(token).digest("base64");
  await operator.addCookies([{ name: "better-auth.session_token", value: encodeURIComponent(`${token}.${signature}`), url: origin }, { name: "lang", value: "pt", url: origin }]);
  const panel = await operator.newPage(), overlay = await anonymous.newPage();
  panelForFailure = panel;
  for (const page of [panel, overlay]) {
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (message) => {
      if (message.type() !== "error") return;
      const status = message.text().match(/^Failed to load resource: the server responded with a status of (\d+)/)?.[1];
      if (status && expectedHttpErrors.has(`${message.location().url}|${status}`)) return;
      errors.push(message.text());
    });
  }
  const requests = [];
  overlay.on("request", (req) => requests.push(req.url()));
  const wait = async (condition, label, timeout = 15000) => {
    const start = Date.now();
    while (!(await condition())) { if (Date.now() - start > timeout) throw new Error(`Timeout: ${label}`); await new Promise((r) => setTimeout(r, 100)); }
  };
  const button = (label) => panel.getByRole("button", { name: label, exact: true });
  const choose = async (name, index = 0) => {
    await button("Selecionar carta").nth(index).click();
    await panel.getByRole("dialog").getByRole("button", { name: new RegExp(name) }).first().click();
    await panel.getByRole("dialog").getByRole("button", { name: "Pronto", exact: true }).click();
  };
  const publish = async () => { await wait(() => button("Mostrar na live").isEnabled(), "preview ready"); await button("Mostrar na live").click(); await wait(() => button("Mostrar na live").isEnabled(), "publication complete"); };
  const count = (n) => wait(async () => await overlay.locator("[data-stream-card]").count() === n, `${n} overlay cards`);
  const screenshot = async (page, name) => {
    if (page === panel) await page.evaluate(() => window.scrollTo(0, 0));
    const png = await page.screenshot({ path: join(out, `${name}.png`), fullPage: page === panel, omitBackground: page === overlay });
    if (page === overlay) {
      const edgeAlpha = await page.evaluate((data) => new Promise((done) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement("canvas"); canvas.width = img.width; canvas.height = img.height;
          const ctx = canvas.getContext("2d"); ctx.drawImage(img, 0, 0);
          const pixels = ctx.getImageData(0, 0, img.width, img.height).data;
          let maxAlpha = 0;
          for (let x = 0; x < img.width; x++) for (const y of [0, img.height - 1]) maxAlpha = Math.max(maxAlpha, pixels[(y * img.width + x) * 4 + 3]);
          for (let y = 0; y < img.height; y++) for (const x of [0, img.width - 1]) maxAlpha = Math.max(maxAlpha, pixels[(y * img.width + x) * 4 + 3]);
          done(maxAlpha);
        };
        img.src = data;
      }), `data:image/png;base64,${png.toString("base64")}`);
      assert.equal(edgeAlpha, 0, `${name}: frames/glows must not reach the viewport edge`);
    }
  };
  const fits = async (page) => assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth && document.documentElement.scrollHeight <= window.innerHeight), true);
  await panel.goto(`${origin}/streamer`);
  await panel.getByRole("heading", { name: "Modo Streamer", exact: true }).waitFor();
  await panel.getByLabel("Link do OBS", { exact: true }).waitFor();
  const url = await panel.getByLabel("Link do OBS", { exact: true }).inputValue();
  assert.equal((await anonymous.cookies()).length, 0);
  await overlay.goto(url);
  await count(0);
  await choose("Player 01");
  await count(0);
  await publish(); await count(1);
  assert.equal(await overlay.locator("[data-stream-card]").getAttribute("data-stream-card"), "fixture-1");
  await screenshot(overlay, "single");
  await overlay.evaluate(() => { window.__originalCard = document.querySelector("[data-stream-card]"); });
  await new Promise((r) => setTimeout(r, 5500));
  assert.equal(await overlay.evaluate(() => window.__originalCard === document.querySelector("[data-stream-card]")), true);
  await button("Comparação").click();
  await choose("Player 02");
  await publish(); await count(2);
  await overlay.locator("table").waitFor();
  assert.equal(await overlay.locator("tbody tr").count(), 7);
  await screenshot(overlay, "compare-horizontal");
  await button("Vertical").click(); await publish();
  await wait(async () => { const cards = await overlay.locator("[data-stream-card]").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().y)); return cards[1] > cards[0] + 20; }, "vertical comparison");
  await fits(overlay); await screenshot(overlay, "compare-vertical");
  await button("Inverter lados").click(); await publish();
  await wait(async () => await overlay.locator("[data-stream-card]").first().getAttribute("data-stream-card") === "fixture-2", "swapped comparison");
  await button("Partida").click();
  await button("Consultar partidas ao vivo").click();
  await panel.getByRole("button", { name: /#9001/ }).click();
  await wait(() => button("Mostrar os dois times").isEnabled(), "match preview");
  await button("Mostrar os dois times").click(); await count(12);
  await screenshot(overlay, "match-both"); await screenshot(panel, "panel-desktop");
  await fits(overlay);
  await panel.setViewportSize({ width: 375, height: 900 });
  assert.equal(await panel.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
  await screenshot(panel, "panel-mobile-match");
  await button("Trocar carta").first().click();
  assert.equal(await panel.getByRole("dialog").evaluate((el) => el.scrollWidth <= el.clientWidth), true);
  await panel.keyboard.press("Escape");
  await panel.setViewportSize({ width: 1440, height: 1100 });
  await button("Mostrar este time").first().click(); await count(6);
  await screenshot(overlay, "match-team");
  await button("Selecionar participante").first().click();
  await count(6);
  await wait(() => button("Destacar jogador").isEnabled(), "focus preview");
  await button("Destacar jogador").click(); await count(1);
  await screenshot(overlay, "match-focus");
  await button("Ativar animações").click();
  await panel.getByRole("slider", { name: /Escala/ }).fill("200");
  await panel.getByRole("slider", { name: /Posição horizontal/ }).fill("100");
  await panel.getByRole("slider", { name: /Posição vertical/ }).fill("100");
  await publish();
  await wait(async () => await overlay.locator('[data-animations="false"]').count() === 1, "animations disabled");
  await screenshot(overlay, "match-focus-edge");
  await panel.getByRole("slider", { name: /Escala/ }).fill("100");
  await panel.getByRole("slider", { name: /Posição horizontal/ }).fill("50");
  await panel.getByRole("slider", { name: /Posição vertical/ }).fill("90");
  await button("Ativar animações").click(); await publish();
  await overlay.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(await overlay.locator(".rk-ring").first().evaluate((el) => getComputedStyle(el).animationName), "none");
  await overlay.emulateMedia({ reducedMotion: "no-preference" });
  await overlay.reload(); await count(1);
  await button("Ocultar da live").click(); await count(0);
  await overlay.reload(); await count(0); await panel.reload();
  await panel.getByText("Oculto da live", { exact: true }).waitFor();
  await button("Restaurar publicação").click(); await count(1);
  await button("Voltar aos dois times").click(); await count(12);
  await panel.getByLabel("ID da partida", { exact: true }).fill("999999");
  await button("Procurar partida").click();
  await panel.getByText(/Partida não encontrada/).waitFor(); await count(12);
  await button("Montar times manualmente").click(); await count(12);
  await button("Adicionar participante").first().click();
  await panel.getByLabel("Identificação", { exact: true }).fill("Manual Guest");
  await panel.getByLabel("Herói da partida", { exact: true }).fill("Haze");
  await publish(); await count(1);
  await overlay.getByText("Manual Guest", { exact: true }).waitFor();
  assert.equal(await overlay.locator("[data-stat]").count(), 0);
  // A transient polling failure must retain the last valid node and content.
  expectedHttpErrors.add(`${url.replace("/overlay/", "/api/streamer/public/")}|503`);
  await overlay.route("**/api/streamer/public/*", (route) => route.fulfill({ status: 503, body: "temporary" }));
  await new Promise((r) => setTimeout(r, 3000)); await count(1);
  await overlay.unroute("**/api/streamer/public/*");
  await panel.setViewportSize({ width: 375, height: 900 });
  assert.equal(await panel.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
  await screenshot(panel, "panel-mobile");
  await overlay.setViewportSize({ width: 1280, height: 720 }); await fits(overlay);
  const transparent = await overlay.evaluate(() => [document.documentElement, document.body, document.getElementById("root")].map((el) => getComputedStyle(el).backgroundColor));
  assert.deepEqual(transparent, ["rgba(0, 0, 0, 0)", "rgba(0, 0, 0, 0)", "rgba(0, 0, 0, 0)"]);
  assert.equal(requests.some((r) => /\/api\/(data|me|deadlock)|packCase|ritual|\.mp3/.test(r)), false);
  expectedHttpErrors.add(`${url.replace("/overlay/", "/api/streamer/public/")}|404`);
  await button("Regenerar link").click(); await button("Invalidar link anterior").click();
  await count(0);
  const newUrl = await panel.getByLabel("Link do OBS", { exact: true }).inputValue();
  assert.notEqual(url, newUrl);
  await overlay.goto(newUrl); await count(1);
  await overlay.goto(`${origin}/overlay/invalid`); await count(0); await fits(overlay);
  assert.equal(await overlay.locator("body").innerText(), "");
  assert.deepEqual(errors, []);
  console.log("Streamer browser checks passed: separate sessions, all modes, draft isolation, neutral slots, persistence, API failure, revocation, responsive layout and transparency.");
  console.log(`Screenshots: ${out}`);
} catch (error) {
  if (panelForFailure) {
    await panelForFailure.screenshot({ path: join(out, "failure.png"), fullPage: true });
    console.error("Page state:", (await panelForFailure.locator("body").innerText()).slice(0, 1500));
    console.error("Browser errors:", errors);
  }
  throw error;
} finally {
  await browser?.close();
  await mf.dispose();
}
