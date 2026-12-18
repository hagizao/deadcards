import { env } from "cloudflare:workers";
import { applyD1Migrations } from "cloudflare:test";
import { beforeEach } from "vitest";

await applyD1Migrations(env.DB, env.TEST_MIGRATIONS);

const TABLES = ["profile_handles", "profile_card_history", "profile_cards", "api_cache", "user_cards", "redeem_codes", "players", "teams", "account", "session", '"user"'];
beforeEach(async () => {
  await env.DB.batch([env.DB.prepare("DELETE FROM card_trades"), ...TABLES.map((t) => env.DB.prepare(`DELETE FROM ${t}`))]);
});
