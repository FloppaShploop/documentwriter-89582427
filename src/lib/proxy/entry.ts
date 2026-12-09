import { handleProxy } from "./handler";
import { DEFAULT_PROXY_PATH } from "./url";
export { DEFAULT_PROXY_PATH } from "./url";



export function openHome(): Response {
  return new Response(null, { status: 302, headers: { location: DEFAULT_PROXY_PATH, "cache-control": "no-store" } });
}

const backToCalculator = () => new Response(null, {
  status: 302,
  headers: { location: "/", "cache-control": "no-store" },
});

export const proxyRequest = async ({ request }: { request: Request }) => {
  const url = new URL(request.url);
  const cookies = request.headers.get("cookie")?.split(";").map((part) => part.trim()) ?? [];
  const unlocked = cookies.includes("calculator_unlocked=1");
  const launchToken = url.searchParams.get("launch");
  const isDocument = request.headers.get("sec-fetch-dest") === "document";
  const internalNavigation = request.headers.get("referer")?.startsWith(`${url.origin}/p/`) ?? false;

  if (launchToken) {
    if (!cookies.includes(`calculator_launch=${launchToken}`)) return backToCalculator();
    url.searchParams.delete("launch");
    const response = await handleProxy(new Request(url, request));
    const headers = new Headers(response.headers);
    headers.append("set-cookie", "calculator_unlocked=1; Path=/; SameSite=Lax");
    headers.append("set-cookie", "calculator_launch=; Path=/; Max-Age=0; SameSite=Lax");
    return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
  }

  if ((isDocument && !internalNavigation) || !unlocked) return backToCalculator();
  return handleProxy(request);
};
