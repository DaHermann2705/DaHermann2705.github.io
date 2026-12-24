import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const root = fileURLToPath(new URL("..", import.meta.url));
const output = resolve(root, "pages");
const giftPath = "hab-was-fuer-dich/winterabenteuer-2026";

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(resolve(root, "portfolio"), output, { recursive: true });
await mkdir(resolve(output, giftPath), { recursive: true });
await cp(resolve(root, "dist"), resolve(output, giftPath), { recursive: true });
await writeFile(resolve(output, ".nojekyll"), "");
console.log(`Pages build ready at /${giftPath}/`);
