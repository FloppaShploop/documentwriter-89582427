import { createFileRoute } from "@tanstack/react-router";
import { proxyRequest } from "@/lib/proxy/entry";

export const Route = createFileRoute("/api/public/p/$")({
  server: {
    handlers: { GET: proxyRequest, HEAD: proxyRequest, POST: proxyRequest, PUT: proxyRequest, PATCH: proxyRequest, DELETE: proxyRequest, OPTIONS: proxyRequest },
  },
});
