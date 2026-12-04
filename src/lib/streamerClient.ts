import type { MatchList, StreamConfig, StreamOwner, StreamPublic, StreamSnapshot } from "./streamer";

async function request<T>(path: string, body?: unknown): Promise<T> {
  const r = await fetch(`/api/streamer${path}`, { method: body === undefined ? "GET" : "POST", cache: "no-store",
    headers: body === undefined ? undefined : { "content-type": "application/json" }, body: body === undefined ? undefined : JSON.stringify(body), signal: AbortSignal.timeout(10000) });
  const data = await r.json() as T & { code?: string };
  if (!r.ok) throw Object.assign(new Error(data.code ?? "network"), { code: data.code ?? "network" });
  return data;
}
export const streamerApi = {
  init: () => request<StreamOwner>("/init", {}),
  get: () => request<StreamOwner>(""),
  publish: (revision: number, config: StreamConfig) => request<StreamOwner>("/publish", { revision, config }),
  action: (action: "hide" | "restore" | "rotate", revision: number) => request<StreamOwner>(`/${action}`, { revision }),
  preview: (config: StreamConfig) => request<StreamSnapshot>("/preview", { config }),
  matches: () => request<MatchList>("/matches"),
};

/** One in-flight request, ETag after a valid response, capped backoff, no reset on unchanged revisions. */
export function pollOverlay(url: string, onChange: (value: StreamPublic | null) => void, fetcher: typeof fetch = fetch): () => void {
  let stopped = false;
  let timer: ReturnType<typeof setTimeout>;
  let controller: AbortController | undefined;
  let etag = "";
  let revision = -1;
  let failures = 0;
  const poll = async () => {
    controller = new AbortController();
    const timeout = setTimeout(() => controller?.abort(), 8000);
    let delay = 2500;
    try {
      const r = await fetcher(url, { headers: etag ? { "if-none-match": etag } : undefined, cache: "no-store", credentials: "omit", signal: controller.signal });
      if (stopped) return;
      if (r.status === 404 || r.status === 410) { onChange(null); stopped = true; return; }
      if (r.status !== 304) {
        if (!r.ok) throw new Error("temporary");
        const data = await r.json() as StreamPublic;
        if (!Number.isSafeInteger(data.revision) || typeof data.visible !== "boolean" || (data.visible && !data.snapshot)) throw new Error("invalid");
        if (stopped) return;
        if (revision !== data.revision) { revision = data.revision; onChange(data); }
        etag = r.headers.get("etag") ?? "";
      }
      failures = 0;
    } catch {
      delay = Math.min(30000, 2500 * 2 ** Math.min(++failures, 4));
    } finally {
      clearTimeout(timeout);
      if (!stopped) timer = setTimeout(() => { void poll(); }, delay);
    }
  };
  void poll();
  return () => { stopped = true; clearTimeout(timer); controller?.abort(); };
}
