// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { buildRuntime } from "./runtime";

describe("blank game helper frames", () => {
  it("proxies Firebase connection scripts inserted through a blank frame", () => {
    new Function(buildRuntime("https://games.crazygames.com/game/"))();
    const frame = document.createElement("iframe");
    document.body.appendChild(frame);
    const helper = frame.contentDocument;
    if (!helper) throw new Error("Missing helper frame document");
    const script = helper.createElement("script");
    script.src = "https://game.firebaseio.com/.lp?start=t";
    helper.body.appendChild(script);
    expect(script.getAttribute("src")).toBe(`${location.origin}/api/public/p/https/game.firebaseio.com/.lp?start=t`);
  });

  it("patches a blank frame's own XHR so it cannot bypass the proxy", () => {
    const frame = document.createElement("iframe");
    document.body.appendChild(frame);
    const w = frame.contentWindow as Window & typeof globalThis;
    expect(w.XMLHttpRequest.prototype.open.toString()).toContain("toP");
  });

  it("proxies images added through innerHTML", () => {
    const box = document.createElement("div");
    box.innerHTML = '<img src="https://imgs.crazygames.com/a.svg">';
    expect(box.querySelector("img")?.getAttribute("src")).toBe(`${location.origin}/api/public/p/https/imgs.crazygames.com/a.svg`);
  });
});
