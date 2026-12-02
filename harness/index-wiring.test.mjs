// Task 3 scenario: index.js must delegate to color-picker-loader.js and heal the
// stale more-info URL at firstUpdated. index.js cannot be imported here (lit +
// webpack globals), so this is the source-shape contract the plan pins verbatim.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";

const indexSource = readFileSync(
  fileURLToPath(new URL("../src/index.js", import.meta.url)),
  "utf8",
);

describe("index.js wiring", () => {
  it("imports the loader module verbatim and calls cleanup before needsColorPicker", () => {
    assert.ok(
      indexSource.includes(
        "import { loadColorPicker, cleanupStaleMoreInfoUrl } from './color-picker-loader';",
      ),
      "exact import line must be present",
    );

    const cleanupAt = indexSource.indexOf("cleanupStaleMoreInfoUrl(this.config.entity);");
    const needsAt = indexSource.indexOf("const needsColorPicker =");
    assert.notEqual(cleanupAt, -1, "cleanup call must be present");
    assert.notEqual(needsAt, -1);
    assert.ok(cleanupAt < needsAt, "cleanup must run at the top of firstUpdated");
  });

  it("keeps the v6.4.1 dispatch guards verbatim", () => {
    assert.ok(indexSource.includes("color_picker !== false"));
    assert.ok(indexSource.includes("!customElements.get('ha-hs-color-picker')"));
  });

  it("leaves no dead inline loader behind", () => {
    for (const dead of ["colorPickerLoader", "ignore_popup_card", "display: none !important"]) {
      assert.ok(!indexSource.includes(dead), `inline loader remnant "${dead}" must be gone`);
    }
  });
});
