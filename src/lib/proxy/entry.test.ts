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

const page = "https://games.test/p/https/www.crazygames.com/";

it("opens the viewer only inside the calculator page after a one-time launch", async () => {
  const fetchMock = vi.fn().mockResolvedValue(new Response("<html><head><title>CrazyGames - Free Online Games</title></head><body>games ready</body></html>", { headers: { "content-type": "text/html" } }));
  vi.stubGlobal("fetch", fetchMock);
  for (const token of ["first", "second"]) {
    const handoff = await proxyRequest({ request: new Request(`${page}?launch=${token}`, {
      headers: { cookie: `calculator_launch=${token}`, "sec-fetch-dest": "iframe" },
    }) });
    expect(handoff.status).toBe(302);
    expect(handoff.headers.get("location")).toBe("/p/https/www.crazygames.com/");
    expect(handoff.headers.get("set-cookie")).toContain("calculator_unlocked=1");
    expect(handoff.headers.get("set-cookie")).toContain("calculator_launch=;");
  }
  const embedded = await proxyRequest({ request: new Request(page, { headers: { cookie: "calculator_unlocked=1", "sec-fetch-dest": "iframe" } }) });
  expect(embedded.status).toBe(200);
  expect(await embedded.text()).toContain("<title>Untitled Document</title>");
  expect(fetchMock.mock.calls[0]?.[0]).toBe("https://www.crazygames.com/");
});

it("never opens the viewer as its own page, even when unlocked or with a valid launch", async () => {
  const fetchMock = vi.fn();
  vi.stubGlobal("fetch", fetchMock);
  for (const [url, cookie] of [
    [page, "calculator_unlocked=1"],
    [`${page}?launch=once`, "calculator_launch=once; calculator_unlocked=1"],
    [`${page}game`, "calculator_unlocked=1"],
  ] as const) {
    const response = await proxyRequest({ request: new Request(url, { headers: { cookie, "sec-fetch-dest": "document", referer: page } }) });
    expect(response.status).toBe(302);
    expect(response.headers.get("location")).toBe("/");
  }
  expect(fetchMock).not.toHaveBeenCalled();
});

it("allows assets and in-viewer navigation during the unlocked session", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("ready")));
  for (const [path, dest] of [["game.js", "script"], ["game", "iframe"]] as const) {
    const response = await proxyRequest({ request: new Request(`${page}${path}`, { headers: { cookie: "calculator_unlocked=1", "sec-fetch-dest": dest } }) });
    expect(response.status).toBe(200);
  }
});
