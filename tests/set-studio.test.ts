import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { Box3, Mesh, Vector3 } from "three";
import { lampLink, leaveLampLink, previewOf, shadesFor, studioAsset } from "../client/src/components/shop/lampPreviews";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import valentine from "../server/db/valentine.json";
import raksti from "../server/db/raksti.json";
import orbita from "../server/db/orbita.json";
import pack from "../server/db/daugavpils.json";
import seed from "../server/db/baltic-relief.json";
import {
  studioSchema,
  storefrontStudio,
  storefrontProduct,
  quote,
  resolveLine,
  firstLine,
  availablePresets,
  languages,
  setSchema,
} from "../shared/setStudio";

const s = studioSchema.parse(seed);
test("direct lamp links remember the base, shade and light without replacing order links", () => {
  const base = s.pieces.find((piece) => piece.id === "40_Prizma_Modern")!;
  const href = "https://trosheen.shop/constructor?piece=39_Rita_Classic&lang=lv";
  const lit = new URL(lampLink(href, base, "Daina", true)!);
  assert.equal(lit.searchParams.get("piece"), base.id);
  assert.equal(lit.searchParams.get("shade"), "Daina");
  assert.equal(lit.searchParams.get("light"), "1");
  assert.equal(lit.searchParams.get("lang"), "lv");
  assert.equal(new URL(lampLink(lit.href, base, "Plusma", false)!).searchParams.has("light"), false);
  for (const suffix of ["&edit=123", "&set=bloom", "&piece=elsewhere&edit="])
    assert.equal(lampLink(href + suffix, base, "Daina", true), undefined);
  assert.equal(lampLink(href, base, "missing", true), undefined);
  assert.equal(lampLink(href, { ...base, model: "/custom.glb" }, "Daina", true), undefined);
  assert.equal(lampLink(href.replace("39_Rita_Classic", "48_Daugavpils"), base, "Liva", true), undefined);
});
test("returning to the set clears only the active direct lamp preview", () => {
  const lamp = s.pieces.find((piece) => piece.id === "40_Prizma_Modern")!;
  const href = "https://trosheen.shop/constructor?piece=40_Prizma_Modern&shade=Skautne&lang=ru&light=1";
  assert.equal(leaveLampLink(href + "#saturs", lamp), "https://trosheen.shop/constructor?lang=ru#saturs");
  assert.equal(leaveLampLink("https://trosheen.shop/constructor?piece=40_Prizma_Modern", lamp), "https://trosheen.shop/constructor");
  for (const suffix of ["&edit=123", "&set=bloom", "&edit="])
    assert.equal(leaveLampLink(href + suffix, lamp), undefined);
  assert.equal(leaveLampLink(href.replace(lamp.id, "39_Rita_Classic"), lamp), undefined);
  assert.equal(leaveLampLink(href, { ...lamp, model: "/custom.glb" }), undefined);
  assert.equal(leaveLampLink(href, { ...lamp, preview: false }), undefined);
  assert.equal(leaveLampLink(href), undefined);
});
test("all collection models decode with indexed geometry and unit-length master normals", async () => {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const models = new Set(
    [seed, pack, valentine, raksti, orbita].flatMap((c) => c.pieces.map((p) => p.model)),
  );
  assert.equal(models.size, 73);
  for (const piece of s.pieces)
    for (const shade of shadesFor(piece)) models.add(shade.model);
  assert.equal(models.size, 79);
  for (const model of models) {
    const data = readFileSync("client/public" + model);
    const { scene } = await loader.parseAsync(Uint8Array.from(data).buffer, "");
    let triangles = 0;
    scene.traverse((node) => {
      if (!(node instanceof Mesh)) return;
      const { index, attributes: { position, normal, color } } = node.geometry;
      assert.ok(index && index.count % 3 === 0, model);
      assert.equal(node.userData.trosheenVisibility, true, model);
      assert.equal(color?.count, position.count, model);
      assert.equal(normal?.count, position.count, model);
      for (let i = 0; i < normal.count; i++) {
        const length = Math.hypot(normal.getX(i), normal.getY(i), normal.getZ(i));
        if (Math.abs(length - 1) > 0.001 || !Number.isFinite(length)) assert.fail(model);
      }
      for (let i = 0; i < index.count; i++) {
        if (index.getX(i) >= position.count) assert.fail(model);
      }
      triangles += index.count / 3;
    });
    assert.ok(triangles > 0, model);
    if (model.endsWith("/26_Lilija_Classic.glb")) assert.ok(triangles > 100000);
  }
});
test("both 5 V bases show four fitted shades without changing the product or enabling purchase", async () => {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const all = new Set<string>();
  const original = JSON.stringify(s);
  for (const p of s.pieces.filter((piece) => piece.preview)) {
    const shades = shadesFor(p);
    assert.deepEqual(shades.map(v => v.name), ["Līva", "Daina", "Plūsma", "Šķautne"]);
    assert.equal(shades.filter(v => v.style === "classicShade").length, 2);
    assert.equal(shades.filter(v => v.style === "modernShade").length, 2);
    assert.equal(previewOf(p, "unknown"), p);
    for (const shade of shades) {
      const variant = previewOf(p, shade.id)!;
      assert.equal(variant.model, shade.model);
      assert.equal(variant.preview, true);
      assert.equal(variant.id, p.id);
      assert.deepEqual(variant.size, shade.size);
      assert.equal(variant.image, variant.model.replace(/\.glb$/, ".webp"));
      assert.ok(studioAsset(variant.model).startsWith(variant.model + "?surface="));
      all.add(variant.model);
      const data = readFileSync("client/public" + variant.model);
      const { scene } = await loader.parseAsync(Uint8Array.from(data).buffer, "");
      const shell = scene.getObjectByName("shade");
      assert.ok(shell instanceof Mesh);
      const seatY = p.id === "39_Rita_Classic" ? 42 : 34;
      assert.equal(shell.position.y, seatY);
      const bounds = new Box3().setFromObject(scene, true);
      const size = bounds.getSize(new Vector3());
      assert.ok(Math.abs(bounds.min.y) < .001);
      for (const [index, measured] of [size.x, size.z, size.y].entries())
        assert.ok(Math.abs(measured - shade.size[index]) < .2, variant.model);
      for (const image of [variant.image, variant.image.replace(".webp", "_lit.webp")]) {
        const bytes = readFileSync("client/public" + image);
        assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
      }
    }
    const custom = { ...p, model: "/uploads/workshop.glb" };
    assert.deepEqual(shadesFor(custom), []);
    assert.equal(previewOf(custom, "Daina"), custom);
    assert.equal(studioAsset(custom.model), custom.model);
    assert.deepEqual(shadesFor({ ...p, preview: false }), []);
  }
  assert.equal(all.size, 8);
  assert.equal(JSON.stringify(s), original);
});
const sample = { lines: s.presets[0].lines, note: "For Anna", revision: 0, cents: 6000 };
test("temporary zero prices keep the price list intact and still validate set choices", () => {
  const source = studioSchema.parse({ ...s, zeroPrices: true });
  const original = JSON.stringify(source);
  const view = storefrontStudio(source);
  for (const key of ["pieces", "finishes", "waxes", "scents"] as const) {
    assert.ok(view[key].every((o) => o.cents === 0));
  }
  const product = { price: "15.00" };
  assert.equal(storefrontProduct(product, true).price, "0.00");
  assert.equal(storefrontProduct(product, false).price, "15.00");
  const selection = setSchema.parse({ ...sample, cents: 0 });
  assert.equal(quote(source, selection)?.unitPrice, 0);
  assert.equal(quote(view, selection)?.unitPrice, 0);
  assert.equal(quote(source, sample), undefined);
  assert.equal(quote(source, { ...selection, revision: 42 }), undefined);
  assert.equal(quote(source, { ...selection, lines: [{ ...sample.lines[0], finish: "missing" }] }), undefined);
  assert.equal(JSON.stringify(source), original);
  const restored = storefrontStudio({ ...source, zeroPrices: false });
  assert.equal(quote(restored, selection), undefined);
  assert.equal(quote(restored, sample)?.unitPrice, 60);
});
test("55 unique, localized pieces, real assets and nine finishes", () => {
  assert.equal(s.pieces.length, 55);
  assert.equal(s.finishes.length, 9);
  assert.equal(s.pieces.filter((p) => p.preview).length, 2);
  for (const p of s.pieces) {
    for (const l of languages) assert.ok(p.detail[l] && p.name[l]);
    const glb = readFileSync("client/public" + p.model);
    assert.equal(glb.toString("ascii", 0, 4), "glTF");
    assert.equal(glb.readUInt32LE(8), glb.length);
    assert.ok(existsSync("client/public" + p.image));
    for (const f of s.finishes) {
      const line = firstLine(s, p, f.id);
      assert.equal(Boolean(resolveLine(s, line)), !p.preview);
    }
  }
  assert.equal(s.finishes.find((f) => f.id === "malachite")?.texture, "plain");
  for (const preset of s.presets) assert.ok(existsSync("client/public" + preset.image));
  assert.equal(availablePresets(s).length, 3);
});
test("server quote includes all pieces and rejects missing, stale or altered options", () => {
  const value = quote(s, setSchema.parse(sample));
  assert.equal(value?.unitPrice, 60);
  assert.match(value!.variant, /Soy wax · Unscented/);
  assert.match(value!.variant, /For Anna/);
  const [v, c, h] = sample.lines;
  for (const lines of [
    [],
    [...Array(9).fill(v)],
    [{ ...v, wax: "bee" }, c, h],
    [c, { ...v, finish: "old" }, h],
    [v, { ...c, wax: undefined }, h],
    [v, { ...c, scent: "retired" }, h],
  ]) {
    assert.equal(quote(s, { ...sample, lines }), undefined);
  }
  for (const change of [{ revision: 3 }, { cents: 5 }])
    assert.equal(quote(s, { ...sample, ...change }), undefined);
  for (const key of ["pieces", "finishes", "waxes", "scents"] as const) {
    const config = structuredClone(s);
    config[key].forEach((o) => (o.active = false));
    assert.equal(quote(config, sample), undefined);
    assert.ok(availablePresets(config).length < 3);
  }
  assert.equal(quote({ ...s, enabled: false }, sample), undefined);
  assert.equal(quote({ ...s, max: 2 }, sample), undefined);
  assert.equal(quote({ ...s, min: 4 }, sample), undefined);
});
test("price modifiers, combination limits and multiple identical pieces", () => {
  const cfg = structuredClone(s);
  const c = { ...sample.lines[1], wax: "bee", scent: "pine", finish: "gold" };
  assert.equal(quote(cfg, { ...sample, lines: [c, c], cents: 5000 })?.unitPrice, 50);
  const p = cfg.pieces.find((p) => p.id === c.piece)!;
  p.scents = ["none"];
  assert.equal(resolveLine(cfg, c), undefined);
  p.scents = [];
  p.waxes = ["soy"];
  assert.equal(resolveLine(cfg, c), undefined);
  p.waxes = [];
  p.finishes = ["natural-white"];
  assert.equal(resolveLine(cfg, c), undefined);
});

