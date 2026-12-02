// Task 2 scenario: ha-more-info-dialog never becomes defined within
// DIALOG_READY_TIMEOUT_MS — abnormal/edge HA. The loader must abort WITHOUT
// dispatching anything, leaving URL and DOM exactly as found.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadColorPicker } from "../src/color-picker-loader.js";
import { createFakeHa } from "./fake-ha.mjs";

const { ha, dispatchedEvents } = createFakeHa({ defineHaDialog: false });

describe("ha-more-info-dialog never defines", () => {
  it("aborts after the wait budget without dispatching (takes ~8s)", async () => {
    assert.equal(await loadColorPicker("light.b"), false);

    assert.deepEqual(dispatchedEvents(), []);
    assert.equal(ha.shadowRoot.querySelector("style[data-color-picker-loader]"), null);
    assert.equal(ha.shadowRoot.querySelector("ha-more-info-dialog"), null);
    assert.equal(ha.ownerDocument.location.search, "");
  });
});
