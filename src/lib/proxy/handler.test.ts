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
    const response = await handleProxy(new Request("https://games.test/api/public/p/https/crazygames.com/", {
      headers: { "sec-fetch-site": "cross-site", "sec-fetch-mode": "navigate", "sec-fetch-dest": "document", referer },
    }));
    expect(response.status).toBe(200);
    expect(await response.text()).toBe("games ready");
  });

  it.each(["iframe", "frame"])("allows foreign %s embeds", async (destination) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("games ready")));
    const response = await handleProxy(new Request("https://games.test/api/public/p/https/crazygames.com/", {
      headers: { "sec-fetch-site": "cross-site", "sec-fetch-mode": "navigate", "sec-fetch-dest": destination, referer: "https://foreign.test/" },
    }));
    expect(response.status).toBe(200);
    expect(response.headers.get("content-security-policy")).toContain("frame-ancestors *;");
    expect(response.headers.has("x-frame-options")).toBe(false);
  });

  it.each(["empty"])("still blocks foreign %s requests", async (destination) => {
    const upstream = vi.fn();
    vi.stubGlobal("fetch", upstream);
    const response = await handleProxy(new Request("https://games.test/api/public/p/https/crazygames.com/", {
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
    const response = await handleProxy(new Request("https://study.test/api/public/p/https/crazygames.com/"));
    expect(response.status).toBe(502);
    expect(upstream).not.toHaveBeenCalled();
  });

  it.each([403, 200])("does not rewrite a Cloudflare blocked document with status %s", async (status) => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response('<div id="cf-error-details">Sorry, you have been blocked</div><script>challenge()</script>', {
      status, headers: { "content-type": "text/html" },
    })));
    const response = await handleProxy(new Request("https://study.test/api/public/p/https/www.crazygames.com/"));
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
    const response = await handleProxy(new Request("https://study.test/api/public/p/https/crazygames.com/"));
    expect(response.status).toBe(429);
    expect(response.headers.get("retry-after")).toBe("120");
  });

  it("stops the unusable challenge instead of rewriting its scripts", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("<script>challenge()</script>", {
      status: 403,
      headers: { "content-type": "text/html", "cf-mitigated": "challenge" },
    })));
    const response = await handleProxy(new Request("https://study.test/api/public/p/https/neal.fun/"));
    expect(response.status).toBe(403);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.text()).not.toContain("<script>challenge()</script>");
  });

  it("preserves ordinary upstream responses", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("ready", {
      status: 200, headers: { "content-type": "text/plain" },
    })));
    const response = await handleProxy(new Request("https://study.test/api/public/p/https/neal.fun/"));
    expect(response.status).toBe(200);
    expect(await response.text()).toBe("ready");
  });
});
