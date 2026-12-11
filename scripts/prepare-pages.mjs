import { copyFile, readFile, stat, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

// Fail before uploading if prerendering did not produce a usable static page.
const directory = resolve(process.argv[2] ?? "dist/client");
const index = resolve(directory, "index.html");
const html = await readFile(index, "utf8");
if (!html.includes("Casa do Sertão") || !html.includes("<script")) {
  throw new Error("A página estática da calculadora não foi gerada corretamente.");
}
for (const file of ["logo.png", "favicon.png"]) {
  if (!(await stat(resolve(directory, file))).isFile()) {
    throw new Error(`Arquivo ausente para publicação: ${file}`);
  }
}
await copyFile(index, resolve(directory, "404.html"));
await writeFile(resolve(directory, ".nojekyll"), "");
console.log("Calculadora estática pronta para o GitHub Pages.");