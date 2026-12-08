import { afterEach, describe, expect, it, vi } from "vitest";
import { handleProxy } from "./handler";
import { assertPublicDns } from "./security";

vi.mock("./security", async (importOriginal) => ({
  ...await importOriginal<typeof import("./security")>(),
  assertPublicDns: vi.fn().mockResolvedValue({ ok: true }),
}));

afterEach(() => vi.unstubAllGlobals());

describe("cross-site navigation", () => {
  it.each(["https://lovable.dev/", ""])("allows a top-level outside visit with referer %s", async (referer) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("games ready")));
    const response = await handleProxy(new Request("https://games.test/p/https/crazygames.com/", {
      headers: { "sec-fetch-site": "cross-site", "sec-fetch-mode": "navigate", "sec-fetch-dest": "document", referer },
    }));
    expect(response.status).toBe(200);
    expect(await response.text()).toBe("games ready");
  });

  it.each(["iframe", "frame"])("allows foreign %s embeds", async (destination) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("games ready")));
    const response = await handleProxy(new Request("https://games.test/p/https/crazygames.com/", {
      headers: { "sec-fetch-site": "cross-site", "sec-fetch-mode": "navigate", "sec-fetch-dest": destination, referer: "https://foreign.test/" },
    }));
    expect(response.status).toBe(200);
    expect(response.headers.get("content-security-policy")).toContain("frame-ancestors *;");
    expect(response.headers.has("x-frame-options")).toBe(false);
  });

  it.each(["empty"])("still blocks foreign %s requests", async (destination) => {
    const upstream = vi.fn();
    vi.stubGlobal("fetch", upstream);
    const response = await handleProxy(new Request("https://games.test/p/https/crazygames.com/", {
      headers: { "sec-fetch-site": "cross-site", "sec-fetch-mode": "cors", "sec-fetch-dest": destination, referer: "https://foreign.test/" },
    }));
    expect(response.status).toBe(403);
    expect(upstream).not.toHaveBeenCalled();
  });
});

describe("upstream verification handling", () => {
  it("does not send a resolver outage to the upstream as a site ban", async () => {
    vi.mocked(assertPublicDns).mockResolvedValueOnce({ ok: false, reason: "DNS lookup failed" });
    const upstream = vi.fn();
    vi.stubGlobal("fetch", upstream);
    const response = await handleProxy(new Request("https://study.test/p/https/crazygames.com/"));
    expect(response.status).toBe(502);
    expect(upstream).not.toHaveBeenCalled();
  });

  it.each([403, 200])("does not rewrite a Cloudflare blocked document with status %s", async (status) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response('<div id="cf-error-details">Sorry, you have been blocked</div><script>challenge()</script>', {
      status, headers: { "content-type": "text/html" },
    })));
    const response = await handleProxy(new Request("https://study.test/p/https/www.crazygames.com/"));
    expect(response.status).toBe(403);
    const html = await response.text();
    expect(html).not.toContain("challenge()");
    expect(html).not.toContain("window.__pxy");
    expect(html).toContain('href="https://www.crazygames.com/"');
  });

  it("preserves the upstream rate-limit retry interval", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("limited", {
      status: 429, headers: { "content-type": "text/html", "retry-after": "120" },
    })));
    const response = await handleProxy(new Request("https://study.test/p/https/crazygames.com/"));
    expect(response.status).toBe(429);
    expect(response.headers.get("retry-after")).toBe("120");
  });

  it("stops the unusable challenge instead of rewriting its scripts", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("<script>challenge()</script>", {
      status: 403,
      headers: { "content-type": "text/html", "cf-mitigated": "challenge" },
    })));
    const response = await handleProxy(new Request("https://study.test/p/https/neal.fun/"));
    expect(response.status).toBe(403);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.text()).not.toContain("<script>challenge()</script>");
  });

  it("preserves ordinary upstream responses", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("ready", {
      status: 200, headers: { "content-type": "text/plain" },
    })));
    const response = await handleProxy(new Request("https://study.test/p/https/neal.fun/"));
    expect(response.status).toBe(200);
    expect(await response.text()).toBe("ready");
  });
});

