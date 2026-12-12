import { env } from "cloudflare:workers";
import { SELF } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import { login } from "../helpers/fixtures";

const admin = () => login("admvicli", ["twitch"], "190835130");

async function savePlayer(cookie: string, art: unknown) {
  await env.DB.prepare("INSERT OR IGNORE INTO teams (id, name, tag) VALUES ('t1', 'Team', 'TM')").run();
  return SELF.fetch("http://test/api/players/p1", {
    method: "PUT",
    headers: { cookie, origin: "http://test", "content-type": "application/json" },
    body: JSON.stringify({ name: "P", teamId: "t1", stats: {}, art }),
  });
}

describe("Arte animada das cartas", () => {
  it("salva a versão animada (vídeo ou GIF) das duas camadas", async () => {
    const { cookie } = await admin();
    const art = { url: "/img/players/a.webp", anim: "/img/players/a.mp4", fg: { url: "/img/players/b.webp", anim: "/img/players/b.gif" } };
    expect((await savePlayer(cookie, art)).status).toBe(200);
    const row = await env.DB.prepare("SELECT extra_json FROM players WHERE id = 'p1'").first<{ extra_json: string }>();
    expect(JSON.parse(row!.extra_json).art).toMatchObject(art);
  });

  it("salva vídeo WebM com transparência e o GIF reserva para o Safari", async () => {
    const { cookie } = await admin();
    const art = { url: "/img/players/a.webp", fg: { url: "/img/players/b.webp", anim: "/img/players/b.webm", fallback: "/img/players/b.gif" } };
    expect((await savePlayer(cookie, art)).status).toBe(200);
    const row = await env.DB.prepare("SELECT extra_json FROM players WHERE id = 'p1'").first<{ extra_json: string }>();
    expect(JSON.parse(row!.extra_json).art).toMatchObject(art);
    for (const fallback of ["/img/players/b.mp4", "https://evil.example/b.gif", 7]) {
      expect((await savePlayer(cookie, { ...art, fg: { ...art.fg, fallback } })).status).toBe(400);
    }
  });

  it("aceita WebP animado como versão animada e como reserva do WebM", async () => {
    const { cookie } = await admin();
    const art = { url: "/img/players/a.webp", anim: "/img/players/a.webm", fallback: "/img/players/a-orig.webp", fg: { url: "/img/players/b.webp", anim: "/img/players/b-orig.webp" } };
    expect((await savePlayer(cookie, art)).status).toBe(200);
    const row = await env.DB.prepare("SELECT extra_json FROM players WHERE id = 'p1'").first<{ extra_json: string }>();
    expect(JSON.parse(row!.extra_json).art).toMatchObject(art);
  });

  it("recusa versão animada fora do R2 ou de outro tipo", async () => {
    const { cookie } = await admin();
    for (const anim of ["https://evil.example/a.mp4", "/img/players/a.png", "/img/teams/a.mp4", 3]) {
      expect((await savePlayer(cookie, { url: "/img/players/a.webp", anim })).status).toBe(400);
      expect((await savePlayer(cookie, { url: "/img/players/a.webp", fg: { url: "/img/players/b.webp", anim } })).status).toBe(400);
    }
  });

  it("aceita upload de MP4 e serve o vídeo em pedaços (Range)", async () => {
    const { cookie } = await admin();
    const bytes = new Uint8Array(100).map((_, i) => i);
    const up = await SELF.fetch("http://test/api/upload/players", { method: "POST", headers: { cookie, origin: "http://test", "content-type": "video/mp4" }, body: bytes });
    expect(up.status).toBe(200);
    const { url } = await up.json<{ url: string }>();
    expect(url).toMatch(/^\/img\/players\/[\w-]+\.mp4$/);

    const part = await SELF.fetch(`http://test${url}`, { headers: { range: "bytes=10-19" } });
    expect(part.status).toBe(206);
    expect(part.headers.get("content-range")).toBe("bytes 10-19/100");
    expect([...new Uint8Array(await part.arrayBuffer())]).toEqual([10, 11, 12, 13, 14, 15, 16, 17, 18, 19]);

    const tail = await SELF.fetch(`http://test${url}`, { headers: { range: "bytes=-5" } });
    expect(tail.status).toBe(206);
    expect(tail.headers.get("content-range")).toBe("bytes 95-99/100");

    const whole = await SELF.fetch(`http://test${url}`);
    expect(whole.status).toBe(200);
    expect(whole.headers.get("accept-ranges")).toBe("bytes");
    expect((await whole.arrayBuffer()).byteLength).toBe(100);
  });

  it("aceita upload de WebM", async () => {
    const { cookie } = await admin();
    const up = await SELF.fetch("http://test/api/upload/players", { method: "POST", headers: { cookie, origin: "http://test", "content-type": "video/webm" }, body: new Uint8Array(10) });
    expect(up.status).toBe(200);
    const { url } = await up.json<{ url: string }>();
    expect(url).toMatch(/^\/img\/players\/[\w-]+\.webm$/);
    expect((await SELF.fetch(`http://test${url}`)).headers.get("content-type")).toBe("video/webm");
  });
});