for (const collection of [pack, valentine, raksti, orbita]) {
  const id = collection.presets[0].id;
  test(id + " has matching deck positions and a multilingual, quotable preset", () => {
    const full = studioSchema.parse({
      ...seed,
      finishes: [...seed.finishes, ...raksti.finishes, ...orbita.finishes],
      pieces: [...seed.pieces, ...pack.pieces, ...valentine.pieces, ...raksti.pieces, ...orbita.pieces],
      presets: [...seed.presets, ...pack.presets, ...valentine.presets, ...raksti.presets, ...orbita.presets],
    });
    const preset = availablePresets(full).find((p) => p.id === id)!;
    const [tray, ...items] = collection.pieces;
    assert.equal(tray.seats.length, items.length);
    assert.deepEqual(tray.fits, items.map((item) => item.id));
    assert.deepEqual(preset.lines.map((l) => l.piece), collection.pieces.map((p) => p.id));
    const cents = collection.pieces.length === 4 ? 8200 : 9200;
    assert.equal(quote(full, { ...sample, lines: preset.lines, cents })?.unitPrice, cents / 100);
    for (const p of collection.pieces) {
      for (const l of languages) assert.ok(p.detail[l] && p.name[l] && preset.name[l]);
      const glb = readFileSync("client/public" + p.model);
      assert.equal(glb.readUInt32LE(8), glb.length);
      assert.ok(existsSync("client/public" + p.image));
    }
    assert.ok(existsSync("client/public" + preset.image));
  });
}
