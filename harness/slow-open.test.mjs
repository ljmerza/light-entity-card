// Task 2 scenario: HA's dialog chunk import resolves AFTER PICKER_TIMEOUT_MS, so
// the open lands after the loader's race timed out. The loader must still verify
// the close, remove the hiding style and leave the URL clean.
// Ruling (ledger, Task 2): definePickerAfterDialogMs 0 makes the picker-availability
// assert timing-proof, per the Task 1 forward note — picker defines at ~importDelayMs.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadColorPicker } from "../src/color-picker-loader.js";
import { createFakeHa } from "./fake-ha.mjs";

const { window: w, ha, popupOpenCount, dispatchedEvents } = createFakeHa({
  importDelayMs: 5500,
  definePickerAfterDialogMs: 0,
  installBrowserModPopupInterception: true,
});

describe("slow open (timeout path)", () => {
  it("still verified-closes, un-hides and leaves no URL residue", async () => {
    assert.equal(await loadColorPicker("light.b"), true);

    assert.ok(w.customElements.get("ha-hs-color-picker"));
    const params = new URLSearchParams(w.location.search);
    assert.equal(params.get("more-info-entity-id"), null);
    assert.equal(params.get("more-info-view"), null);
    assert.equal(ha.shadowRoot.querySelector("ha-more-info-dialog"), null);
    assert.equal(ha.shadowRoot.querySelector("style[data-color-picker-loader]"), null);
    assert.equal(popupOpenCount(), 0);
    assert.ok(dispatchedEvents().length >= 2); // timeout path still open+close
  });
});
