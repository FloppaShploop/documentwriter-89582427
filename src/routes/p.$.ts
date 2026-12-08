import { createFileRoute } from "@tanstack/react-router";
import { proxyRequest } from "@/lib/proxy/entry";

export const Route = createFileRoute("/p/$")({
  head: () => ({ meta: [
    { title: "CrazyGames Viewer — documentwriter" },
    { name: "description", content: "Browse and play online games through the documentwriter website viewer." },
    { property: "og:title", content: "CrazyGames Viewer — documentwriter" },
    { property: "og:description", content: "Browse and play online games through the documentwriter website viewer." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  server: {
    handlers: { GET: proxyRequest, HEAD: proxyRequest, POST: proxyRequest, PUT: proxyRequest, PATCH: proxyRequest, DELETE: proxyRequest, OPTIONS: proxyRequest },
  },
});
