import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { contrast, defaultKit, isLive, migrateKit, mix, newSection, palette, themes, visibleSections } from "../src/lib/admin/brand";

const [clean, , , luxe] = themes;

describe("brand colours", () => {
  it("measures contrast like WCAG", () => {
    assert.equal(Math.round(contrast("#000000", "#ffffff")), 21);
    assert.equal(contrast("#2f5bff", "#2f5bff"), 1);
  });
  it("puts readable text on any brand colour", () => {
    for (const c of ["#2f5bff", "#ffe600", "#111114", "#b08d57", "#16a34a", "#ffffff"]) {
      const p = palette(c, clean);
      assert.ok(contrast(p.brand, p.onBrand) >= 3, `${c} button text`);
    }
  });
  it("keeps brand-coloured text readable on light and dark themes", () => {
    for (const c of ["#ffe600", "#b08d57", "#111114", "#2f5bff"]) {
      assert.ok(contrast(palette(c, clean).text, clean.bg) >= 4.5, `${c} on Clean`);
      assert.ok(contrast(palette(c, luxe).text, luxe.bg) >= 4.5, `${c} on Luxe`);
    }
  });
  it("falls back to the default colour for a bad value", () => {
    assert.equal(palette("blue", clean).brand, defaultKit.color);
  });
  it("mixes colours", () => {
    assert.equal(mix("#000000", "#ffffff", 0.5), "#808080");
  });
});

describe("sections", () => {
  const types = (k: typeof defaultKit, all: boolean, day?: string) => visibleSections(k, all, day).map((x) => x.type);

  it("hides switched-off sections and the ones the plan doesn't include", () => {
    const kit = { ...defaultKit, sections: defaultKit.sections.map((s) => (s.type === "text" ? { ...s, on: false } : s)) };
    assert.deepEqual(types(kit, false), ["hero", "categories", "featured", "imageText"]);
    assert.ok(types(kit, true).includes("faq"));
    assert.ok(!types(kit, true).includes("text"));
  });

  it("shows a scheduled section only between its dates", () => {
    const sec = { from: "2026-12-10", until: "2026-12-12" };
    assert.equal(isLive(sec, "2026-12-09"), false);
    assert.equal(isLive(sec, "2026-12-10"), true);
    assert.equal(isLive(sec, "2026-12-12"), true);
    assert.equal(isLive(sec, "2026-12-13"), false);
    assert.equal(isLive({}, "2030-01-01"), true);
  });

  it("gives every new section its own key and sensible words", () => {
    const a = newSection("hero");
    const b = newSection("hero");
    assert.notEqual(a.key, b.key);
    assert.ok(a.type === "hero" && a.s.headline.length > 0);
  });

  it("repairs an old or broken save instead of crashing", () => {
    const old = migrateKit({ theme: "bold", color: "#ff0000", sections: [{ id: "hero", on: true }] });
    assert.equal(old.theme, "bold");
    assert.equal(old.sections[0].type, "hero");
    assert.equal(old.sticky, true);
    assert.equal(migrateKit(null).theme, defaultKit.theme);
  });
});
