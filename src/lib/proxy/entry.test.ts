import { afterEach, expect, it, vi } from "vitest";
import { DEFAULT_PROXY_PATH, openHome, proxyRequest } from "./entry";

vi.mock("./security", async (importOriginal) => ({
  ...await importOriginal<typeof import("./security")>(),
  assertPublicDns: vi.fn().mockResolvedValue({ ok: true }),
}));
afterEach(() => vi.unstubAllGlobals());

it("opens crazygames.com through the proxy on arrival", () => {
  expect(DEFAULT_PROXY_PATH).toBe("/api/public/p/https/crazygames.com/");
  const response = openHome();
  expect(response.status).toBe(302);
  expect(response.headers.get("location")).toBe("/api/public/p/https/crazygames.com/");
});

it("serves CrazyGames without an account or session cookie", async () => {
  const fetchMock = vi.fn().mockResolvedValue(new Response("games ready", { headers: { "content-type": "text/plain" } }));
  vi.stubGlobal("fetch", fetchMock);
  const response = await proxyRequest({ request: new Request("https://games.test/api/public/p/https/crazygames.com/") });
  expect(response.status).toBe(200);
  expect(await response.text()).toBe("games ready");
  expect(fetchMock.mock.calls[0]?.[0]).toBe("https://crazygames.com/");
});
