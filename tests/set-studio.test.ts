import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import { once } from "node:events";
import { resolve } from "node:path";
import express from "express";
import { storefrontAssets } from "../server/middleware/storefrontAssets";
import sharp from "sharp";
import { Box3, BoxGeometry, Group, Mesh, Raycaster, Texture, Vector3 } from "three";
import { adjustProp } from "../client/src/components/shop/castViewer";
import { examples } from "../shared/studioDisplay";
import { studioFiles } from "../client/src/components/admin/StudioLibrary";
import { words } from "../client/src/lib/studioWords";
import { exampleAvailable, exampleFor, exampleLabel, pieceSubtitle, purpose } from "../client/src/components/shop/atelier";
import { basketImage, editorialPhotoOf, featuredPieces, featuredSets, smallThumbnail } from "../client/src/components/shop/catalogueImages";
import { buildExample, printSource } from "../client/src/components/shop/castProps";
import { lampLink, leaveLampLink, previewOf, shadesFor, studioAsset } from "../client/src/components/shop/lampPreviews";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import valentine from "../server/db/valentine.json";
import raksti from "../server/db/raksti.json";
import { editionPieces, matchesPiece } from "../client/src/components/shop/pieceSearch";
import { workshopPhotos } from "../client/src/components/shop/workshopPhotos";
import { antiqueBronze, graphite, previewFinishId, previewFinishes } from "../client/src/components/shop/castFinish";
import veidoli from "../server/db/veidoli.json";
import orbita from "../server/db/orbita.json";
import pack from "../server/db/daugavpils.json";
import seed from "../server/db/baltic-relief.json";
import { displayBase, geometryId } from "../client/src/components/shop/displayBases";
import { moveLine, replaceLine, trayLayout, validLayout, withoutLine, withDefaults } from "../shared/trayPlacement";
import { describeSet, arrangeSet, type Line, type Piece } from "../shared/setStudio";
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
test("the public copy editor has defaults for every studio translation in all five languages", () => {
  for (const [key, translations] of Object.entries(words)) {
    assert.match("v4.studio." + key, /^[A-Za-z][A-Za-z0-9_.-]{1,100}$/);
    for (const l of languages) assert.ok(translations[l]?.trim(), key + " · " + l);
  }
});
const catalogue = studioSchema.parse({
  ...seed,
  pieces: [...seed.pieces, ...pack.pieces, ...valentine.pieces, ...raksti.pieces, ...orbita.pieces, ...veidoli.pieces],
  presets: [...seed.presets, ...pack.presets, ...valentine.presets, ...raksti.presets, ...orbita.presets],
});
test("public shop media load concurrently without the session store, including 3D range requests", async t => {
  const app = express();
  app.use(storefrontAssets(resolve("client/public")));
  let sessions = 0;
  app.use((_req, res) => {
    sessions++;
    res.sendStatus(503);
  });
  const server = app.listen(0, "127.0.0.1");
  t.after(() => { server.close(); server.closeAllConnections(); });
  await once(server, "listening");
  const address = server.address();
  assert(address && typeof address !== "string");
  const base = "http://127.0.0.1:" + address.port;
  const paths = ["/sets/42_Sils_Gift.webp", "/editorial/76_Plivurs-sm.webp", "/atelier/card-forest.webp"];
  await Promise.all(Array.from({ length: 24 }, async (_, i) => {
    const path = paths[i % paths.length];
    const response = await fetch(base + studioAsset(path));
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("set-cookie"), null);
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), readFileSync("client/public" + path));
  }));
  const model = await fetch(base + "/sets/42_Sils_Gift.glb", { headers: { Range: "bytes=0-3" } });
  assert.equal(model.status, 206);
  assert.equal(await model.text(), "glTF");
  assert.equal((await fetch(base + paths[0], { method: "HEAD" })).status, 200);
  assert.equal((await fetch(base + "/atelier/removed.webp")).status, 404);
  assert.equal(sessions, 0);
  for (const path of ["/", "/shop", "/api/constructor-options", "/api/upload/file.webp", "/index.html"]) {
    assert.equal((await fetch(base + path)).status, 503);
  }
  assert.equal((await fetch(base + paths[0], { method: "POST" })).status, 503);
  assert.equal(sessions, 6);
});

