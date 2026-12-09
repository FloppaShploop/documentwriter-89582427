import { afterEach, expect, it, vi } from "vitest";
import { DEFAULT_PROXY_PATH, openHome, proxyRequest } from "./entry";

vi.mock("./security", async (importOriginal) => ({
  ...await importOriginal<typeof import("./security")>(),
  assertPublicDns: vi.fn().mockResolvedValue({ ok: true }),
}));
afterEach(() => vi.unstubAllGlobals());

it("opens CrazyGames directly without an API-only path or extra redirect", () => {
  expect(DEFAULT_PROXY_PATH).toBe("/p/https/www.crazygames.com/");
  const response = openHome();
  expect(response.status).toBe(302);
  expect(response.headers.get("location")).toBe("/p/https/www.crazygames.com/");
});

it("returns history visits without the calculator pass to the calculator", async () => {
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  const response = await proxyRequest({ request: new Request("https://games.test/p/https/www.crazygames.com/") });
  expect(response.status).toBe(302);
  expect(response.headers.get("location")).toBe("/");
  expect(fetchMock).not.toHaveBeenCalled();
});

it("serves a one-time launch and replaces the launch pass with a session pass", async () => {
  const fetchMock = vi.fn().mockResolvedValue(new Response("<html><head><title>CrazyGames - Free Online Games</title></head><body>games ready</body></html>", { headers: { "content-type": "text/html" } }));
  vi.stubGlobal("fetch", fetchMock);
  const response = await proxyRequest({ request: new Request("https://games.test/p/https/www.crazygames.com/?launch=once", {
    headers: { cookie: "calculator_launch=once", "sec-fetch-dest": "document" },
  }) });
  expect(response.status).toBe(302);
  expect(response.headers.get("location")).toBe("/p/https/www.crazygames.com/");
  expect(response.headers.get("set-cookie")).toContain("calculator_unlocked=1");
  expect(response.headers.get("set-cookie")).toContain("calculator_entry=1");
  expect(response.headers.get("set-cookie")).toContain("calculator_launch=;");
  const page = await proxyRequest({ request: new Request("https://games.test/p/https/www.crazygames.com/", {
    headers: { cookie: "calculator_unlocked=1; calculator_entry=1", "sec-fetch-dest": "document" },
  }) });
  expect(page.status).toBe(200);
  const html = await page.text();
  expect(html).toContain("<title>Untitled Document</title>");
  expect(html).not.toContain("CrazyGames - Free Online Games");
  expect(page.headers.get("set-cookie")).toContain("calculator_entry=;");
  expect(fetchMock.mock.calls[0]?.[0]).toBe("https://www.crazygames.com/");
});

it("does not reopen a used launch address or a clean document from history", async () => {
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  for (const [url, cookie] of [
    ["https://games.test/p/https/www.crazygames.com/?launch=once", "calculator_unlocked=1"],
    ["https://games.test/p/https/www.crazygames.com/", "calculator_unlocked=1"],
  ] as const) {
    const response = await proxyRequest({ request: new Request(url, { headers: { cookie, "sec-fetch-dest": "document" } }) });
    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe("/");
  }
  expect(fetchMock).not.toHaveBeenCalled();
});

it("hands different launch addresses to the same clean site and storage origin", async () => {
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  for (const token of ["first", "second"]) {
    const response = await proxyRequest({ request: new Request(`https://games.test/p/https/www.crazygames.com/?launch=${token}`, {
      headers: { cookie: `calculator_launch=${token}`, "sec-fetch-dest": "document" },
    }) });
    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe("/p/https/www.crazygames.com/");
  }
  expect(fetchMock).not.toHaveBeenCalled();
});

it("allows assets and in-viewer navigation during the unlocked session", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("ready")));
  const asset = await proxyRequest({ request: new Request("https://games.test/p/https/www.crazygames.com/game.js", {
    headers: { cookie: "calculator_unlocked=1", "sec-fetch-dest": "script" },
  }) });
  const navigation = await proxyRequest({ request: new Request("https://games.test/p/https/www.crazygames.com/game", {
    headers: { cookie: "calculator_unlocked=1", "sec-fetch-dest": "document", referer: "https://games.test/p/https/www.crazygames.com/" },
  }) });
  expect(asset.status).toBe(200);
  expect(navigation.status).toBe(200);
});
