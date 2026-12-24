import { readFile, readdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = resolve(root, "dist");
const output = resolve(root, "winterabenteuer-2026.html");
let html = await readFile(resolve(dist, "index.html"), "utf8");

const dataUrl = (bytes, mime) => `data:${mime};base64,${bytes.toString("base64")}`;
const assets = {};
for (const name of await readdir(resolve(dist, "images"))) {
  if (!name.endsWith(".webp")) continue;
  assets[name.slice(0, -5)] = dataUrl(await readFile(resolve(dist, "images", name)), "image/webp");
}
if (!assets.stars) throw new Error("Missing required images");

const jsTag = html.match(/<script type="module"[^>]+src="([^"]+)"[^>]*><\/script>/);
const cssTag = html.match(/<link rel="stylesheet"[^>]+href="([^"]+)"[^>]*>/);
if (!jsTag || !cssTag) throw new Error("Expected one Vite JS entry and a CSS stylesheet");

const jsPath = resolve(dist, jsTag[1]);
const cssPath = resolve(dist, cssTag[1]);
const js = await readFile(jsPath, "utf8");
let css = await readFile(cssPath, "utf8");

for (const match of [...css.matchAll(/url\(\.\/([^)]+\.woff2)\)/g)]) {
  const font = await readFile(resolve(dirname(cssPath), match[1]));
  css = css.replaceAll(match[0], `url(${dataUrl(font, "font/woff2")})`);
}

const favicon = dataUrl(await readFile(resolve(dist, "favicon.svg")), "image/svg+xml");
html = html
  .replace('<link rel="icon" href="./favicon.svg" type="image/svg+xml" />', `<link rel="icon" href="${favicon}" type="image/svg+xml" />`)
  .replace(/<link rel="preload"[^>]+>/g, "")
  .replace(cssTag[0], () => `<style>${css}</style>`)
  .replace(jsTag[0], () => `<script type="application/json" id="embedded-assets">${JSON.stringify(assets)}</script><script type="module">${js.replace(/<\/script/gi, "<\\/script")}</script>`);

const licenses = (await Promise.all(
  ["fraunces", "manrope"].map(async (name) => readFile(resolve(dist, "licenses", `${name}.txt`), "utf8"))
)).join("\n\n");
html = html.replace("</html>", `<!-- Embedded font licenses:\n${licenses.replaceAll("--", "—")}\n-->\n</html>`);

if (/src="\.\/assets\//.test(html) || /href="\.\/assets\//.test(html)) throw new Error("Archive still uses separate entry assets");
await writeFile(output, html);
console.log("Standalone HTML generated");
