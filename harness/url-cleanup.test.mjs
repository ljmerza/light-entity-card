// Task 1: guarded cleanup of the stale `more-info-entity-id` URL param that the
// color-picker loader can leave behind (issue #146 recurrence).
//
// Each `it` builds its own fake HA: createFakeHa() installs the globals the
// cleanup helper reads, so scenarios must not share one process's globals state.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { cleanupStaleMoreInfoUrl } from "../src/color-picker-loader.js";
import { createFakeHa } from "./fake-ha.mjs";

// The fake HA handler awaits the shared chunk import, so a few macrotask rounds
// are needed before its URL/dialog side effects have run.
async function flush() {
  for (let round = 0; round < 5; round += 1) {
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
}

const dispatchOpen = (w, ha, entityId) => {
  ha.dispatchEvent(new w.CustomEvent("hass-more-info", {
    detail: { entityId, ignore_popup_card: true },
    bubbles: true,
    composed: true,
  }));
};

describe("cleanupStaleMoreInfoUrl", () => {
  it("strips param that names our entity when no dialog is open", async () => {
    const { window: w } = createFakeHa({
      initialSearchParams:
        "?more-info-entity-id=light.b&more-info-view=info&popup-more-info-entity-id=light.b&other=1",
    });

    assert.equal(cleanupStaleMoreInfoUrl("light.b"), true);

    const params = new URLSearchParams(w.location.search);
    assert.equal(params.get("more-info-entity-id"), null);
    assert.equal(params.get("more-info-view"), null);
    assert.equal(params.get("popup-more-info-entity-id"), "light.b");
    assert.equal(params.get("other"), "1");
  });

  it("leaves param naming a different entity", async () => {
    const initial = "?more-info-entity-id=light.b&more-info-view=info";
    const { window: w } = createFakeHa({ initialSearchParams: initial });

    assert.equal(cleanupStaleMoreInfoUrl("light.a"), false);
    assert.equal(w.location.search, initial);
  });

  it("does not strip while a dialog is open for that entity", async () => {
    const { window: w, ha } = createFakeHa({ importDelayMs: 0 });
    dispatchOpen(w, ha, "light.b");
    await flush();

    // Precondition: HA opened the dialog and wrote the param, as it really does.
    assert.equal(ha.shadowRoot.querySelector("ha-more-info-dialog")._open, true);
    assert.equal(w.location.search, "?more-info-entity-id=light.b&more-info-view=info");

    assert.equal(cleanupStaleMoreInfoUrl("light.b"), false);
    assert.equal(w.location.search, "?more-info-entity-id=light.b&more-info-view=info");
  });

  it("returns false without calling history.replaceState when param absent", async () => {
    const { window: w } = createFakeHa();
    const replaced = [];
    const original = w.history.replaceState.bind(w.history);
    w.history.replaceState = (state, title, url) => {
      replaced.push(url);
      return original(state, title, url);
    };

    assert.equal(cleanupStaleMoreInfoUrl("light.b"), false);
    assert.equal(replaced.length, 0);
    assert.equal(w.location.search, "");
  });

  it("treats present element with _open false as closed", async () => {
    const { window: w, ha } = createFakeHa({ importDelayMs: 0 });
    dispatchOpen(w, ha, "light.b");
    await flush();

    const dialog = ha.shadowRoot.querySelector("ha-more-info-dialog");
    assert.equal(dialog._open, true);
    dialog._open = false; // HA suppressed the close animation: element stays, _open false

    assert.equal(cleanupStaleMoreInfoUrl("light.b"), true);
    const params = new URLSearchParams(w.location.search);
    assert.equal(params.get("more-info-entity-id"), null);
    assert.equal(params.get("more-info-view"), null);
  });
});
