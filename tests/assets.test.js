import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function references(file, pattern) {
  const source = readFileSync(path.join(root, file), "utf8");
  return [...source.matchAll(pattern)].map(([, reference]) => path.join(path.dirname(file), reference));
}

test("every local file the site refers to exists", () => {
  const files = [
    ...references("index.html", /(?:src|href)="(\.\/[^"]+)"/g),
    ...references("css/style.css", /url\("([^"]+)"\)/g),
    ...references("site.webmanifest", /"src": "([^"]+)"/g),
  ];
  assert.ok(files.length > 10);
  assert.deepEqual(files.filter((file) => !existsSync(path.join(root, file))), []);
});
