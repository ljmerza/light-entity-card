// Fake Home Assistant + Browser Mod for the node:test harness.
//
// Reproduces only the URL semantics that issue #146 depends on, copied from HA
// source @ dev (src/state/more-info-mixin.ts, src/dialogs/more-info/
// ha-more-info-dialog.ts, src/common/url/more-info-query-params.ts,
// src/state/home-assistant.ts) and Browser Mod's popup-card.ts window-level
// capture listener.
//
// One fake HA per scenario: createFakeHa() replaces the globals the loader under
// test reads (document, window, history, customElements, ...), so scenarios run
// one after another — node:test runs `it` callbacks sequentially within a file,
// and `node --test` gives each *.test.mjs file its own process.

import { JSDOM } from "jsdom";
// Node's own timer, deliberately: jsdom's timer machinery calls the bare global
// `setTimeout` from its module scope, so handing that global to jsdom's
// window.setTimeout would recurse forever (RangeError). The install in
// createFakeHa() below gives this original back for the synchronous part of each
// jsdom call.
import { setTimeout as nodeSetTimeout } from "node:timers";

const MORE_INFO_ENTITY_ID_PARAM = "more-info-entity-id";
const MORE_INFO_VIEW_PARAM = "more-info-view";

// more-info-query-params.ts equivalents.
function withParams(parsed, params) {
  const search = params.toString();
  return `${parsed.pathname}${search ? `?${search}` : ""}${parsed.hash}`;
}

function createMoreInfoUrl(w, url, { entityId, view }) {
  const parsed = new URL(url, w.location.href);
  const params = new URLSearchParams(parsed.search);
  params.set(MORE_INFO_ENTITY_ID_PARAM, entityId);
  if (view === undefined) {
    params.delete(MORE_INFO_VIEW_PARAM);
  } else {
    params.set(MORE_INFO_VIEW_PARAM, view);
  }
  return withParams(parsed, params);
}

function removeMoreInfoUrl(w, url) {
  const parsed = new URL(url, w.location.href);
  const params = new URLSearchParams(parsed.search);
  params.delete(MORE_INFO_ENTITY_ID_PARAM);
  params.delete(MORE_INFO_VIEW_PARAM);
  return withParams(parsed, params);
}

function decode(search) {
  const params = new URLSearchParams(search);
  return {
    entityId: params.get(MORE_INFO_ENTITY_ID_PARAM),
    view: params.get(MORE_INFO_VIEW_PARAM),
  };
}

function replaceCurrentUrl(w, url) {
  w.history.replaceState(w.history.state, "", url);
}