test("shop thumbnails and restored baskets use model images and every piece has a named example", () => {
  const sources = [...catalogue.pieces, ...catalogue.presets];
  assert.equal(catalogue.pieces.length, 90);
  assert.equal(catalogue.presets.length, 7);
  for (const item of sources) {
    const src = studioAsset(item.image);
    assert.ok(src.startsWith("/sets/"));
    assert.equal(smallThumbnail(item.image), item.image.replace("/sets/", "/sets/small/"));
    assert.equal(basketImage(item.image, catalogue), src);
    assert.equal(basketImage("/atelier/" + item.id + "-sm.webp", catalogue), src);
    assert.equal(basketImage("/atelier/" + item.id + ".webp", catalogue), src);
    assert.equal(editorialPhotoOf({ ...item, image: "/uploads/workshop.webp" }), undefined);
    if (!("model" in item)) continue;
    assert.equal(item.image, item.model.replace(/\.glb$/, ".webp"));
    const picked = exampleFor(item);
    assert.ok(picked, item.id);
    for (const lang of languages) {
      assert.ok(pieceSubtitle(item, lang));
      assert.ok(purpose(item, lang));
      if (picked !== "lamp") assert.ok(exampleLabel(item, lang), item.id + " " + lang);
    }
    const custom = { ...item, model: "/uploads/replacement.glb" };
    assert.equal(exampleFor(custom), undefined);
    assert.equal(exampleAvailable(custom, false, false), false);
    assert.equal(editorialPhotoOf(custom), undefined);
  }
  assert.equal(basketImage("/uploads/handmade.webp"), "/uploads/handmade.webp");
  assert.equal(smallThumbnail("/uploads/handmade.webp"), undefined);
  assert.equal(smallThumbnail("/editorial/care.webp"), undefined);
  assert.equal(basketImage("/atelier/retired-sm.webp", catalogue), undefined);
});

test("only the featured selection has responsive empty-product photography", async () => {
  const sources = [...catalogue.pieces, ...catalogue.presets].filter(editorialPhotoOf);
  assert.deepEqual(sources.map(item => item.id).sort(), [...featuredPieces, ...featuredSets].sort());
  assert.equal(sources.length, 9);
  for (const [file, width] of [["care.webp", 1380], ["care-sm.webp", 660]] as const) {
    const meta = await sharp("client/public/editorial/" + file).metadata();
    assert.equal(meta.width, width);
    assert.equal(meta.height, width * 2 / 3);
  }
  for (const item of sources) {
    const src = editorialPhotoOf(item);
    assert.equal(src, "/editorial/" + item.id);
    for (const suffix of [".webp", "-sm.webp"]) {
      const meta = await sharp("client/public" + src + suffix).metadata();
      const small = suffix.startsWith("-");
      const piece = "model" in item;
      assert.equal(meta.format, "webp");
      assert.equal(meta.width, piece ? (small ? 460 : 920) : (small ? 660 : 1380), item.id);
      assert.ok(Math.abs(meta.width! / meta.height! - (piece ? 1 : 1.5)) < .05, item.id);
    }
  }
});

test("in-use props fit the catalogue roles and stay out of occupied tray seats and quotes", () => {
  const prints = new Set<string>();
  const texture = new Texture();
  let extra = 0;
  for (const piece of catalogue.pieces) {
    const saved = JSON.stringify(piece);
    const role = exampleFor(piece)!;
    if (role === "card" || role === "ringCard") {
      const src = printSource(piece.id);
      assert.ok(existsSync("client/public" + src));
      prints.add(src);
    }
    if (role === "tray" || role === "trough") {
      assert.ok(exampleAvailable(piece, false, false));
      assert.equal(exampleAvailable(piece, true, false), false);
    }
    if (role === "bust" || role === "lid") assert.equal(exampleAvailable(piece, false, true), false);
    if (role === "wax" || role === "lamp" || role === "lid") continue;
    const model = buildExample(piece, false, texture);
    assert.ok(model?.children.length, piece.id);
    const bounds = new Box3().setFromObject(model!);
    assert.ok(!bounds.isEmpty() && Number.isFinite(bounds.max.length()), piece.id);
    assert.ok(model!.children.every(m => m instanceof Mesh && m.userData.stylingProp));
    assert.equal(JSON.stringify(piece), saved);
    extra++;
  }
  assert.equal(prints.size, 3);
  assert.equal(extra, 79);
  const ids = (term: string) => catalogue.pieces.filter(p => matchesPiece(p, term, "en")).map(p => p.id);
  assert.deepEqual(ids("vilnis dish"), ["14_Vilnis_Classic", "14_Vilnis_Modern"]);
  assert.deepEqual(ids("vilnis phone"), ["65_Vilnis"]);
  assert.ok(ids("photo").includes("55_Apskaviens"));
});