describe("game assets", () => {
  function mockCache() {
    const entries = new Map<string, Response>();
    const cache = {
      match: vi.fn(async (key: Request) => entries.get(key.url)?.clone()),
      put: vi.fn(async (key: Request, value: Response) => { entries.set(key.url, value); }),
    };
    vi.stubGlobal("caches", { default: cache });
    return cache;
  }

  it("reuses public rewritten bundles and isolates host, language, and worker variants", async () => {
    const cache = mockCache();
    const upstream = vi.fn(async () => new Response('import "/engine.js";', {
      headers: { "content-type": "text/javascript", "cache-control": "public, max-age=3600", vary: "Accept-Language" },
    }));
    vi.stubGlobal("fetch", upstream);
    const url = "https://study.test/p/https/games.example.com/main.js";
    const first = await handleProxy(new Request(url));
    const second = await handleProxy(new Request(url));
    expect(await second.text()).toBe(await first.text());
    expect(upstream).toHaveBeenCalledTimes(1);
    await handleProxy(new Request(url, { headers: { "accept-language": "fr" } }));
    const worker = await handleProxy(new Request(url, { headers: { "sec-fetch-dest": "worker" } }));
    expect(await worker.text()).toContain("self.__pxyWorker");
    await handleProxy(new Request(url.replace("study.test", "other.test")));
    expect(upstream).toHaveBeenCalledTimes(4);
    expect(cache.put).toHaveBeenCalledTimes(4);
  });

  it("cannot prime a legitimate bundle cache with a nested destination query", async () => {
    mockCache();
    const upstream = vi.fn(async (url: string) => new Response(url.includes("attacker.example") ? "var injected=true;" : "var legitimate=true;", {
      headers: { "content-type": "text/javascript", "cache-control": "public, max-age=3600" },
    }));
    vi.stubGlobal("fetch", upstream);
    const url = "https://study.test/p/https/games.example.com/main.js";
    await handleProxy(new Request(url + "?__pxy_variant=/p/https/attacker.example/payload.js"));
    const normal = await handleProxy(new Request(url));
    expect(await normal.text()).toBe("var legitimate=true;");
    expect(upstream).toHaveBeenCalledTimes(2);
  });

  it.each([
    { request: { cookie: "session=personal" }, response: { "cache-control": "public, max-age=3600" } },
    { request: { authorization: "Bearer test-token" }, response: { "cache-control": "public, max-age=3600" } },
    { request: {}, response: { "cache-control": "private, max-age=3600" } },
    { request: {}, response: { "cache-control": "public, max-age=3600", "set-cookie": "session=personal" } },
    { request: {}, response: { "cache-control": "public, max-age=3600", vary: "*" } },
  ])("does not share personalized or unsafe-to-cache assets: %j", async ({ request, response }) => {
    const cache = mockCache();
    vi.stubGlobal("fetch", vi.fn(async () => new Response("var game=1;", { headers: { ...response, "content-type": "text/javascript" } })));
    await handleProxy(new Request("https://study.test/p/https/games.example.com/private.js", { headers: new Headers(request as Record<string, string>) }));
    expect(cache.put).not.toHaveBeenCalled();
  });

  it("streams binary game assets and preserves partial download headers", async () => {
    const bytes = new Uint8Array([0, 97, 115, 109]);
    const upstream = vi.fn(async (_url: string, _options: RequestInit) => new Response(bytes, { status: 206, headers: {
      "content-type": "application/wasm", "content-range": "bytes 0-3/100", "accept-ranges": "bytes",
    } }));
    vi.stubGlobal("fetch", upstream);
    const result = await handleProxy(new Request("https://study.test/p/https/games.example.com/game.wasm", { headers: { range: "bytes=0-3" } }));
    expect(result.status).toBe(206);
    expect(result.headers.get("content-range")).toBe("bytes 0-3/100");
    expect(new Uint8Array(await result.arrayBuffer())).toEqual(bytes);
    expect(upstream.mock.calls[0]?.[1].headers).toBeInstanceOf(Headers);
    const forwarded = upstream.mock.calls[0]?.[1].headers;
    expect(forwarded instanceof Headers ? forwarded.get("range") : null).toBe("bytes=0-3");
  });

  it("scopes service workers to their own upstream host", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("self.ready=true;", { headers: { "content-type": "text/javascript" } })));
    const result = await handleProxy(new Request("https://study.test/p/https/games.example.com/sw.js", { headers: { "sec-fetch-dest": "serviceworker" } }));
    expect(result.headers.get("service-worker-allowed")).toBe("/p/https/games.example.com/");
    expect(await result.text()).toContain("self.__pxyWorker");
  });
});
