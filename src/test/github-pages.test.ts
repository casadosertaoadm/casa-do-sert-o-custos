import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

describe("publicação estática", () => {
  it("gera fallback idêntico e preserva os arquivos da marca", () => {
    const dir = mkdtempSync(join(tmpdir(), "cds-pages-"));
    try {
      const html = '<html><body>Casa do Sertão<script src="/calculadora-custos-casa-do-sertao/assets/app.js"></script></body></html>';
      writeFileSync(join(dir, "index.html"), html);
      writeFileSync(join(dir, "logo.png"), "logo original");
      writeFileSync(join(dir, "favicon.png"), "favicon original");
      execFileSync(process.execPath, [resolve("scripts/prepare-pages.mjs"), dir]);
      expect(readFileSync(join(dir, "404.html"), "utf8")).toBe(html);
      expect(readFileSync(join(dir, ".nojekyll"), "utf8")).toBe("");
      expect(readFileSync(join(dir, "logo.png"), "utf8")).toBe("logo original");
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
  it("recusa publicar quando a página estática não existe", () => {
    const dir = mkdtempSync(join(tmpdir(), "cds-pages-"));
    try {
      expect(() => execFileSync(process.execPath, [resolve("scripts/prepare-pages.mjs"), dir], { stdio: "pipe" })).toThrow();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});