test("prints and folded napkins sit inside the actual slots of both holder styles", async () => {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const ray = new Raycaster();
  const texture = new Texture();
  let count = 0;
  for (const piece of catalogue.pieces) {
    const role = exampleFor(piece);
    if (role !== "card" && role !== "ringCard" && role !== "napkins") continue;
    const bytes = readFileSync("client/public" + piece.model);
    const { scene } = await loader.parseAsync(Uint8Array.from(bytes).buffer, "");
    scene.updateMatrixWorld(true);
    function surface(z: number) {
      ray.set(new Vector3(0, 180, z), new Vector3(0, -1, 0));
      const hit = ray.intersectObject(scene)[0];
      assert.ok(hit, piece.id);
      return hit.point.y;
    }
    // The paper is the widest component, including on the ring dishes.
    const example = buildExample(piece, false, texture)!;
    const width = (box: Box3) => box.max.x - box.min.x;
    const paper = example.children.map(m => new Box3().setFromObject(m)).sort((a, b) => width(b) - width(a))[0];
    const z = paper.getCenter(new Vector3()).z;
    const floor = surface(z);
    const offset = role === "napkins" ? 17 : 2;
    assert.ok(surface(z + offset) > floor + 5 && surface(z - offset) > floor + 5, piece.id);
    if (role === "napkins") {
      const mesh = example.children[0] as Mesh;
      const vertices = mesh.geometry.getAttribute("position");
      let base = Infinity;
      for (let i = 0; i < vertices.count; i++) {
        if (Math.abs(vertices.getX(i)) < 45) base = Math.min(base, vertices.getY(i));
      }
      assert.ok(Math.abs(base - floor) < .1, piece.id);
    } else {
      assert.ok(Math.abs(paper.min.y - floor) < .1, piece.id);
    }
    count++;
  }
  assert.equal(count, 9);
});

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
test("Veidoli previews keep the order and lamp controls separate", () => {
  const full = studioSchema.parse({
    ...seed, pieces: [...seed.pieces, ...veidoli.pieces],
  });
  const displays = full.pieces.filter(p => p.collection === "Veidoli");
  assert.equal(displays.length, 17);
  assert.deepEqual(displays.filter(p => p.candle).map(p => p.id), ["76_Plivurs", "82_Skaviens"]);
  for (const piece of displays) {
    assert.ok(piece.active && piece.preview && !piece.cents);
    if (piece.candle) {
      assert.equal(piece.group, "light");
      assert.ok(piece.waxRadius * 2 < Math.min(...piece.size.slice(0, 2)));
      assert.ok(piece.waxLevel > 0 && piece.waxLevel < piece.size[2]);
      assert.ok(matchesPiece(piece, "candle", "en"));
    }
    assert.deepEqual(shadesFor(piece), []);
    assert.deepEqual(previewOf(piece, "Daina"), piece);
    assert.equal(resolveLine(full, firstLine(full, piece)), undefined);
    const link = "https://trosheen.shop/constructor?piece=" + piece.id + "&lang=lv";
    assert.equal(leaveLampLink(link, piece), "https://trosheen.shop/constructor?lang=lv");
    assert.equal(leaveLampLink(link + "&edit=123", piece), undefined);
    for (const language of languages) {
      assert.ok(matchesPiece(piece, "veidoli", language));
      assert.ok(piece.detail[language] && piece.name[language]);
    }
  }
  // In Latvian, "pušķis" is also a bunch of dried grasses in the Moon description.
  for (const term of ["Puskis", "Pušķis"])
    assert.deepEqual(displays.filter(p => matchesPiece(p, term, "lv")).map(p => p.id), ["71_Meness", "79_Puskis"]);
  for (const term of ["79_Puskis", "Girl with roses"])
    assert.deepEqual(displays.filter(p => matchesPiece(p, term, "lv")).map(p => p.id), ["79_Puskis"]);
});
test("the workshop samples are limited to their original preview pieces and excluded from quotes", () => {
  const full = studioSchema.parse({ ...seed, pieces: [...seed.pieces, ...veidoli.pieces] });
  const hands = full.pieces.find(p => p.id === "82_Skaviens")!;
  const face = full.pieces.find(p => p.id === "76_Plivurs")!;
  assert.ok(matchesPiece(hands, "fingers", "en"));
  for (const term of ["Skāviens", "skaviens", "82_Skaviens"]) {
    assert.deepEqual(full.pieces.filter(p => matchesPiece(p, term, "en")).map(p => p.id), [hands.id]);
  }
  assert.equal(previewFinishId(full, hands), antiqueBronze.id);
  assert.equal(previewFinishId(full, face), "natural-white");
  assert.ok(previewFinishes(full, face).includes(antiqueBronze));
  assert.ok(!previewFinishes(full, face).includes(graphite));
  assert.ok(previewFinishes(full, hands).includes(graphite));
  assert.ok(!previewFinishes(full, { ...hands, model: "/custom.glb" }).includes(graphite));
  assert.ok(!previewFinishes(full, { ...face, preview: false }).includes(antiqueBronze));
  assert.ok(!previewFinishes(full, { ...hands, finishes: ["black"] }).includes(antiqueBronze));
  for (const extra of [antiqueBronze, graphite]) {
    assert.equal(resolveLine(full, { ...firstLine(full, full.pieces[0]), finish: extra.id }), undefined);
  }
  const edition = editionPieces(full.pieces, "Veidoli");
  assert.deepEqual(edition.slice(0, 2).map(p => p.id), [face.id, hands.id]);
  assert.deepEqual(editionPieces([{ ...face, active: false }, hands], "Veidoli"), [hands]);
  for (const piece of edition) {
    const photos = workshopPhotos(piece);
    assert.equal(photos.length, piece.candle ? 2 : 0);
    for (const photo of photos) {
      assert.ok(previewFinishes(full, piece).some(f => f.id === photo.finish));
      const bytes = readFileSync("client/public" + photo.src);
      assert.match(photo.src, /\.jpg$/);
      assert.equal(bytes.readUInt16BE(0), 0xffd8);
      assert.equal(bytes.readUInt16BE(bytes.length - 2), 0xffd9);
    }
    assert.deepEqual(workshopPhotos({ ...piece, model: "/custom.glb" }), []);
    assert.deepEqual(workshopPhotos({ ...piece, preview: false }), []);
  }
});

