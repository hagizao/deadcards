import { afterEach, describe, expect, it, vi } from "vitest";
import { pollOverlay } from "../src/lib/streamerClient";
import type { StreamPublic } from "../src/lib/streamer";

afterEach(() => vi.useRealTimers());
const state: StreamPublic = { revision: 1, visible: false, snapshot: null };
describe("OBS polling", () => {
  it("uses ETags, avoids unchanged renders, preserves content during failures and clears revoked links", async () => {
    vi.useFakeTimers();
    const changed = vi.fn();
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json(state, { headers: { etag: '"stream-1"' } }))
      .mockResolvedValueOnce(new Response(null, { status: 304 }))
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(Response.json(state, { headers: { etag: '"stream-1"' } }))
      .mockResolvedValueOnce(new Response(null, { status: 404 }));
    const stop = pollOverlay("http://test/api/streamer/public/token", changed, fetcher);
    await vi.advanceTimersByTimeAsync(0);
    expect(changed).toHaveBeenCalledExactlyOnceWith(state);
    await vi.advanceTimersByTimeAsync(2500);
    expect(fetcher.mock.calls[1][1]?.headers).toEqual({ "if-none-match": '"stream-1"' });
    expect(fetcher.mock.calls[1][1]?.credentials).toBe("omit");
    expect(changed).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(2500);
    await vi.advanceTimersByTimeAsync(4999);
    expect(fetcher).toHaveBeenCalledTimes(3);
    await vi.advanceTimersByTimeAsync(1);
    expect(changed).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(2500);
    expect(changed).toHaveBeenLastCalledWith(null);
    await vi.advanceTimersByTimeAsync(60000);
    expect(fetcher).toHaveBeenCalledTimes(5);
    stop();
  });
  it("does not overlap requests and does not commit a response after unmount", async () => {
    vi.useFakeTimers();
    let resolve!: (r: Response) => void;
    const fetcher = vi.fn<typeof fetch>(() => new Promise<Response>((r) => { resolve = r; }));
    const changed = vi.fn();
    const stop = pollOverlay("http://test/overlay", changed, fetcher);
    await vi.advanceTimersByTimeAsync(5000);
    expect(fetcher).toHaveBeenCalledTimes(1);
    stop();
    resolve(Response.json(state));
    await vi.advanceTimersByTimeAsync(60000);
    expect(changed).not.toHaveBeenCalled();
    expect(fetcher).toHaveBeenCalledTimes(1);
  });
  it("rejects malformed successful responses and accepts a later valid revision", async () => {
    vi.useFakeTimers();
    const changed = vi.fn();
    const fetcher = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(Response.json({ revision: 1, visible: true }))
      .mockResolvedValueOnce(Response.json(state));
    const stop = pollOverlay("http://test/overlay", changed, fetcher);
    await vi.advanceTimersByTimeAsync(0);
    expect(changed).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(5000);
    expect(changed).toHaveBeenCalledWith(state);
    stop();
  });
});
