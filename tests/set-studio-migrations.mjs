// Run against an isolated, in-memory PostgreSQL database. No DATABASE_URL is used.
import { PGlite } from "@electric-sql/pglite";
import { readFileSync, readdirSync } from "node:fs";
import assert from "node:assert/strict";
const root = new URL("../migrations/", import.meta.url);
const sql = (name) => readFileSync(new URL(name, root), "utf8").replace(/^\uFEFF/, "");
const pg = new PGlite();
const files = readdirSync(root)
  .filter((n) => n.endsWith(".sql"))
  .sort();
const apply = async (name) => pg.exec("BEGIN;\n" + sql(name) + "\nCOMMIT;");
const upgrade = files.filter((f) => /^001[89]_/.test(f));
const rows = async (q) => (await pg.query(q)).rows;
const seed = JSON.parse(readFileSync(new URL("../server/db/baltic-relief.json", import.meta.url), "utf8"));
const masters = "0024_baltic_relief_masters.sql";
const masterChanges = JSON.parse(sql(masters).split("$changes$")[1]);
// Compare earlier milestones to their original dimensions and wording. Exercise
// the forward path independently against the complete current JSON packs below.
function beforeMasters(pack) {
  const result = structuredClone(pack);
  for (const { id, path: [field, language], before, after } of masterChanges) {
    const piece = result.pieces.find(p => p.id === id);
    if (!piece) continue;
    const container = language ? piece[field] : piece;
    assert.deepEqual(container[language || field], after);
    container[language || field] = before;
  }
  return result;
}
try {
  await pg.exec("CREATE TABLE _migrations(name text PRIMARY KEY)");
  for (const f of files.filter((f) => f < "0020")) await apply(f);
  const current = async () =>
    (await rows("SELECT value FROM set_studio WHERE key='balticReliefStudio'"))[0].value;
  assert.deepEqual(await current(), beforeMasters(seed));
  const pack = JSON.parse(readFileSync(new URL("../server/db/daugavpils.json", import.meta.url), "utf8"));
  await pg.exec("UPDATE set_studio SET value=jsonb_set(value,'{pieces,0,cents}','4567')");
  await apply("0020_daugavpils.sql");
  const old = await current();
  const next = "0021_valentine_and_daugavpils.sql";
  const valentine = JSON.parse(readFileSync(new URL("../server/db/valentine.json", import.meta.url), "utf8"));
  const edited = structuredClone(old);
  const cityCandle = edited.pieces.find(p => p.id === "49_Dinaburga");
  cityCandle.detail.lv = "Darbnīca";
  cityCandle.cents = 5432;
  await pg.query("UPDATE set_studio SET value=$1", [JSON.stringify(edited)]);
  await apply(next);
  const retained = (await current()).pieces.find(p => p.id === cityCandle.id);
  assert.equal(retained.cents, 5432);
  assert.equal(retained.detail.lv, "Darbnīca");
  assert.equal(retained.detail.en, pack.pieces[1].detail.en);
  await pg.query("UPDATE set_studio SET value=$1", [JSON.stringify(old)]);
  await apply(next);
  const installed = await current();
  assert.equal(installed.revision, seed.revision + 2);
  assert.equal(installed.pieces[0].cents, 4567);
  assert.equal(installed.pieces.length, 65);
  assert.deepEqual(installed.presets.slice(seed.presets.length).map(p => p.id), ["daugavpils", "valentine"]);
  await apply("0020_daugavpils.sql");
  await apply(next);
  assert.deepEqual(await current(), installed);
  const additions = ["raksti", "orbita"].map(name =>
    JSON.parse(readFileSync(new URL("../server/db/" + name + ".json", import.meta.url), "utf8")));
  const latest = "0022_raksti_orbita.sql";
  const custom = structuredClone(installed);
  const bridge = custom.pieces.find(p => p.id === "52_Loki");
  Object.assign(bridge, { cents: 7777, active: false });
  bridge.detail.en = "Custom bridge";
  await pg.query("UPDATE set_studio SET value=$1", [JSON.stringify(custom)]);
  await apply(latest);
  const after = (await current()).pieces.find(p => p.id === bridge.id);
  assert.equal(after.detail.en, bridge.detail.en);
  assert.equal(after.cents, 7777);
  assert.equal(after.active, false);
  assert.deepEqual(after.size, beforeMasters(pack).pieces[4].size);
  await pg.query("UPDATE set_studio SET value=$1", [JSON.stringify(installed)]);
  await apply(latest);
  const final = await current();
  assert.equal(final.revision, installed.revision + 1);
  assert.equal(final.pieces[0].cents, 4567);
  assert.deepEqual(final.finishes, [...installed.finishes, ...additions.flatMap(c => c.finishes)]);
  await apply(latest);
  assert.deepEqual(await current(), final);
  const design = "0023_latvia_love.sql";
  const revised = structuredClone(final);
  const vase = revised.pieces.find(p => p.id === "60_Cirulis");
  Object.assign(vase, { active: false, cents: 2111 });
  vase.name.lv = "Darbnīcas vāze";
  revised.presets.reverse();
  revised.presets.find(k => k.id === "valentine").lines[0].finish = "malachite";
  await pg.query("UPDATE set_studio SET value=$1", [JSON.stringify(revised)]);
  await apply(design);
  const preserved = await current();
  const updated = preserved.pieces.find(p => p.id === vase.id);
  assert.equal(updated.name.lv, vase.name.lv);
  assert.equal(updated.name.en, additions[0].pieces[2].name.en);
  assert.equal(updated.active, false);
  assert.equal(updated.cents, 2111);
  assert.deepEqual(preserved.presets.map(k => k.id), revised.presets.map(k => k.id));
  assert.equal(preserved.presets.find(k => k.id === "valentine").lines[0].finish, "malachite");
  await pg.query("UPDATE set_studio SET value=$1", [JSON.stringify(final)]);
  await apply(design);
  const release = await current();
  assert.equal(release.revision, final.revision + 1);
  assert.equal(release.pieces[0].cents, 4567);
  assert.deepEqual(release.pieces.slice(seed.pieces.length), [pack, valentine, ...additions].flatMap(c => beforeMasters(c).pieces));
  assert.deepEqual(release.presets, [
    ...additions[0].presets, ...valentine.presets, ...pack.presets, ...additions[1].presets, ...seed.presets,
  ]);
  await apply(design);
  assert.deepEqual(await current(), release);
  const customLamp = structuredClone(release);
  const lamp = customLamp.pieces.find(p => p.id === "39_Rita_Classic");
  lamp.detail.lv = "Darbnīcā saskaņots";
  lamp.size = [120, 110, 150];
  lamp.active = false;
  customLamp.pieces.reverse();
  await pg.query("UPDATE set_studio SET value=$1", [JSON.stringify(customLamp)]);
  await apply(masters);
  const retainedLamp = await current();
  const updatedLamp = retainedLamp.pieces.find(p => p.id === lamp.id);
  assert.deepEqual(retainedLamp.pieces.map(p => p.id), customLamp.pieces.map(p => p.id));
  assert.deepEqual(updatedLamp.size, lamp.size);
  assert.equal(updatedLamp.detail.lv, lamp.detail.lv);
  assert.equal(updatedLamp.detail.en, seed.pieces.find(p => p.id === lamp.id).detail.en);
  assert.equal(updatedLamp.active, false);
  await pg.query("UPDATE set_studio SET value=$1", [JSON.stringify(release)]);
  await apply(masters);
  const polished = await current();
  const pieces = structuredClone([seed, pack, valentine, ...additions].flatMap(c => c.pieces));
  pieces[0].cents = 4567;
  assert.deepEqual(polished, { ...release, revision: release.revision + 1, pieces });
  await apply(masters);
  assert.deepEqual(await current(), polished);
  const addVeidoli = "0025_veidoli.sql";
  const previews = JSON.parse(sql(addVeidoli).split("$veidoli$")[1]);
  assert.equal(previews.length, 16);
  await apply(addVeidoli);
  const expanded = { ...polished, revision: polished.revision + 1, pieces: [...polished.pieces, ...previews] };
  assert.deepEqual(await current(), expanded);
  await apply(addVeidoli);
  assert.deepEqual(await current(), expanded);
  const partial = structuredClone(polished);
  const revisedPreview = structuredClone(previews[2]);
  Object.assign(revisedPreview, { active: false, cents: 3540 });
  revisedPreview.name.lv = "Darbnīcā saskaņots";
  partial.pieces.unshift(revisedPreview);
  await pg.query("UPDATE set_studio SET value=$1", [JSON.stringify(partial)]);
  await apply(addVeidoli);
  const updatedPartial = {
    ...partial, revision: partial.revision + 1,
    pieces: [...partial.pieces, ...previews.filter(p => p.id !== revisedPreview.id)],
  };
  assert.deepEqual(await current(), updatedPartial);
  await apply(masters);
  await apply(addVeidoli);
  assert.deepEqual(await current(), updatedPartial);
  const candles = "0026_veidoli_candles.sql";
  const { pieces: veidoli } = JSON.parse(readFileSync(new URL("../server/db/veidoli.json", import.meta.url), "utf8"));
  const portrait = (s) => s.pieces.find(p => p.id === "76_Plivurs");
  const customPortrait = structuredClone(updatedPartial);
  Object.assign(portrait(customPortrait), { active: false, cents: 3250, group: "gift" });
  portrait(customPortrait).name.lv = "Mūsu svece";
  portrait(customPortrait).detail.en = "Workshop edition";
  await pg.query("UPDATE set_studio SET value=$1", [JSON.stringify(customPortrait)]);
  await apply(candles);
  const retainedPortrait = await current();
  assert.deepEqual(portrait(retainedPortrait), {
    ...portrait({ pieces: veidoli }), active: false, cents: 3250, group: "gift",
    name: { ...portrait({ pieces: veidoli }).name, lv: "Mūsu svece" },
    detail: { ...portrait({ pieces: veidoli }).detail, en: "Workshop edition" },
  });
  const uploaded = structuredClone(retainedPortrait);
  Object.assign(portrait(uploaded), { ...portrait(customPortrait), model: "https://example.com/custom.glb" });
  uploaded.pieces.at(-1).name.en = "Local name";
  uploaded.pieces.reverse();
  await pg.query("UPDATE set_studio SET value=$1", [JSON.stringify(uploaded)]);
  await apply(candles);
  assert.deepEqual(await current(), uploaded);
  await pg.query("UPDATE set_studio SET value=$1", [JSON.stringify(expanded)]);
  await apply(candles);
  const withCandles = { ...expanded, revision: expanded.revision + 1, pieces: [...polished.pieces, ...veidoli] };
  assert.deepEqual(await current(), withCandles);
  await apply(candles);
  assert.deepEqual(await current(), withCandles);
  await pg.exec(`
 INSERT INTO products(name,slug,price) VALUES('Original','original',8);
 INSERT INTO orders(total_amount,status,shipping_address) VALUES(8,'delivered','{"email":"past@example.com","name":"Earlier"}');
 INSERT INTO order_items(order_id,product_id,quantity,price,variant) VALUES(1,1,1,8,'old finish');
 INSERT INTO constructor_options(type,key,name_translations,active) VALUES
 ('wax','old','{}',true),('finish','hidden','{}',false);
 UPDATE set_studio SET value=jsonb_set(value,'{revision}','17');`);
  for (const f of upgrade) await apply(f);
  assert.equal((await current()).revision, 17);
  assert.equal((await rows("select * from constructor_options where active")).length, 0);
  assert.equal((await rows("select * from order_items"))[0].variant, "old finish");
  assert.equal((await rows("select * from orders"))[0].status, "delivered");
  assert.equal((await rows("select * from products"))[0].name, "Original");
  await pg.exec(sql("rollback/0018_0019_set_studio.sql"));
  assert.deepEqual(await rows("select key from constructor_options where active"), [{ key: "old" }]);
  for (const f of upgrade) await apply(f);
  assert.equal((await current()).revision, 17);
  console.log(files.length + " SQL files applied, seed, legacy data, rollback and re-apply verified");
} finally {
  await pg.close();
}
