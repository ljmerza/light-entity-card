// URL hygiene for the lazy-loaded ha-hs-color-picker dialog. Import-free so the
// node:test harness can load this module directly.

// HA's own invariant (more-info-mixin._restoreMoreInfoFromUrl): the more-info URL
// param is only meaningful while no open dialog carries that entity. A dialog
// whose closing animation was suppressed (display:none) keeps the element around
// with _open false, so check _open rather than presence.
export function isMoreInfoDialogClosed(ha) {
  const dialog = ha.shadowRoot ? ha.shadowRoot.querySelector('ha-more-info-dialog') : null;
  return !dialog || dialog._open === false;
}

// Removes `more-info-entity-id`/`more-info-view` left in the page URL after the
// hidden color-picker dialog. Browser Mod's `popup-more-info-entity-id` and every
// other param are untouched. Returns true only when a param was actually removed.
export function cleanupStaleMoreInfoUrl(entityId) {
  const ha = document.querySelector('home-assistant');
  if (!ha) return false;

  const params = new URLSearchParams(window.location.search);
  if (params.get('more-info-entity-id') !== entityId) return false;
  if (!isMoreInfoDialogClosed(ha)) return false;

  params.delete('more-info-entity-id');
  params.delete('more-info-view');
  const newSearch = params.toString();
  const target = `${window.location.pathname}${newSearch ? `?${newSearch}` : ''}${window.location.hash}`;
  const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (target === current) return false;

  history.replaceState(history.state, '', target);
  return true;
}

// --- lazy ha-hs-color-picker loading -------------------------------------------

// HA imports ha-more-info-dialog early in boot. Waiting for it before dispatching
// makes the hidden open complete in microtasks instead of a multi-second chunk
// fetch, so the open can never land after our close (the #146 URL-pollution race).
const DIALOG_READY_TIMEOUT_MS = 8000;
const PICKER_TIMEOUT_MS = 5000;
const CLOSE_POLL_MS = 100;
const CLOSE_POLL_TIMEOUT_MS = 2000;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// True when `name` defines within `ms`; resolves false on timeout or any error,
// so a rejection can never memoize or surface unhandled (plan Task 2 pin).
const waitForDefined = (name, ms) =>
  Promise.race([customElements.whenDefined(name).then(() => true), sleep(ms).then(() => false)])
    .catch(() => false);

// One shared in-flight (then resolved) promise per page load: a card recreated
// inside a Browser Mod popup awaits this instead of firing another event (#146
// loop fix from #147, kept verbatim in spirit: single loader, ignore_popup_card).
let colorPickerLoader = null;

export function loadColorPicker(entityId) {
  if (colorPickerLoader) return colorPickerLoader;

  colorPickerLoader = (async () => {
    // Aborting here memoizes false for the whole page load; practically
    // unreachable in HA, which always renders <home-assistant> before cards run.
    const ha = document.querySelector('home-assistant');
    if (!ha || !ha.shadowRoot) return false;
    if (!(await waitForDefined('ha-more-info-dialog', DIALOG_READY_TIMEOUT_MS))) return false;

    const hideStyle = document.createElement('style');
    hideStyle.setAttribute('data-color-picker-loader', '');
    hideStyle.textContent = 'ha-more-info-dialog { display: none !important; }';
    ha.shadowRoot.appendChild(hideStyle);

    ha.dispatchEvent(new CustomEvent('hass-more-info', {
      detail: { entityId, ignore_popup_card: true },
      bubbles: true,
      composed: true,
    }));

    try {
      await Promise.race([
        customElements.whenDefined('ha-hs-color-picker'),
        sleep(PICKER_TIMEOUT_MS),
      ]);
    } finally {
      ha.dispatchEvent(new CustomEvent('hass-more-info', {
        detail: { entityId: '' },
        bubbles: true,
        composed: true,
      }));

      // Un-hide only after HA has really closed our hidden dialog; its
      // animation-based URL restore may never fire under display:none, which
      // is why cleanupStaleMoreInfoUrl runs right after as well.
      const deadline = Date.now() + CLOSE_POLL_TIMEOUT_MS;
      while (!isMoreInfoDialogClosed(ha) && Date.now() < deadline) {
        await sleep(CLOSE_POLL_MS);
      }

      hideStyle.remove();
      cleanupStaleMoreInfoUrl(entityId);
      return !!customElements.get('ha-hs-color-picker');
    }
  })().catch(() => false); // never memoize/surface a rejected loader promise

  return colorPickerLoader;
}
