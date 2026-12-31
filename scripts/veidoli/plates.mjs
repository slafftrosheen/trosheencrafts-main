// Refresh the catalogue with the same renderer, shade variants and placement
// logic as the website. Playwright is only needed to regenerate these assets.
import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import sharp from "sharp";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const root = fileURLToPath(new URL("../../", import.meta.url));
const shop = path.join(root, "client/src/components/shop");
const packs = ["baltic-relief", "daugavpils", "valentine", "raksti", "orbita", "veidoli"]
  .map(name => require(path.join(root, "server/db", name + ".json")));
const catalogue = {
  ...packs[0],
  pieces: packs.flatMap(p => p.pieces),
  presets: packs.flatMap(p => p.presets || []),
  finishes: packs.flatMap(p => p.finishes || []),
};
const lamps = require(path.join(shop, "lampViews.json"));
const angles = {
  raksti: [-1.6, -1.65], orbita: [-1.6, -1.05], valentine: [-.75, -1.35], daugavpils: [-.14, -1.3],
  river: [-.6, -.6], dusk: [-.12, -.9], bloom: [-.45, -.58],
};

const requested = process.argv.slice(2);
const save = requested.includes("--write");
const ids = requested.filter(id => id !== "--write");
const items = [...catalogue.pieces, ...catalogue.presets];
if (!ids.length || ids.some(id => id !== "--all" && !items.some(p => p.id === id)))
  throw Error("Specify a catalogue ID, several IDs or --all. Add --write to replace the bundled WebPs.");
const jobs = items.filter(p => ids.includes("--all") || ids.includes(p.id)).flatMap(p => {
  const orbit = angles[p.id];
  const shots = lamps[p.id]?.flatMap(option => [false, true].map(lit => ({
    id: p.id, shade: option.id, lit, image: lit ? option.image.replace(".webp", "_lit.webp") : option.image,
  })));
  return shots ?? [{ id: p.id, image: p.image, orbit, set: Boolean(p.lines) }];
});

const bundle = await build({
  bundle: true, write: false, format: "iife",
  stdin: {
    resolveDir: shop,
    contents: `
      import { createViewer } from "./castViewer";
      import { previewFinishes, previewFinishId } from "./castFinish";
      import { previewOf } from "./lampPreviews";
      import { arrangeSet, resolveLine } from "../../../../shared/setStudio";

      window.prepare = (s) => {
        const holder = document.body;
        const viewer = createViewer(holder, document.createElement('div'), () => {}, "contact");
        window.closeViewer = () => viewer.dispose();
        window.render = async ({ id, shade, lit, orbit }, zoom) => {
          const preset = s.presets.find(pr => pr.id === id);
          const lines = preset ? arrangeSet(s, preset.lines) : [];
          const parts = lines.map(line => resolveLine(s, line));
          if (!preset) {
            const p = previewOf(s.pieces.find(item => item.id === id), shade);
            const f = previewFinishes(s,p).find(a => a.id === previewFinishId(s,p));
            parts.push({ p, f, cents: 0 });
          }
          // A preset can contain a wax selection. Keep the catalogue plate
          // empty even then. The interactive viewer controls its own examples.
          await viewer.show(parts, !!lit, lines, undefined, parts.map(() => false));
          viewer.reset();
          if (orbit) viewer.orbit(...orbit);
          if (zoom < 1) viewer.zoom(zoom);
          viewer.draw();
          return holder.querySelector("canvas").toDataURL();
        };
      };
    `,
  },
});

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  args: ["--enable-unsafe-swiftshader", "--use-angle=swiftshader"],
});
try {
  for (const sets of [false, true]) {
    const group = jobs.filter(job => Boolean(job.set) === sets);
    if (!group.length) continue;
    const page = await browser.newPage({ viewport: { width: 774, height: 696 }, deviceScaleFactor: 1.8 });
    const errors = [];
    page.on("pageerror", e => errors.push(e.message));
    page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
    // The browser is offline. Only the bundled models and textures are served.
    await page.route("**/*", route => {
      const url = new URL(route.request().url());
      if (url.origin !== "https://studio.invalid") return route.abort();
      if (url.pathname === "/") return route.fulfill({
        contentType: "text/html", body: "<!doctype html><body style='margin:0;height:100vh'></body>",
      });
      if (!/^\/sets\/[\w/-]+\.(glb|png|webp)$/.test(url.pathname)) return route.abort();
      return route.fulfill({ path: path.join(root, "client/public", url.pathname) });
    });
    await page.goto("https://studio.invalid/");
    await page.addScriptTag({ content: bundle.outputFiles[0].text });
    await page.evaluate(data => window.prepare(data), catalogue);
    for (const job of group) {
      if (!/^\/sets\/[\w/-]+\.webp$/.test(job.image)) throw Error(job.image);
      let result;
      for (const zoom of [1, .84, .68]) {
        const uri = await page.evaluate(([o, z]) => window.render(o, z), [job, zoom]);
        if (errors.length) throw Error(errors.join("\n"));
        const image = sharp(Buffer.from(uri.split(",")[1], "base64"));
        const { width, height } = await image.metadata();
        const { data, info } = await image.trim({ threshold: 8 }).png().toBuffer({ resolveWithObject: true });
        const left = -info.trimOffsetLeft, top = -info.trimOffsetTop;
        if (Math.min(left, top, width - info.width - left, height - info.height - top) < 3) continue;
        result = await sharp(data).resize(900, 720, { fit: "contain", background: "#0000" })
          .webp({ quality: 92, alphaQuality: 98, effort: 5 }).toBuffer();
        break;
      }
      if (!result || result.length < 5000) throw Error("Empty or cropped image for " + job.id);
      const file = path.join(root, save ? "client/public" : ".cache/plates", job.image);
      await mkdir(path.dirname(file), { recursive: true });
      await writeFile(file, result);
      console.log(path.relative(root, file), result.length);
    }
    await page.evaluate(() => window.closeViewer());
    await page.close();
  }
} finally {
  await browser.close();
}