test("the mineral relief is neutral and the catalogue has transparent thumbnails for each view", async () => {
  const relief = sharp("client/public/sets/mineral.webp");
  const tile = await relief.metadata();
  assert.equal(tile.width, tile.height);
  assert.equal(tile.channels, 3);
  // Both slope axes must be centred and all channels need actual variation.
  // An off-centre map makes one side of every cast appear artificially lit.
  for (const channel of (await relief.stats()).channels) {
    assert.ok(Math.abs(channel.mean - 127.5) < 3);
    assert.ok(channel.stdev > 5);
  }
  const swatch = await sharp("client/public/sets/swatch.webp").metadata();
  assert.ok(swatch.hasAlpha);

  const packs = [seed, pack, valentine, raksti, orbita];
  const thumbnails = new Set([
    ...[...packs, veidoli].flatMap(c => c.pieces.map(p => p.image)),
    ...packs.flatMap(c => c.presets.map(p => p.image)),
    ...s.pieces.flatMap(p => shadesFor(p).flatMap(v => [v.image, v.image.replace(/\.webp$/, "_lit.webp")])),
  ]);
  for (const path of thumbnails) {
    const meta = await sharp("client/public" + path).metadata();
    assert.deepEqual([meta.width, meta.height, meta.format, meta.hasAlpha], [900, 720, "webp", true], path);
  }
});

