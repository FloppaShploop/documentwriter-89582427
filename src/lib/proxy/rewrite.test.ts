import { describe, expect, it } from "vitest";
import { rewriteJs } from "./rewrite";

describe("game module imports", () => {
  it("keeps root-relative, relative and absolute modules inside the upstream host path", () => {
    const source = `import "/engine/main.js"; import x from "./chunk.js"; import("../shared.js"); importScripts("https://cdn.example.com/lib.js"); import y from "engine-package";`;
    const result = rewriteJs(source, new URL("https://games.example.com/build/worker.js"));
    expect(result).toContain('import "/p/https/games.example.com/engine/main.js"');
    expect(result).toContain('from "/p/https/games.example.com/build/chunk.js"');
    expect(result).toContain('import("/p/https/games.example.com/shared.js")');
    expect(result).toContain('importScripts("/p/https/cdn.example.com/lib.js")');
    expect(result).toContain('from "engine-package"');
  });
});