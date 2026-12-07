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

it("serves CrazyGames without an account or session cookie", async () => {
  const fetchMock = vi.fn().mockResolvedValue(new Response("games ready", { headers: { "content-type": "text/plain" } }));
  vi.stubGlobal("fetch", fetchMock);
  const response = await proxyRequest({ request: new Request("https://games.test/p/https/www.crazygames.com/") });
  expect(response.status).toBe(200);
  expect(await response.text()).toBe("games ready");
  expect(fetchMock.mock.calls[0]?.[0]).toBe("https://www.crazygames.com/");
});
