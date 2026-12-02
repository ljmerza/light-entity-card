// Task 2/whole-branch review scenario: reproduce issue #146's actual failure
// mechanism — a hidden open completes, the `display:none` hide style stalls HA's
// animation-bound _dialogClosed() URL restore, the stale param survives, and the
// next location-changed re-fires an UNMARKED hass-more-info that Browser Mod
// turns into a popup. Then show the shipped loader leaves no residue for that
// re-fire to find. RED proof (mutation check): commenting out the
// cleanupStaleMoreInfoUrl(entityId) call in color-picker-loader.js makes the
// second test fail with `?more-info-entity-id=light.b&more-info-view=info`
// still in the URL.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { loadColorPicker } from "../src/color-picker-loader.js";
import { createFakeHa } from "./fake-ha.mjs";

const { window: w, ha, popupOpenCount, dispatchedEvents } = createFakeHa({
  installBrowserModPopupInterception: true,
  suppressClosedRestoreWhenHidden: true,
  modelHaRestoreFromUrl: true,
});

const dispatchMoreInfo = (detail) =>
  ha.dispatchEvent(new w.CustomEvent("hass-more-info", {
    detail,
    bubbles: true,
    composed: true,
  }));

const params = () => new URLSearchParams(w.location.search);

describe("issue #146 mechanism and its fix", () => {
  it("stalled _dialogClosed leaves the param; the next location-changed becomes a BM popup", async () => {
    // What the v6.4.1 loader left behind: hide style present at close time, so
    // the fake models HA skipping _dialogClosed()'s restore AND removal.
    const hideStyle = w.document.createElement("style");
    hideStyle.setAttribute("data-color-picker-loader", "");
    ha.shadowRoot.appendChild(hideStyle);

    dispatchMoreInfo({ entityId: "light.b", ignore_popup_card: true }); // marked open
    dispatchMoreInfo({ entityId: "" }); // close
    await new Promise((resolve) => w.setTimeout(resolve, 10)); // let handlers finish

    assert.equal(params().get("more-info-entity-id"), "light.b"); // #146 residue
    const dialog = ha.shadowRoot.querySelector("ha-more-info-dialog");
    assert.ok(dialog && dialog._open === false); // closed but never cleaned up
    assert.equal(popupOpenCount(), 0); // marked events never pop up

    hideStyle.remove(); // v6.4.1 removes the style immediately after dispatching
    w.dispatchEvent(new w.Event("location-changed")); // HA navigation/URL sync

    assert.equal(popupOpenCount(), 1); // BM swallowed the unmarked re-fire
    assert.equal(dispatchedEvents().length, 2); // HA never reopened (stopPropagation)
  });

  it("the shipped loader verified-closes and leaves nothing for the re-fire to find", async () => {
    assert.equal(await loadColorPicker("light.b"), true); // picker defined (250 ms)

    const p = params();
    assert.equal(p.get("more-info-entity-id"), null); // residue healed by cleanup
    assert.equal(p.get("more-info-view"), null);
    assert.equal(w.location.search, "");
    assert.equal(ha.shadowRoot.querySelector("style[data-color-picker-loader]"), null);
    assert.equal(popupOpenCount(), 1); // only test 1's popup; loader events marked

    w.dispatchEvent(new w.Event("location-changed")); // same navigation as test 1
    await new Promise((resolve) => w.setTimeout(resolve, 10));
    assert.equal(popupOpenCount(), 1); // clean URL: nothing re-fires, no popup
  });
});
