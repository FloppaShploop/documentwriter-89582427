import { afterEach, describe, expect, it, vi } from "vitest";
import { assertPublicDns } from "./security";

afterEach(() => vi.unstubAllGlobals());

describe("destination DNS checks", () => {
  it("shares one pair of address checks across a simultaneous asset burst", async () => {
    const fetcher = vi.fn(async () => Response.json({ Status: 0, Answer: [{ type: 1, data: "8.8.8.8" }] }));
    vi.stubGlobal("fetch", fetcher);
    const results = await Promise.all(Array.from({ length: 40 }, () => assertPublicDns("asset-burst.example.com")));
    expect(results.every((result) => result.ok)).toBe(true);
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
  it("uses the official backup when the primary resolver fails", async () => {
    const fetcher = vi.fn(async (url: string) => {
      if (url.startsWith("https://cloudflare-dns.com/")) throw new Error("Unavailable");
      return Response.json({ Status: 0, Answer: [{ type: 1, data: "8.8.8.8" }] });
    });
    vi.stubGlobal("fetch", fetcher);
    expect(await assertPublicDns("fallback.example.com")).toEqual({ ok: true });
    expect(fetcher.mock.calls.some(([url]) => url.startsWith("https://dns.google/resolve?"))).toBe(true);
  });

  it("still rejects a private address from the backup", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: string) => {
      if (url.startsWith("https://cloudflare-dns.com/")) throw new Error("Unavailable");
      return Response.json({ Status: 0, Answer: [{ type: 1, data: "127.0.0.1" }] });
    }));
    expect(await assertPublicDns("private-fallback.example.com")).toEqual({ ok: false, reason: "Host resolves to a private or internal address" });
  });

  it("fails closed when both resolvers fail", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Unavailable")));
    expect(await assertPublicDns("outage.example.com")).toEqual({ ok: false, reason: "DNS lookup failed" });
  });

  it("does not ignore an unavailable IPv6 check", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: string) => {
      if (url.endsWith("type=AAAA")) throw new Error("Unavailable");
      return Response.json({ Status: 0, Answer: [{ type: 1, data: "8.8.8.8" }] });
    }));
    expect(await assertPublicDns("ipv6-outage.example.com")).toEqual({ ok: false, reason: "DNS lookup failed" });
  });
});