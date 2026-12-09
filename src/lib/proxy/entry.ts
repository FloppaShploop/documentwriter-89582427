import { handleProxy } from "./handler";
import { DEFAULT_PROXY_PATH } from "./url";
export { DEFAULT_PROXY_PATH } from "./url";



export function openHome(): Response {
  return new Response(null, { status: 302, headers: { location: DEFAULT_PROXY_PATH, "cache-control": "no-store" } });
}

export const proxyRequest = ({ request }: { request: Request }) => {
  const unlocked = request.headers.get("cookie")?.split(";").some((part) => part.trim() === "calculator_unlocked=1");
  if (!unlocked) {
    return new Response(null, { status: 302, headers: { location: "/", "cache-control": "no-store" } });
  }
  return handleProxy(request);
};
