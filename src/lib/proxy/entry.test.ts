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

it("serves CrazyGames with the calculator session pass and a neutral title", async () => {
  const fetchMock = vi.fn().mockResolvedValue(new Response("<html><head><title>CrazyGames - Free Online Games</title></head><body>games ready</body></html>", { headers: { "content-type": "text/html" } }));
  vi.stubGlobal("fetch", fetchMock);
  const response = await proxyRequest({ request: new Request("https://games.test/p/https/www.crazygames.com/", { headers: { cookie: "calculator_unlocked=1" } }) });
  expect(response.status).toBe(200);
  const html = await response.text();
  expect(html).toContain("<title>Untitled Document</title>");
  expect(html).not.toContain("CrazyGames - Free Online Games");
  expect(fetchMock.mock.calls[0]?.[0]).toBe("https://www.crazygames.com/");
});