test("each portrait or hand candle has a closed shell, an open top and a well matching its wax", async () => {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const ray = new Raycaster();
  for (const piece of veidoli.pieces.filter(p => p.candle)) {
    const data = readFileSync("client/public" + piece.model);
    const { scene } = await loader.parseAsync(Uint8Array.from(data).buffer, "");
    const shell = scene.children[0];
    assert.ok(shell instanceof Mesh);
    const index = shell.geometry.getIndex()!;
    const count = shell.geometry.getAttribute("position").count;
    // Every directed edge has exactly one reverse, including at the rolled rim.
    const edges = new Set<number>();
    for (let i = 0; i < index.count; i++) {
      const a = index.getX(i), b = index.getX(i % 3 === 2 ? i - 2 : i + 1);
      assert.notEqual(a, b);
      edges.add(a * count + b);
    }
    assert.equal(edges.size, index.count);
    assert.equal(count - edges.size / 2 + index.count / 3, 2);
    edges.forEach(key => assert.ok(edges.has((key % count) * count + Math.floor(key / count))));
    const centre = new Vector3(0, piece.waxLevel, 0);
    ray.set(centre, new Vector3(0, 1, 0));
    assert.equal(ray.intersectObject(shell).length, 0);
    ray.set(centre, new Vector3(0, -1, 0));
    const base = ray.intersectObject(shell)[0];
    assert.ok(base && base.point.y > 0 && base.point.y < piece.waxLevel);
    for (let i = 0; i < 32; i++) {
      const theta = (i + .5) * Math.PI / 16;
      ray.set(centre, new Vector3(Math.sin(theta), 0, Math.cos(theta)));
      const wall = ray.intersectObject(shell)[0];
      assert.ok(wall && Math.abs(wall.distance - piece.waxRadius) < .1, piece.id);
    }
  }
});
test("all collection models decode with indexed geometry and unit-length master normals", async () => {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const models = new Set(
    [seed, pack, valentine, raksti, orbita, veidoli].flatMap((c) => c.pieces.map((p) => p.model)),
  );
  assert.equal(models.size, 90);
  for (const piece of s.pieces)
    for (const shade of shadesFor(piece)) models.add(shade.model);
  assert.equal(models.size, 96);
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
    const piece = veidoli.pieces.find(p => p.model === model);
    if (piece) {
      const size = new Box3().setFromObject(scene, true).getSize(new Vector3());
      for (const [i, mm] of [size.x, size.z, size.y].entries())
        assert.ok(Math.abs(mm - piece.size[i]) < 0.02, piece.id);
      const paired = ["74_Miers", "78_Sapnis", "79_Puskis"].includes(piece.id);
      assert.equal(scene.children.length, paired ? 2 : 1);
      const cover = readFileSync("client/public" + piece.image);
      assert.equal(cover.toString("ascii", 8, 12), "WEBP");
      assert.ok(cover.length > 5000 && data.length < 2400000, piece.id);
    }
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

const mountedStudio = studioSchema.parse({
  ...seed, min: 1, max: 8,
  finishes: [...seed.finishes, ...raksti.finishes, ...orbita.finishes],
  pieces: [...seed.pieces, ...pack.pieces, ...valentine.pieces, ...raksti.pieces, ...orbita.pieces, ...veidoli.pieces],
  presets: [...seed.presets, ...pack.presets, ...valentine.presets, ...raksti.presets, ...orbita.presets],
});
const byName = (id: string) => mountedStudio.pieces.find((p) => p.id === id)!;
const selectPieces = (...ids: string[]) => ids.map((id) => firstLine(mountedStudio, byName(id)));
const priceLayout = (lines: Line[]) => quote(mountedStudio, {
  revision: mountedStudio.revision, lines, note: "",
  cents: lines.reduce((v, l) => v + (resolveLine(mountedStudio, l)?.cents ?? 0), 0),
});
test("all checked tray points have orderable choices and use physical deck positions", () => {
  let seats = 0, fits = 0, samples = 0, conflicts = 0;
  const byModel = (key: string) => mountedStudio.pieces.find((p) => p.model === "/sets/" + key + ".glb")!;
  const trays = mountedStudio.pieces.filter((p) => p.group === "tray" && !p.preview);
  assert.equal(trays.length, 10);
  for (const tray of trays) {
    const plan = trayLayout(tray)!;
    assert.deepEqual(plan.seats, tray.seats);
    assert.equal(plan.deck, tray.deck);
    assert.ok(!trayLayout({ ...tray, deck: tray.deck + 1 }));
    assert.ok(!trayLayout({ ...tray, model: "/sets/changed.glb" }));
    for (const [seat, keys] of plan.options.entries()) {
      seats++;
      const choices = keys.map(byModel);
      assert.ok(choices.filter((p) => !p.preview).length > 1);
      for (const obj of choices) {
        const lines = selectPieces(tray.id, obj.id);
        lines[1].mount = { tray: 0, seat };
        assert.ok(validLayout([tray, obj], lines));
        if (obj.preview) {
          samples++;
          assert.equal(priceLayout(lines), undefined);
        } else {
          fits++;
          const invoice = priceLayout(lines)!;
          assert.ok(invoice.variant.includes("Spot " + (seat + 1)));
          assert.ok(invoice.variant.includes([...tray.seats[seat], tray.deck].join(", ") + ") mm"));
          assert.equal(invoice.unitPrice, priceLayout(selectPieces(tray.id, obj.id))?.unitPrice);
        }
      }
    }
    for (const [key, list] of Object.entries(plan.conflicts)) {
      const [a, name, b] = key.split("/");
      for (const other of list) {
        const x = byModel(name), y = byModel(other);
        const lines = selectPieces(tray.id, x.id, y.id);
        lines[1].mount = { tray: 0, seat: +a };
        lines[2].mount = { tray: 0, seat: +b };
        assert.equal(validLayout([tray, x, y], lines), false);
        assert.equal(validLayout([tray, y, x], [lines[0], lines[2], lines[1]]), false);
        assert.equal(priceLayout(lines), undefined);
        conflicts++;
      }
    }
  }
  assert.deepEqual([seats, fits, samples, conflicts], [32, 876, 283, 4123]);
});
test("legacy presets retain all original positions and can be reopened after detaching", () => {
  for (const preset of availablePresets(mountedStudio)) {
    const lines = arrangeSet(mountedStudio, preset.lines);
    const tray = byName(lines[0].piece);
    if (!tray.seats.length) continue;
    assert.equal(lines.length, tray.seats.length + 1);
    assert.ok(priceLayout(lines));
    lines.slice(1).forEach((line, seat) => assert.deepEqual(line.mount, { tray: 0, seat }));
    const detached = lines.map((l, i) => i === 1 ? { ...l, mount: null } : l);
    assert.deepEqual(arrangeSet(mountedStudio, JSON.parse(JSON.stringify(detached))), detached);
    assert.equal(priceLayout(detached)?.unitPrice, priceLayout(lines)?.unitPrice);
  }
});
test("two identical trays, object swaps, order edit, tray removal and index changes", () => {
  const input = selectPieces("30_Ovala_Classic", "11_Ausma_Classic", "11_Ausma_Classic", "30_Ovala_Classic", "11_Ausma_Classic");
  const parts: Piece[] = input.map((l) => byName(l.piece));
  const first = withDefaults(parts, input);
  assert.deepEqual(first[4].mount, { tray: 3, seat: 0 });
  const a = moveLine(parts, first, 1, { tray: 3, seat: 0 })!;
  assert.deepEqual(a[1].mount, { tray: 3, seat: 0 });
  assert.deepEqual(a[4].mount, { tray: 0, seat: 0 });
  assert.notDeepEqual(first, a);
  const b = moveLine(parts, a, 2, { tray: 3, seat: 1 })!;
  assert.match(priceLayout(b)!.variant, /Tray #4 \[30_Ovala_Classic\] · Spot 2/);
  const saved = setSchema.parse({ lines: b, cents: 0, note: "", revision: mountedStudio.revision });
  assert.deepEqual(arrangeSet(mountedStudio, saved.lines), b);
  for (const l of languages) assert.ok(describeSet(mountedStudio, b, l).includes("(#4)"));
  const c = withoutLine(b, 0);
  assert.deepEqual(c.map((l) => l.mount), [{ tray: 2, seat: 0 }, { tray: 2, seat: 1 }, null, null]);
  assert.ok(priceLayout(c));
  const d = replaceLine(parts, first, 0, byName("61_Cimds"), selectPieces("61_Cimds")[0]);
  assert.deepEqual(d.slice(0, 3).map((l) => l.mount), [null, null, null]);
  assert.ok(priceLayout(d));
});
test("checkout rejects forged coordinates, bad tray references, duplicate spots and incompatible objects", () => {
  const [tray, item] = selectPieces("30_Ovala_Classic", "11_Ausma_Classic");
  const mount = { tray: 0, seat: 0 };
  const real = { ...item, mount };
  const example = { lines: [tray, real], cents: 0, note: "", revision: mountedStudio.revision };
  for (const bad of [{ ...mount, x: 8 }, { ...mount, seat: 1.5 }, { ...mount, tray: -1 }, { ...mount, seat: 6 }])
    assert.equal(setSchema.safeParse({ ...example, lines: [tray, { ...item, mount: bad }] }).success, false);
  for (const bad of [
    [tray, real, real], [tray, { ...real, mount: { tray: 0, seat: 2 } }],
    [tray, { ...real, mount: { tray: 1, seat: 0 } }], [tray, { ...real, mount: { tray: 5, seat: 0 } }],
    [item, real], [tray, { ...tray, mount }], [tray, { ...selectPieces("27_Loks_Modern")[0], mount }],
  ]) assert.equal(priceLayout(bad), undefined);
});

test("preview mounts are separate from orders and match the GLB node transforms", () => {
  const bases = mountedStudio.pieces.filter((p) => displayBase(p));
  assert.deepEqual(bases.map((p) => p.id), ["68_Celms", "74_Miers", "78_Sapnis", "79_Puskis"]);
  for (const p of bases) {
    const plan = displayBase(p)!;
    for (const key of plan.choices) assert.ok(mountedStudio.pieces.find((o) => geometryId(o) === key));
    assert.equal(trayLayout(p), undefined);
    assert.equal(displayBase({ ...p, preview: false }), undefined);
    assert.equal(displayBase({ ...p, model: "/sets/replacement.glb" }), undefined);
    assert.equal(priceLayout(selectPieces(p.id)), undefined);
    if (!plan.supplied) continue;
    const glb = readFileSync("client/public" + p.model);
    const nodes = JSON.parse(glb.toString("utf8", 20, 20 + glb.readUInt32LE(12))).nodes;
    const [x, y, z] = plan.at;
    assert.deepEqual(nodes.find((n: any) => n.name === "Trosheen_" + plan.supplied).translation, [x, z, y ? -y : 0]);
    assert.equal(nodes.length, 2);
  }
});

test("display settings round-trip independently from line prices and order data", () => {
  const draft = structuredClone(s);
  draft.presentation = {
    examplesOn: false, catalogueOrder: true, featuredCollection: "Spring",
    lighting: { exposure: 105, key: 125, rim: 86, fill: 110, softness: 80, grain: 123, backdrop: "#cfcfcf" },
  };
  draft.finishes[0].surface = { roughness: .36, metalness: .57, grain: 79, textureScale: 140, pattern: "/sets/grain.png" };
  draft.presets[0].display = { yaw: -35, elevation: 25, zoom: 127, editorial: null, rank: 2 };
  const piece = draft.pieces.find(o => o.id === "42_Sils_Gift")!;
  piece.display = {
    prop: { visible: true, scale: 105, x: -1.5, y: 1.2, z: 0, angle: -12, color: "#e5ddc8",
      print: "/atelier/card-forest.webp", label: { en: "Forest print" } },
    subtitle: { en: "Custom holder" }, backdrop: "#d3d5bf", editorial: "/editorial/river.webp",
    photos: [{ src: "/editorial/river.webp", finish: "natural-white" }], rank: 1,
  };
  const edition = studioSchema.parse(JSON.parse(JSON.stringify(draft)));
  assert.deepEqual(edition, draft);
  assert.deepEqual(quote(edition, sample), quote(s, sample));
  assert.equal(quote({ ...edition, zeroPrices: true }, { ...sample, cents: 0 })!.unitPrice, 0);
  assert.equal(pieceSubtitle(piece, "en"), "Custom holder");
  assert.equal(exampleLabel(piece, "en"), "Forest print");
  assert.equal(exampleLabel(piece, "lv"), "Fotogrāfija");
  assert.equal(editorialPhotoOf(piece), "/editorial/river.webp");
  assert.equal(editorialPhotoOf(draft.presets[0]), undefined);
  assert.equal(workshopPhotos(piece)[0].finish, "natural-white");
  assert.deepEqual(basketImage(piece.image, edition), studioAsset(piece.image));
  assert.equal(setSchema.safeParse({ ...sample, display: { price: 0 } }).success, false);
  assert.equal(setSchema.safeParse({ ...sample, lines: [{ ...sample.lines[0], prop: piece.display.prop }] }).success, false);
});

test("model replacements only opt in to an explicit accessory and labels have a fallback in every language", () => {
  const p = { ...s.pieces[0], model: "/sets/test.glb" };
  assert.equal(exampleFor(p), undefined);
  const texture = new Texture();
  for (const kind of examples) {
    const item = { ...p, display: { prop: { kind } } };
    assert.equal(exampleFor(item), kind);
    for (const language of languages) assert.ok(exampleLabel(item, language), kind);
    if (!["model", "lid", "wax"].includes(kind)) {
      const o = buildExample(item, false, texture);
      assert.ok(o?.children.length, kind);
      assert.ok(new Box3().setFromObject(o!).getSize(new Vector3()).length() > 0);
    }
  }
  assert.equal(exampleAvailable({ ...p, display: { prop: { kind: "none" } } }, false, false), false);
});

test("accessory size and rotation preserve the seat and then apply local millimetre offsets", () => {
  const item = new Group();
  const mesh = new Mesh(new BoxGeometry(10, 4, 20));
  mesh.position.set(6, 12, -9);
  item.add(mesh);
  adjustProp(item, { scale: 150, angle: 90, x: 2, y: 4.5, z: 1 });
  const result = new Box3().setFromObject(item);
  assert.ok(result.getSize(new Vector3()).distanceTo(new Vector3(30, 6, 15)) < .00001);
  assert.ok(result.getCenter(new Vector3()).distanceTo(new Vector3(8, 17.5, -8)) < .00001);
  assert.equal(result.min.y, 14.5);
  assert.equal(mesh.position.y, 12);
});

test("per-piece defaults fall back to the available choices and explicit finishes take priority", () => {
  const draft = structuredClone(s);
  const p = draft.pieces.find(o => o.candle)!;
  p.finishes = p.waxes = p.scents = [];
  p.display = { finish: draft.finishes[1].id, wax: draft.waxes[1].id, scent: draft.scents[1].id };
  const defaults = firstLine(draft, p);
  assert.equal(defaults.finish, draft.finishes[1].id);
  assert.equal(defaults.wax, draft.waxes[1].id);
  assert.equal(defaults.scent, draft.scents[1].id);
  assert.equal(firstLine(draft, p, draft.finishes[0].id).finish, draft.finishes[0].id);
  draft.waxes[1].active = false;
  p.finishes = [draft.finishes[0].id];
  assert.equal(firstLine(draft, p).wax, draft.waxes[0].id);
  assert.equal(firstLine(draft, p).finish, draft.finishes[0].id);
  assert.ok(resolveLine(draft, firstLine(draft, p)));
  const hands = catalogue.pieces.find(o => o.id === "82_Skaviens")!;
  const changed = { ...catalogue, presentation: { graphite: null, bronze: {
    color: "#985111", accent: "#eeeeee", name: { en: "Bronze sample" },
  } } };
  const samples = previewFinishes(changed, hands);
  assert.equal(samples.find(o => o.id === antiqueBronze.id)?.name.en, "Bronze sample");
  assert.ok(!samples.some(o => o.id === graphite.id));
  assert.equal(previewFinishId(changed, { ...hands, display: { finish: "natural-white" } }), "natural-white");
  assert.equal(editionPieces([{ ...hands, display: { rank: 1 } }, ...catalogue.pieces.filter(o => o.id !== hands.id)], "Veidoli")[0].id, hands.id);
});

test("catalogue validation rejects invalid display data before publishing", () => {
  const p = s.pieces.find(o => !o.candle)!;
  for (const display of [
    { prop: { kind: "wax" } }, { prop: { kind: "model" } },
    { prop: { kind: "model", model: "/sets/file.png" } }, { prop: { print: "/sets/../file.png" } },
    { prop: { scale: -1 } }, { prop: { angle: 181 } }, { prop: { x: 502 } }, { prop: { color: "red" } },
    { photos: [{ src: "http://example.test/test.jpg" }] }, { editorial: "/sets/image.svg" },
    { elevation: 0 }, { zoom: 900 }, { rank: 0 }, { backdrop: "url(test)" },
  ]) assert.equal(studioSchema.safeParse({ ...s, pieces: [{ ...p, display }] }).success, false, JSON.stringify(display));
  assert.equal(studioSchema.safeParse({ ...s, presentation: { lighting: { exposure: 0 } } }).success, false);
  assert.equal(studioSchema.safeParse({ ...s, presentation: { lighting: { softness: 0 } } }).success, false);
});

test("the workshop can replace preview galleries, lamps and bases without modifying production geometry", () => {
  const full = structuredClone(catalogue);
  const lamp = full.pieces.find(p => p.id === "39_Rita_Classic")!;
  const source = shadesFor(lamp)[0];
  const custom = {
    ...source, id: "meadow", name: "Meadow", image: "/sets/40_Prizma_Modern.webp",
    model: "/sets/40_Prizma_Modern.glb", litImage: "/sets/40_Prizma_Modern_lit.webp",
  };
  lamp.display = { shades: [custom], rank: 3 };
  lamp.model = "/sets/custom-lamp.glb";
  assert.deepEqual(shadesFor(lamp), [custom]);
  assert.equal(previewOf(lamp, "meadow")?.model, custom.model);
  const original = "https://trosheen.shop/constructor?piece=39_Rita_Classic";
  const changed = lampLink(original, lamp, "meadow", true)!;
  assert.equal(new URL(changed).searchParams.get("shade"), "meadow");
  assert.equal(leaveLampLink(changed, lamp), "https://trosheen.shop/constructor");
  const hands = full.pieces.find(p => p.id === "82_Skaviens")!;
  hands.display = { photos: [], base: { at: [3, 5, 6], choices: ["59_Mals"] } };
  assert.deepEqual(workshopPhotos(hands), []);
  assert.deepEqual(displayBase(hands)?.at, [3, 5, 6]);
  assert.equal(displayBase({ ...hands, preview: false }), undefined);
  const eligible = availablePresets(full);
  assert.ok(eligible.length > 1);
  const hero = eligible[eligible.length - 1];
  hero.display = { rank: 1 };
  assert.equal(availablePresets(full)[0]?.id, hero.id);
  full.presentation = { showDimensions: false, thumbnailScale: 95, seal: null, featuredCollection: "Līgo svētki" };
  full.finishes[0].surface = { swatch: "/sets/swatch.webp" };
  assert.deepEqual(studioSchema.parse(full), full);
  lamp.display.shades = [custom, custom];
  assert.equal(studioSchema.safeParse(full).success, false);
});

test("portrait photos are cropped to the print instead of stretching the image", () => {
  const holder = catalogue.pieces.find(p => p.id === "42_Sils_Gift")!;
  const texture = new Texture();
  texture.image = { width: 900, height: 1200 };
  const group = buildExample(holder, false, texture)!;
  const print = group.children.find(o => o instanceof Mesh && o.material.map === texture) as Mesh;
  const uv = print.geometry.getAttribute("uv");
  const box = new Box3().setFromObject(print);
  const height = box.max.y - box.min.y;
  const width = box.max.x - box.min.x;
  const v = Array.from({ length: uv.count }, (_, i) => uv.getY(i));
  const sampled = (Math.max(...v) - Math.min(...v)) * 1200;
  assert.ok(Math.abs((width / height) - 900 / sampled) < .001);
  assert.equal(texture.repeat.y, 1);
});

test("admin can restore stock models, covers, photos and textures after a replacement", () => {
  const edited = structuredClone(catalogue);
  edited.pieces[0].model = "https://media.example/gallery/changed.glb";
  edited.pieces[0].image = "https://media.example/images/changed.webp";
  const models = studioFiles("model", edited).map(f => f.url);
  const covers = studioFiles("cover", edited).map(f => f.url);
  for (const p of catalogue.pieces) assert.ok(models.includes(p.model), p.id);
  for (const subject of [...catalogue.pieces, ...catalogue.presets]) assert.ok(covers.includes(subject.image), subject.id);
  assert.ok(covers.every(path => path.startsWith("/sets/") && !path.includes("_lit.")));
  const stock = [...catalogue.pieces, ...catalogue.presets].map(p => p.image);
  for (const shelf of ["model", "cover", "lit", "shade", "photo", "editorial", "texture", "print"] as const) {
    const files = studioFiles(shelf, edited);
    assert.ok(files.length);
    assert.equal(new Set(files.map(o => o.url)).size, files.length);
    for (const { url, image } of files) {
      assert.ok(existsSync("client/public" + url), url);
      assert.ok(existsSync("client/public" + image), image);
      if (smallThumbnail(image)) assert.ok(stock.includes(image), image);
    }
  }
});
