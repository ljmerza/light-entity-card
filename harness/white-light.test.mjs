// Task 2 scenario: more-info for this light never defines ha-hs-color-picker
// (white light; content lacks it) AND a stale param already sits in the URL.
// The loader must time out gracefully, verified-close, remove the style and
// clean the URL anyway, reporting the picker as unavailable.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadColorPicker } from "../src/color-picker-loader.js";
import { createFakeHa } from "./fake-ha.mjs";

const { window: w, ha } = createFakeHa({
  neverDefinesPicker: true,
  initialSearchParams: "?more-info-entity-id=light.b&more-info-view=info",
});

describe("white light (picker never defined)", () => {
  it("times out gracefully, verified-closes, removes the style and heals the URL", async () => {
    assert.equal(await loadColorPicker("light.b"), false);

    assert.equal(ha.shadowRoot.querySelector("style[data-color-picker-loader]"), null);
    const params = new URLSearchParams(w.location.search);
    assert.equal(params.get("more-info-entity-id"), null);
    assert.equal(params.get("more-info-view"), null);
    const dialog = ha.shadowRoot.querySelector("ha-more-info-dialog");
    assert.ok(!dialog || dialog._open === false); // verified closed
  });
});
