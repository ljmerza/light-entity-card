// Task 2 scenario: HA's dialog chunk resolves immediately (importDelayMs 0).
// Deterministic open ordering, verified close, no URL residue, no BM popup.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { cleanupStaleMoreInfoUrl, loadColorPicker } from "../src/color-picker-loader.js";
import { createFakeHa } from "./fake-ha.mjs";

const { window: w, ha, popupOpenCount, dispatchedEvents } = createFakeHa({
  importDelayMs: 0,
  installBrowserModPopupInterception: true,
});

describe("fast open", () => {
  it("loads the picker, verified-closes, leaves no URL residue or stuck dialog, no popup", async () => {
    assert.equal(await loadColorPicker("light.b"), true);

    assert.ok(w.customElements.get("ha-hs-color-picker"));
    const params = new URLSearchParams(w.location.search);
    assert.equal(params.get("more-info-entity-id"), null);
    assert.equal(params.get("more-info-view"), null);
    assert.equal(ha.shadowRoot.querySelector("ha-more-info-dialog"), null);
    assert.equal(ha.shadowRoot.querySelector("style[data-color-picker-loader]"), null);
    assert.equal(popupOpenCount(), 0); // ignore_popup_card honored end to end
  });

  it("second loadColorPicker call and repeated cleanup are no-ops", async () => {
    assert.equal(await loadColorPicker("light.b"), true);
    assert.equal(dispatchedEvents().length, 2); // one open + one close, shared promise
    assert.equal(cleanupStaleMoreInfoUrl("light.b"), false);
    assert.equal(w.location.search, "");
  });
});
