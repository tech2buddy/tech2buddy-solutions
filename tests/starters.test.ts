import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { defaultKit, migrateKit, sectionInfo, themes } from "../src/lib/admin/brand";
import { applyStarter, clothing, starterSections, starters } from "../src/lib/admin/starters";

describe("shop starters", () => {
  it("each has categories, samples in those categories and a banner or slideshow first", () => {
    for (const st of starters) {
      assert.ok(st.categories.length >= 4, st.id);
      assert.ok(st.samples.length >= 6, st.id);
      const ids = new Set(st.categories.map((c) => c.id));
      for (const p of st.samples) assert.ok(ids.has(p.category), `${st.id}: ${p.name}`);
      assert.ok(["hero", "slides"].includes(starterSections(st.id)[0].type), st.id);
    }
  });

  it("uses each kind of section once where only one is allowed", () => {
    for (const st of starters) {
      const types = starterSections(st.id).map((s) => s.type);
      for (const t of types) if (!sectionInfo[t].many) assert.equal(types.filter((x) => x === t).length, 1, `${st.id}: ${t}`);
    }
  });

  it("switching keeps the logo and stays on Clean without themes", () => {
    const kit = { ...defaultKit, logo: "data:logo" };
    const food = applyStarter(kit, "food", false);
    assert.equal(food.trade, "food");
    assert.equal(food.logo, "data:logo");
    assert.equal(food.theme, "clean");
    assert.equal(applyStarter(kit, "food", true).theme, "soft");
    const hero = food.sections[0];
    assert.ok(hero.type === "hero" && hero.s.headline.includes("fresh"));
  });

  it("splits clothing into seven kinds, each with its own look", () => {
    assert.deepEqual(clothing.map((c) => c.id), ["street", "formal", "boutique", "traditional", "sport", "kids", "thrift"]);
    assert.equal(new Set(clothing.map((c) => c.look.color)).size, clothing.length);
    assert.ok(themes.some((t) => t.id === clothing[0].look.theme));
    assert.equal(clothing[0].look.theme, "street");
  });

  it("collection tiles open categories the starter has", () => {
    for (const st of starters) {
      const ids = new Set(st.categories.map((c) => c.id));
      for (const sec of starterSections(st.id))
        if (sec.type === "collections")
          for (const t of sec.s.tiles) {
            const c = new URLSearchParams(t.href.split("?")[1] ?? "").get("c");
            assert.ok(!c || ids.has(c), `${st.id}: ${t.label}`);
          }
    }
  });

  it("moves saves from before clothing was split to streetwear", () => {
    const old = migrateKit({ trade: "fashion", sections: [{ key: "f", type: "featured", on: true, s: { title: "x", from: "all", count: 4 } }] });
    assert.equal(old.trade, "street");
    const f = old.sections[0];
    assert.ok(f.type === "featured" && Array.isArray(f.s.picks));
  });
});