export function createFakeHa({
  importDelayMs = 0,
  definePickerAfterDialogMs = 250,
  neverDefinesPicker = false,
  defineHaDialog = true,
  installBrowserModPopupInterception = false,
  initialSearchParams = "",
  suppressClosedRestoreWhenHidden = false,
  modelHaRestoreFromUrl = false,
} = {}) {
  const dom = new JSDOM(
    "<!doctype html><html><head></head><body><home-assistant></home-assistant></body></html>",
    { url: `http://localhost:8123/dashboard/overview${initialSearchParams}` },
  );
  const w = dom.window;

  const ha = w.document.querySelector("home-assistant");
  ha.attachShadow({ mode: "open" });

  // Registered, not merely appended, AND the registration IS the chunk import
  // completing: faithful to HA's make-dialog-manager, where showDialog awaits
  // the dynamic import that defines this element. importDelayMs delays the
  // define, so the loader's DIALOG_READY wait sees the same timeline real HA
  // gives it: either not-yet-defined (loader waits/aborts) or defined-and-open
  // completes-in-microtasks. A defined element but pending import is not a
  // real HA state, so the fake never manufactures one.
  if (defineHaDialog) {
    const defineElement = () =>
      w.customElements.define("ha-more-info-dialog", class extends w.HTMLElement {});
    if (importDelayMs > 0) w.setTimeout(defineElement, importDelayMs);
    else defineElement();
  }

  function createDialogEl() {
    const dialog = w.document.createElement("ha-more-info-dialog");
    ha.shadowRoot.appendChild(dialog);
    return dialog;
  }

  const dispatched = [];
  let popupOpens = 0;

  // HA's single `import("ha-more-info-dialog")` chunk is the element
  // registration above. Both handlers below await customElements.whenDefined
  // of it — exactly how make-dialog-manager awaits the import: the first
  // wait blocks until the chunk lands, later waits resolve from cache, and
  // when two handlers wait on the same promise, whichever started first is
  // resumed first.

  // Mirrors more-info-mixin._handleMoreInfo + ha-more-info-dialog showDialog/
  // closeDialog/_dialogClosed.
  async function handleMoreInfo(ev) {
    dispatched.push({
      type: ev.detail.entityId ? "open" : "close",
      ignore_popup_card: !!ev.detail.ignore_popup_card,
    });

    const current = w.location.pathname + w.location.search + w.location.hash;
    const returnUrl = ev.detail.fromUrl ? removeMoreInfoUrl(w, current) : current;
    replaceCurrentUrl(w, returnUrl);

    await w.customElements.whenDefined("ha-more-info-dialog");

    if (!ev.detail.entityId) {
      // close path: _open false mirrors closeDialog; the URL restore and element
      // removal belong to _dialogClosed(), bound to <ha-dialog>'s `closed` event
      // — i.e. the closing animation. Real HA's more-info-mixin also does NOT
      // fire location-changed here (replaceCurrentUrl only replaceStates).
      const dialog = ha.shadowRoot.querySelector("ha-more-info-dialog");
      if (dialog) {
        dialog._open = false;
        // #146's residue model: under the loader's `display:none !important`
        // hide style the closing animation may never run, so _dialogClosed()
        // — the restore AND the removal — never fires. When the option is on
        // and the hide style is present, skip both, like stalled HA would.
        const hiddenUnderStyle =
          suppressClosedRestoreWhenHidden &&
          ha.shadowRoot.querySelector("style[data-color-picker-loader]");
        if (!hiddenUnderStyle) {
          if (dialog._returnUrl && decode(w.location.search).entityId === dialog._entityId) {
            replaceCurrentUrl(w, dialog._returnUrl);
          }
          dialog.remove();
        }
      }
      return;
    }

    if (!w.customElements.get("ha-more-info-dialog")) return; // "import" finished, element never defined

    const dialog = ha.shadowRoot.querySelector("ha-more-info-dialog") ?? createDialogEl();
    dialog._open = true;
    dialog._returnUrl = returnUrl;
    dialog._entityId = ev.detail.entityId;

    // HA's chunk import defines the element once; a second open resolves from the
    // module cache, so do not re-define.
    if (!neverDefinesPicker && !w.customElements.get("ha-hs-color-picker")) {
      w.setTimeout(
        () => w.customElements.define("ha-hs-color-picker", class extends w.HTMLElement {}),
        definePickerAfterDialogMs,
      );
    }

    replaceCurrentUrl(
      w,
      createMoreInfoUrl(w, returnUrl, { entityId: ev.detail.entityId, view: "info" }),
    );
  }

  // more-info-mixin adds its listener in firstUpdated, i.e. on the element itself.
  ha.addEventListener("hass-more-info", handleMoreInfo);

  // home-assistant.ts _restoreMoreInfoFromUrl (lines ~318-351): reads
  // more-info-entity-id from the URL on fresh load and on location-changed /
  // popstate, re-checks the param in afterNextRender (getOpenDialogParams
  // guard: an already-open dialog for that entity means no re-fire), then
  // dispatches a plain hass-more-info — WITHOUT ignore_popup_card, which is
  // what lets Browser Mod's capture listener turn it into a popup-card (#146).
  if (modelHaRestoreFromUrl) {
    const restoreFromUrl = () => {
      const entityId = new w.URLSearchParams(w.location.search).get("more-info-entity-id");
      const openDialog = ha.shadowRoot.querySelector("ha-more-info-dialog");
      if (entityId && (!openDialog || openDialog._open === false)) {
        ha.dispatchEvent(new w.CustomEvent("hass-more-info", {
          detail: { entityId },
          bubbles: true,
          composed: true,
        }));
      }
    };
    w.addEventListener("location-changed", restoreFromUrl);
    w.addEventListener("popstate", restoreFromUrl);
  }

  // Browser Mod, popup-card.ts master: window capture listener. Close events and
  // anything carrying ignore_popup_card pass through to HA; everything else is
  // swallowed and becomes a popup-card instead.
  if (installBrowserModPopupInterception) {
    w.addEventListener(
      "hass-more-info",
      (ev) => {
        const detail = ev.detail;
        if (detail?.ignore_popup_card || !detail?.entityId) return;
        ev.stopPropagation();
        ev.preventDefault();
        popupOpens += 1;
      },
      true,
    );
  }

  globalThis.window = w;
  globalThis.document = w.document;
  globalThis.location = w.location;
  globalThis.history = w.history;
  globalThis.customElements = w.customElements;
  globalThis.HTMLElement = w.HTMLElement;
  globalThis.CustomEvent = w.CustomEvent;

  globalThis.setTimeout = function fakeHaSetTimeout(handler, delay, ...args) {
    // Inside one jsdom call the bare global must be Node's timer, or jsdom's own
    // timer setup recurses through this very function.
    const previous = globalThis.setTimeout;
    globalThis.setTimeout = nodeSetTimeout;
    try {
      return w.setTimeout(handler, delay, ...args);
    } finally {
      globalThis.setTimeout = previous;
    }
  };

  return {
    window: w,
    ha,
    popupOpenCount: () => popupOpens,
    dispatchedEvents: () => dispatched.map((entry) => ({ ...entry })),
  };
}
