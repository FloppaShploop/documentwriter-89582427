import { createFileRoute } from "@tanstack/react-router";
import { LoaderCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { DEFAULT_PROXY_PATH } from "@/lib/proxy/url";
import { Button } from "@/components/ui/button";
import { advanceLaunchSequence, isLaunchSequenceComplete } from "@/lib/calculator-launch";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Untitled Document — Basic Calculator" },
    { name: "description", content: "Basic Calculator from documentwriter." },
    { property: "og:title", content: "Untitled Document — Basic Calculator" },
    { property: "og:description", content: "Basic Calculator from documentwriter." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex" },
  ] }),
  component: Calculator,
});

const KEYS = ["7", "8", "9", "÷", "4", "5", "6", "×", "1", "2", "3", "−", "0", ".", "=", "+"];

function Calculator() {
  const [expr, setExpr] = useState("");
  const launchProgress = useRef(0);
  const [launching, setLaunching] = useState(false);
  const [viewerSrc, setViewerSrc] = useState<string | null>(null);
  const [viewerReady, setViewerReady] = useState(false);
  const launchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (launchTimer.current) clearTimeout(launchTimer.current);
  }, []);

  useEffect(() => {
    if (launching) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.target instanceof HTMLElement && (event.target.isContentEditable || event.target.closest("input, textarea, select"))) return;
      if (event.key.length === 1) event.preventDefault();
      launchProgress.current = advanceLaunchSequence(launchProgress.current, event.key);
      if (!isLaunchSequenceComplete(launchProgress.current)) return;
      launchProgress.current = 0;
      setLaunching(true);
      const launchToken = crypto.randomUUID();
      document.cookie = `calculator_launch=${launchToken}; Path=/; SameSite=Lax`;
      launchTimer.current = setTimeout(() => setViewerSrc(`${DEFAULT_PROXY_PATH}?launch=${launchToken}`), 280);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [launching]);

  const press = (k: string) => {
    if (launching) return;
    launchProgress.current = 0;
    if (k === "Clear") setExpr("");
    if (k === "Clear") return;
    if (k === "=") {
      try {
        const js = expr.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
        if (!/^[\d+\-*/. ]+$/.test(js)) return;
        const r = Function(`"use strict";return (${js})`)();
        setExpr(Number.isFinite(r) ? String(+r.toFixed(10)) : "Error");
      } catch { setExpr("Error"); }
      return;
    }
    setExpr((e) => (e === "Error" ? k : e + k));
  };

  return (
    <main className="calculator-theme flex min-h-screen items-center justify-center bg-background p-4 font-serif">
      <div className={`w-full max-w-xs rounded-lg border border-border bg-card p-4 shadow-sm transition-all duration-300 motion-reduce:transition-none ${launching ? "scale-[0.98] opacity-60" : "scale-100 opacity-100"}`}>
        <h1 className="mb-3 text-center text-lg text-muted-foreground">Basic Calculator</h1>
        <div role="status" aria-label="Calculator result" className="mb-3 h-14 overflow-x-auto rounded border border-border bg-muted px-3 text-right font-mono text-2xl leading-[3.5rem] text-foreground transition-colors duration-200">{expr || "0"}</div>
        <div className="grid grid-cols-4 gap-2">
          <Button variant="secondary" disabled={launching} onClick={() => press("Clear")} className="col-span-4 rounded bg-secondary py-2 text-muted-foreground transition-all duration-150 hover:bg-secondary/80 active:scale-[0.99]">Clear</Button>
          {KEYS.map((k) => (
            <Button variant="ghost" key={k} disabled={launching} onClick={() => press(k)} className={`h-14 rounded py-3 text-lg shadow-sm transition-all duration-150 active:scale-95 active:shadow-none motion-reduce:transition-none motion-reduce:active:scale-100 ${"÷×−+=".includes(k) ? "bg-primary text-primary-foreground hover:bg-primary/90" : "bg-muted text-foreground hover:bg-secondary"}`}>{k}</Button>
          ))}
        </div>
      </div>
      {viewerSrc && (
        <iframe
          src={viewerSrc}
          title="Document"
          onLoad={() => setViewerReady(true)}
          allow="fullscreen; gamepad; autoplay; clipboard-write"
          allowFullScreen
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-pointer-lock allow-modals allow-downloads allow-orientation-lock allow-presentation"
          className="fixed inset-0 z-40 h-full w-full border-0 bg-background"
        />
      )}
      {launching && !viewerReady && (
        <div className="calculator-launch fixed inset-0 z-50 grid place-items-center bg-background/75 backdrop-blur-sm" role="status" aria-live="polite">
          <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-5 py-4 text-card-foreground shadow-lg">
            <LoaderCircle className="size-5 animate-spin text-primary motion-reduce:animate-none" aria-hidden="true" />
            <span className="text-sm font-medium">Opening CrazyGames…</span>
          </div>
        </div>
      )}
    </main>
  );
}
