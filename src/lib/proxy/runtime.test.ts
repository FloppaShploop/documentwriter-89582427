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
    expect(script.getAttribute("src")).toBe(`${location.origin}/p/https/game.firebaseio.com/.lp?start=t`);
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
    expect(box.querySelector("img")?.getAttribute("src")).toBe(`${location.origin}/p/https/imgs.crazygames.com/a.svg`);
  });

  it("allows the site's own click handler to navigate without a forced page reload", () => {
    const link = document.createElement("a");
    link.href = "https://games.crazygames.com/game/next";
    document.body.appendChild(link);
    let handled = false;
    link.addEventListener("click", (event) => {
      handled = true;
      event.preventDefault();
    });
    link.click();
    expect(handled).toBe(true);
    expect(link.href).toContain("/p/https/games.crazygames.com/game/next");
  });

  it("keeps SDK chunks on their script host rather than the game page host", () => {
    const scriptAnchor = document.createElement("a");
    scriptAnchor.href = "https://cdn.privacy-mgmt.com/unified/wrapperMessagingWithoutDetection.js";
    expect(scriptAnchor.origin).toBe("https://cdn.privacy-mgmt.com");
    const chunk = document.createElement("script");
    chunk.src = scriptAnchor.origin + "/unified/4.42.0/gdpr-tcf.bundle.js";
    expect(chunk.src).toBe(`${location.origin}/p/https/cdn.privacy-mgmt.com/unified/4.42.0/gdpr-tcf.bundle.js`);
  });

  it("proxies lazy-loaded image URLs before the page copies them to src", () => {
    const image = document.createElement("img");
    image.setAttribute("data-src", "https://imgs.crazygames.com/lazy.webp");
    image.setAttribute("data-srcset", "https://imgs.crazygames.com/lazy.webp 1x, https://imgs.crazygames.com/lazy@2x.webp 2x");
    expect(image.getAttribute("data-src")).toBe(`${location.origin}/p/https/imgs.crazygames.com/lazy.webp`);
    expect(image.getAttribute("data-srcset")).toBe(`${location.origin}/p/https/imgs.crazygames.com/lazy.webp 1x, ${location.origin}/p/https/imgs.crazygames.com/lazy@2x.webp 2x`);
  });

  it("proxies background images assigned after the page has loaded", () => {
    const tile = document.createElement("div");
    tile.style.setProperty("background-image", 'url("https://imgs.crazygames.com/tile.webp")');
    expect(tile.style.backgroundImage).toContain(`${location.origin}/p/https/imgs.crazygames.com/tile.webp`);
    tile.style.backgroundImage = 'url("https://imgs.crazygames.com/direct.webp")';
    expect(tile.style.backgroundImage).toContain(`${location.origin}/p/https/imgs.crazygames.com/direct.webp`);
  });

  it("proxies background images in dynamically inserted markup", () => {
    const box = document.createElement("div");
    box.innerHTML = '<div style="background-image:url(https://imgs.crazygames.com/card.webp)"></div>';
    expect(box.firstElementChild?.getAttribute("style")).toContain(`${location.origin}/p/https/imgs.crazygames.com/card.webp`);
  });

  it("proxies image URLs in newly added style sheets and CSS rules", () => {
    const style = document.createElement("style");
    style.textContent = ".tile{background-image:url(https://imgs.crazygames.com/style.webp)}";
    document.head.appendChild(style);
    expect(style.textContent).toContain(`${location.origin}/p/https/imgs.crazygames.com/style.webp`);
    const sheet = style.sheet;
    if (!sheet) throw new Error("Missing style sheet");
    sheet.insertRule(".other{background-image:url(https://imgs.crazygames.com/rule.webp)}");
    expect(Array.from(sheet.cssRules).some((rule) => rule.cssText.includes(`${location.origin}/p/https/imgs.crazygames.com/rule.webp`))).toBe(true);
  });
});
