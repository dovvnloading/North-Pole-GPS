import { readFile, readdir, stat } from "node:fs/promises";
import { resolve, relative, posix } from "node:path";
import { gzipSync } from "node:zlib";

const root = resolve("dist");
const LIMIT = 5_000_000;
const TEXT = /\.(?:html|js|mjs|css|json|svg|txt|xml|webmanifest|md)$/i;
const files = [];

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    const absolute = resolve(directory, entry.name);
    if (entry.isSymbolicLink())
      throw new Error(
        `Distribution contains a symlink: ${relative(root, absolute)}`,
      );
    if (entry.isDirectory()) await walk(absolute);
    else if (entry.isFile()) {
      const data = await readFile(absolute);
      const name = relative(root, absolute).split("\\").join("/");
      const isText = TEXT.test(name) || name === "LICENSE";
      files.push({
        name,
        raw: data.length,
        transfer: isText ? gzipSync(data, { level: 9 }).length : data.length,
        data,
      });
    }
  }
}

try {
  if (!(await stat(resolve(root, "index.html"))).isFile())
    throw new Error("dist/index.html is missing. Run npm run build first.");
  await walk(root);
  const byName = new Map(files.map((file) => [file.name, file]));
  const entryFiles = new Set(["index.html"]);
  const index = byName.get("index.html").data.toString("utf8");

  function resolveAsset(value, from = "index.html") {
    if (/^(?:data:|https?:|\/\/|#)/i.test(value)) return null;
    const clean = value.split(/[?#]/, 1)[0];
    if (clean.includes("/assets/"))
      return clean.slice(clean.indexOf("/assets/") + 1);
    return posix.normalize(
      posix.join(posix.dirname(from), clean.replace(/^\//, "")),
    );
  }
  for (const match of index.matchAll(/(?:src|href)=["']([^"']+)["']/g)) {
    const name = resolveAsset(match[1]);
    if (name && byName.has(name)) entryFiles.add(name);
  }
  for (const name of [...entryFiles]) {
    if (!name.endsWith(".css")) continue;
    const css = byName.get(name).data.toString("utf8");
    for (const match of css.matchAll(/url\(\s*["']?([^\s"')]+)["']?\s*\)/g)) {
      const asset = resolveAsset(match[1], name);
      if (asset && byName.has(asset)) entryFiles.add(asset);
    }
  }
  const raw = files.reduce((sum, file) => sum + file.raw, 0);
  const compressed = files.reduce((sum, file) => sum + file.transfer, 0);
  const essential = [...entryFiles].reduce(
    (sum, name) => sum + byName.get(name).transfer,
    0,
  );
  const kb = (value) => `${(value / 1000).toFixed(1)} KB`;
  console.log("SleighSignal production asset budget");
  console.log(
    "File".padEnd(66) + "Raw".padStart(12) + "Gzip / binary".padStart(17),
  );
  for (const file of files.sort((a, b) => b.transfer - a.transfer)) {
    console.log(
      file.name.padEnd(66) +
        kb(file.raw).padStart(12) +
        kb(file.transfer).padStart(17),
    );
  }
  console.log(
    `\nPublished distribution: ${kb(raw)} / ${kb(LIMIT)} (${files.length} files)`,
  );
  console.log(
    `HTML-linked files + CSS font/image references: ${kb(essential)}`,
  );
  console.log(
    `All assets, including lazy experiences: ${kb(compressed)} compressed estimate`,
  );
  console.log(
    "Text uses gzip level 9; already-compressed binary assets use their actual bytes.",
  );
  console.log(
    "This is a reproducible size estimate, not a browser/network measurement. Lazy imports and browser font selection change actual first-visit transfer.",
  );
  if (raw > LIMIT)
    throw new Error(
      `Distribution exceeds the ${LIMIT.toLocaleString("en-US")}-byte limit by ${(raw - LIMIT).toLocaleString("en-US")} bytes.`,
    );
  console.log("PASS: published distribution is below 5 MB.");
} catch (error) {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
