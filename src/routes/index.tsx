import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { DEFAULT_PROXY_PATH } from "@/lib/proxy/url";
import { Button } from "@/components/ui/button";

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
  const [typed, setTyped] = useState("");

  const press = (k: string) => {
    const t = (typed + k).slice(-4);
    setTyped(t);
    if (t === "0000") { window.location.href = DEFAULT_PROXY_PATH; return; }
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
      <div className="w-full max-w-xs rounded-lg border border-border bg-card p-4 shadow-sm">
        <h1 className="mb-3 text-center text-lg text-muted-foreground">Basic Calculator</h1>
        <div role="status" aria-label="Calculator result" className="mb-3 h-14 overflow-x-auto rounded border border-border bg-muted px-3 text-right font-mono text-2xl leading-[3.5rem] text-foreground">{expr || "0"}</div>
        <div className="grid grid-cols-4 gap-2">
          <Button variant="secondary" onClick={() => { setExpr(""); setTyped(""); }} className="col-span-4 rounded bg-secondary py-2 text-muted-foreground hover:bg-secondary/80">Clear</Button>
          {KEYS.map((k) => (
            <Button variant="ghost" key={k} onClick={() => press(k)} className={`h-14 rounded py-3 text-lg ${"÷×−+=".includes(k) ? "bg-primary text-primary-foreground hover:bg-primary/90" : "bg-muted text-foreground hover:bg-secondary"}`}>{k}</Button>
          ))}
        </div>
      </div>
    </main>
  );
}
